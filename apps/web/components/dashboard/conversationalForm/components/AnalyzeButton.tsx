"use client";

import type { PreventStartAnalyzeFn } from "@deviscope/shared";
import { AlertCircle, Crown, Loader2, RefreshCw, Rocket } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { UpgradeModal } from "@/components/pricing/UpgradeModal";
import { Button } from "@/components/ui/Button";
import { Typography } from "@/components/ui/Typography";
import { useProject } from "@/context/project/ProjectProvider";
import { useUser } from "@/context/UserContext";
import { cn } from "@/lib/utils";
import { useConversationalForm } from "../context/ConversationalFormProvider";
import { useExpertise } from "../hooks/useExpertise";

interface AnalyzeButtonProps {
	preventStartAnalyze?: PreventStartAnalyzeFn;
}

export const ANALYSIS_STEP_LABELS: Record<string, string> = {
	TECHNICAL_ANALYSIS: "Analyse technique et tarifaire...",
	SIRET_CHECK: "Vérification du SIRET et de l'entreprise...",
	BODACC_CHECK: "Vérification de la santé légale (BODACC)...",
	FINAL_VERDICT: "Génération du score final et verdict...",
	START: "Initialisation de l'IA...",
	QUOTE_ANALYSIS: "Analyse détaillée du devis...",
	FILE_ANALYSIS: "Lecture des documents joints...",
	SIMULATION_GEN: "Calcul de la simulation...",
	DATA_FETCH: "Récupération des données d'expertise...",
	SAVE_ANALYSIS: "Finalisation du rapport...",
	SAVE_COMPARISON: "Sauvegarde de la comparaison...",
	ERROR: "Une erreur est survenue lors de l'analyse.",
};

export const AnalyzeButton = ({ preventStartAnalyze }: AnalyzeButtonProps) => {
	const router = useRouter();
	const {
		analyzeJob,
		project,
		isAnalyzing,
		files,
		canCreateAnalysis,
		resetJobs,
	} = useProject();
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
		await handleStartExpertise();
	};

	return (
		<div className="flex flex-col items-center gap-4 pt-4 w-full px-4 sm:px-0">
			<Button
				className={cn(
					"relative h-14 w-full sm:w-auto px-4 sm:px-8 overflow-hidden transition-all duration-200",
					"bg-primary hover:bg-primary/90 text-primary-foreground rounded-[var(--radius)]",
					"shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2)]",
					"active:scale-[0.98]",
					// Si analyse en cours (hors erreur), on montre l'état wait
					isAnalyzing && !isError && "opacity-90 cursor-wait",
					// Style spécifique si Erreur
					isError && "bg-destructive hover:bg-rose-700 shadow-rose-900/20",
					// Style si limite atteinte
					!isAnalyzing &&
						!canCreateAnalysis &&
						"bg-amber-600 hover:bg-amber-700",
				)}
				onClick={onFinalClick}
				// On ne désactive le bouton que si on analyse VRAIMENT (pas en erreur)
				disabled={isAnalyzing && !isError}
			>
				{isAnalyzing && !isError && (
					<div className="absolute inset-0 bg-white/10 animate-pulse" />
				)}

				<div className="relative z-10 flex items-center justify-center sm:justify-start gap-3 sm:gap-4 w-full">
					<div className="flex items-center gap-2.5">
						{isError ? (
							<RefreshCw className="h-5 w-5 animate-in spin-in-90 duration-500" />
						) : isAnalyzing ? (
							<Loader2 className="h-5 w-5 animate-spin" />
						) : !canCreateAnalysis ? (
							<Crown className="h-5 w-5 text-amber-200" />
						) : (
							<Rocket className="h-5 w-5" />
						)}

						<span className="font-black uppercase tracking-tight text-sm sm:text-base whitespace-nowrap">
							{isError
								? "Réessayer l'analyse"
								: isAnalyzing
									? "Analyse en cours"
									: "Lancer l'expertise"}
						</span>
					</div>

					{!isAnalyzing && !isError && (
						<>
							<div className="h-5 w-[1px] bg-primary-foreground/20 hidden sm:block" />
							<div className="hidden sm:flex flex-col items-start leading-none">
								{profile ? (
									<span className="text-[10px] font-black uppercase tracking-wider opacity-90">
										{canCreateAnalysis ? "SMART AI" : "LIMITE"}
									</span>
								) : (
									<div className="flex flex-col items-start">
										<div className="flex items-center gap-1">
											<span className="text-[10px] font-black uppercase tracking-wider text-yellow-300">
												Gratuit
											</span>
										</div>
									</div>
								)}
							</div>
						</>
					)}
				</div>
			</Button>

			{/* Zone de message dynamique */}
			<div className="min-h-[16px]">
				{isError ? (
					<div className="flex items-center gap-2 text-destructive animate-in fade-in slide-in-from-top-1">
						<AlertCircle className="h-3 w-3" />
						<Typography variant="xs" className="text-center">
							L'analyse a échoué. Veuillez réessayer.
						</Typography>
					</div>
				) : isAnalyzing ? (
					<div className="flex items-center gap-2 animate-in fade-in slide-in-from-bottom-1">
						<span className="flex h-1 w-1 rounded-full bg-primary animate-pulse" />
						<Typography color="primary" variant="xs" className="text-center">
							{currentStatusLabel}
						</Typography>
					</div>
				) : (
					<Typography className="text-center" variant="xs" color="muted">
						{!profile
							? "Inscrivez-vous pour votre expertise gratuite"
							: !canCreateAnalysis
								? "Passez Pro pour débloquer les analyses"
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
