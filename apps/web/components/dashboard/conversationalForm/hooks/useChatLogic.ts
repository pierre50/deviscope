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
import { apiClient } from "@/lib/api-client";

interface UseChatLogicProps {
	setIsScraping: React.Dispatch<React.SetStateAction<boolean>>;
	category: ProjectCategory;
	setCategory: React.Dispatch<React.SetStateAction<ProjectCategory>>;
	activeGroupId: string;
	setActiveGroupId: React.Dispatch<React.SetStateAction<string>>;
	name: string;
	setName: React.Dispatch<React.SetStateAction<string>>;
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
	setIsScraping,
	category,
	setCategory,
	setActiveGroupId,
	activeGroupId,
	setName,
	name,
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
	const { profile } = useUser();

	const stepData = PROJECT_TREE[currentStep] || {
		inputMode: "mixed",
		allowedFileTypes: "all",
		question: "",
	};
	const inputMode = stepData.inputMode || "none";
	const allowedFile = stepData.allowedFileTypes || "all";

	const resolveNextStep = (
		currentStepId: StepId,
		groupAnswers: ProjectGroupAnswers,
		path: StepId[],
		value: any,
		loopIndexes: LoopIndexes,
		nextStep?: StepId,
	): StepId | null => {
		const stepData = PROJECT_TREE[currentStepId];
		if (!stepData) return null;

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
			stepId !== "ANALYSE_CONFIRM"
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
		setMessages((prev) => [
			...prev,
			{
				id: crypto.randomUUID(),
				groupId: activeGroupId,
				role,
				type,
				content: payload.content,
				options: payload.options,
				fileData: payload.fileData,
				stepId: currentStep,
			},
		]);
	};

	const sendMessage = async (text: string) => {
		// 1. On affiche toujours le message utilisateur immédiatement
		addMessage("user", { content: text });

		/*
		 MUST BE IMPROVED NOT REALLY SATISFIYNG
		 const urlRegex = /(https?:\/\/[^\s]+)/g;
		const foundUrl = text.match(urlRegex)?.[0];
		if (foundUrl) {
			setIsScraping(true);
			try {
				// APPEL BACKEND : On oublie pas le groupId
				const { data: response } = await apiClient.post(
					`/projects/${projectId}/scrape`,
					{
						url: foundUrl,
						groupId: activeGroupId, // Crucial pour ta table project_scrapings
					},
				);

				// On récupère la data renvoyée par ton nouveau service (qui est en snake_case en DB mais peut être transformée)
				const scrap = response.data;

				addMessage("bot", {
					content: `J'ai bien récupéré les infos pour : **${scrap.title}**. J'ai analysé les ${scrap.images?.length || 0} photos pour l'expertise.`,
				});

				// Stockage dans les answers (on garde la structure metadata)
				setAnswers((prev) => ({
					...prev,
					[activeGroupId]: {
						...prev[activeGroupId],
						[`${currentStep}_metadata`]: scrap,
						[currentStep]: text,
					},
				}));
			} catch (error) {
				console.error("Erreur scraping:", error);
				addMessage("bot", {
					content:
						"Je n'ai pas pu extraire les données du lien automatiquement, mais pas de souci, on continue !",
				});

				// On enregistre quand même le texte brut pour ne pas perdre l'URL
				updateAnswers(text);
			} finally {
				setIsScraping(false);
				// On passe à la suite après le scrap (succès ou échec)
				if (!stepData.actionLabel && stepData.nextStep) {
					handleNext(stepData.nextStep, undefined, text);
				}
			}
			return; // On sort pour éviter de relancer la logique hors-URL
		}*/

		// LOGIQUE HORS-URL (Message classique)
		updateAnswers(text);
		if (!stepData.actionLabel && stepData.nextStep) {
			handleNext(stepData.nextStep, undefined, text);
		}
	};

	// Petite fonction helper pour éviter la répétition du setAnswers complexe
	const updateAnswers = (text: string) => {
		setAnswers((prev) => {
			const currentGroupAnswers = prev[activeGroupId] || {};
			const existing = currentGroupAnswers[currentStep] || [];
			const currentArray = Array.isArray(existing) ? existing : [existing];

			return {
				...prev,
				[activeGroupId]: {
					...currentGroupAnswers,
					[currentStep]: [...currentArray, text],
				},
			};
		});
	};

	const handleNext: HandleNextFn = async (
		nextStep,
		label,
		value,
		params = {},
	) => {
		let finalValue = value;
		const cleanMessages = messages.filter((m) => m.type !== "options");

		let newCategory = category;
		if (currentStep === "CATEGORY_SELECTION") {
			newCategory = finalValue as ProjectCategory;
			setCategory(newCategory);
		}
		if (currentStep === "LOCATION_CHECK") {
			finalValue = profile?.zipCode;
		}

		let nextActiveGroupId = activeGroupId;

		const SIMULATION_CATEGORIES = ["GLOBAL_COLLECT"];

		if (
			nextStep &&
			["DEVIS_START", ...SIMULATION_CATEGORIES].includes(nextStep)
		) {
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
			const incomingValues = Array.isArray(finalValue)
				? finalValue
				: [finalValue];

			currentGroupAnswers[currentStep] = Array.from(
				new Set([...currentArray, ...incomingValues]),
			);
		}

		let targetStep = resolveNextStep(
			currentStep,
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
			targetStep = "ANALYSE_CONFIRM";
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

	const isStepValid = () => {
		const currentAnswer = answers?.[activeGroupId]?.[currentStep];

		if (!currentAnswer) {
			return false;
		}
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
		if (currentStep === "ANALYSE_CONFIRM") {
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
