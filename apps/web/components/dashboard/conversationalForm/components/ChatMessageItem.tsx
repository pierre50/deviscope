"use client";

import type {
	Message,
	OptionsMode,
	StepConfigOption,
	StepId,
} from "@deviscope/shared";
import { Check, ExternalLink, Trash2 } from "lucide-react";
import { StreamingText } from "@/components/dashboard/conversationalForm/components/StreamingText";
import { Button } from "@/components/ui/Button";
import { MarkdownRenderer } from "@/components/ui/MarkdownRenderer";
import { Typography } from "@/components/ui/Typography";
import { useProject } from "@/context/project/ProjectProvider";
import { useUI } from "@/context/UIContext";
import { cn } from "@/lib/utils";
import { FilePreview } from "../../FilePreview";
import { useConversationalForm } from "../context/ConversationalFormProvider";
import { ChatOptions } from "./ChatOptions";

interface ChatMessageItemProps extends Message {
	activeGroupId: string;
	optionsMode?: OptionsMode;
	onSelect?: (option: StepConfigOption) => void;
	onMultipleSelect?: (
		nextStep: StepId | null,
		label: string,
		value: any,
	) => void;
	fromOptions?: boolean;
	isLast: boolean;
	onDeleteMessage?: () => void;
}

export const ChatMessageItem = ({
	role,
	content,
	description,
	optionsMode,
	type,
	stepId,
	options,
	uploading,
	fileData,
	fromOptions,
	activeGroupId,
	groupId,
	metadata,
	isStreaming,
	isLast,
	onSelect,
	onMultipleSelect,
	onDeleteMessage,
}: ChatMessageItemProps) => {
	const { isAnalyzing, analyses } = useProject();
	const { currentStep } = useConversationalForm();
	const { openAnalysis } = useUI();

	const linkedAnalysis = analyses.find((a) => a.id === metadata?.analysisId);
	const isPureFile = fileData && !content;
	const isCurrentGroupAndStep =
		groupId === activeGroupId && currentStep === stepId;
	const canDelete = role === "user" && isCurrentGroupAndStep && !uploading;
	!fromOptions && !isAnalyzing && onDeleteMessage;

	if (role === "user" && fromOptions) {
		return (
			<div className="flex justify-end my-1 mb-6 animate-in fade-in zoom-in-95 duration-200">
				<div className="bg-muted/50 px-4 py-1.5 rounded-full border border-slate-200 flex items-center gap-2 shadow-sm">
					<Check className="w-3 h-3 text-success" />
					<Typography variant="xs" color="default" bold>
						{typeof content === "string" ? content : "Option sélectionnée"}
					</Typography>
				</div>
			</div>
		);
	}

	return (
		<div
			className={cn(
				"flex mb-6 animate-in fade-in slide-in-from-bottom-1 duration-300",
				role === "user" ? "justify-end" : "justify-start",
			)}
		>
			{type === "options" && options && (onSelect || onMultipleSelect) ? (
				<div className="w-full max-w-[85%]">
					<ChatOptions
						options={options}
						mode={optionsMode}
						onSelect={onSelect}
						onMultipleSelect={onMultipleSelect}
					/>
				</div>
			) : (
				<div
					className={cn(
						"relative flex items-center gap-2 max-w-[85%] group",
						role === "user" ? "flex-row" : "flex-row-reverse",
					)}
				>
					{canDelete && (
						<div className="opacity-0 group-hover:opacity-100 transition-opacity">
							<Button
								variant="ghost"
								size="icon"
								className="h-8 w-8 rounded-full hover:bg-destructive/10"
								onClick={onDeleteMessage}
							>
								<Trash2
									size={14}
									className="text-muted-foreground hover:text-destructive"
								/>
							</Button>
						</div>
					)}

					<div
						className={cn(
							"flex-1 rounded-[var(--radius)] transition-all duration-300",
							isPureFile
								? "bg-transparent border-none"
								: role === "user"
									? "bg-slate-800 shadow-md rounded-tr-none"
									: "bg-white border border-slate-200 shadow-sm rounded-tl-none",
						)}
					>
						{fileData && (
							<div
								className={cn(content ? "border-b border-slate-100/10" : "")}
							>
								<FilePreview fileData={fileData} uploading={uploading} />
							</div>
						)}

						{content && (
							<div className="p-4">
								{role === "bot" ? (
									<div className="text-left max-w-none wrap-break-words">
										{isStreaming ? (
											<StreamingText
												content={(content as string) || ""}
												isLast={isLast}
											/>
										) : (
											<MarkdownRenderer content={(content as string) || ""} />
										)}

										{linkedAnalysis && (
											<div className="mt-4 pt-4 border-t border-slate-100 flex justify-end">
												<Button
													fullWidth
													variant="default"
													onClick={() => openAnalysis(linkedAnalysis)}
												>
													<ExternalLink size={14} />
													Consulter l'expertise
												</Button>
											</div>
										)}

										{description && (
											<div className="mt-3 pt-3 border-t border-slate-100">
												<Typography variant="xs" color="muted" italic>
													{description}
												</Typography>
											</div>
										)}
									</div>
								) : (
									<Typography
										variant="p"
										color="white"
										className="whitespace-pre-wrap"
									>
										{content as string}
									</Typography>
								)}
							</div>
						)}
					</div>
				</div>
			)}
		</div>
	);
};
