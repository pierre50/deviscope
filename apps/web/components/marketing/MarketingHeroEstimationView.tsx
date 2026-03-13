"use client";

import { type Message, type ProjectFile } from "@deviscope/shared";
import { ArrowLeftIcon } from "lucide-react";
import { ConversationalForm } from "@/components/dashboard/conversationalForm/ConversationalForm";
import { Button } from "@/components/ui/Button";

interface Props {
	onBack: () => void;
	preventStartAnalyze: (projectToCreate: any, files: ProjectFile[]) => Promise<void>;
}

export function MarketingHeroEstimationView({ onBack, preventStartAnalyze }: Props) {
	return (
		<div className="w-full max-w-4xl animate-in fade-in zoom-in-95 duration-700 delay-200 space-y-3">
			<div className="relative bg-white/90 backdrop-blur-sm rounded-4xl shadow-[0_20px_50px_rgba(0,0,0,0.1),0_10px_15px_rgba(0,0,0,0.05)] border border-white/50 overflow-hidden">
				<ConversationalForm
					className="h-130 border-0"
					preventStartAnalyze={preventStartAnalyze}
				/>
			</div>
			<div className="flex justify-center">
				<Button
					leftIcon={ArrowLeftIcon}
					variant="link"
					className="text-muted-foreground text-sm"
					onClick={onBack}
				>
					Retour
				</Button>
			</div>
		</div>
	);
}
