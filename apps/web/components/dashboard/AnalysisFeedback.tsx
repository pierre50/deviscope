"use client";

import confetti from "canvas-confetti";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Typography } from "@/components/ui/Typography";
import { useProject } from "@/context/project/ProjectProvider";

interface AnalysisFeedbackProps {
	analysisId: string;
	initialRating?: 0 | 1 | null;
}

export function AnalysisFeedback({
	analysisId,
	initialRating = null,
}: AnalysisFeedbackProps) {
	const { submitFeedback } = useProject();
	const [rating, setRating] = useState<0 | 1 | null>(initialRating);

	if (rating !== null) return null;

	const handleFeedback = async (value: 0 | 1) => {
		setRating(value);
		toast.success("Merci pour votre retour !");
		if (value === 1) {
			confetti({
				particleCount: 60,
				spread: 50,
				origin: { y: 0.8 },
				ticks: 80,
			});
		}
		try {
			await submitFeedback(analysisId, value);
		} catch {
			setRating(null);
			toast.error("Une erreur est survenue");
		}
	};

	return (
		<div className="flex items-center justify-center gap-4 py-4 border-t border-slate-100">
			<Typography variant="sm" color="muted">
				Cette estimation vous a-t-elle semblé réaliste ?
			</Typography>
			<Button
				variant="outline"
				size="sm"
				leftIcon={ThumbsUp}
				onClick={() => handleFeedback(1)}
			>
				Oui
			</Button>
			<Button
				variant="outline"
				size="sm"
				leftIcon={ThumbsDown}
				onClick={() => handleFeedback(0)}
			>
				Non
			</Button>
		</div>
	);
}
