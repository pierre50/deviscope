import * as cheerio from "cheerio";
import crypto from "crypto";
import type { FastifyInstance } from "fastify";
import { randomDelay } from "@/utils/utils";
import { AIService } from "./openai.service";

export class ScraperService {
	private aiService: AIService;

	constructor(private fastify: FastifyInstance) {
		this.aiService = new AIService(fastify);
	}

	async scrapeAndAnalyzeProperty(
		projectId: string,
		groupId: string,
		userId: string,
		url: string,
		baseUrl: string,
	) {
		try {
			this.fastify.log.info(`[ScraperService] Starting scrape for ${url}`);

			// 1. Scraper l'annonce
			const scrapedData = await this.scrapeAnnonce(url);

			if (!scrapedData.images || scrapedData.images.length === 0) {
				throw new Error("Aucune image trouvée dans l'annonce");
			}

			this.fastify.log.info(
				`[ScraperService] Found ${scrapedData.images.length} images`,
			);

			// 2. Uploader toutes les images vers Supabase Storage
			const uploadedImages = await this.uploadPropertyImages(
				scrapedData.images,
				projectId,
				groupId,
				userId,
				baseUrl,
			);

			this.fastify.log.info(
				`[ScraperService] Uploaded ${uploadedImages.length}/${scrapedData.images.length} images`,
			);

			// 3. Sauvegarder en DB avec les URLs uploadées
			const savedScraping = await this.saveScraping(projectId, groupId, {
				...scrapedData,
				images: uploadedImages,
			});

			// 4. Analyser le bien par batches
			this.fastify.log.info("[ScraperService] Starting AI analysis");
			const analysis =
				await this.aiService.generateImmoSimulation(savedScraping);

			// 5. Sauvegarder l'analyse en DB
			const { data: updatedScraping, error } = await this.fastify.supabase
				.from("project_scrapings")
				.update({
					analysis: analysis,
					analyzed_at: new Date().toISOString(),
				})
				.eq("project_id", projectId)
				.eq("group_id", groupId)
				.select()
				.single();

			if (error) {
				this.fastify.log.error(
					`[ScraperService] Failed to save analysis: ${error.message}`,
				);
			}

			return {
				scraping: updatedScraping || savedScraping,
				analysis,
				stats: {
					totalImages: scrapedData.images.length,
					uploadedImages: uploadedImages.length,
					analyzedBatches: analysis.metadata?.batchesProcessed || 0,
				},
			};
		} catch (error: any) {
			this.fastify.log.error(`[ScraperService] Error: ${error.message}`);
			throw error;
		}
	}

	private async uploadPropertyImages(
		imageUrls: string[],
		projectId: string,
		groupId: string,
		userId: string,
		baseUrl: string,
	): Promise<string[]> {
		const processedUrls: string[] = [];
		const CONCURRENT_UPLOADS = 3;

		// Séparer les images par type
		const imagesToUpload: Array<{ url: string; index: number }> = [];
		const directUrls: Array<{ url: string; index: number }> = [];

		imageUrls.forEach((url, index) => {
			if (this.needsRehosting(url)) {
				imagesToUpload.push({ url, index });
			} else {
				directUrls.push({ url, index });
			}
		});

		this.fastify.log.info(
			`Images: ${directUrls.length} direct URLs, ${imagesToUpload.length} need rehosting`,
		);

		// Ajouter les URLs directes (préserver l'ordre avec index)
		const urlMap = new Map<number, string>();
		directUrls.forEach(({ url, index }) => {
			urlMap.set(index, url);
		});

		// Uploader seulement celles qui nécessitent un rehosting
		for (let i = 0; i < imagesToUpload.length; i += CONCURRENT_UPLOADS) {
			const batch = imagesToUpload.slice(i, i + CONCURRENT_UPLOADS);

			const uploads = batch.map((img) =>
				this.uploadSingleImage(
					img.url,
					projectId,
					groupId,
					userId,
					baseUrl,
					img.index,
				),
			);

			const results = await Promise.allSettled(uploads);

			results.forEach((result, idx) => {
				const originalIndex = batch[idx].index;
				if (result.status === "fulfilled" && result.value) {
					urlMap.set(originalIndex, result.value);
				} else {
					this.fastify.log.warn(
						`Image ${originalIndex} upload failed, keeping original URL`,
					);
					// Fallback: garder l'URL originale même si protected
					urlMap.set(originalIndex, batch[idx].url);
				}
			});

			if (i + CONCURRENT_UPLOADS < imagesToUpload.length) {
				await randomDelay(500, 1000);
			}
		}

		// Reconstruire le tableau dans l'ordre original
		for (let i = 0; i < imageUrls.length; i++) {
			const url = urlMap.get(i);
			if (url) {
				processedUrls.push(url);
			}
		}

		return processedUrls;
	}

