export const quickScanFile = async (file: File) => {
	// Si c'est une image, on part sur une présomption de "Visuel" (Auto/Travaux)
	if (file.type.startsWith("image/")) {
		return { type: "VISUAL", certainty: 0.5 };
	}

	if (file.type === "application/pdf") {
		const pdfjs = await import("pdfjs-dist");

		// Configuration du worker (obligatoire pour pdf.js)
		pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`;
		try {
			const arrayBuffer = await file.arrayBuffer();
			const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
			const page = await pdf.getPage(1);
			const textContent = await page.getTextContent();
			const text = textContent.items
				.map((item: any) => {
					return item.str;
				})
				.join(" ")
				.toLowerCase();

			// Nos fameux mots-clés "à l'ancienne"
			const devisKeywords = [
				"devis",
				"siret",
				"tva",
				"total ht",
				"artisan",
				"entreprise",
			];
			const isDevis = devisKeywords.some((key) => {
				return text.includes(key);
			});

			return {
				type: isDevis ? "DEVIS" : "UNKNOWN",
				certainty: isDevis ? 0.9 : 0,
			};
		} catch (e) {
			return { type: "UNKNOWN", certainty: 0 };
		}
	}

	return { type: "UNKNOWN", certainty: 0 };
};
