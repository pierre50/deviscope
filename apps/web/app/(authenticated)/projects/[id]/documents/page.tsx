// app/(authenticated)/projects/[id]/documents/page.tsx
"use client";

import { Calculator, Image as ImageIcon, LayoutGrid } from "lucide-react";
import { AnalysisCard } from "@/components/dashboard/AnalysisCard";
import { Button } from "@/components/ui/button";
import { useProject } from "@/context/ProjectContext";

export default function DocumentsPage() {
	const { project, loading } = useProject();

	if (loading)
		return (
			<div className="p-8 text-center text-slate-500">
				Chargement du dossier...
			</div>
		);
	if (!project) return null;

	const devis =
		project.files?.filter((f) => f.type === "application/pdf") || [];
	const photos =
		project.files?.filter((f) => f.type.startsWith("image/")) || [];

	return (
		<div className="max-w-6xl mx-auto space-y-8 pb-10">
			{/* 1. SECTION ESTIMATION (Simulation IA) */}
			<section className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-6 text-white shadow-xl shadow-blue-100">
				<div className="flex items-start justify-between mb-6">
					<div>
						<h2 className="text-xl font-bold mb-1">Estimation de référence</h2>
						<p className="text-blue-100 text-sm italic">
							Générée suite à votre discussion sur la dépose de cheminée
						</p>
					</div>
					<Calculator className="h-10 w-10 text-white/20" />
				</div>

				<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
					<div className="bg-white/10 backdrop-blur-md rounded-2xl p-4">
						<p className="text-xs font-medium text-blue-100 uppercase mb-1">
							Budget Bas
						</p>
						<p className="text-2xl font-bold">3,800 €</p>
					</div>
					<div className="bg-white/10 backdrop-blur-md rounded-2xl p-4">
						<p className="text-xs font-medium text-blue-100 uppercase mb-1">
							Budget Haut
						</p>
						<p className="text-2xl font-bold">5,200 €</p>
					</div>
					<div className="col-span-2 bg-white text-blue-900 rounded-2xl p-4 flex items-center justify-between">
						<div>
							<p className="text-xs font-bold uppercase mb-1">
								Prix Marché Conseillé
							</p>
							<p className="text-2xl font-black">4,450 €</p>
						</div>
						<Button
							variant="outline"
							className="border-blue-200 text-blue-600 hover:bg-blue-50"
						>
							Voir le détail
						</Button>
					</div>
				</div>
			</section>

			{/* 2. SECTION DOCUMENTS & COMPARAISON */}
			<div className="grid grid-cols-1 md:grid-cols-3 gap-8">
				{/* Colonne Principale: Les Devis */}
				<div className="md:col-span-2 space-y-6">
					<div className="flex items-center justify-between">
						<div className="flex items-center gap-2">
							<LayoutGrid className="h-5 w-5 text-slate-400" />
							<h3 className="font-bold text-lg">
								Analyses des devis ({devis.length})
							</h3>
						</div>
						{devis.length >= 2 && (
							<Button
								size="sm"
								variant="outline"
								className="text-blue-600 border-blue-200"
							>
								Comparer les devis
							</Button>
						)}
					</div>

					<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
						{devis.map((file) => (
							<AnalysisCard key={file.id} file={file} />
						))}
						{devis.length === 0 && (
							<div className="col-span-full border-2 border-dashed rounded-3xl p-12 text-center text-slate-400">
								Aucun devis reçu dans le chat pour le moment.
							</div>
						)}
					</div>
				</div>

				{/* Colonne Latérale: Les Photos */}
				<div className="space-y-6">
					<div className="flex items-center gap-2">
						<ImageIcon className="h-5 w-5 text-slate-400" />
						<h3 className="font-bold text-lg">Photos ({photos.length})</h3>
					</div>

					<div className="grid grid-cols-2 gap-2">
						{photos.map((photo) => (
							<div
								key={photo.id}
								className="aspect-square rounded-xl overflow-hidden border bg-slate-100 relative group cursor-pointer"
							>
								<img
									src={photo.url}
									alt={photo.name}
									className="w-full h-full object-cover transition-transform group-hover:scale-110"
								/>
								<div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
									<span className="text-white text-[10px] font-bold uppercase tracking-widest">
										Voir
									</span>
								</div>
							</div>
						))}
					</div>
				</div>
			</div>
		</div>
	);
}

/*"use client";

import { FileText, Loader2, ShieldCheck } from "lucide-react";
import { DocumentGrid } from "@/components/dashboard/DocumentGrid";
import { useProject } from "@/context/ProjectContext";

export default function DocumentsPage() {
	const { project, loading } = useProject();

	if (loading)
		return (
			<div className="flex items-center justify-center h-64">
				<Loader2 className="animate-spin text-blue-600" />
			</div>
		);

	if (!project) return <div>Projet non trouvé.</div>;

	const files = project.files || [];

	return (
		<div className="space-y-8 max-w-7xl mx-auto">
			<div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
				<div className="space-y-1">
					<div className="flex items-center gap-2 text-slate-900">
						<FileText className="h-5 w-5 text-blue-600" />
						<h2 className="text-2xl font-bold tracking-tight">
							Documents du projet
						</h2>
					</div>
					<p className="text-muted-foreground">
						Retrouvez ici tous vos devis, factures et photos liés à ce chantier.
					</p>
				</div>

				<div className="bg-blue-50 border border-blue-100 px-4 py-2 rounded-lg flex items-center gap-3">
					<div className="text-right">
						<p className="text-[10px] uppercase font-bold text-blue-600 tracking-wider">
							Stockage
						</p>
						<p className="text-sm font-semibold text-blue-900">
							{files.length} / 10 fichiers
						</p>
					</div>
				</div>
			</div>

			<div className="bg-amber-50 border border-amber-100 p-4 rounded-xl flex gap-3 items-start">
				<ShieldCheck className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
				<div className="text-sm text-amber-900">
					<p className="font-semibold">Données sécurisées</p>
					<p className="opacity-80">
						Vos documents sont analysés par notre IA puis stockés de manière
						chiffrée. Seul vous et votre expert y avez accès.
					</p>
				</div>
			</div>

			<div className="min-h-[400px]">
				<DocumentGrid
					files={files}
				/>
			</div>

			{files.length === 0 && (
				<div className="text-center py-20 border-2 border-dashed rounded-3xl bg-slate-50/50">
					<FileText className="h-12 w-12 text-slate-300 mx-auto mb-4" />
					<h3 className="text-lg font-medium text-slate-900">Aucun document</h3>
					<p className="text-slate-500 max-w-xs mx-auto">
						Commencez par ajouter un devis ou une photo pour que l'IA puisse
						analyser votre projet.
					</p>
				</div>
			)}
		</div>
	);
}
*/
