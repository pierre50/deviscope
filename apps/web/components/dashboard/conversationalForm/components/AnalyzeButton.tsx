"use client";

import { calculateAnalysisCost } from "@deviscope/shared";
import { Loader2, Rocket, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { useProject } from "@/context/project/ProjectProvider";
import { useUser } from "@/context/UserContext";
import { cn } from "@/lib/utils";
import { useConversationalForm } from "../context/ConversationalFormProvider";
import { useExpertise } from "../hooks/useExpertise";

export const AnalyzeButton = () => {
	const router = useRouter();
	const { analyzeJob, isAnalyzing } = useProject();
	const { messages, activeGroupId } = useConversationalForm();
	const { profile } = useUser();
	const { handleStartExpertise } = useExpertise();

	const analysisCost = calculateAnalysisCost(messages, activeGroupId);

	const onFinalClick = async () => {
		if (!profile) {
			// On redirige vers login, mais avec un paramètre pour revenir ici
			// Ton AuthGuard ou ta page Login devra gérer le redirect
			const currentPath = window.location.pathname;
			router.push(
				`/login?next=${encodeURIComponent(currentPath)}&action=analyze`,
			);
		} else {
			await handleStartExpertise();
		}
	};

	// Label dynamique pour le bouton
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
				)}
				onClick={onFinalClick}
				disabled={isAnalyzing}
			>
				{/* Progress Bar (Voile blanc interne) */}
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
						) : (
							<Rocket className="h-5 w-5" />
						)}
						<span className="font-black uppercase tracking-tight text-base">
							{buttonLabel}
						</span>
					</div>

					{/* Section de droite (Coût ou Offre) */}
					{!isAnalyzing && (
						<>
							<div className="h-5 w-[1px] bg-primary-foreground/20" />

							<div className="flex flex-col items-start leading-none">
								{profile ? (
									<>
										<span className="text-[10px] font-black uppercase tracking-wider opacity-90">
											{analysisCost} CRÉDITS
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
				) : null}
			</div>
		</div>
	);
};