	private needsRehosting(url: string): boolean {
		const lowerUrl = url.toLowerCase();

		// URLs qui sont déjà sur des CDN publics accessibles
		const publicCDNs = [
			"amazonaws.com",
			"cloudfront.net",
			"cloudinary.com",
			"imgix.net",
			"cloudflare.com",
			"gstatic.com",
			"googleusercontent.com",
		];

		// Si c'est sur un CDN public, pas besoin de rehosting
		if (publicCDNs.some((cdn) => lowerUrl.includes(cdn))) {
			return false;
		}

		// URLs qui nécessitent un rehosting (anti-hotlinking)
		const needsRehostDomains = [
			"leboncoin.fr",
			"seloger.com",
			"pap.fr",
			"logic-immo.com",
			"ouestfrance-immo.com",
		];

		// Si c'est sur un site avec anti-hotlinking, rehosting nécessaire
		if (needsRehostDomains.some((domain) => lowerUrl.includes(domain))) {
			return true;
		}

		// Par défaut, on teste si l'URL nécessite un referer
		return (
			lowerUrl.includes("/annonce") ||
			lowerUrl.includes("/ad-") ||
			lowerUrl.includes("/property")
		);
	}

	private async uploadSingleImage(
		imageUrl: string,
		projectId: string,
		groupId: string,
		userId: string,
		baseUrl: string,
		imageIndex: number,
		retryCount = 0,
	): Promise<string | null> {
		const MAX_RETRIES = 2;

		try {
			const headers = this.getImageFetchHeaders(imageUrl);
			const controller = new AbortController();
			const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

			const response = await fetch(imageUrl, {
				headers,
				redirect: "follow",
				signal: controller.signal,
			});

			clearTimeout(timeoutId);

			if (!response.ok) {
				throw new Error(`HTTP ${response.status}`);
			}

			const contentType = response.headers.get("content-type") || "";

			// Vérifier que c'est bien une image
			if (!contentType.startsWith("image/")) {
				this.fastify.log.warn(
					`[uploadSingleImage] Invalid content-type for image ${imageIndex}: ${contentType} - ${imageUrl}`,
				);
				return null;
			}

			const arrayBuffer = await response.arrayBuffer();
			const buffer = Buffer.from(arrayBuffer);

			// Vérifier la taille (skip si trop petite = probablement logo/icône)
			if (buffer.length < 10000) {
				this.fastify.log.warn(`Image ${imageIndex} too small, skipping`);
				return null;
			}

			const fileId = crypto.randomUUID();
			const extension = imageUrl.match(/\.(jpg|jpeg|png|webp)/i)?.[1] || "jpg";
			const fileName = `property_${groupId}_${imageIndex}.${extension}`;
			const filePath = `${userId}/${projectId}/properties/${groupId}/${fileId}_${fileName}`;

			const { error: uploadError } = await this.fastify.supabase.storage
				.from("project-files")
				.upload(filePath, buffer, {
					contentType: response.headers.get("content-type") || "image/jpeg",
					upsert: false,
				});

			if (uploadError) throw uploadError;

			const cleanBaseUrl = baseUrl.replace(/\/$/, "");
			const proxyUrl = `${cleanBaseUrl}/api/projects/${projectId}/files/${fileId}/view`;

			const { error: dbError } = await this.fastify.supabase
				.from("project_files")
				.insert({
					id: fileId,
					project_id: projectId,
					user_id: userId,
					name: fileName,
					url: proxyUrl,
					type: response.headers.get("content-type") || "image/jpeg",
					size: buffer.length,
					storage_path: filePath,
					/*metadata: {
						source: "scraping",
						group_id: groupId,
						original_url: imageUrl,
						image_index: imageIndex,
					},*/
				});

			if (dbError) {
				this.fastify.log.error(`DB insert failed: ${dbError.message}`);
			}

			return proxyUrl;
		} catch (error: any) {
			if (retryCount < MAX_RETRIES && error.name !== "AbortError") {
				this.fastify.log.warn(
					`[uploadSingleImage] Retry ${retryCount + 1}/${MAX_RETRIES} for image ${imageIndex}`,
				);
				await randomDelay(1000, 2000);
				return this.uploadSingleImage(
					imageUrl,
					projectId,
					groupId,
					userId,
					baseUrl,
					imageIndex,
					retryCount + 1,
				);
			}

			this.fastify.log.error(
				`[uploadSingleImage] Failed to upload image ${imageIndex} after ${retryCount} retries: ${error.message}`,
			);
			return null;
		}
	}

