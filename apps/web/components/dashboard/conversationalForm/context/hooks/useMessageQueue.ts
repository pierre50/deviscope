import type { Message } from "@deviscope/shared";
import { useCallback, useRef, useState } from "react";

export const useMessageQueue = (
	setMessages: (messages: Message[]) => void,
	messagesRef: React.MutableRefObject<Message[]>,
	initialMessages?: Message[],
) => {
	const queueRef = useRef<Message[]>([]);
	const isStreamingRef = useRef(false);
	const onQueueEmptyRef = useRef<(() => void) | null>(null);
	const enqueuedIdsRef = useRef<Set<string>>(
		new Set(initialMessages?.map((m) => m.id).filter(Boolean) ?? []),
	);
	const jobCompletedRef = useRef(false);
	const [isQueueBusy, setIsQueueBusy] = useState(false);

	const onQueueDrained = useCallback(() => {
		setIsQueueBusy(false);
		jobCompletedRef.current = false;
		if (onQueueEmptyRef.current) {
			const cb = onQueueEmptyRef.current;
			onQueueEmptyRef.current = null;
			cb();
		}
	}, []);

	const processQueue = useCallback(() => {
		if (isStreamingRef.current || !queueRef.current.length) return;

		const next = queueRef.current.shift()!;

		if (jobCompletedRef.current) {
			// Pas d'animation — affiche directement
			setMessages([...messagesRef.current, { ...next, isStreaming: false }]);

			if (!queueRef.current.length) {
				onQueueDrained();
			} else {
				processQueue();
			}
		} else {
			isStreamingRef.current = true;
			setMessages([...messagesRef.current, { ...next, isStreaming: true }]);
		}
	}, [setMessages, messagesRef, onQueueDrained]);

	const enqueue = useCallback(
		(messages: Message[]) => {
			const deduped = messages.filter((m) => {
				if (enqueuedIdsRef.current.has(m.id)) return false;
				enqueuedIdsRef.current.add(m.id);
				return true;
			});
			if (!deduped.length) return;
			setIsQueueBusy(true);
			queueRef.current.push(...deduped);
			processQueue();
		},
		[processQueue],
	);

	const onStreamComplete = useCallback(() => {
		const updated = messagesRef.current.map((m, i) =>
			i === messagesRef.current.length - 1 ? { ...m, isStreaming: false } : m,
		);
		setMessages(updated);
		isStreamingRef.current = false;

		if (!queueRef.current.length) {
			onQueueDrained();
		} else {
			processQueue();
		}
	}, [setMessages, messagesRef, processQueue, onQueueDrained]);

	const markJobCompleted = useCallback(() => {
		if (isStreamingRef.current || queueRef.current.length > 0) {
			jobCompletedRef.current = true;
		}
	}, []);

	const waitForQueue = useCallback((): Promise<void> => {
		if (!isStreamingRef.current && !queueRef.current.length) {
			return Promise.resolve();
		}
		return new Promise((resolve) => {
			onQueueEmptyRef.current = resolve;
		});
	}, []);

	const resetQueue = useCallback(() => {
		queueRef.current = [];
		isStreamingRef.current = false;
		onQueueEmptyRef.current = null;
		enqueuedIdsRef.current = new Set();
		jobCompletedRef.current = false;
		setIsQueueBusy(false);
	}, []);

	return {
		enqueue,
		onStreamComplete,
		resetQueue,
		waitForQueue,
		isQueueBusy,
		markJobCompleted,
	};
};
