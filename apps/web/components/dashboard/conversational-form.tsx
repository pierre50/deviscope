"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { PROJECT_TREE, type StepId } from "@/config/steps";
import { useProjects } from "@/context/ProjectContext";
import { useUser } from "@/context/UserContext";
import { apiClient } from "@/lib/api-client";
import { quickScanFile } from "@/lib/scan";
import { ChatInput } from "./chat-input";
import { ChatMessages } from "./chat-messages";

interface ConversationalFormProps {
	projectId?: string;
	initialData?: {
		chat_state: {
			currentStep: StepId;
			messages: any[];
			answers: any;
		};
	};
}

export const ConversationalForm = ({
	projectId,
	initialData,
}: ConversationalFormProps) => {
	const isFirstRender = useRef(true);
	const router = useRouter();
	const { profile, refreshProfile } = useUser();

	const { refreshProjects } = useProjects();

	const [messages, setMessages] = useState<
		{
			role: "bot" | "user";
			content?: string;
			options?: any[];
			fileData?: {
				name: string;
				type: string;
				size: number;
				url?: string;
			};
			type?: "text" | "options" | "file";
			stepId?: StepId;
		}[]
	>(initialData?.chat_state.messages || []);

	const [currentStep, setCurrentStep] = useState<StepId>(
		initialData?.chat_state.currentStep || profile?.first_name
			? "START"
			: "ASK_FIRSTNAME",
	);
	const [isAnalyzing, setIsAnalyzing] = useState(false);
	const [answers, setAnswers] = useState<Record<string, any>>(
		initialData?.chat_state.answers || {},
	);
	const [uploadedFiles, setUploadedFiles] = useState<
		{
			file: File;
			id: string;
			uploadedAt: Date;
			status: "pending" | "analyzed";
		}[]
	>([]);

	const stepData = PROJECT_TREE[currentStep] || {
		inputMode: "mixed",
		allowedFileTypes: "all",
		question: "",
	};
	const inputMode = stepData.inputMode || "none";
	const allowedFile = stepData.allowedFileTypes || "all";

	const askStep = (stepId: StepId, currentMessages: any[]) => {
		const step = PROJECT_TREE[stepId];

		const botMessage = {
			role: "bot" as const,
			content: step.question,
			type: "text" as const,
			stepId,
		};
		let newMessages = [...currentMessages, botMessage];

		if (step.options && step.options.length > 0 && stepId !== "FINAL_CONFIRM") {
			newMessages = [
				...newMessages,
				{
					role: "bot" as const,
					options: step.options,
					type: "options" as const,
					stepId,
				},
			];
		}

		// On met à jour le state local
		setMessages(newMessages);

		return newMessages; // On retourne la liste complète pour la synchro
	};

	const syncChatState = async (
		step: StepId,
		currentAnswers: any,
		currentMessages: any[],
	) => {
		if (!projectId) {
			return;
		}

		try {
			const chatState = {
				currentStep: step,
				answers: currentAnswers,
				messages: currentMessages.filter((m) => m.type !== "options"),
			};

			await apiClient.patch(`/projects/${projectId}`, {
				chat_state: chatState,
			});
			refreshProjects();
			console.log("✅ Projet synchronisé");
		} catch (err) {
			console.error("❌ Erreur synchro", err);
		}
	};

	const handleStartExpertise = async () => {
		setIsAnalyzing(true);

		const selectedCategory = answers["START"];
		const filesToAnalyze = uploadedFiles.filter((f) => f.status === "pending");

		const projectPayload = {
			category: selectedCategory,
			details: Object.entries(answers).reduce(
				(acc, [step, val]) => {
					acc[step] = Array.isArray(val) ? val.join(" | ") : val;
					return acc;
				},
				{} as Record<string, string>,
			),
			newFiles: filesToAnalyze.map((f) => ({
				name: f.file.name,
				date: f.uploadedAt.toISOString(),
			})),
			allFilesCount: uploadedFiles.length,
			userNotes: Object.entries(answers)
				.filter(([key]) => key.includes("DETAIL") || key.includes("ANALYZE"))
				.flatMap(([_, val]) => val),
			timestamp: new Date().toISOString(),
		};

		console.log("🚀 Lancement de l'analyse IA...");

		try {
			const response = await apiClient.post(
				`/projects/${projectId}/analyze`,
				projectPayload,
			);
			const aiData = response.data;

			setUploadedFiles((prev) =>
				prev.map((f) => ({ ...f, status: "analyzed" })),
			);

			let updatedMessages = messages.filter((m) => m.type !== "options");

			for (const aiMsg of aiData.messages) {
				updatedMessages = [
					...updatedMessages,
					{
						role: "bot" as const,
						type: aiMsg.type,
						content: aiMsg.content,
						fileData: aiMsg.fileData,
					},
				];
			}

			const finalMessages = askStep("LOOP_WAITING", updatedMessages);
			setCurrentStep("LOOP_WAITING");

			await syncChatState("LOOP_WAITING", answers, finalMessages);

			await refreshProjects();

			console.log("✅ Expertise terminée et sauvegardée");
		} catch (error) {
			console.error("❌ Erreur expertise:", error);
			addMessage("bot", {
				content: "Désolé, une erreur est survenue lors de l'analyse IA.",
			});
		} finally {
			setIsAnalyzing(false);
		}
	};

	const addMessage = (
		role: "bot" | "user",
		payload: { content?: any; options?: any[]; fileData?: any },
		type: "text" | "options" | "file" = "text",
	) => {
		setMessages((prev) => [
			...prev,
			{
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
		if (!stepData.actionLabel) {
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
				? { role: "user" as const, content: label, type: "text" as const }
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
				const field =
					currentStep === "ASK_FIRSTNAME" ? "first_name" : "last_name";
				await apiClient.patch("/profiles/me", { [field]: value });
				await refreshProfile();
				return;
			} else if (scope === "project") {
				const projectAnswers = Object.keys(newAnswers).reduce((acc, stepId) => {
					if (stepData[stepId as StepId]?.scope !== "profile") {
						acc[stepId] = newAnswers[stepId as StepId];
					}
					return acc;
				}, {} as any);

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
						chat_state: {
							currentStep: nextStep,
							answers: projectAnswers,
							messages: projectMessages,
						},
					});
					const newProject = response.data.data || response.data;
					router.push(`/dashboard/projects/${newProject.id}`);
					await refreshProjects();
				} else {
					await syncChatState(nextStep, projectAnswers, projectMessages);
				}
			}
		} catch (e) {
			console.error("Erreur synchro:", e);
		}
	};

	const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) {
			return;
		}

		const allowed = stepData.allowedFileTypes || "all";
		const isImage = file.type.startsWith("image/");
		const isPdf = file.type === "application/pdf";

		if (allowed === "images" && !isImage) {
			return addMessage("bot", {
				content: "Désolé, je n'accepte que des images pour cette étape.",
			});
		}
		if (allowed === "pdfs" && !isPdf) {
			return addMessage("bot", {
				content: "Veuillez envoyer un document au format PDF.",
			});
		}

		const isDuplicate = uploadedFiles.some(
			(f) => f.file.name === file.name && f.file.size === file.size,
		);
		if (isDuplicate) {
			return addMessage("bot", {
				content: "Ce document est déjà présent dans votre dossier.",
			});
		}

		const fileData = {
			name: file.name,
			size: file.size,
			type: file.type,
			url: URL.createObjectURL(file),
		};

		const cleanMessages = messages.filter((m) => m.type !== "options");
		const userFileMsg = {
			role: "user" as const,
			type: "file" as const,
			fileData: fileData,
		};

		const messagesAfterUpload = [...cleanMessages, userFileMsg];

		setMessages(messagesAfterUpload);
		setUploadedFiles((prev) => [
			...prev,
			{
				file,
				id: crypto.randomUUID(),
				uploadedAt: new Date(),
				status: "pending" as const,
			},
		]);

		if (projectId) {
			await syncChatState(currentStep, answers, messagesAfterUpload);
		}

		setIsAnalyzing(true);
		const scan = await quickScanFile(file);

		return setTimeout(async () => {
			setIsAnalyzing(false);

			if (scan.type === "DEVIS" && currentStep !== "DEVIS_COMPARE") {
				return handleNext("FINAL_CONFIRM", "Document détecté : Devis");
			}

			if (currentStep === "LOOP_WAITING") {
				return;
			}

			const successMessage =
				stepData.uploadSuccessMessage || "Fichier bien reçu.";
			const botSuccessMsg = {
				role: "bot" as const,
				content: successMessage,
				type: "text" as const,
			};

			const finalMessages = [...messagesAfterUpload, botSuccessMsg];
			setMessages(finalMessages);

			if (projectId) {
				await syncChatState(currentStep, answers, finalMessages);
			}
		}, 1000);
	};

	const isStepValid = () => {
		const currentAnswer = answers[currentStep];

		if (stepData.isOptional) return true;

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
		// Priorité à l'étape finale
		if (currentStep === "FINAL_CONFIRM") {
			return "Prêt pour l'expertise...";
		}

		const fileTypeLabel =
			allowedFile === "images"
				? "une photo"
				: allowedFile === "pdfs"
					? "un PDF"
					: "un document";

		// Gestion par mode de saisie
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

	useEffect(() => {
		const initChat = () => {
			if (messages.length === 0) {
				askStep(currentStep, []);
				return;
			}

			const stepConfig = PROJECT_TREE[currentStep];
			const hasOptionsInConfig =
				stepConfig?.options && stepConfig.options.length > 0;

			const lastMessage = messages[messages.length - 1];
			const hasOptionsInMessages = lastMessage?.type === "options";

			if (
				hasOptionsInConfig &&
				!hasOptionsInMessages &&
				currentStep !== "FINAL_CONFIRM"
			) {
				setMessages((prev) => [
					...prev.filter((m) => m.type !== "options"),
					{
						role: "bot" as const,
						options: stepConfig.options,
						type: "options" as const,
					},
				]);
			}
		};
		const timer = setTimeout(initChat, 100);
		return () => clearTimeout(timer);
	}, []);

	useEffect(() => {
		if (!projectId || isAnalyzing) {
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

			syncChatState(currentStep, answers, messages);
		}, 2000);

		return () => clearTimeout(timer);
	}, [messages, answers]);

	return (
		<div className="flex flex-col h-[650px] w-full max-w-3xl mx-auto border rounded-3xl bg-white shadow-xl overflow-hidden">
			<div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/30">
				<ChatMessages messages={messages} onSelect={handleNext} />

				{stepData.actionLabel && (
					<div className="px-6 py-2 border-t bg-white flex justify-end">
						<Button
							disabled={!isStepValid() || isAnalyzing}
							onClick={() => {
								if (
									currentStep === "LOOP_WAITING" ||
									stepData.nextStep === "FINAL_CONFIRM"
								) {
									handleStartExpertise();
								} else {
									handleNext(
										stepData.nextStep!,
										stepData.actionLabel!,
										undefined,
										false,
									);
								}
							}}
							className="bg-blue-600 rounded-xl"
						>
							{stepData.actionLabel}
						</Button>
					</div>
				)}

				{isAnalyzing && (
					<div className="flex items-center gap-2 text-muted-foreground text-xs animate-pulse">
						<Loader2 className="h-3 w-3 animate-spin" /> Scan en cours...
					</div>
				)}

				{currentStep === "FINAL_CONFIRM" && (
					<div className="flex justify-center pt-4">
						<Button
							className="bg-blue-600 hover:scale-105 transition-all text-white px-8 py-6 rounded-2xl shadow-lg"
							onClick={handleStartExpertise}
						>
							🚀 Lancer l'expertise IA
						</Button>
					</div>
				)}
				{currentStep === "LOOP_WAITING" && (
					<div className="flex justify-center pt-4">
						<Button
							className="bg-blue-600 hover:scale-105 transition-all text-white px-8 py-6 rounded-2xl shadow-lg"
							onClick={handleStartExpertise}
						>
							🚀 Re-lancer l'expertise IA
						</Button>
					</div>
				)}
			</div>

			{/* L'input reçoit les props de contrôle */}
			<ChatInput
				onFileSelect={handleFileUpload}
				allowedFileTypes={allowedFile}
				onSendMessage={sendMessage}
				mode={inputMode}
				placeholder={getPlaceholder()}
			/>
		</div>
	);
};
