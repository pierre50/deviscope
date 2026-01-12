import { Loader2 } from "lucide-react";
import * as pdfjs from "pdfjs-dist";
import { useEffect, useRef, useState } from "react";
import { apiClient } from "@/lib/api-client";

pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

export const PdfPreview = ({
	url,
	className,
}: {
	url: string;
	className?: string;
}) => {
	const containerRef = useRef<HTMLDivElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		let isMounted = true;

		const render = async () => {
			try {
				setLoading(true);
				// 2. Récupération du fichier via ton client sécurisé
				const blob = await apiClient.get(url, { responseType: "blob" });
				const arrayBuffer = await (blob as Blob).arrayBuffer();

				// 3. Chargement du document
				const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
				const pdf = await loadingTask.promise;
				const page = await pdf.getPage(1);

				// 4. Préparation du rendu Canvas
				// On met une échelle un peu plus haute (1.5) pour que ce soit net
				const viewport = page.getViewport({ scale: 1.5 });

				if (!isMounted || !canvasRef.current) return;

				const canvas = canvasRef.current;
				const context = canvas.getContext("2d");

				canvas.height = viewport.height;
				canvas.width = viewport.width;

				const renderContext = {
					canvasContext: context!,
					viewport: viewport,
				};

				// 5. Rendu visuel
				await page.render(renderContext).promise;

				if (isMounted) setLoading(false);
			} catch (err) {
				console.error("Erreur PdfPreview:", err);
				if (isMounted) setLoading(false);
			}
		};

		render();
		return () => {
			isMounted = false;
		};
	}, [url]);

	return (
		<div
			ref={containerRef}
			className={`relative inline-block border overflow-hidden bg-slate-50 ${className}`}
		>
			{loading && (
				<div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
					<Loader2 className="w-6 h-6 animate-spin text-slate-400" />
				</div>
			)}
			<canvas
				ref={canvasRef}
				className="max-w-full h-auto block"
				style={{ visibility: loading ? "hidden" : "visible" }}
			/>
		</div>
	);
};
