"use client";

import type {
	ActionStep,
	Message,
	Project,
	ProjectAnalysisType,
	ProjectAnswers,
	ProjectCategory,
	StepId,
} from "@deviscope/shared";
import { Loader2, Rocket } from "lucide-react";
import { useRouter } from "next/navigation";
import { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PROJECT_TREE } from "@/config/steps";
import { useProject } from "@/context/ProjectContext";
import { useUser } from "@/context/UserContext";
import { apiClient } from "@/lib/api-client";
import { useCreateProject } from "../hooks/useCreateProject";
import { useUpdateProject } from "../hooks/useUpdateProject";
import { ChatHeader } from "./components/ChatHeader";
import { ChatInput } from "./components/ChatInput";
import { ChatMessages } from "./components/ChatMessages";
import { getAnalyseMessage } from "./helpers";
import { useChatLogic } from "./hooks/useChatLogic";
import { useChatSync } from "./hooks/useChatSync";
import { useExpertise } from "./hooks/useExpertise";
import { useFileHandling } from "./hooks/useFileHandling";
import { useJobsProgress } from "./hooks/useJobsProgress";

interface ConversationalFormProps {
	projectId?: string;
	preventStartAnalyze?: () => void;
	initialData?: Partial<Project> & { chatState: any };
}

