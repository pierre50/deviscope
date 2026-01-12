import * as pdfjs from "pdfjs-dist";

pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

export const quickScanFile = async (file: File) => {
	if (file.type.startsWith("image/")) {
		return { type: "VISUAL", certainty: 0.5 };
	}

	if (file.type === "application/pdf") {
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
