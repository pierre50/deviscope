import type { Message } from "@deviscope/shared";
import { useCallback, useRef } from "react";

export const useMessageQueue = (
	setMessages: React.Dispatch<React.SetStateAction<Message[]>>,
) => {
	const queueRef = useRef<Message[]>([]);
	const isStreamingRef = useRef(false);

	const processQueue = useCallback(() => {
		if (isStreamingRef.current || !queueRef.current.length) return;

		const next = queueRef.current.shift()!;
		isStreamingRef.current = true;

		setMessages((prev) => [...prev, { ...next, isStreaming: true }]);
	}, [setMessages]);

	const enqueue = useCallback(
		(messages: Message[]) => {
			queueRef.current.push(...messages);
			processQueue();
		},
		[processQueue],
	);

	const onStreamComplete = useCallback(() => {
		setMessages((prev) =>
			prev.map((m, i) =>
				i === prev.length - 1 ? { ...m, isStreaming: false } : m,
			),
		);
		isStreamingRef.current = false;
		processQueue();
	}, [setMessages, processQueue]);

	const resetQueue = useCallback(() => {
		queueRef.current = [];
		isStreamingRef.current = false;
	}, []);

	return { enqueue, onStreamComplete, resetQueue };
};
