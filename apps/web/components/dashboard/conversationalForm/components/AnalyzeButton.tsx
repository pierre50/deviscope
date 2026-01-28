"use client";

import { Loader2, Rocket } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useProject } from "@/context/project/ProjectProvider";
import { useUser } from "@/context/UserContext";
import { useExpertise } from "../hooks/useExpertise";

export const AnalyzeButton = () => {
	const router = useRouter();
	const { analyzeJob, isAnalyzing } = useProject();

	const { profile } = useUser();

	const { handleStartExpertise } = useExpertise();

	const onFinalClick = async () => {
		if (!profile) {
			/*if (preventStartAnalyze) {
				preventStartAnalyze();
			}*/
			router.push("/login");
		} else {
			await handleStartExpertise();
		}
	};

	return (
		<div className="flex flex-col items-center gap-4 pt-4">
			<Button
				className="relative bg-primary hover:scale-105 transition-all text-white px-8 py-6 rounded-md shadow-lg disabled:opacity-100 overflow-hidden"
				onClick={onFinalClick}
				disabled={isAnalyzing}
			>
				{/* Arrière-plan de progression (Layer inférieur) */}
				{isAnalyzing && analyzeJob && analyzeJob.progress > 0 && (
					<div
						className="absolute inset-0 bg-white/20 transition-all duration-300 ease-out text-left"
						style={{ width: `${analyzeJob.progress}%` }}
					/>
				)}

				{/* Contenu du bouton (Layer supérieur) */}
				<div className="relative z-10 flex items-center justify-center">
					{isAnalyzing ? (
						<>
							<Loader2 className="h-5 w-5 animate-spin mr-3" />
							<span>
								{analyzeJob && analyzeJob.progress > 0
									? `Analyse ${analyzeJob.progress}%`
									: "Analyse technique..."}
							</span>
						</>
					) : (
						<>
							<Rocket className="h-5 w-5 mr-2" />
							Lancer l'expertise IA
						</>
					)}
				</div>
			</Button>

			{/* Message d'état optionnel sous le bouton */}
			{isAnalyzing && (
				<p className="text-[10px] text-slate-400 animate-pulse uppercase font-bold tracking-widest">
					Traitement des données en cours
				</p>
			)}
		</div>
	);
};
