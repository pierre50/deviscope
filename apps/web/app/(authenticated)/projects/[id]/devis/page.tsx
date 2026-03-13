"use client";

import {
	isComparison,
	isQuotaExhausted,
	isQuoteAnalysis,
	STORAGE_KEYS,
} from "@deviscope/shared";
import { FileText, TrendingUp } from "lucide-react";
import { useEffect, useRef } from "react";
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
	const { analyses, files, project, refreshAnalyses, refreshJobs } =
		useProject();
	const { openAnalysis } = useUI();
	const { plan, profile } = useUser();
	const launchedRef = useRef(false);

	const quotaExhausted = isQuotaExhausted(
		plan.limits,
		profile?.analysesRemaining ?? 0,
	);

	useEffect(() => {
		if (!project?.id || launchedRef.current || quotaExhausted) return;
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

		launchedRef.current = true;
		localStorage.removeItem(STORAGE_KEYS.TEMP_DEVIS_FILE_IDS);

		apiClient
			.post(`/projects/${project.id}/bulk-analyze-from-files`, { fileIds })
			.then(() => Promise.all([refreshAnalyses(), refreshJobs()]))
			.catch(() => toast.error("Erreur lors du lancement de l'analyse."));
	}, [project?.id, refreshAnalyses, refreshJobs, quotaExhausted]);

	const quoteAnalyses = analyses.filter(isQuoteAnalysis);
	const comparison = analyses.find(isComparison);

	return (
		<div className="max-w-7xl mx-auto">
			<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
				<div className="lg:col-span-2 space-y-4">
					<BulkUploader />

					{quoteAnalyses.length === 0 ? (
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

								return (
									<DevisAnalyzeCard
										key={qa.id}
										qa={qa}
										sourceFile={sourceFile}
										onOpen={() => openAnalysis(qa)}
									/>
								);
							})}
						</div>
					)}
				</div>

				<div className="space-y-3">
					<Typography variant="h3">Comparaison</Typography>
					{comparison ? (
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
