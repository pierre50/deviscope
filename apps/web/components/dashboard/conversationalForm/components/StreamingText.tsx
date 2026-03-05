import { useEffect, useRef, useState } from "react";
import { MarkdownRenderer } from "@/components/ui/MarkdownRenderer";
import { useConversationalForm } from "../context/ConversationalFormProvider";

export const StreamingText = ({
	content,
	isStreaming,
}: {
	content: string;
	isStreaming?: boolean;
}) => {
	const { onStreamComplete } = useConversationalForm();
	const [displayed, setDisplayed] = useState(isStreaming ? "" : content);
	const indexRef = useRef(isStreaming ? 0 : content.length);
	const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	const onStreamCompleteRef = useRef(onStreamComplete);

	useEffect(() => {
		onStreamCompleteRef.current = onStreamComplete;
	}, [onStreamComplete]);

	useEffect(() => {
		if (!isStreaming) {
			setDisplayed(content);
			return;
		}

		indexRef.current = 0;
		setDisplayed("");

		const speed = 30;

		const step = () => {
			if (indexRef.current < content.length) {
				const nextSpace = content.indexOf(" ", indexRef.current);
				const chunk =
					nextSpace === -1 || nextSpace - indexRef.current > 3
						? indexRef.current + 3
						: nextSpace + 1;
				indexRef.current = Math.min(chunk, content.length);
				setDisplayed(content.slice(0, indexRef.current));
				timeoutRef.current = setTimeout(step, speed);
			} else {
				onStreamCompleteRef.current();
			}
		};

		step();

		return () => {
			if (timeoutRef.current) clearTimeout(timeoutRef.current);
		};
	}, [content, isStreaming]);

	return (
		<div className="relative">
			<MarkdownRenderer content={displayed} />
		</div>
	);
};
