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
		<div className="flex flex-col items-center gap-4 pt-4">
			<Button
				className={cn(
					"relative h-14 px-8 overflow-hidden transition-all duration-200",
					"bg-primary hover:bg-primary/90 text-primary-foreground rounded-[var(--radius)]",
					"shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2)]",
					"active:scale-[0.98]",
					isAnalyzing && "opacity-90 cursor-wait",
					!isAnalyzing &&
						!canCreateAnalysis &&
						"bg-amber-600 hover:bg-amber-700 shadow-amber-900/20",
				)}
				onClick={onFinalClick}
				disabled={isAnalyzing}
			>
				{/* Animation de pulse pendant l'analyse au lieu de la barre de % */}
				{isAnalyzing && (
					<div className="absolute inset-0 bg-white/10 animate-pulse" />
				)}

				<div className="relative z-10 flex items-center gap-4">
					<div className="flex items-center gap-2.5">
						{isAnalyzing ? (
							<Loader2 className="h-5 w-5 animate-spin" />
						) : !canCreateAnalysis ? (
							<Crown className="h-5 w-5 text-amber-200" />
						) : (
							<Rocket className="h-5 w-5" />
						)}
						<span className="font-black uppercase tracking-tight text-base">
							{isAnalyzing ? "Analyse en cours" : "Lancer l'expertise"}
						</span>
					</div>

					{!isAnalyzing && (
						<>
							<div className="h-5 w-[1px] bg-primary-foreground/20" />
							<div className="flex flex-col items-start leading-none">
								{profile ? (
									<span className="text-[10px] font-black uppercase tracking-wider opacity-90">
										{canCreateAnalysis ? "ANALYSE SMART AI" : "LIMITE ATTEINTE"}
									</span>
								) : (
									<div className="flex flex-col items-start">
										<div className="flex items-center gap-1">
											<span className="text-[10px] font-black uppercase tracking-wider text-yellow-300">
												Gratuit
											</span>
											<Sparkles className="h-2 w-2 text-yellow-300 fill-yellow-300" />
										</div>
										<span className="text-[7px] font-bold opacity-70 uppercase tracking-tighter text-left">
											Premier devis
										</span>
									</div>
								)}
							</div>
						</>
					)}
				</div>
			</Button>

			{/* Zone de message dynamique */}
			<div className="h-4">
				{isAnalyzing ? (
					<div className="flex items-center gap-2 animate-in fade-in slide-in-from-bottom-1 duration-300">
						<span className="flex h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse" />
						<p className="text-[10px] text-blue-600 uppercase font-black tracking-widest">
							{currentStatusLabel}
						</p>
					</div>
				) : !profile ? (
					<p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest flex items-center gap-2">
						<span className="w-1 h-1 rounded-full bg-yellow-400 animate-ping" />
						Inscrivez-vous pour votre première expertise gratuite
					</p>
				) : !canCreateAnalysis ? (
					<p className="text-[10px] text-amber-600 uppercase font-bold tracking-widest flex items-center gap-2">
						Passez à l'offre Pro pour débloquer les analyses
					</p>
				) : (
					<p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">
						Prêt pour l'analyse détaillée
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
