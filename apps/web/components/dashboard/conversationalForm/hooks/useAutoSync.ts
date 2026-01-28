import { useEffect, useRef } from "react";
import { useProject } from "@/context/project/ProjectProvider";
import { useUser } from "@/context/UserContext";
import { useConversationalForm } from "../context/ConversationalFormProvider";

export const useAutoSync = () => {
	const { profile } = useUser();

	const { isAnalyzing, project } = useProject();
	const {
		category,
		currentStep,
		loopIndexes,
		messages,
		answers,
		activeGroupId,
		path,
		syncChatState,
	} = useConversationalForm();

	const isFirstRender = useRef(true);

	// biome-ignore lint/correctness/useExhaustiveDependencies: do not use profile to avoid early saves
	useEffect(() => {
		if (profile && (!project?.id || isAnalyzing)) {
			return;
		}
		if (isFirstRender.current) {
			isFirstRender.current = false;
			return;
		}

		const timer = setTimeout(() => {
			const lastMessage = messages[messages.length - 1];
			if (lastMessage?.role !== "user") {
				return;
			}

			syncChatState({
				category,
				stepId: currentStep,
				activeGroupId,
				answers,
				messages,
				path,
				loopIndexes,
			});
		}, 2000);

		return () => clearTimeout(timer);
	}, [
		messages,
		answers,
		currentStep,
		isAnalyzing,
		syncChatState,
		loopIndexes,
		path,
	]);
};
