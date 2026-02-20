import type {
	AddMessageFn,
	AskStepFn,
	HandleNextFn,
	LoopIndexes,
	Message,
	ProjectAnswers,
	ProjectCategory,
	ProjectGroupAnswers,
	StepConfig,
	StepId,
	SyncChatStateFn,
} from "@deviscope/shared";
import { toast } from "sonner";
import { PROJECT_TREE } from "@/config/steps";
import { useUser } from "@/context/UserContext";
import type { ConversationalFormContextType } from "../ConversationalFormContext";

const hasLocationStep = (answers: ProjectAnswers) => {
	return Object.values(answers).some(
		(group: ProjectGroupAnswers) =>
			Object.hasOwn(group, "LOCATION_CHECK") ||
			Object.hasOwn(group, "LOCATION_UPDATE"),
	);
};

type UseChatLogicProps = Pick<
	ConversationalFormContextType,
	| "messages"
	| "currentStep"
	| "answers"
	| "activeGroupId"
	| "path"
	| "loopIndexes"
	| "name"
	| "category"
	| "setMessages"
	| "setCurrentStep"
	| "setAnswers"
	| "setActiveGroupId"
	| "setPath"
	| "setLoopIndexes"
	| "setName"
	| "setCategory"
	| "stepData"
> & {
	syncChatState: SyncChatStateFn;
	projectId?: string;
};

