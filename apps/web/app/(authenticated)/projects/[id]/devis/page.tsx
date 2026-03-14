"use client";

import {
	isComparison,
	isQuotaExhausted,
	isQuoteAnalysis,
	STORAGE_KEYS,
} from "@deviscope/shared";
import { FileText, Loader2, TrendingUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { BulkUploader } from "@/components/dashboard/BulkUploader";
import { DevisAnalyzeCard } from "@/components/dashboard/DevisAnalyzeCard";
import { Callout } from "@/components/ui/Callout";
import { EmptyState } from "@/components/ui/EmptyState";
import { Typography } from "@/components/ui/Typography";
import { useProject } from "@/context/project/ProjectProvider";
import { useUI } from "@/context/UIContext";
import { useUser } from "@/context/UserContext";
import { apiClient } from "@/lib/api-client";

export default function DevisPage() {
	const {
		analyses,
		files,
		jobs,
		project,
		refreshAnalyses,
		refreshJobs,
		isComparisonRunning,
	} = useProject();
	const { openAnalysis } = useUI();
	const { plan, profile } = useUser();
	const launchedRef = useRef(false);
	const [isLaunching, setIsLaunching] = useState(false);

	const quotaExhausted = isQuotaExhausted(
		plan.limits,
		profile?.analysesRemaining ?? 0,
	);

	useEffect(() => {
		if (!project?.id || launchedRef.current) return;
		const raw = localStorage.getItem(STORAGE_KEYS.TEMP_DEVIS_FILE_IDS);
		if (!raw) return;

		let fileIds: string[];
		try {
			fileIds = JSON.parse(raw);
		} catch {
			localStorage.removeItem(STORAGE_KEYS.TEMP_DEVIS_FILE_IDS);
			return;
		}
		if (!fileIds.length) {
			localStorage.removeItem(STORAGE_KEYS.TEMP_DEVIS_FILE_IDS);
			return;
		}

		if (quotaExhausted) {
			localStorage.removeItem(STORAGE_KEYS.TEMP_DEVIS_FILE_IDS);
			toast.error("Quota d'analyses épuisé. Passez Pro pour continuer.");
			return;
		}

		launchedRef.current = true;
		localStorage.removeItem(STORAGE_KEYS.TEMP_DEVIS_FILE_IDS);
		setIsLaunching(true);

		apiClient
			.post(`/projects/${project.id}/bulk-analyze-from-files`, { fileIds })
			.then(() => Promise.all([refreshAnalyses(), refreshJobs()]))
			.catch((err) => {
				const msg =
					err?.response?.data?.error ??
					"Erreur lors du lancement de l'analyse.";
				toast.error(msg);
			})
			.finally(() => setIsLaunching(false));
	}, [project?.id, refreshAnalyses, refreshJobs, quotaExhausted]);

	const quoteAnalyses = analyses.filter(isQuoteAnalysis);
	const comparison = analyses.find(isComparison);

	return (
		<div className="max-w-7xl mx-auto">
			<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
				<div className="lg:col-span-2 space-y-4">
					<BulkUploader />

					{isLaunching ? (
						<div className="flex items-center gap-3 py-8 text-muted-foreground">
							<Loader2 className="h-5 w-5 animate-spin" />
							<span className="text-sm">Lancement des analyses…</span>
						</div>
					) : quoteAnalyses.length === 0 ? (
						<EmptyState
							title="Aucun devis analysé"
							description="Déposez les devis de vos artisans ci-dessus pour comparer les prix et détecter les risques."
							icon={FileText}
						/>
					) : (
						<div className="space-y-3">
							{quoteAnalyses.map((qa) => {
								const sourceFile =
									files?.find((f) => f.id === qa.fileId) ??
									files?.find(
										(f) =>
											f.groupId === qa.groupId && f.type === "application/pdf",
									);
								const activeJob =
									jobs.find((j) => j.analysisId === qa.id) ?? null;

								return (
									<DevisAnalyzeCard
										key={qa.id}
										qa={qa}
										sourceFile={sourceFile}
										activeJob={activeJob}
										onOpen={() => openAnalysis(qa)}
									/>
								);
							})}
						</div>
					)}
				</div>

				<div className="space-y-3">
					<Typography variant="h3">Comparaison</Typography>
					{isComparisonRunning ? (
						<Callout icon={TrendingUp} size="lg" loading>
							<Typography bold>Comparatif en cours…</Typography>
							<Typography variant="sm" color="muted">
								Analyse comparative de vos devis en cours.
							</Typography>
						</Callout>
					) : comparison ? (
						<Callout
							icon={TrendingUp}
							onClick={() => openAnalysis(comparison)}
							isClickable
							size="lg"
							actionText="Voir le comparatif"
						>
							<Typography bold>Comparatif de Marché</Typography>
							<Typography variant="sm" color="muted">
								{quoteAnalyses.filter((q) => q.status === "done").length} devis
								comparés avec la simulation.
							</Typography>
						</Callout>
					) : (
						<EmptyState
							icon={TrendingUp}
							title="Comparaison non disponible"
							description="Analysez au moins 2 devis pour obtenir un comparatif automatique."
						/>
					)}
				</div>
			</div>
		</div>
	);
}
