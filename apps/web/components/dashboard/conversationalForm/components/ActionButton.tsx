"use client";

import { useMemo } from "react";
import { Button } from "@/components/ui/Button";
import { useProject } from "@/context/project/ProjectProvider";
import { useConversationalForm } from "../context/ConversationalFormProvider";

export const ActionButton = () => {
	const { analyzeJob } = useProject();
	const { stepData, messages, activeGroupId, currentStep, handleNext } =
		useConversationalForm();

	const isStepValid = useMemo(() => {
		const currentAnswer = messages.filter(
			(message) =>
				message.stepId === currentStep &&
				message.groupId === activeGroupId &&
				message.role === "user",
		);

		if (stepData.isOptional) {
			return true;
		}
		if (!currentAnswer) {
			return false;
		}

		switch (stepData.inputMode) {
			case "text-only":
			case "file-only":
			case "mixed":
				return currentAnswer && currentAnswer.length > 0;

			default:
				return true;
		}
	}, [activeGroupId, stepData, messages, currentStep, stepData.inputMode]);

	return (
		<div className="px-6 py-2 border-t bg-white flex justify-end">
			<Button
				disabled={!isStepValid || !!analyzeJob}
				onClick={async () => {
					if (stepData.nextStep) {
						handleNext(stepData.nextStep, {
							label: stepData.actionLabel,
							hideInChat: true,
						});
					}
				}}
			>
				{stepData.actionLabel}
			</Button>
		</div>
	);
};
