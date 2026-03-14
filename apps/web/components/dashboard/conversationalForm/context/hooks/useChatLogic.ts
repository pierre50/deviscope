import type {
	AddMessageFn,
	AskStepFn,
	HandleNextFn,
	Message,
	StepConfig,
	StepId,
	SyncChatStateFn,
} from "@deviscope/shared";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { PROJECT_TREE } from "@/config";
import { useProject } from "@/context/project/ProjectProvider";
import { useUser } from "@/context/UserContext";
import type { ConversationalFormContextType } from "../ConversationalFormContext";

type UseChatLogicProps = Pick<
	ConversationalFormContextType,
	| "currentStep"
	| "activeGroupId"
	| "setMessages"
	| "setCurrentStep"
	| "setActiveGroupId"
> & {
	syncChatState: SyncChatStateFn;
	projectId?: string;
	messagesRef: React.MutableRefObject<Message[]>;
};

export const useChatLogic = ({
	syncChatState,
	projectId,
	currentStep,
	setCurrentStep,
	messagesRef,
	setMessages,
	activeGroupId,
	setActiveGroupId,
}: UseChatLogicProps) => {
	const { profile } = useUser();
	const { createMessage, project } = useProject();

	const activeGroupIdRef = useRef(activeGroupId);
	const currentStepRef = useRef(currentStep);

	useEffect(() => {
		activeGroupIdRef.current = activeGroupId;
	}, [activeGroupId]);

	useEffect(() => {
		currentStepRef.current = currentStep;
	}, [currentStep]);

	const resolveNextStep = (
		currentStepId: StepId,
		messages: Message[],
		nextStep?: StepId,
	): StepId | null => {
		const stepData = PROJECT_TREE[currentStepId];
		if (!stepData) return null;

		const uniqueGroupIds = [...new Set(messages.map((obj) => obj.groupId))];

		if (nextStep === "LOCATION_CHECK") {
			if ((!profile || !profile.zipCode) && !project?.zipCode) {
				return "LOCATION_UPDATE";
			} else if (uniqueGroupIds.length > 1) {
				return "ANALYZE_CONFIRM";
			}
		}

		return nextStep || null;
	};

	const formatQuestion = (step: StepConfig): string => {
		if (!step.question) return "";

		return step.question.replace(
			/{([\w.]+)}/g,
			(match, key: string): string => {
				if (key.startsWith("profile.")) {
					const profileKey = key.replace("profile.", "");
					const value = (profile as unknown as Record<string, unknown>)?.[
						profileKey
					];
					return typeof value === "string" ? value : match;
				}

				return match;
			},
		);
	};

	const askStep: AskStepFn = (stepId, currentMessages, { groupId }) => {
		const step = PROJECT_TREE[stepId];

		const botMessage: Message = {
			id: crypto.randomUUID(),
			role: "bot",
			groupId,
			createdAt: new Date().toISOString(),
			removeAfterUse: step.removeAfterUse,
			content: formatQuestion(step),
			description: step.description,
			type: "text",
			stepId,
		};

		if (profile) {
			createMessage(botMessage);
		}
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
		const currentMessages = messagesRef.current;

		const currentActiveGroupId = activeGroupIdRef.current;
		const currentStepId = currentStepRef.current;

		const newMessage = {
			id: crypto.randomUUID(),
			createdAt: new Date().toISOString(),
			groupId: currentActiveGroupId,
			role,
			type,
			stepId: currentStepId,
			...payload,
		};

		const updatedMessages = [...currentMessages, newMessage];
		setMessages(updatedMessages);

		if (profile) {
			createMessage(newMessage);
		}
		return updatedMessages;
	};

	const handleNext: HandleNextFn = async (nextStep) => {
		const currentMessages = messagesRef.current;
		const currentActiveGroupId = activeGroupIdRef.current;
		const currentStepId = currentStepRef.current;

		const cleanMessages = currentMessages.filter(
			(message) => message.type !== "options" && !message.removeAfterUse,
		);

		let nextActiveGroupId = currentActiveGroupId;

		if (nextStep === "ANALYZE_DONE") {
			nextActiveGroupId = crypto.randomUUID();
			setActiveGroupId(nextActiveGroupId);
		}

		const safeGroupId = nextActiveGroupId ?? "default_session";

		let targetStep = resolveNextStep(currentStepId, cleanMessages, nextStep);

		if (!targetStep) {
			targetStep = "ANALYZE_CONFIRM";
		}

		askStep(targetStep, cleanMessages, {
			groupId: safeGroupId,
		});

		setCurrentStep(targetStep);

		try {
			const options = {
				stepId: targetStep,
				activeGroupId: safeGroupId,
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
