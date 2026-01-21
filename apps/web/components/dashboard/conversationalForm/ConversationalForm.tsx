"use client";

import type {
	ActionStep,
	Message,
	Project,
	ProjectAnswers,
	ProjectFile,
	StepId,
} from "@deviscope/shared";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { AuthModal } from "@/components/auth/AuthModal";
import { Button } from "@/components/ui/button";
import { PROJECT_TREE } from "@/config/steps";
import { useUser } from "@/context/UserContext";
import { useCreateProject } from "../hooks/useCreateProject";
import { useUpdateProject } from "../hooks/useUpdateProject";
import { ChatHeader } from "./components/ChatHeader";
import { ChatInput } from "./components/ChatInput";
import { ChatMessages } from "./components/ChatMessages";
import { useChatLogic } from "./hooks/useChatLogic";
import { useChatSync } from "./hooks/useChatSync";
import { useExpertise } from "./hooks/useExpertise";
import { useFileHandling } from "./hooks/useFileHandling";

interface ConversationalFormProps {
	projectId?: string;
	initialData?: Partial<Project> & { chatState: any };
	files: ProjectFile[];
	setFiles: React.Dispatch<React.SetStateAction<ProjectFile[]>>;
}

export const ConversationalForm = forwardRef(
	(
		{ projectId, initialData, files, setFiles }: ConversationalFormProps,
		ref,
	) => {
		const router = useRouter();
		const { updateProject } = useUpdateProject(projectId);
		const isFirstRender = useRef(true);

		const { createProject, isCreating } = useCreateProject();
		const { profile } = useUser();

		const [messages, setMessages] = useState<Message[]>(
			initialData?.chatState.messages || [],
		);

		const [currentStep, setCurrentStep] = useState<StepId>(
			initialData?.chatState.currentStep || "START",
		);

		const [isAnalyzing, setIsAnalyzing] = useState(false);
		const [answers, setAnswers] = useState<ProjectAnswers>(
			initialData?.chatState.answers || {},
		);
		const [path, setPath] = useState<StepId[]>(
			initialData?.chatState.path || [],
		);
		const [loopIndexes, setLoopIndexes] = useState<Record<string, number>>(
			initialData?.chatState.loopIndexes || {},
		);
		const [name, setName] = useState<string>(initialData?.name || "");

		const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

		const category = useMemo(() => {
			const lastDevisStart = path.lastIndexOf("DEVIS_START");
			const lastSimuStart = path.lastIndexOf("SIMULATION_START");

			if (lastDevisStart !== -1 && lastDevisStart > lastSimuStart) {
				return "ANALYSE";
			}

			if (lastSimuStart !== -1) {
				return "SIMULATION";
			}

			return "INITIAL";
		}, [path]);

		const { syncChatState } = useChatSync({ projectId });

		const {
			askStep,
			addMessage,
			sendMessage,
			handleNext,
			isStepValid,
			getPlaceholder,
			stepData,
			inputMode,
			allowedFile,
		} = useChatLogic({
			name,
			setName,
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
		});

		const { handleFileUpload } = useFileHandling({
			loopIndexes,
			path,
			messages,
			setMessages,
			files,
			setFiles,
			setAnswers,
			currentStep,
			answers,
			projectId,
			addMessage,
			syncChatState,
			setIsAnalyzing,
			handleNext,
		});

		const { handleStartExpertise } = useExpertise({
			category,
			loopIndexes,
			path,
			messages,
			currentStep,
			setCurrentStep,
			answers,
			files,
			setFiles,
			projectId,
			addMessage,
			askStep,
			syncChatState,
			setIsAnalyzing,
		});

		const onFinalClick = async () => {
			if (!profile) {
				setIsAuthModalOpen(true);
			} else {
				await handleStartExpertise();
				if (stepData.nextStep) {
					handleNext(stepData.nextStep);
				}
			}
		};

		const handleCreateAndRedirect = async () => {
			await createProject({
				category,
				name: answers["START"]?.[0] || "Général",
				stepId: currentStep,
				answers: answers,
				path: path,
				messages: messages.filter((m) => m.type !== "options"),
			});
		};

		const executeAction = async (action: ActionStep) => {
			switch (action) {
				case "ARCHIVE_AND_REDIRECT":
					updateProject({ status: "archived" });
					toast.success("Projet archivé");
					router.push("/dashboard");
					return;

				case "SEARCH_PRO":
					//TOTO: search google API
					return;
				default:
					return;
			}
		};

		const onSaveEdit = (messageId: string, newContent: any, stepId: StepId) => {
			const nextMessages = messages.map((m) =>
				m.id === messageId ? { ...m, content: newContent } : m,
			);

			const nextStepValues = nextMessages
				.filter((m) => m.stepId === stepId && m.role === "user")
				.map((m) => (m.type === "file" ? m.fileData?.url : m.content));

			setMessages(nextMessages);
			setAnswers({
				...answers,
				[stepId]: nextStepValues,
			});

			//TODO SAVE
		};

		useEffect(() => {
			const initChat = () => {
				if (messages.length === 0) {
					askStep(currentStep, [], answers);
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
					currentStep !== "ANALYSE_CONFIRM"
				) {
					setMessages((prev) => [
						...prev.filter((m) => m.type !== "options"),
						{
							id: crypto.randomUUID(),
							role: "bot" as const,
							options: stepConfig.options,
							type: "options" as const,
							stepId: currentStep,
						},
					]);
				}
			};
			const timer = setTimeout(initChat, 100);
			return () => clearTimeout(timer);
		}, [askStep, messages, currentStep, answers]);

		// biome-ignore lint/correctness/useExhaustiveDependencies: do not use profile to avoid early saves
		useEffect(() => {
			if (profile && (!projectId || isAnalyzing)) {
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

				syncChatState({
					stepId: currentStep,
					answers,
					messages,
					path,
					loopIndexes,
				});
			}, 2000);

			return () => clearTimeout(timer);
		}, [
			messages,
			answers,
			currentStep,
			projectId,
			isAnalyzing,
			syncChatState,
			loopIndexes,
			path,
		]);

		// biome-ignore lint/correctness/useExhaustiveDependencies: create project after user connected
		useEffect(() => {
			if (profile && !projectId) {
				const hasAnswers = Object.keys(answers).length > 0;

				if (hasAnswers) {
					handleCreateAndRedirect();
				}
			}
		}, [profile, projectId]);

		return (
			<div className="flex flex-col h-full w-full bg-white overflow-hidden border rounded-3xl shadow-xl">
				<ChatHeader
					messagesCount={messages.length}
					currentStep={currentStep}
					path={path}
					setMessages={setMessages}
					setAnswers={setAnswers}
					setPath={setPath}
					setLoopIndexes={setLoopIndexes}
					setCurrentStep={setCurrentStep}
					setFiles={setFiles}
				/>
				<div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/30">
					{isCreating && (
						<div className="absolute inset-0 z-50 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center">
							<Loader2 className="h-10 w-10 animate-spin text-blue-600 mb-4" />
							<p className="font-bold text-lg text-slate-800">
								Préparation de votre espace...
							</p>
							<p className="text-sm text-slate-500">
								Analyse de vos données en cours
							</p>
						</div>
					)}
					<ChatMessages
						messages={messages}
						optionsMode={stepData.optionsMode}
						onSaveEdit={onSaveEdit}
						onSelect={(option) => {
							if (option.actionStep) {
								executeAction(option.actionStep);
							} else {
								const targetStep = option.nextStep || stepData.nextStep;
								handleNext(targetStep, option.label, option.value, {
									fromOptions: true,
								});
							}
						}}
						onMultipleSelect={(stepId, label, value) => {
							const targetStep = stepId || stepData.nextStep;
							handleNext(targetStep, label, value, {
								fromOptions: true,
							});
						}}
					/>

					{stepData.actionLabel && (
						<div className="px-6 py-2 border-t bg-white flex justify-end">
							<Button
								disabled={!isStepValid() || isAnalyzing}
								onClick={async () => {
									if (stepData.nextStep) {
										handleNext(
											stepData.nextStep,
											stepData.actionLabel,
											undefined,
											{ hideInChat: true },
										);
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

					{stepData.actionStep === "START_ANALYSE" && (
						<div className="flex justify-center pt-4">
							<Button
								className="bg-blue-600 hover:scale-105 transition-all text-white px-8 py-6 rounded-2xl shadow-lg"
								onClick={onFinalClick}
							>
								🚀 Lancer l'expertise IA
							</Button>
						</div>
					)}
				</div>
				<ChatInput
					onFileSelect={handleFileUpload}
					allowedFileTypes={allowedFile}
					onSendMessage={sendMessage}
					mode={inputMode}
					placeholder={getPlaceholder()}
				/>

				<AuthModal
					open={isAuthModalOpen}
					defaultMode="signup"
					onOpenChange={setIsAuthModalOpen}
				/>
			</div>
		);
	},
);
