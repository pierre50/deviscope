import { useEffect, useRef, useState } from "react";
import { MarkdownRenderer } from "@/components/ui/MarkdownRenderer";
import { useProject } from "@/context/project/ProjectProvider";

export const StreamingText = ({
	content,
	isLast,
}: {
	content: string;
	isLast: boolean;
}) => {
	const { isAnalyzing, analyzeJob } = useProject();
	const [displayed, setDisplayed] = useState("");
	const [isDone, setIsDone] = useState(false);
	const indexRef = useRef(0);
	const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

	const isError = (analyzeJob?.status || "START") === "ERROR";
	// Doit s'arrêter si : plus dernier message, analyse terminée, ou erreur
	const shouldStop = !isLast || !isAnalyzing || isError;

	// Typewriter au montage / changement de content
	useEffect(() => {
		indexRef.current = 0;
		setDisplayed("");
		setIsDone(false);

		intervalRef.current = setInterval(() => {
			if (indexRef.current >= content.length) {
				clearInterval(intervalRef.current!);
				setIsDone(true);
				return;
			}
			setDisplayed(content.slice(0, ++indexRef.current));
		}, 40);

		return () => {
			if (intervalRef.current) clearInterval(intervalRef.current);
		};
	}, [content]);

	// Accélère x10 quand shouldStop — transition douce au lieu de coupure brutale
	useEffect(() => {
		if (isDone || !shouldStop) return;

		if (intervalRef.current) clearInterval(intervalRef.current);
		intervalRef.current = setInterval(() => {
			if (indexRef.current >= content.length) {
				clearInterval(intervalRef.current!);
				setIsDone(true);
				return;
			}
			setDisplayed(content.slice(0, ++indexRef.current));
		}, 4);

		return () => {
			if (intervalRef.current) clearInterval(intervalRef.current);
		};
	}, [shouldStop, content, isDone]);

	return (
		<div className="relative">
			<MarkdownRenderer content={displayed} />
		</div>
	);
};
