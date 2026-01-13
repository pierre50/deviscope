import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PROJECT_TREE, type StepId } from "@/config/steps";
import { useProjects } from "@/context/ProjectContext";
import { useUser } from "@/context/UserContext";
import { apiClient } from "@/lib/api-client";
import type {
	AddMessageFn,
	AddMessagePayload,
	Message,
	ProjectAnswers,
} from "@/types/project";

interface UseChatLogicProps {
	messages: Message[];
	setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
	currentStep: StepId;
	setCurrentStep: React.Dispatch<React.SetStateAction<StepId>>;
	answers: ProjectAnswers;
	setAnswers: React.Dispatch<React.SetStateAction<ProjectAnswers>>;
	projectId?: string;
	syncChatState: (
		step: StepId,
		currentAnswers: ProjectAnswers,
		currentMessages: Message[],
	) => Promise<void>;
}

export const useChatLogic = ({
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

	const askStep = (stepId: StepId, currentMessages: Message[]) => {
		const step = PROJECT_TREE[stepId];

		const botMessage: Message = {
			id: crypto.randomUUID(),
			role: "bot",
			content: step.question,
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

	const handleNext = async (
		nextStep: StepId,
		label?: string,
		value?: string,
		showInChat: boolean = true,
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
		if (value) {
			const existing = newAnswers[currentStep];
			newAnswers[currentStep] = Array.isArray(existing)
				? [...existing, value]
				: [value];
		}

		const finalMessages = askStep(nextStep, messagesAfterUser);

		setAnswers(newAnswers);
		setCurrentStep(nextStep);

		try {
			if (scope === "profile") {
				if (
					nextStep === "START" &&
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
				if (!projectId) {
					const response = await apiClient.post("/projects", {
						category: value || "Général",
						chatState: {
							currentStep: nextStep,
							answers: projectAnswers,
							messages: projectMessages,
						},
					});
					const newProject = response.data.data || response.data;
					router.push(`/projects/${newProject.id}`);
					await refreshProjects();
				} else {
					await syncChatState(nextStep, projectAnswers, projectMessages);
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
