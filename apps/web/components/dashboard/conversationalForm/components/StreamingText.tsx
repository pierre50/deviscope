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

	useEffect(() => {
		if (!isStreaming) {
			setDisplayed(content);
			return;
		}

		indexRef.current = 0;
		setDisplayed("");

		const speed = 12;

		const step = () => {
			if (indexRef.current < content.length) {
				indexRef.current++;
				setDisplayed(content.slice(0, indexRef.current));
				timeoutRef.current = setTimeout(step, speed);
			} else {
				onStreamComplete();
			}
		};

		step();

		return () => {
			if (timeoutRef.current) clearTimeout(timeoutRef.current);
		};
	}, [content, isStreaming, onStreamComplete]);

	return (
		<div className="relative">
			<MarkdownRenderer content={displayed} />
		</div>
	);
};
