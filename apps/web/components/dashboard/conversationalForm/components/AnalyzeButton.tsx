"use client";

import { Crown, Loader2, Rocket, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { UpgradeModal } from "@/components/pricing/UpgradeModal";
import { Button } from "@/components/ui/Button";
import { useProject } from "@/context/project/ProjectProvider";
import { useUser } from "@/context/UserContext";
import { cn } from "@/lib/utils";
import { useExpertise } from "../hooks/useExpertise";

interface AnalyzeButtonProps {
	preventStartAnalyze?: () => void;
}

export const ANALYSIS_STEP_LABELS: Record<string, string> = {
	START: "Initialisation de l'IA...",
	QUOTE_ANALYSIS: "Analyse détaillée du devis...",
	SIRET_CHECK: "Vérification de l'entreprise (SIRET)...",
	FILE_ANALYSIS: "Lecture des documents joints...",
	SIMULATION_GEN: "Calcul de la simulation...",
	DATA_FETCH: "Récupération des données d'expertise...",
	SAVE_ANALYSIS: "Finalisation du rapport...",
	SAVE_COMPARISON: "Sauvegarde de la comparaison...",
	ERROR: "Une erreur est survenue lors de l'analyse.",
};

export const AnalyzeButton = ({ preventStartAnalyze }: AnalyzeButtonProps) => {
	const router = useRouter();
	const { analyzeJob, isAnalyzing, canCreateAnalysis } = useProject();
	const { profile } = useUser();
	const { handleStartExpertise } = useExpertise();
	const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);

	const onFinalClick = async () => {
		if (!profile) {
			preventStartAnalyze ? preventStartAnalyze() : router.push("/login");
			return;
		}
		if (!canCreateAnalysis) {
			setIsUpgradeModalOpen(true);
			return;
		}
		await handleStartExpertise();
	};

	const statusKey = analyzeJob?.status || "START";
	const currentStatusLabel =
		ANALYSIS_STEP_LABELS[statusKey] || "Expertise en cours...";

	return (
		<div className="flex flex-col items-center gap-4 pt-4 w-full px-4 sm:px-0">
			<Button
				className={cn(
					"relative h-14 w-full sm:w-auto px-4 sm:px-8 overflow-hidden transition-all duration-200",
					"bg-primary hover:bg-primary/90 text-primary-foreground rounded-[var(--radius)]",
					"shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2)]",
					"active:scale-[0.98]",
					isAnalyzing && "opacity-90 cursor-wait",
					!isAnalyzing &&
						!canCreateAnalysis &&
						"bg-amber-600 hover:bg-amber-700",
				)}
				onClick={onFinalClick}
				disabled={isAnalyzing}
			>
				{isAnalyzing && (
					<div className="absolute inset-0 bg-white/10 animate-pulse" />
				)}

				<div className="relative z-10 flex items-center justify-center sm:justify-start gap-3 sm:gap-4 w-full">
					{/* Partie Gauche : Icône + Texte Principal */}
					<div className="flex items-center gap-2.5">
						{isAnalyzing ? (
							<Loader2 className="h-5 w-5 animate-spin" />
						) : !canCreateAnalysis ? (
							<Crown className="h-5 w-5 text-amber-200" />
						) : (
							<Rocket className="h-5 w-5" />
						)}
						<span className="font-black uppercase tracking-tight text-sm sm:text-base whitespace-nowrap">
							{isAnalyzing ? "Analyse en cours" : "Lancer l'expertise"}
						</span>
					</div>

					{/* Séparateur et Badge : Cachés ou simplifiés sur mobile */}
					{!isAnalyzing && (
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

			{/* Zone de message dynamique : Texte plus petit sur mobile */}
			<div className="min-h-[16px]">
				{isAnalyzing ? (
					<div className="flex items-center gap-2 animate-in fade-in slide-in-from-bottom-1">
						<span className="flex h-1 w-1 rounded-full bg-blue-500 animate-pulse" />
						<p className="text-[9px] sm:text-[10px] text-blue-600 uppercase font-black tracking-[0.1em] sm:tracking-widest text-center">
							{currentStatusLabel}
						</p>
					</div>
				) : (
					<p className="text-[9px] sm:text-[10px] text-slate-400 uppercase font-bold tracking-widest text-center px-4">
						{!profile
							? "Inscrivez-vous pour votre expertise gratuite"
							: !canCreateAnalysis
								? "Passez Pro pour débloquer les analyses"
								: "Prêt pour l'analyse détaillée"}
					</p>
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
