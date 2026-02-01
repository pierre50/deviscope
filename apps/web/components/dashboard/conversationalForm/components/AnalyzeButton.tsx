"use client";

import { calculateAnalysisCost } from "@deviscope/shared";
import { Crown, Loader2, Rocket, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { UpgradeModal } from "@/components/pricing/UpgradeModal";
import { Button } from "@/components/ui/Buttond";
import { useProject } from "@/context/project/ProjectProvider";
import { useUser } from "@/context/UserContext";
import { cn } from "@/lib/utils";
import { useConversationalForm } from "../context/ConversationalFormProvider";
import { useExpertise } from "../hooks/useExpertise";

interface AnalyzeButtonProps {
	preventStartAnalyze?: () => void;
}

export const AnalyzeButton = ({ preventStartAnalyze }: AnalyzeButtonProps) => {
	const router = useRouter();
	const { analyzeJob, isAnalyzing, canCreateAnalysis } = useProject();
	const { messages, activeGroupId } = useConversationalForm();
	const { profile } = useUser();
	const { handleStartExpertise } = useExpertise();

	// ✅ État pour gérer l'ouverture de la modal d'upgrade
	const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);

	const analysisCost = calculateAnalysisCost(messages, activeGroupId);

	const onFinalClick = async () => {
		// 1. Si pas de profil -> Direction login ou action préventive
		if (!profile) {
			if (typeof preventStartAnalyze === "function") {
				preventStartAnalyze();
			} else {
				router.push("/login");
			}
			return;
		}

		// 2. Si profil mais limite atteinte -> Modal Upgrade
		if (!canCreateAnalysis) {
			setIsUpgradeModalOpen(true);
			return;
		}

		// 3. Sinon -> On lance l'expertise
		await handleStartExpertise();
	};

	const buttonLabel = isAnalyzing
		? `Expertise ${analyzeJob?.progress || 0}%`
		: "Lancer l'expertise";

	return (
		<div className="flex flex-col items-center gap-4 pt-4">
			<Button
				className={cn(
					"relative h-14 px-8 overflow-hidden transition-all duration-200",
					"bg-primary hover:bg-primary/90 text-primary-foreground rounded-[var(--radius)]",
					"shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2)]",
					"active:scale-[0.98]",
					isAnalyzing && "opacity-90",
					!isAnalyzing &&
						!canCreateAnalysis &&
						"bg-amber-600 hover:bg-amber-700 shadow-amber-900/20", // Style "Limite"
				)}
				onClick={onFinalClick}
				disabled={isAnalyzing}
			>
				{isAnalyzing && analyzeJob && analyzeJob.progress > 0 && (
					<div
						className="absolute inset-0 bg-white/20 transition-all duration-500"
						style={{ width: `${analyzeJob.progress}%` }}
					/>
				)}

				<div className="relative z-10 flex items-center gap-4">
					<div className="flex items-center gap-2.5">
						{isAnalyzing ? (
							<Loader2 className="h-5 w-5 animate-spin" />
						) : !canCreateAnalysis ? (
							<Crown className="h-5 w-5 text-amber-200" /> // Couronne si bloqué
						) : (
							<Rocket className="h-5 w-5" />
						)}
						<span className="font-black uppercase tracking-tight text-base">
							{buttonLabel}
						</span>
					</div>

					{!isAnalyzing && (
						<>
							<div className="h-5 w-[1px] bg-primary-foreground/20" />
							<div className="flex flex-col items-start leading-none">
								{profile ? (
									<>
										<span className="text-[10px] font-black uppercase tracking-wider opacity-90">
											{canCreateAnalysis
												? `${analysisCost} CRÉDITS`
												: "LIMITE ATTEINTE"}
										</span>
									</>
								) : (
									<div className="flex flex-col items-start">
										<div className="flex items-center gap-1">
											<span className="text-[10px] font-black uppercase tracking-wider text-yellow-300">
												Offert
											</span>
											<Sparkles className="h-2 w-2 text-yellow-300 fill-yellow-300" />
										</div>
										<span className="text-[7px] font-bold opacity-70 uppercase tracking-tighter">
											Nouveau compte
										</span>
									</div>
								)}
							</div>
						</>
					)}
				</div>
			</Button>

			{/* Aide visuelle contextuelle */}
			<div className="h-4">
				{isAnalyzing ? (
					<p className="text-[10px] text-slate-400 animate-pulse uppercase font-bold tracking-widest">
						Traitement des données en cours
					</p>
				) : !profile ? (
					<p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest flex items-center gap-2">
						<span className="w-1 h-1 rounded-full bg-yellow-400 animate-ping" />
						Inscrivez-vous pour lancer l'analyse gratuitement
					</p>
				) : !canCreateAnalysis ? (
					<p className="text-[10px] text-amber-600 uppercase font-bold tracking-widest flex items-center gap-2">
						Passez Pro pour analyser plus de devis sur ce projet
					</p>
				) : null}
			</div>

			{/* ✅ Modal d'upgrade */}
			<UpgradeModal
				isOpen={isUpgradeModalOpen}
				onClose={() => setIsUpgradeModalOpen(false)}
				reason="limit_reached"
			/>
		</div>
	);
};
