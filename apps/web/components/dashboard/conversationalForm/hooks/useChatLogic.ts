import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PROJECT_TREE, type StepId } from "@/config/steps";
import { useProjects } from "@/context/ProjectContext";
import { useUser } from "@/context/UserContext";
import { apiClient } from "@/lib/api-client";
import type {
	AddMessageFn,
	AskStepFn,
	HandleNextFn,
	LoopIndexes,
	Message,
	ProjectAnswers,
	SyncChatStateFn,
} from "@/types/project";
import type { StepConfig } from "@/types/steps";

interface UseChatLogicProps {
	loopIndexes: LoopIndexes;
	setLoopIndexes: React.Dispatch<React.SetStateAction<LoopIndexes>>;
	path: StepId[];
	setPath: React.Dispatch<React.SetStateAction<StepId[]>>;
	messages: Message[];
	setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
	currentStep: StepId;
	setCurrentStep: React.Dispatch<React.SetStateAction<StepId>>;
	answers: ProjectAnswers;
	setAnswers: React.Dispatch<React.SetStateAction<ProjectAnswers>>;
	projectId?: string;
	syncChatState: SyncChatStateFn;
}

export const useChatLogic = ({
	loopIndexes,
	setLoopIndexes,
	path,
	setPath,
	messages,
	setMessages,
	currentStep,
	setCurrentStep,
	syncChatState,
	answers,
	setAnswers,
	projectId,
}: UseChatLogicProps) => {
	const router = useRouter();
	const { refreshProfile } = useUser();
	const { refreshProjects } = useProjects();
	const stepData = PROJECT_TREE[currentStep] || {
		inputMode: "mixed",
		allowedFileTypes: "all",
		question: "",
	};
	const inputMode = stepData.inputMode || "none";
	const allowedFile = stepData.allowedFileTypes || "all";

	const resolveNextStep = (
		currentStepId: StepId,
		newAnswers: ProjectAnswers,
		path: StepId[],
		value: any,
		loopIndexes: LoopIndexes,
		nextStep?: StepId,
	): StepId | null => {
		const stepData = PROJECT_TREE[currentStepId];
		if (!stepData) return null;

		if (stepData.loopConfig?.counterValueKey && stepData.loopConfig.loopId) {
			const { counterValueKey, loopId, restartStep } = stepData.loopConfig;
			const totalToReach = Number(newAnswers[counterValueKey]);
			const currentIndex = loopIndexes[loopId] || 0;

			if (currentIndex + 1 < totalToReach) {
				return restartStep || null;
			}
		}

		if (stepData.conditionalNextSteps) {
			const conditionMet = stepData.conditionalNextSteps.find((cond) => {
				const sourceVal =
					cond.sourceStep === currentStepId
						? value
						: newAnswers[cond.sourceStep];
				const normalized = Array.isArray(sourceVal)
					? sourceVal.flat()
					: [sourceVal];
				return normalized.includes(cond.value);
			});
			if (conditionMet) return conditionMet.nextStep;
		}

		if (nextStep) return nextStep;

		const backtrackingPath = [...path]
			.reverse()
			.filter((id) => (PROJECT_TREE[id]?.scope ?? "project") !== "profile");

		for (const stepId of backtrackingPath) {
			const parentConfig = PROJECT_TREE[stepId];
			if (!parentConfig?.conditionalNextSteps) continue;

			const nextCond = parentConfig.conditionalNextSteps.find((cond) => {
				const sourceValue = newAnswers[cond.sourceStep];
				if (!sourceValue) return false;

				const isMet = Array.isArray(sourceValue)
					? sourceValue.includes(cond.value)
					: sourceValue === cond.value;

				const alreadyVisited = Object.keys(newAnswers).some(
					(key) => key === cond.nextStep || key.startsWith(`${cond.nextStep}_`),
				);

				return isMet && !alreadyVisited;
			});

			if (nextCond) return nextCond.nextStep;
		}

		return null;
	};

	const formatQuestion = (step: StepConfig, indexes?: LoopIndexes): string => {
		if (!step.question) return "";

		const loopId = step.loopConfig?.loopId;
		const currentIndex = loopId
			? (indexes?.[loopId] ?? loopIndexes[loopId] ?? 0)
			: 0;

		const replacementValue = (currentIndex + 1).toString();
		return step.question.replace(/{n}/g, replacementValue);
	};
	const askStep: AskStepFn = (stepId, currentMessages, indexes) => {
		const step = PROJECT_TREE[stepId];

		const botMessage: Message = {
			id: crypto.randomUUID(),
			role: "bot",
			content: formatQuestion(step, indexes),
			type: "text",
			stepId,
		};
		let newMessages = [...currentMessages, botMessage];

		if (step.options && step.options.length > 0 && stepId !== "FINAL_CONFIRM") {
			newMessages = [
				...newMessages,
				{
					id: crypto.randomUUID(),
					role: "bot",
					options: step.options,
					type: "options",
					stepId,
				},
			];
		}

		setMessages(newMessages);
		return newMessages;
	};

	const addMessage: AddMessageFn = (role, payload, type = "text") => {
		setMessages((prev) => [
			...prev,
			{
				id: crypto.randomUUID(),
				role,
				type,
				content: payload.content,
				options: payload.options,
				fileData: payload.fileData,
				stepId: currentStep,
			},
		]);
	};

	const sendMessage = (text: string) => {
		if (!stepData.actionLabel && stepData.nextStep) {
			handleNext(stepData.nextStep, text, text);
		} else {
			addMessage("user", { content: text });
			setAnswers((prev) => {
				const existing = prev[currentStep] || [];
				return {
					...prev,
					[currentStep]: [
						...(Array.isArray(existing) ? existing : [existing]),
						text,
					],
				};
			});
		}
	};

	const handleNext: HandleNextFn = async (
		nextStep,
		label,
		value,
		showInChat = true,
	) => {
		const scope = stepData?.scope ?? "project";
		const cleanMessages = messages.filter((m) => m.type !== "options");

		const userMsg =
			label && showInChat
				? {
						id: crypto.randomUUID(),
						role: "user" as const,
						stepId: currentStep,
						content: label,
						type: "text" as const,
					}
				: null;
		const messagesAfterUser = userMsg
			? [...cleanMessages, userMsg]
			: cleanMessages;

		const newAnswers = { ...answers };
		let newLoopIndexes = { ...loopIndexes };

		if (value) {
			const existing = newAnswers[currentStep] || [];
			const currentArray = Array.isArray(existing) ? existing : [existing];
			const incomingValues = Array.isArray(value) ? value : [value];

			newAnswers[currentStep] = Array.from(
				new Set([...currentArray, ...incomingValues]),
			);
		}

		let targetStep = resolveNextStep(
			currentStep,
			newAnswers,
			path,
			value,
			loopIndexes,
			nextStep,
		);

		if (stepData.loopConfig?.counterValueKey) {
			const { counterValueKey, loopId } = stepData.loopConfig;
			const total = Number(newAnswers[counterValueKey]);
			const current = loopIndexes[loopId] || 0;

			if (current + 1 < total) {
				newLoopIndexes = { ...loopIndexes, [loopId]: current + 1 };
				setLoopIndexes(newLoopIndexes);
			}
		}

		if (!targetStep) {
			targetStep = "FINAL_CONFIRM";
		}

		const finalMessages = askStep(
			targetStep,
			messagesAfterUser,
			newLoopIndexes,
		);

		const newPath = [...path, targetStep];
		setAnswers(newAnswers);
		setPath(newPath);
		setCurrentStep(targetStep);

		try {
			if (scope === "profile") {
				if (
					targetStep === "START" &&
					newAnswers["ASK_FIRSTNAME"] &&
					newAnswers["ASK_LASTNAME"]
				) {
					await apiClient.patch("/profiles/me", {
						firstName: newAnswers["ASK_FIRSTNAME"].join(","),
						lastName: newAnswers["ASK_LASTNAME"].join(","),
					});
					await refreshProfile();
				}
			} else if (scope === "project") {
				const projectAnswers = Object.keys(newAnswers).reduce<ProjectAnswers>(
					(acc, stepId) => {
						const step = stepId as StepId;
						const answerValue = newAnswers[step];

						if (PROJECT_TREE[step]?.scope !== "profile" && answerValue) {
							acc[step as keyof ProjectAnswers] = answerValue;
						}
						return acc;
					},
					{} as ProjectAnswers,
				);
				const projectMessages = finalMessages.filter((message) => {
					if (message.type === "options") {
						return false;
					}
					const messageStepId = message.stepId as StepId;
					const messageScope = PROJECT_TREE[messageStepId]?.scope ?? "project";
					return messageScope !== "profile";
				});
				const projectPath = newPath.filter((stepId) => {
					const messageScope = PROJECT_TREE[stepId]?.scope ?? "project";
					return messageScope !== "profile";
				});
				if (!projectId) {
					const response = await apiClient.post("/projects", {
						category: value || "Général",
						chatState: {
							currentStep: targetStep,
							answers: projectAnswers,
							path: projectPath,
							messages: projectMessages,
						},
					});
					const newProject = response.data.data || response.data;
					router.push(`/projects/${newProject.id}`);
					await refreshProjects();
				} else {
					await syncChatState(
						targetStep,
						projectAnswers,
						projectMessages,
						projectPath,
						newLoopIndexes,
					);
				}
			}
		} catch (e) {
			const errorMsg = !projectId
				? "Impossible de créer le projet. Vérifiez votre connexion."
				: "Erreur de synchronisation des données.";

			toast.error(errorMsg);
			console.error("Erreur synchro:", e);
		}
	};

	const isStepValid = () => {
		const currentAnswer = answers[currentStep];

		if (stepData.isOptional) {
			return true;
		}

		switch (inputMode) {
			case "text-only":
			case "file-only":
			case "mixed":
				return currentAnswer && currentAnswer.length > 0;

			default:
				return true;
		}
	};

	const getPlaceholder = () => {
		if (currentStep === "FINAL_CONFIRM") {
			return "Prêt pour l'expertise...";
		}

		const fileTypeLabel =
			allowedFile === "images"
				? "une photo"
				: allowedFile === "pdfs"
					? "un PDF"
					: "un document";

		switch (inputMode) {
			case "file-only":
				return `Cliquez sur le trombone pour joindre ${fileTypeLabel}...`;
			case "text-only":
				return "Écrivez votre message ici...";
			case "mixed":
				return `Écrivez un message ou joignez ${fileTypeLabel}...`;
			case "none":
			default:
				return "Sélectionnez une option ci-dessus...";
		}
	};

	return {
		askStep,
		addMessage,
		sendMessage,
		handleNext,
		isStepValid,
		getPlaceholder,
		stepData,
		inputMode,
		allowedFile,
	};
};
