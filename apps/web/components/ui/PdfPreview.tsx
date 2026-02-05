"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import * as pdfjs from "pdfjs-dist";
import { useEffect, useRef, useState } from "react";
import { apiClient } from "@/lib/api-client";
import { Button } from "./Button"; // Assure-toi d'avoir ton composant Button (avec majuscule !)

// Utilise la version dynamique pour éviter le bug de version Worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const PdfGhost = () => (
	<div className="w-full h-full p-8 space-y-6 animate-pulse bg-white">
		{/* En-tête du ghost */}
		<div className="flex justify-between items-start">
			<div className="h-12 w-12 bg-slate-100 rounded" />
			<div className="space-y-2">
				<div className="h-3 w-32 bg-slate-100 rounded" />
				<div className="h-3 w-24 bg-slate-100 rounded ml-auto" />
			</div>
		</div>
		{/* Corps du ghost (lignes de texte) */}
		<div className="space-y-4 pt-8">
			<div className="h-4 w-3/4 bg-slate-50 rounded" />
			<div className="h-4 w-full bg-slate-50 rounded" />
			<div className="h-4 w-5/6 bg-slate-50 rounded" />
		</div>
		{/* Tableau ghost */}
		<div className="border border-slate-50 rounded-[var(--radius)] p-4 mt-8">
			<div className="h-4 w-full bg-slate-50 rounded mb-4" />
			<div className="h-4 w-full bg-slate-100/50 rounded" />
		</div>
	</div>
);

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
			{numPages > 1 &&
				!loading && ( // On cache la toolbar pendant le chargement pour plus de propreté
					<div className="flex items-center gap-4 bg-white p-2 rounded-[var(--radius)] shadow-sm border animate-in fade-in duration-500">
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

			{/* CONTENEUR PRINCIPAL */}
			<div className="relative border shadow-md overflow-hidden bg-white w-full max-w-[800px] aspect-[1/1.41]">
				{loading && (
					<div className="absolute inset-0 z-10 bg-white">
						<PdfGhost />
						{/* J'ai supprimé le Loader2 ici, le "pulse" du ghost suffit largement */}
					</div>
				)}

				<canvas
					ref={canvasRef}
					className={`max-w-full h-auto block transition-opacity duration-500 ${
						loading ? "opacity-0" : "opacity-100"
					}`}
				/>
			</div>
		</div>
	);
};