export const ConversationalForm = forwardRef(
	(
		{ projectId, initialData, preventStartAnalyze }: ConversationalFormProps,
		ref,
	) => {
		const router = useRouter();
		const { updateProject } = useUpdateProject(projectId);
		const isFirstRender = useRef(true);
		const hasHandledCompletion = useRef(false);

		const { createProject, isCreating } = useCreateProject();
		const { profile } = useUser();
		const { setAnalyses } = useProject();

		const [messages, setMessages] = useState<Message[]>(
			initialData?.chatState.messages || [],
		);

		const [currentStep, setCurrentStep] = useState<StepId>(
			initialData?.chatState.currentStep || "START",
		);

		//const [isScraping, setIsScraping] = useState(false);
		const [answers, setAnswers] = useState<ProjectAnswers>(
			initialData?.chatState.answers || {},
		);
		const [activeGroupId, setActiveGroupId] = useState<string>(
			initialData?.chatState.activeGroupId || crypto.randomUUID(),
		);
		const [path, setPath] = useState<StepId[]>(
			initialData?.chatState.path || [],
		);
		const [loopIndexes, setLoopIndexes] = useState<Record<string, number>>(
			initialData?.chatState.loopIndexes || {},
		);
		const [name, setName] = useState<string>(initialData?.name || "");

		const currentAction = useMemo<ProjectAnalysisType>(() => {
			const SIMULATION_CATEGORIES = ["GLOBAL_COLLECT"];

			const lastDevisIndex = path.lastIndexOf("DEVIS_START");

			let lastSimuIndex = -1;
			for (let i = path.length - 1; i >= 0; i--) {
				if (SIMULATION_CATEGORIES.includes(path[i] as ProjectCategory)) {
					lastSimuIndex = i;
					break;
				}
			}

			if (lastDevisIndex !== -1 && lastDevisIndex > lastSimuIndex) {
				return "quote_analysis";
			}

			if (lastSimuIndex !== -1) {
				return "simulation";
			}

			return "initial";
		}, [path]);

		const [category, setCategory] = useState<ProjectCategory>(
			initialData?.category || "other",
		);

		const activeJobs = useJobsProgress(projectId);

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
			//setIsScraping,
			setCategory,
			category,
			setActiveGroupId,
			activeGroupId,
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
			category,
			loopIndexes,
			path,
			messages,
			setMessages,
			setAnswers,
			currentStep,
			answers,
			projectId,
			addMessage,
			syncChatState,
			handleNext,
			activeGroupId,
		});

		const { handleStartExpertise } = useExpertise({
			activeGroupId,
			category,
			currentAction,
			loopIndexes,
			path,
			messages,
			currentStep,
			setCurrentStep,
			answers,
			projectId,
			addMessage,
			askStep,
			syncChatState,
		});

		const analyzeJob = activeJobs?.[0];
		const isAnalyzing = !!analyzeJob;

		const onFinalClick = async () => {
			if (!profile) {
				if (preventStartAnalyze) {
					preventStartAnalyze();
				}
				router.push("/login");
			} else {
				await handleStartExpertise();
			}
		};

		const handleCreateAndRedirect = async () => {
			await createProject({
				name,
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
			const editedMsg = messages.find((m) => m.id === messageId);
			if (!editedMsg) return;

			const targetGroupId = editedMsg.groupId || activeGroupId;

			const nextMessages = messages.map((m) =>
				m.id === messageId ? { ...m, content: newContent } : m,
			);

			const nextStepValues = nextMessages
				.filter(
					(m) =>
						m.groupId === targetGroupId &&
						m.stepId === stepId &&
						m.role === "user",
				)
				.map((m) => (m.type === "file" ? m.fileData?.url : m.content));

			setMessages(nextMessages);

			setAnswers((prev) => ({
				...prev,
				[targetGroupId]: {
					...(prev[targetGroupId] || {}),
					[stepId]: nextStepValues,
				},
			}));

			// TODO: SYNC/SAVE avec le targetGroupId pour marquer le groupe comme "OUTDATED"
		};

		const handleAnalysisComplete = async (analyzeJob: any) => {
			try {
				await apiClient.patch(`/projects/${projectId}/jobs/${analyzeJob.id}`, {
					processedAt: new Date().toISOString(),
				});

				hasHandledCompletion.current = true;

				const { analysis, autoComparison } =
					typeof analyzeJob.result === "string"
						? JSON.parse(analyzeJob.result)
						: analyzeJob.result || {};

				setAnalyses((prev) =>
					[analysis, autoComparison, ...prev].filter(Boolean),
				);

				const newMessages = [...messages];
				const successMessage: Message = {
					id: crypto.randomUUID(),
					role: "bot",
					content: getAnalyseMessage(analysis.type, analysis.data),
					type: "text",
					stepId: currentStep,
					groupId: activeGroupId,
				};
				newMessages.push(successMessage);
				handleNext(stepData.nextStep, {
					value: "ANALYZE_DONE",
					messages: newMessages,
				});
			} catch (err) {
				toast.error("Erreur lors de la finalisation de l'analyse");
			}
		};

		// biome-ignore lint/correctness/useExhaustiveDependencies: onmounted init step
		useEffect(() => {
			if (analyzeJob?.status === "completed" && !hasHandledCompletion.current) {
				hasHandledCompletion.current = true;

				handleAnalysisComplete(analyzeJob);
			}
		}, [analyzeJob?.status]);

		// biome-ignore lint/correctness/useExhaustiveDependencies: onmounted init step
		useEffect(() => {
			const initChat = () => {
				if (messages.length === 0) {
					askStep(currentStep, [], { answers, groupId: activeGroupId });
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
							groupId: activeGroupId,
						},
					]);
				}
			};
			const timer = setTimeout(initChat, 100);
			return () => clearTimeout(timer);
		}, []);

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
					category,
					stepId: currentStep,
					activeGroupId,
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
			<div className="flex flex-col h-full w-full bg-white overflow-hidden border rounded-md shadow-xl">
				<ChatHeader
					messagesCount={messages.length}
					currentStep={currentStep}
					path={path}
					setMessages={setMessages}
					setAnswers={setAnswers}
					setPath={setPath}
					setLoopIndexes={setLoopIndexes}
					setCurrentStep={setCurrentStep}
				/>
				<div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/30">
					{isCreating && (
						<div className="absolute inset-0 z-50 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center">
							<Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
							<p className="font-bold text-lg text-slate-800">
								Préparation de votre espace...
							</p>
							<p className="text-sm text-slate-500">
								Analyse de vos données en cours
							</p>
						</div>
					)}
					<ChatMessages
						activeGroupId={activeGroupId}
						messages={messages}
						optionsMode={stepData.optionsMode}
						onSaveEdit={onSaveEdit}
						onSelect={(option) => {
							if (option.actionStep) {
								executeAction(option.actionStep);
							} else {
								const targetStep = option.nextStep || stepData.nextStep;
								handleNext(targetStep, {
									label: option.label,
									value: option.value,
									fromOptions: true,
								});
							}
						}}
						onMultipleSelect={(stepId, label, value) => {
							const targetStep = stepId || stepData.nextStep;
							handleNext(targetStep, {
								label,
								value,
								fromOptions: true,
							});
						}}
					/>

					{stepData.actionLabel && (
						<div className="px-6 py-2 border-t bg-white flex justify-end">
							<Button
								disabled={!isStepValid() || !!analyzeJob}
								onClick={async () => {
									if (stepData.nextStep) {
										handleNext(stepData.nextStep, {
											label: stepData.actionLabel,
											hideInChat: true,
										});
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
								className="bg-primary rounded-xl"
							>
								{stepData.actionLabel}
							</Button>
						</div>
					)}

					{stepData.actionStep === "START_ANALYSE" && (
						<div className="flex flex-col items-center gap-4 pt-4">
							<Button
								className="relative bg-primary hover:scale-105 transition-all text-white px-8 py-6 rounded-md shadow-lg disabled:opacity-100 overflow-hidden"
								onClick={onFinalClick}
								disabled={isAnalyzing}
							>
								{/* Arrière-plan de progression (Layer inférieur) */}
								{isAnalyzing && analyzeJob && analyzeJob.progress > 0 && (
									<div
										className="absolute inset-0 bg-white/20 transition-all duration-300 ease-out text-left"
										style={{ width: `${analyzeJob.progress}%` }}
									/>
								)}

								{/* Contenu du bouton (Layer supérieur) */}
								<div className="relative z-10 flex items-center justify-center">
									{isAnalyzing ? (
										<>
											<Loader2 className="h-5 w-5 animate-spin mr-3" />
											<span>
												{analyzeJob && analyzeJob.progress > 0
													? `Analyse ${analyzeJob.progress}%`
													: "Analyse technique..."}
											</span>
										</>
									) : (
										<>
											<Rocket className="h-5 w-5 mr-2" />
											Lancer l'expertise IA
										</>
									)}
								</div>
							</Button>

							{/* Message d'état optionnel sous le bouton */}
							{isAnalyzing && (
								<p className="text-[10px] text-slate-400 animate-pulse uppercase font-bold tracking-widest">
									Traitement des données en cours
								</p>
							)}
						</div>
					)}
				</div>
				<ChatInput
					onFileSelect={handleFileUpload}
					allowedFileTypes={allowedFile}
					onSendMessage={sendMessage}
					mode={isAnalyzing ? "none" : inputMode}
					placeholder={getPlaceholder()}
				/>
			</div>
		);
	},
);
