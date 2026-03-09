import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
	const baseUrl = "https://deviscope.fr";

	return [
		{ url: baseUrl, priority: 1, changeFrequency: "monthly" },
		{ url: `${baseUrl}/faq`, priority: 0.8, changeFrequency: "weekly" },
		{ url: `${baseUrl}/contact`, priority: 0.5, changeFrequency: "monthly" },
		{ url: `${baseUrl}/mentions`, priority: 0.1 },
		{ url: `${baseUrl}/privacy`, priority: 0.1 },
		{ url: `${baseUrl}/terms`, priority: 0.1 },
	];
}