	private getImageFetchHeaders(url: string): Record<string, string> {
		return {
			"User-Agent":
				"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
			Accept:
				"image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8",
			"Accept-Language": "fr-FR,fr;q=0.9,en-US;q=0.8,en;q=0.7",
			Referer: "https://www.leboncoin.fr/",
			Origin: "https://www.leboncoin.fr",
			"Sec-Fetch-Dest": "image",
			"Sec-Fetch-Mode": "no-cors",
			"Sec-Fetch-Site": "same-site",
		};
		const headers: Record<string, string> = {
			"User-Agent":
				"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
		};

		const lowerUrl = url.toLowerCase();

		if (lowerUrl.includes("leboncoin.fr")) {
			headers["Referer"] = "https://www.leboncoin.fr/";
		} else if (lowerUrl.includes("seloger.com")) {
			headers["Referer"] = "https://www.seloger.com/";
		} else if (lowerUrl.includes("pap.fr")) {
			headers["Referer"] = "https://www.pap.fr/";
		}

		return headers;
	}

	private async saveScraping(
		projectId: string,
		groupId: string,
		scrapedData: any,
	) {
		const { data, error } = await this.fastify.supabase
			.from("project_scrapings")
			.insert({
				project_id: projectId,
				group_id: groupId,
				url: scrapedData.url,
				title: scrapedData.title,
				description: scrapedData.description,
				images: scrapedData.images,
				//metadata: scrapedData.metadata,
			})
			.select()
			.single();

		if (error) throw new Error("Impossible d'enregistrer les données");
		return data;
	}

	private async scrapeAnnonce(url: string) {
		try {
			const isLeBonCoin = url.includes("leboncoin.fr");

			const headers: Record<string, string> = {
				"User-Agent":
					"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
				Accept:
					"text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
				"Accept-Language": "fr-FR,fr;q=0.9,en-US;q=0.8,en;q=0.7",
				"Accept-Encoding": "gzip, deflate, br",
				DNT: "1",
				Connection: "keep-alive",
				"Upgrade-Insecure-Requests": "1",
				"Sec-Fetch-Dest": "document",
				"Sec-Fetch-Mode": "navigate",
				"Sec-Fetch-Site": "none",
				"Sec-Fetch-User": "?1",
				"Cache-Control": "max-age=0",
			};

			if (isLeBonCoin) {
				headers["Referer"] = "https://www.leboncoin.fr/";
				headers["sec-ch-ua"] =
					'"Not_A Brand";v="8", "Chromium";v="120", "Google Chrome";v="120"';
				headers["sec-ch-ua-mobile"] = "?0";
				headers["sec-ch-ua-platform"] = '"macOS"';
			}
			await randomDelay(500, 1500);

			const response = await fetch(url, {
				headers,
				redirect: "follow",
			});

			if (!response.ok) {
				throw new Error(`HTTP ${response.status}: ${response.statusText}`);
			}

			const html = await response.text();

			if (html.length < 500) {
				throw new Error("Contenu suspect (probablement bloqué)");
			}

			const $ = cheerio.load(html);

			$(
				"script, style, nav, footer, header, iframe, noscript, .cookie, .gdpr, .ads, .sidebar, .related, .comments, .social-share, #header, #footer, #nav",
			).remove();

			if (isLeBonCoin) {
				return this.scrapeLeBonCoin($, url);
			}

			const images = this.extractImages($, url);
			const title = this.extractTitle($);
			const description = this.extractDescription($);
			const metadata = this.extractMetadata($);

			return {
				title,
				description,
				images: images.slice(0, 20),
				url,
				metadata,
			};
		} catch (error: any) {
			this.fastify.log.error(`[ScraperService] ${error.message}`);
			throw error;
		}
	}

