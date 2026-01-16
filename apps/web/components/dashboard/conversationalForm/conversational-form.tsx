"use client";

import { Loader2 } from "lucide-react";
import {
	forwardRef,
	useEffect,
	useImperativeHandle,
	useRef,
	useState,
} from "react";
import { AuthModal } from "@/components/auth/AuthModal";
import { Button } from "@/components/ui/button";
import { PROJECT_TREE, type StepId } from "@/config/steps";
import { useUser } from "@/context/UserContext";
import type {
	Message,
	Project,
	ProjectAnswers,
	ProjectFile,
} from "@/types/project";
import { ChatHeader } from "./components/ChatHeader";
import { ChatInput } from "./components/chat-input";
import { ChatMessages } from "./components/chat-messages";
import { useChatLogic } from "./hooks/useChatLogic";
import { useChatSync } from "./hooks/useChatSync";
import { useCreateProject } from "./hooks/useCreateProject";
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
		const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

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

		const { handleFileUpload, injectExternalFile } = useFileHandling({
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

		useImperativeHandle(ref, () => ({
			notifyExternalUpload: (file: ProjectFile) => {
				injectExternalFile(file);
			},
		}));

		const onFinalClick = async () => {
			if (!profile) {
				setIsAuthModalOpen(true);
			} else {
				await handleStartExpertise();
			}
		};

		const handleCreateAndRedirect = async () => {
			await createProject({
				category: answers["START"]?.[0] || "Général",
				currentStep: currentStep,
				answers: answers,
				path: path,
				messages: messages.filter((m) => m.type !== "options"),
			});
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
		}, [askStep, messages, currentStep]);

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

				syncChatState(currentStep, answers, messages, path, loopIndexes);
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
						onSelect={(stepId, label, value) => {
							const targetStep = stepId || stepData.nextStep;
							handleNext(targetStep, label, value);
						}}
					/>

					{stepData.actionLabel && (
						<div className="px-6 py-2 border-t bg-white flex justify-end">
							<Button
								disabled={!isStepValid() || isAnalyzing}
								onClick={() => {
									if (
										currentStep === "LOOP_WAITING" ||
										stepData.nextStep === "FINAL_CONFIRM"
									) {
										onFinalClick();
									} else if (stepData.nextStep) {
										handleNext(
											stepData.nextStep,
											stepData.actionLabel,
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
								onClick={onFinalClick}
							>
								🚀 Lancer l'expertise IA
							</Button>
						</div>
					)}
					{currentStep === "LOOP_WAITING" && (
						<div className="flex justify-center pt-4">
							<Button
								className="bg-blue-600 hover:scale-105 transition-all text-white px-8 py-6 rounded-2xl shadow-lg"
								onClick={onFinalClick}
							>
								🚀 Re-lancer l'expertise IA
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
