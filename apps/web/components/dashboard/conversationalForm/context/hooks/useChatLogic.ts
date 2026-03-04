import type {
	AddMessageFn,
	AskStepFn,
	HandleNextFn,
	Message,
	StepConfig,
	StepId,
	SyncChatStateFn,
} from "@deviscope/shared";
import { toast } from "sonner";
import { PROJECT_TREE } from "@/config";
import { useProject } from "@/context/project/ProjectProvider";
import { useUser } from "@/context/UserContext";
import type { ConversationalFormContextType } from "../ConversationalFormContext";

type UseChatLogicProps = Pick<
	ConversationalFormContextType,
	| "messages"
	| "currentStep"
	| "activeGroupId"
	| "setMessages"
	| "setCurrentStep"
	| "setActiveGroupId"
> & {
	syncChatState: SyncChatStateFn;
	projectId?: string;
};

export const useChatLogic = ({
	syncChatState,
	projectId,
	currentStep,
	setCurrentStep,
	messages,
	setMessages,
	activeGroupId,
	setActiveGroupId,
}: UseChatLogicProps) => {
	const { profile } = useUser();
	const { createMessage } = useProject();

	const resolveNextStep = (
		currentStepId: StepId,
		messages: Message[],
		nextStep?: StepId,
	): StepId | null => {
		const stepData = PROJECT_TREE[currentStepId];
		if (!stepData) return null;

		const uniqueGroupIds = [...new Set(messages.map((obj) => obj.groupId))];

		if (nextStep === "LOCATION_CHECK") {
			if (!profile) {
				return "LOCATION_UPDATE";
			} else if (uniqueGroupIds.length > 1) {
				return "ANALYZE_CONFIRM";
			}
		}

		return nextStep || null;
	};

	const formatQuestion = (step: StepConfig): string => {
		if (!step.question) return "";

		return step.question.replace(/{([\w.]+)}/g, (match, key) => {
			if (key.startsWith("profile.")) {
				const profileKey = key.replace("profile.", "");
				return (profile as any)?.[profileKey] ?? match;
			}

			return match;
		});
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
		const newMessage = {
			id: crypto.randomUUID(),
			createdAt: new Date().toISOString(),
			groupId: activeGroupId,
			role,
			type,
			stepId: currentStep,
			...payload,
		};

		const updatedMessages = [...messages, newMessage];
		setMessages(updatedMessages);

		if (profile) {
			createMessage(newMessage);
		}
		return updatedMessages;
	};

	const handleNext: HandleNextFn = async (nextStep, params = {}) => {
		const cleanMessages = (params?.messages || messages).filter(
			(message) => message.type !== "options" && !message.removeAfterUse,
		);

		let nextActiveGroupId = activeGroupId;

		if (nextStep === "ANALYZE_DONE") {
			nextActiveGroupId = crypto.randomUUID();
			setActiveGroupId(nextActiveGroupId);
		}

		const safeGroupId = nextActiveGroupId ?? "default_session";

		let targetStep = resolveNextStep(currentStep, cleanMessages, nextStep);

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
