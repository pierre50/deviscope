"use client";

import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { useProject } from "@/context/project/ProjectProvider";
import { useConversationalForm } from "../context/ConversationalFormProvider";

export const ActionButton = () => {
	const { analyzeJob } = useProject();
	const { stepData, answers, activeGroupId, currentStep, handleNext } =
		useConversationalForm();

	const isStepValid = useMemo(() => {
		const currentAnswer = answers?.[activeGroupId]?.[currentStep];

		if (!currentAnswer) {
			return false;
		}
		if (stepData.isOptional) {
			return true;
		}

		switch (stepData.inputMode) {
			case "text-only":
			case "file-only":
			case "mixed":
				return currentAnswer && currentAnswer.length > 0;

			default:
				return true;
		}
	}, [activeGroupId, stepData, answers, currentStep, stepData.inputMode]);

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
					} else {
						console.warn("Not next step founded");
						// TODO: handle that
						/*handleNext(
											stepData.nextStep,
											stepData.actionLabel,
											undefined,
											false,
										);*/
					}
				}}
				className="bg-primary rounded-xl"
			>
				{stepData.actionLabel}
			</Button>
		</div>
	);
};
