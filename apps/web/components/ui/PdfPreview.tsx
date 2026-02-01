"use client";

import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import * as pdfjs from "pdfjs-dist";
import { useEffect, useRef, useState } from "react";
import { apiClient } from "@/lib/api-client";
import { Button } from "./Button"; // Assure-toi d'avoir ton composant Button (avec majuscule !)

// Utilise la version dynamique pour éviter le bug de version Worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

export const PdfPreview = ({
	url,
	className,
}: {
	url: string;
	className?: string;
}) => {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const renderTaskRef = useRef<any>(null); // Pour annuler le rendu en cours

	const [loading, setLoading] = useState(true);
	const [pdf, setPdf] = useState<pdfjs.PDFDocumentProxy | null>(null);
	const [currentPage, setCurrentPage] = useState(1);
	const [numPages, setNumPages] = useState(0);

	// 1. Charger le document PDF
	useEffect(() => {
		const loadPdf = async () => {
			try {
				setLoading(true);
				const blob = await apiClient.get(url);
				const arrayBuffer = await (blob as Blob).arrayBuffer();

				const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
				const loadedPdf = await loadingTask.promise;

				setPdf(loadedPdf);
				setNumPages(loadedPdf.numPages);
				setCurrentPage(1); // Reset à la page 1 si l'URL change
			} catch (err) {
				console.error("Erreur chargement PDF:", err);
			} finally {
				setLoading(false);
			}
		};

		loadPdf();
	}, [url]);

	// 2. Rendre la page actuelle
	useEffect(() => {
		if (!pdf || !canvasRef.current) return;

		const renderPage = async () => {
			try {
				// Annuler le rendu précédent s'il est encore en cours
				if (renderTaskRef.current) {
					renderTaskRef.current.cancel();
				}

				const page = await pdf.getPage(currentPage);
				const viewport = page.getViewport({ scale: 1.5 });
				const canvas = canvasRef.current!;
				const context = canvas.getContext("2d");

				canvas.height = viewport.height;
				canvas.width = viewport.width;

				const renderContext = {
					canvasContext: context!,
					viewport: viewport,
					canvas: canvas,
				};

				const renderTask = page.render(renderContext);
				renderTaskRef.current = renderTask;

				await renderTask.promise;
			} catch (err: any) {
				if (err.name !== "RenderingCancelledException") {
					console.error("Erreur rendu page:", err);
				}
			}
		};

		renderPage();
	}, [pdf, currentPage]);

	return (
		<div className={`flex flex-col items-center gap-4 ${className}`}>
			{/* Toolbar de navigation */}
			{numPages > 1 && (
				<div className="flex items-center gap-4 bg-white p-2 rounded-lg shadow-sm border">
					<Button
						variant="outline"
						size="icon"
						onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
						disabled={currentPage <= 1}
					>
						<ChevronLeft className="h-4 w-4" />
					</Button>
					<span className="text-sm font-medium">
						Page {currentPage} / {numPages}
					</span>
					<Button
						variant="outline"
						size="icon"
						onClick={() => setCurrentPage((p) => Math.min(numPages, p + 1))}
						disabled={currentPage >= numPages}
					>
						<ChevronRight className="h-4 w-4" />
					</Button>
				</div>
			)}

			<div className="relative border shadow-md overflow-hidden bg-slate-50">
				{loading && (
					<div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
						<Loader2 className="w-8 h-8 animate-spin text-blue-600" />
					</div>
				)}
				<canvas ref={canvasRef} className="max-w-full h-auto block" />
			</div>
		</div>
	);
};
