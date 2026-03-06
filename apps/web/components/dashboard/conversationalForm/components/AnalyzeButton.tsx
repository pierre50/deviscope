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

/* ---------- Loading ---------- */
const AnalyzeButtonLoading = ({ label }: { label: string }) => (
	<div className="flex flex-col items-start gap-2 pt-4 w-full px-4 py-2">
		<div className="flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
			<Loader2 className="h-4 w-4 animate-spin text-primary shrink-0" />
			<Typography color="primary" variant="sm">
				{label}
			</Typography>
		</div>
	</div>
);

/* ---------- Error ---------- */
const AnalyzeButtonError = ({ onClick }: { onClick: () => void }) => (
	<div className="flex flex-col items-center gap-2 pt-4 w-full px-4">
		<Button size="lg" variant="outline" leftIcon={RefreshCw} onClick={onClick}>
			Réessayer l'analyse
		</Button>
		<div className="flex items-center justify-center min-h-8 w-full">
			<div className="flex items-center gap-2">
				<Typography variant="sm" className="text-center" color="muted">
					L'analyse a échoué. Veuillez réessayer.
				</Typography>
			</div>
		</div>
	</div>
);

/* ---------- Start ---------- */
const AnalyzeButtonStart = ({
	loading,
	canCreateAnalysis,
	profile,
	onClick,
}: {
	loading: boolean;
	canCreateAnalysis: boolean;
	profile: any;
	onClick: () => void;
}) => (
	<div className="flex flex-col items-center gap-2 pt-4 w-full px-4">
		<Button
			size="lg"
			loading={loading}
			variant="primary"
			leftIcon={!canCreateAnalysis ? Crown : Rocket}
			onClick={onClick}
		>
			Lancer l'expertise
		</Button>
		<div className="flex items-center justify-center min-h-8 w-full">
			<Typography className="text-center" variant="sm" color="muted">
				{!profile
					? "Inscrivez-vous pour votre expertise gratuite"
					: !canCreateAnalysis
						? "Passez Pro pour débloquer les analyses"
						: loading
							? "Lancement de l'analyse..."
							: "Prêt pour l'analyse détaillée"}
			</Typography>
		</div>
	</div>
);

/* ---------- Main ---------- */
interface AnalyzeButtonProps {
	preventStartAnalyze?: PreventStartAnalyzeFn;
}

export const AnalyzeButton = ({ preventStartAnalyze }: AnalyzeButtonProps) => {
	const [loading, setLoading] = useState(false);
	const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
	const router = useRouter();

	const {
		analyzeJob,
		isAnalyzing,
		canCreateAnalysis,
		files,
		updateProject,
		resetJobs,
	} = useProject();
	const { currentStep, setCurrentStep, activeGroupId, messages, isQueueBusy } =
		useConversationalForm();
	const { profile } = useUser();
	const { handleStartExpertise } = useExpertise();

	const statusKey = analyzeJob?.status || "START";
	const isError = currentStep === "ANALYZE_ERROR";
	const isActive = isAnalyzing || isQueueBusy;
	const currentStatusLabel =
		ANALYSIS_STEP_LABELS[statusKey] || "Expertise en cours...";

	const onStartClick = async () => {
		if (!profile) {
			const payload = { currentStep, activeGroupId, messages };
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

	const onRetryClick = async () => {
		resetJobs?.();
		await updateProject({ currentStep: "ANALYZE_CONFIRM" });
		setCurrentStep("ANALYZE_CONFIRM");
		await onStartClick();
	};

	if (isError) {
		return <AnalyzeButtonError onClick={onRetryClick} />;
	}

	if (isActive) {
		return <AnalyzeButtonLoading label={currentStatusLabel} />;
	}

	return (
		<>
			<AnalyzeButtonStart
				loading={loading}
				canCreateAnalysis={canCreateAnalysis}
				profile={profile}
				onClick={onStartClick}
			/>
			<UpgradeModal
				isOpen={isUpgradeModalOpen}
				onClose={() => setIsUpgradeModalOpen(false)}
				reason="limit_reached"
			/>
		</>
	);
};
