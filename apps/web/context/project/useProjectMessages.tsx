import type { Message } from "@deviscope/shared";
import { useCallback, useState } from "react";
import { apiClient } from "@/lib/api-client";

export const useProjectMessages = (projectId?: string | null) => {
	const [backMessages, setBackMessages] = useState<Message[]>([]);

	const fetchMessages = useCallback(async () => {
		if (!projectId) return;
		const { data } = await apiClient.get(`/projects/${projectId}/messages`);
		const sorted = (data ?? []).sort(
			(a: Message, b: Message) =>
				new Date(a.createdAt ?? 0).getTime() -
				new Date(b.createdAt ?? 0).getTime(),
		);
		setBackMessages(sorted);
	}, [projectId]);

	const createMessage = useCallback(
		async (message: Partial<Message>) => {
			if (!projectId) return;
			const { data } = await apiClient.post(
				`/projects/${projectId}/messages`,
				message,
			);
			setBackMessages((prev) => [...prev, data]);
			return data;
		},
		[projectId],
	);

	const updateMessage = useCallback(
		async (
			messageId: string,
			patch: { content?: string; metadata?: Message["metadata"] },
		) => {
			if (!projectId) return;
			const { data } = await apiClient.patch(
				`/projects/${projectId}/messages/${messageId}`,
				patch,
			);
			setBackMessages((prev) =>
				prev.map((m) => (m.id === messageId ? data : m)),
			);
			return data;
		},
		[projectId],
	);

	const deleteMessage = useCallback(
		async (messageId: string) => {
			if (!projectId) return;
			await apiClient.delete(`/projects/${projectId}/messages/${messageId}`);
			setBackMessages((prev) => prev.filter((m) => m.id !== messageId));
		},
		[projectId],
	);

	return {
		backMessages,
		setBackMessages,
		fetchMessages,
		createMessage,
		updateMessage,
		deleteMessage,
	};
};