export const useChatLogic = ({
	syncChatState,
	projectId,
	category,
	setCategory,
	currentStep,
	setCurrentStep,
	loopIndexes,
	setLoopIndexes,
	messages,
	setMessages,
	answers,
	setAnswers,
	activeGroupId,
	setActiveGroupId,
	name,
	setName,
	path,
	setPath,
	stepData,
}: UseChatLogicProps) => {
	const { profile } = useUser();

	const resolveNextStep = (
		currentStepId: StepId,
		answers: ProjectAnswers,
		groupAnswers: ProjectGroupAnswers,
		path: StepId[],
		value: any,
		loopIndexes: LoopIndexes,
		nextStep?: StepId,
	): StepId | null => {
		const stepData = PROJECT_TREE[currentStepId];
		if (!stepData) return null;

		if (nextStep === "LOCATION_CHECK") {
			if (!profile) {
				return "LOCATION_UPDATE";
			} else if (hasLocationStep(answers)) {
				return "ANALYZE_CONFIRM";
			}
		}

		if (stepData.loopConfig?.counterValueKey && stepData.loopConfig.loopId) {
			const { counterValueKey, loopId, restartStep } = stepData.loopConfig;
			const totalToReach = Number(groupAnswers[counterValueKey]);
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
						: groupAnswers[cond.sourceStep];
				const normalized = Array.isArray(sourceVal)
					? sourceVal.flat()
					: [sourceVal];
				return normalized.includes(cond.value);
			});
			if (conditionMet) {
				return conditionMet.nextStep;
			}
		}

		if (nextStep) return nextStep;

		const backtrackingPath = [...path].reverse();

		for (const stepId of backtrackingPath) {
			const parentConfig = PROJECT_TREE[stepId];
			if (!parentConfig?.conditionalNextSteps) continue;

			const nextCond = parentConfig.conditionalNextSteps.find((cond) => {
				const sourceValue = groupAnswers[cond.sourceStep];
				if (!sourceValue) return false;

				const isMet = Array.isArray(sourceValue)
					? sourceValue.includes(cond.value)
					: sourceValue === cond.value;

				const alreadyVisited = Object.keys(groupAnswers).some(
					(key) => key === cond.nextStep || key.startsWith(`${cond.nextStep}_`),
				);

				return isMet && !alreadyVisited;
			});

			if (nextCond) return nextCond.nextStep;
		}

		return null;
	};

	const formatQuestion = (
		step: StepConfig,
		{
			groupAnswers,
			loopIndexes: newLoopIndexes,
		}: {
			groupAnswers: ProjectGroupAnswers;
			loopIndexes?: LoopIndexes;
		},
	): string => {
		if (!step.question) return "";

		const loopId = step.loopConfig?.loopId;
		const currentIndex = loopId
			? (newLoopIndexes?.[loopId] ?? loopIndexes[loopId] ?? 0)
			: 0;

		return step.question.replace(/{([\w.]+)}/g, (match, key) => {
			if (key === "n") {
				return (currentIndex + 1).toString();
			}

			if (key.startsWith("profile.")) {
				const profileKey = key.replace("profile.", "");
				return (profile as any)?.[profileKey] ?? match;
			}

			const answerValue = groupAnswers[key];
			if (answerValue && Array.isArray(answerValue) && answerValue.length > 0) {
				return answerValue[currentIndex || 0]?.toString() ?? match;
			}

			return match;
		});
	};

	const askStep: AskStepFn = (
		stepId,
		currentMessages,
		{ answers, loopIndexes, groupId },
	) => {
		const step = PROJECT_TREE[stepId];

		const botMessage: Message = {
			id: crypto.randomUUID(),
			role: "bot",
			groupId,
			removeAfterUse: step.removeAfterUse,
			content: formatQuestion(step, {
				groupAnswers: answers[groupId] ?? {},
				loopIndexes,
			}),
			description: step.description,
			type: "text",
			stepId,
		};
		let newMessages = [...currentMessages, botMessage];

		if (
			step.options &&
			step.options.length > 0 &&
			stepId !== "ANALYZE_CONFIRM"
		) {
			newMessages = [
				...newMessages,
				{
					id: crypto.randomUUID(),
					role: "bot",
					groupId,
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
		const newMessage = {
			id: crypto.randomUUID(),
			groupId: activeGroupId,
			role,
			type,
			content: payload.content,
			options: payload.options,
			fileData: payload.fileData,
			stepId: currentStep,
		};

		const updatedMessages = [...messages, newMessage];
		setMessages(updatedMessages);
		return updatedMessages;
	};

	const handleNext: HandleNextFn = async (nextStep, params = {}) => {
		const { label, value } = params;
		const finalValue = value;
		const cleanMessages = (params?.messages || messages).filter(
			(message) => message.type !== "options" && !message.removeAfterUse,
		);

		let zipCode: string | undefined;
		let newCategory = category;
		if (currentStep === "CATEGORY_SELECTION") {
			newCategory = finalValue as ProjectCategory;
			setCategory(newCategory);
		} else if (currentStep === "LOCATION_CHECK") {
			zipCode = profile?.zipCode;
		} else if (currentStep === "LOCATION_UPDATE") {
			zipCode = value;
		}

		let nextActiveGroupId = activeGroupId;

		if (value === "ANALYZE_DONE") {
			nextActiveGroupId = crypto.randomUUID();
			setActiveGroupId(nextActiveGroupId);
		}

		const safeGroupId = nextActiveGroupId ?? "default_session";

		let newName: string = name ?? "";
		if (stepData.addToTitle) {
			const option = stepData.options?.find((opt) => opt.value === value);
			const nameValue: string =
				option?.tag ?? option?.label ?? value?.toString() ?? "";
			if (nameValue) {
				newName = !newName ? nameValue : `${newName} ${nameValue}`;
			}
			setName(newName);
		}

		const userMsg =
			label && !params.hideInChat
				? {
						id: crypto.randomUUID(),
						role: "user" as const,
						stepId: currentStep,
						content: label,
						groupId: safeGroupId,
						fromOptions: params.fromOptions,
						type: "text" as const,
					}
				: null;

		const messagesAfterUser = userMsg
			? [...cleanMessages, userMsg]
			: cleanMessages;

		const newAnswers = { ...answers };
		if (!newAnswers[safeGroupId]) {
			newAnswers[safeGroupId] = {};
		}

		const currentGroupAnswers = newAnswers[safeGroupId];
		let newLoopIndexes = { ...loopIndexes };

		if (value !== undefined && value !== null) {
			const existing = currentGroupAnswers[currentStep] || [];
			const currentArray = Array.isArray(existing) ? existing : [existing];
			const incomingValues = Array.isArray(value) ? value : [value];

			currentGroupAnswers[currentStep] = Array.from(
				new Set([...currentArray, ...incomingValues]),
			);
		}

		let targetStep = resolveNextStep(
			currentStep,
			answers,
			currentGroupAnswers,
			path,
			value,
			loopIndexes,
			nextStep,
		);

		if (stepData.loopConfig?.counterValueKey) {
			const { counterValueKey, loopId } = stepData.loopConfig;

			const rawCounter = currentGroupAnswers[counterValueKey];
			const total = Number(rawCounter ?? 0);
			const current = loopIndexes[loopId] || 0;

			if (current + 1 < total) {
				newLoopIndexes = { ...loopIndexes, [loopId]: current + 1 };
				setLoopIndexes(newLoopIndexes);
			}
		}

		if (!targetStep) {
			targetStep = "ANALYZE_CONFIRM";
		}

		const finalMessages = askStep(targetStep, messagesAfterUser, {
			answers: newAnswers,
			loopIndexes: newLoopIndexes,
			groupId: safeGroupId,
		});

		const newPath = [...path, targetStep];
		setAnswers(newAnswers);
		setPath(newPath);
		setCurrentStep(targetStep);

		try {
			const options = {
				category: newCategory,
				zipCode,
				stepId: targetStep,
				name: newName,
				answers: newAnswers,
				messages: finalMessages,
				path: newPath,
				activeGroupId: safeGroupId,
				loopIndexes: newLoopIndexes,
			};
			await syncChatState(options);
		} catch (e) {
			const errorMsg = !projectId
				? "Impossible de créer le projet. Vérifiez votre connexion."
				: "Erreur de synchronisation des données.";

			toast.error(errorMsg);
			console.error("Erreur synchro:", e);
		}
	};

	return {
		askStep,
		addMessage,
		handleNext,
	};
};
