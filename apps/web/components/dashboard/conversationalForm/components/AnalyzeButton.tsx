"use client";

import type { PreventStartAnalyzeFn } from "@deviscope/shared";
import { AlertCircle, Crown, Loader2, RefreshCw, Rocket } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { UpgradeModal } from "@/components/pricing/UpgradeModal";
import { Button } from "@/components/ui/Button";
import { Typography } from "@/components/ui/Typography";
import { useProject } from "@/context/project/ProjectProvider";
import { useUser } from "@/context/UserContext";
import { useConversationalForm } from "../context/ConversationalFormProvider";
import { useExpertise } from "../hooks/useExpertise";

interface AnalyzeButtonProps {
	preventStartAnalyze?: PreventStartAnalyzeFn;
}

export const ANALYSIS_STEP_LABELS: Record<string, string> = {
	LEGAL_CHECK: "Vérification de l'entreprise et de sa santé légale...",
	FINAL_VERDICT: "Génération du score final et verdict...",
	START: "Initialisation de l'IA...",
	QUOTE_ANALYSIS: "Analyse détaillée du devis...",
	FILE_ANALYSIS: "Lecture des documents joints...",
	SIMULATION_GEN: "Calcul de la simulation...",
	DATA_FETCH: "Récupération des données d'expertise...",
	SAVE_ANALYSIS: "Finalisation du rapport...",
	SAVE_COMPARISON: "Sauvegarde de la comparaison...",
	SIMULATION_ANALYSIS: "Analyse des données fournies...",
	START_COMPARISON: "Comparaison des analyses...",
	ERROR: "Une erreur est survenue lors de l'analyse.",
};

export const AnalyzeButton = ({ preventStartAnalyze }: AnalyzeButtonProps) => {
	const [loading, setLoading] = useState(false);
	const router = useRouter();
	const { analyzeJob, isAnalyzing, canCreateAnalysis, files, resetJobs } =
		useProject();

	const {
		currentStep,
		answers,
		path,
		loopIndexes,
		activeGroupId,
		messages,
		category,
		name,
	} = useConversationalForm();
	const { profile } = useUser();
	const { handleStartExpertise } = useExpertise();
	const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);

	const statusKey = analyzeJob?.status || "START";
	const isError = statusKey === "ERROR";
	const currentStatusLabel =
		ANALYSIS_STEP_LABELS[statusKey] || "Expertise en cours...";

	const onFinalClick = async () => {
		if (isError && resetJobs) {
			resetJobs();
		}
		if (!profile) {
			const chatState = {
				currentStep,
				answers,
				path,
				loopIndexes,
				activeGroupId,
				messages: messages.filter((message) => message.type !== "options"),
			};
			const payload = {
				category,
				name: name && name.charAt(0).toUpperCase() + name.slice(1),
				chatState,
			};
			preventStartAnalyze
				? preventStartAnalyze(payload, files)
				: router.push("/login");
			return;
		}
		if (!canCreateAnalysis) {
			setIsUpgradeModalOpen(true);
			return;
		}
		setLoading(true);
		await handleStartExpertise();
		setLoading(false);
	};

	/* ---------- État analyse en cours ---------- */
	if (isAnalyzing && !isError) {
		return (
			<div className="flex flex-col items-start gap-2 pt-4 w-full px-4 py-2">
				<div className="flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
					<Loader2 className="h-4 w-4 animate-spin text-primary shrink-0" />
					<Typography color="primary" variant="xs">
						{currentStatusLabel}
					</Typography>
				</div>
			</div>
		);
	}

	/* ---------- État normal / erreur ---------- */
	return (
		<div className="flex flex-col items-center gap-2 pt-4 w-full px-4">
			<Button
				size="lg"
				loading={loading}
				variant={
					isError && !loading
						? "destructive"
						: canCreateAnalysis
							? "default"
							: "secondary"
				}
				leftIcon={isError ? RefreshCw : !canCreateAnalysis ? Crown : Rocket}
				onClick={onFinalClick}
			>
				{isError && !loading ? "Réessayer l'analyse" : "Lancer l'expertise"}
			</Button>

			<div className="flex items-center justify-center min-h-[32px] w-full">
				{isError && !loading ? (
					<div className="flex items-center gap-2">
						<AlertCircle className="h-3 w-3 text-destructive" />
						<Typography variant="xs" className="text-center" color="muted">
							L'analyse a échoué. Veuillez réessayer.
						</Typography>
					</div>
				) : (
					<Typography className="text-center" variant="xs" color="muted">
						{!profile
							? "Inscrivez-vous pour votre expertise gratuite"
							: !canCreateAnalysis
								? "Passez Pro pour débloquer les analyses"
								: loading
									? "Lancement de l'analyse..."
									: "Prêt pour l'analyse détaillée"}
					</Typography>
				)}
			</div>

			<UpgradeModal
				isOpen={isUpgradeModalOpen}
				onClose={() => setIsUpgradeModalOpen(false)}
				reason="limit_reached"
			/>
		</div>
	);
};
