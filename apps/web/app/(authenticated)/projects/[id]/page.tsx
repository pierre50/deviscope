"use client";

import type { ProjectFile } from "@deviscope/shared";
import {
	AlertCircle,
	AlertTriangle,
	ArrowRight,
	Building2,
	Calculator,
	CheckCircle2,
	Files,
	Scale,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { ConversationalForm } from "@/components/dashboard/conversationalForm/ConversationalForm";
import { DocumentGrid } from "@/components/dashboard/DocumentGrid";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "@/components/ui/sheet";
import { useProject } from "@/context/ProjectContext";

export default function ProjectPage() {
	const formRef = useRef<any>(null);
	const router = useRouter();
	const { project, analyses } = useProject();
	const [files, setFiles] = useState<ProjectFile[]>(project?.files || []);

	const lastSimulation = useMemo(
		() => analyses?.find((a) => a.type === "simulation")?.data,
		[analyses],
	);

	const lastComparison = useMemo(
		() => analyses?.find((a) => a.type === "comparison")?.data,
		[analyses],
	);

	const lastQuoteAnalysis = useMemo(
		() => analyses?.find((a) => a.type === "quote_analysis")?.data,
		[analyses],
	);

	if (!project) {
		return (
			<div className="flex flex-col items-center justify-center h-[calc(100vh-200px)] text-center">
				<AlertCircle className="h-10 w-10 text-red-500 mb-4" />
				<h2 className="text-xl font-bold">Projet introuvable</h2>
				<p className="text-muted-foreground">
					Ce projet n'existe pas ou vous n'y avez pas accès.
				</p>
			</div>
		);
	}

	return (
		<div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-140px)]">
			<div className="lg:col-span-8 flex flex-col min-h-0">
				<ConversationalForm
					ref={formRef}
					projectId={project.id}
					files={files}
					setFiles={setFiles}
					initialData={project}
				/>
			</div>

			{/* COLONNE DROITE : EXPERTISE DYNAMIQUE */}
			<div className="lg:col-span-4 flex flex-col gap-4 overflow-y-auto pr-2">
				{/* 1. BOX PRINCIPALE : CHIFFRE CLÉ (Simulation ou Comparaison) */}
				<Card className="border-primary/20 shadow-md bg-white overflow-hidden">
					<div className="bg-primary p-1" />
					<CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
						<CardTitle className="text-sm font-black uppercase tracking-wider text-slate-500">
							{lastComparison ? "Meilleure Offre" : "Budget Estimé"}
						</CardTitle>
						<Calculator className="h-4 w-4 text-primary opacity-50" />
					</CardHeader>
					<CardContent>
						<div className="text-3xl font-black text-primary">
							{lastComparison?.analyseParDevis?.[0]?.totalTtc?.toLocaleString() ||
								lastSimulation?.chiffrage?.totalTtcProbable?.toLocaleString() ||
								"0"}{" "}
							€
						</div>
						<p className="text-[11px] font-bold text-slate-400 mt-1 uppercase">
							{lastSimulation?.entete?.titreMetier || "Expertise en cours..."}
						</p>

						{/* Status d'alerte si comparaison existante */}
						{lastComparison?.alertesCritiques &&
							lastComparison.alertesCritiques.length > 0 && (
								<div className="mt-3 flex items-center gap-2 text-rose-600 bg-rose-50 p-2 rounded border border-rose-100">
									<AlertTriangle className="h-4 w-4 shrink-0" />
									<span className="text-[10px] font-bold">
										{lastComparison.alertesCritiques.length} alertes critiques
										détectées
									</span>
								</div>
							)}
					</CardContent>
				</Card>

				{/* 2. BOX COMPARAISON (Si disponible) */}
				{lastComparison && (
					<Card className="bg-emerald-50 border-emerald-100">
						<CardHeader className="pb-2">
							<CardTitle className="text-xs font-bold flex items-center gap-2 text-emerald-800">
								<Scale className="h-4 w-4" /> Recommandation Expert
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							<div className="text-xs font-medium text-emerald-900 leading-snug">
								{lastComparison.recommandationFinale?.devisRecommande
									? `Le devis de ${lastComparison.recommandationFinale.devisRecommande} est préconisé.`
									: lastComparison.syntheseExecutive}
							</div>
							<Button
								size="sm"
								variant="outline"
								className="w-full bg-white text-emerald-700 border-emerald-200 text-[10px] h-7"
								onClick={() => router.push(`/projects/${project.id}/expertise`)}
							>
								Voir le tableau comparatif{" "}
								<ArrowRight className="ml-2 h-3 w-3" />
							</Button>
						</CardContent>
					</Card>
				)}

				{/* 3. BOX POINTS FORTS/FAIBLES (Si analyse de devis unique) */}
				{lastQuoteAnalysis && !lastComparison && (
					<Card className="border-slate-200">
						<CardHeader className="pb-2">
							<CardTitle className="text-xs font-bold uppercase text-slate-500">
								Analyse du devis : {lastQuoteAnalysis.devisInfo?.entreprise}
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-2">
							<div className="flex flex-wrap gap-1">
								{lastQuoteAnalysis.expertAnalysis?.strengths
									?.slice(0, 2)
									.map((s, i) => (
										<Badge
											key={i}
											variant="secondary"
											className="bg-emerald-100 text-emerald-700 text-[9px]"
										>
											+ {s}
										</Badge>
									))}
							</div>
							<p className="text-[11px] italic text-slate-600">
								"{lastQuoteAnalysis.expertVerdict}"
							</p>
						</CardContent>
					</Card>
				)}

				{/* 4. ACCÈS DOCUMENTS (Ton Sheet existant optimisé) */}
				<Card className="bg-slate-50 border-dashed border-slate-300">
					<CardContent className="pt-6 flex flex-col items-center text-center">
						<Sheet>
							<SheetTrigger asChild>
								<Button
									variant="outline"
									size="sm"
									className="w-full bg-white shadow-sm border-slate-300"
								>
									<Files className="h-4 w-4 mr-2 text-primary" />
									Bibliothèque ({files.length} fichiers)
								</Button>
							</SheetTrigger>
							<SheetContent className="sm:max-w-md overflow-y-auto">
								<SheetHeader className="mb-6">
									<SheetTitle className="flex items-center gap-2">
										<Building2 className="h-5 w-5 text-primary" /> Documents
									</SheetTitle>
									<SheetDescription>
										Accédez aux pièces justificatives du projet.
									</SheetDescription>
								</SheetHeader>
								<DocumentGrid files={files} columns="grid-cols-1" />
								<div className="mt-6 pt-6 border-t text-center">
									<Button
										variant="ghost"
										size="sm"
										className="text-slate-400 text-[10px]"
										onClick={() =>
											router.push(`/projects/${project.id}/documents`)
										}
									>
										Gérer les fichiers sur la page dédiée →
									</Button>
								</div>
							</SheetContent>
						</Sheet>
					</CardContent>
				</Card>

				{/* 5. CONSEIL IA (Ton bloc orange) */}
				<Card className="bg-orange-50/50 border-orange-100">
					<CardContent className="pt-4 flex gap-3">
						<CheckCircle2 className="h-4 w-4 text-orange-500 shrink-0" />
						<div className="space-y-1">
							<p className="text-[11px] font-bold text-orange-900 uppercase">
								Conseil du moment
							</p>
							<p className="text-[11px] text-orange-800 italic leading-tight">
								{lastSimulation?.conseilsTechniques?.[0] ||
									"Pensez à demander une attestation d'assurance décennale à votre artisan."}
							</p>
						</div>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}
