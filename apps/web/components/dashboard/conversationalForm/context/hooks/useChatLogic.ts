import type {
	AddMessageFn,
	AskStepFn,
	HandleNextFn,
	Message,
	ProjectCategory,
	StepConfig,
	StepId,
	SyncChatStateFn,
} from "@deviscope/shared";
import { toast } from "sonner";
import { PROJECT_TREE } from "@/config";
import { useUser } from "@/context/UserContext";
import type { ConversationalFormContextType } from "../ConversationalFormContext";

type UseChatLogicProps = Pick<
	ConversationalFormContextType,
	| "messages"
	| "currentStep"
	| "activeGroupId"
	| "name"
	| "category"
	| "setMessages"
	| "setCurrentStep"
	| "setActiveGroupId"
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
	messages,
	setMessages,
	activeGroupId,
	setActiveGroupId,
	name,
}: UseChatLogicProps) => {
	const { profile } = useUser();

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
			removeAfterUse: step.removeAfterUse,
			content: formatQuestion(step),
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
		const { label, value, name: updatedName } = params;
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

		if (nextStep === "ANALYZE_DONE") {
			nextActiveGroupId = crypto.randomUUID();
			setActiveGroupId(nextActiveGroupId);
		}

		const safeGroupId = nextActiveGroupId ?? "default_session";

		const newName: string = updatedName ?? name ?? "";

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

		let targetStep = resolveNextStep(currentStep, messagesAfterUser, nextStep);

		if (!targetStep) {
			targetStep = "ANALYZE_CONFIRM";
		}

		const finalMessages = askStep(targetStep, messagesAfterUser, {
			groupId: safeGroupId,
		});

		setCurrentStep(targetStep);

		try {
			const options = {
				category: newCategory,
				zipCode,
				stepId: targetStep,
				name: newName,
				messages: finalMessages,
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
