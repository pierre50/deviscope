import { useEffect } from "react";
import { useConversationalForm } from "../context/ConversationalFormProvider";

export const useInitChat = () => {
	const {
		answers,
		currentStep,
		messages,
		setMessages,
		activeGroupId,
		stepData,
		askStep,
	} = useConversationalForm();

	// biome-ignore lint/correctness/useExhaustiveDependencies: onmounted init step
	useEffect(() => {
		const initChat = () => {
			if (messages.length === 0) {
				askStep(currentStep, [], { answers, groupId: activeGroupId });
				return;
			}

			const hasOptionsInConfig =
				stepData?.options && stepData.options.length > 0;

			const lastMessage = messages[messages.length - 1];
			const hasOptionsInMessages = lastMessage?.type === "options";

			if (
				hasOptionsInConfig &&
				!hasOptionsInMessages &&
				currentStep !== "ANALYSE_CONFIRM"
			) {
				setMessages((prev) => [
					...prev.filter((m) => m.type !== "options"),
					{
						id: crypto.randomUUID(),
						role: "bot" as const,
						options: stepData.options,
						type: "options" as const,
						stepId: currentStep,
						groupId: activeGroupId,
					},
				]);
			}
		};
		const timer = setTimeout(initChat, 100);
		return () => clearTimeout(timer);
	}, [activeGroupId]);
};
