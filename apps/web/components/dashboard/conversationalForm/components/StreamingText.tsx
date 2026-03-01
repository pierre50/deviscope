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
	const statusKey = analyzeJob?.status || "START";
	const isError = statusKey === "ERROR";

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

	useEffect(() => {
		if ((!isAnalyzing || isError) && !isDone) {
			if (intervalRef.current) clearInterval(intervalRef.current);
			setDisplayed(content);
			setIsDone(true);
		}
	}, [isAnalyzing, content, isError, isDone]);

	useEffect(() => {
		if (!isLast) {
			if (intervalRef.current) clearInterval(intervalRef.current);
			setDisplayed(content);
			setIsDone(true);
		}
	}, [isLast, content]);

	return (
		<div className="relative">
			<MarkdownRenderer content={displayed} />
		</div>
	);
};