	private scrapeLeBonCoin($: cheerio.CheerioAPI, url: string) {
		const title =
			$('h1[data-qa-id="adview_title"]').text() ||
			$('meta[property="og:title"]').attr("content") ||
			$("title").text();

		let description =
			$('div[data-qa-id="adview_description_container"]').text() ||
			$('span[data-qa-id="adview_description_text"]').text() ||
			$('meta[property="og:description"]').attr("content") ||
			"";

		description = description.replace(/Gr…Voir plus$/, "").trim();

		const images: string[] = [];
		const seen = new Set<string>();

		// 1. JSON-LD
		$('script[type="application/ld+json"]').each((_, el) => {
			try {
				const jsonData = JSON.parse($(el).html() || "");
				if (jsonData.image) {
					const imgArray = Array.isArray(jsonData.image)
						? jsonData.image
						: [jsonData.image];
					imgArray.forEach((img: string) => {
						if (img && !seen.has(img)) {
							seen.add(img);
							images.push(img);
						}
					});
				}
			} catch (e) {
				// Ignore
			}
		});

		// 2. OpenGraph
		const ogImage = $('meta[property="og:image"]').attr("content");
		if (ogImage && !seen.has(ogImage)) {
			seen.add(ogImage);
			images.push(ogImage);
		}

		// 3. Gallery images
		$('[data-qa-id*="gallery"] img, [data-qa-id*="carousel"] img').each(
			(_, el) => {
				const $img = $(el);
				const src =
					$img.attr("src") ||
					$img.attr("data-src") ||
					$img.attr("data-lazy-src") ||
					$img.attr("srcset")?.split(" ")[0];

				if (src && !seen.has(src)) {
					const cleanSrc = src.split("?")[0];
					seen.add(cleanSrc);
					images.push(cleanSrc);
				}
			},
		);

		// 4. Scripts inline
		$("script:not([src])").each((_, el) => {
			const scriptContent = $(el).html() || "";
			const imageRegex = /https?:\/\/[^\s"']+?\.(?:jpg|jpeg|png|webp)/gi;
			const matches = scriptContent.match(imageRegex);

			if (matches) {
				matches.forEach((imgUrl) => {
					if (
						imgUrl.includes("leboncoin") &&
						(imgUrl.includes("/ad-image/") || imgUrl.includes("/ad-large/"))
					) {
						const cleanUrl = imgUrl.split("?")[0];
						if (!seen.has(cleanUrl)) {
							seen.add(cleanUrl);
							images.push(cleanUrl);
						}
					}
				});
			}
		});

		const metadata: Record<string, any> = {};

		const price =
			$('div[data-qa-id="adview_price"] span').first().text() ||
			$('span[data-qa-id="adview_price"]').text() ||
			$('meta[itemprop="price"]').attr("content");
		if (price) {
			metadata.price = price.replace(/\s/g, "").replace(/€.*/, "");
		}

		const location = $('div[data-qa-id="adview_location_informations"]').text();
		if (location) {
			metadata.location = this.cleanText(location);
		}

		$('div[data-qa-id="criteria_item"]').each((_, el) => {
			const $el = $(el);
			const label = $el.find("div").first().text().trim().toLowerCase();
			const value = $el.find("div").last().text().trim();

			if (label.includes("pièce")) metadata.rooms = value;
			if (label.includes("surface"))
				metadata.surface = value.replace(/\s*m².*/, "");
			if (label.includes("chambre")) metadata.bedrooms = value;
			if (label.includes("ges") || label.includes("dpe"))
				metadata[label] = value;
		});

		return {
			title: this.cleanText(title),
			description: this.cleanText(description),
			images: images.slice(0, 20),
			url,
			metadata,
		};
	}

	private extractImages($: cheerio.CheerioAPI, baseUrl: string): string[] {
		const images: string[] = [];
		const seen = new Set<string>();

		const selectors = [
			".carousel img",
			".gallery img",
			".property-images img",
			".slider img",
			'[class*="photo"] img',
			'[class*="image"] img',
			'[id*="gallery"] img',
			'[data-role="gallery"] img',
			"main img",
			"article img",
		];

		selectors.forEach((selector) => {
			$(selector).each((_, el) => {
				const imgUrl = this.getImageUrl($, el, baseUrl);
				if (imgUrl && this.isValidPropertyImage(imgUrl) && !seen.has(imgUrl)) {
					seen.add(imgUrl);
					images.push(imgUrl);
				}
			});
		});

		if (images.length === 0) {
			$("img").each((_, el) => {
				const imgUrl = this.getImageUrl($, el, baseUrl);
				if (imgUrl && this.isValidPropertyImage(imgUrl) && !seen.has(imgUrl)) {
					seen.add(imgUrl);
					images.push(imgUrl);
				}
			});
		}

		return images;
	}

	private getImageUrl(
		$: cheerio.CheerioAPI,
		el: cheerio.Element,
		baseUrl: string,
	): string | null {
		const $el = $(el);
		const src =
			$el.attr("data-src") ||
			$el.attr("data-lazy-src") ||
			$el.attr("data-original") ||
			$el.attr("data-srcset")?.split(" ")[0] ||
			$el.attr("srcset")?.split(" ")[0] ||
			$el.attr("src");

		if (!src) return null;

		try {
			return src.startsWith("http") ? src : new URL(src, baseUrl).href;
		} catch {
			return null;
		}
	}

	private isValidPropertyImage(url: string): boolean {
		const lowerUrl = url.toLowerCase();

		const blacklist = [
			"logo",
			"icon",
			"avatar",
			"favicon",
			"sprite",
			"button",
			"arrow",
			"picto",
			"/ui/",
			"/assets/img/",
			"placeholder",
			"data:image",
			".svg",
			".gif",
			"1x1",
			"tracking",
			"pixel",
		];

		if (blacklist.some((term) => lowerUrl.includes(term))) return false;

		const validExtensions = /\.(jpg|jpeg|png|webp|avif)(\?.*)?$/i;
		if (!validExtensions.test(url)) return false;

		const goodSigns = [
			"photo",
			"image",
			"gallery",
			"property",
			"bien",
			"annonce",
			"catalog",
			"large",
			"medium",
			"amazonaws",
			"cloudfront",
			"imgix",
		];

		return goodSigns.some((term) => lowerUrl.includes(term));
	}

	private extractTitle($: cheerio.CheerioAPI): string {
		const selectors = [
			'h1[class*="title"]',
			'h1[class*="annonce"]',
			'h1[class*="property"]',
			".property-title",
			".ad-title",
			'[itemprop="name"]',
			"h1",
			'meta[property="og:title"]',
			"title",
		];

		for (const selector of selectors) {
			let text = "";

			if (selector.startsWith("meta")) {
				text = $(selector).attr("content") || "";
			} else {
				text = $(selector).first().text();
			}

			if (text && text.length > 10) {
				return this.cleanText(text);
			}
		}

		return "Annonce sans titre";
	}

	private extractDescription($: cheerio.CheerioAPI): string {
		const selectors = [
			'[class*="description"]',
			'[class*="detail"]',
			'[id*="description"]',
			'[itemprop="description"]',
			".property-description",
			".ad-description",
			".content-description",
			'meta[property="og:description"]',
			'meta[name="description"]',
		];

		for (const selector of selectors) {
			let text = "";

			if (selector.startsWith("meta")) {
				text = $(selector).attr("content") || "";
			} else {
				text = $(selector).first().text();
			}

			if (text && text.length > 50) {
				return this.cleanText(text).substring(0, 6000);
			}
		}

		const mainContent =
			$("main").text() || $("article").text() || $(".container").first().text();

		return this.cleanText(mainContent).substring(0, 6000);
	}

	private extractMetadata($: cheerio.CheerioAPI): Record<string, any> {
		const metadata: Record<string, any> = {};

		const priceSelectors = [
			'[class*="price"]',
			'[class*="prix"]',
			'[itemprop="price"]',
			".property-price",
		];

		for (const selector of priceSelectors) {
			const priceText = $(selector).first().text();
			const priceMatch = priceText.match(/[\d\s]+/);
			if (priceMatch) {
				metadata.price = priceMatch[0].replace(/\s/g, "");
				break;
			}
		}

		const surfaceRegex = /(\d+(?:[.,]\d+)?)\s*m[²2]/i;
		const bodyText = $("body").text();
		const surfaceMatch = bodyText.match(surfaceRegex);
		if (surfaceMatch) {
			metadata.surface = surfaceMatch[1];
		}

		const roomsRegex = /(\d+)\s*(?:pièces?|chambres?|rooms?)/i;
		const roomsMatch = bodyText.match(roomsRegex);
		if (roomsMatch) {
			metadata.rooms = roomsMatch[1];
		}

		return metadata;
	}

	private cleanText(text: string): string {
		return text
			.normalize("NFC")
			.replace(/\s+/g, " ")
			.replace(/\n+/g, " ")
			.trim();
	}
}
