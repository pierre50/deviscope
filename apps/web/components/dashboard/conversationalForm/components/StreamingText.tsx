import { useEffect, useRef, useState } from "react";
import { MarkdownRenderer } from "@/components/ui/MarkdownRenderer";

export const StreamingText = ({ content }: { content: string }) => {
	const [displayed, setDisplayed] = useState("");
	const indexRef = useRef(0);

	useEffect(() => {
		indexRef.current = 0;
		setDisplayed("");

		const speed = 12;
		let timeoutId: ReturnType<typeof setTimeout>;

		const step = () => {
			if (indexRef.current < content.length) {
				indexRef.current++;
				setDisplayed(content.slice(0, indexRef.current));
				timeoutId = setTimeout(step, speed);
			}
		};

		step();

		return () => clearTimeout(timeoutId);
	}, [content]);

	return (
		<div className="relative">
			<MarkdownRenderer content={displayed} />
		</div>
	);
};
