"use client";

import type {
	Message,
	OptionsMode,
	StepConfigOption,
	StepId,
} from "@deviscope/shared";
import { Check, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { MarkdownRenderer } from "@/components/ui/MarkdownRenderer";
import { useProject } from "@/context/project/ProjectProvider";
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
	fileData,
	fromOptions,
	activeGroupId,
	groupId,
	onSelect,
	onMultipleSelect,
	onDeleteMessage,
}: ChatMessageItemProps) => {
	const { isAnalyzing } = useProject();
	const { currentStep } = useConversationalForm();

	const isPureFile = fileData && !content;
	const isCurrentGroupAndStep =
		groupId === activeGroupId && currentStep === stepId;
	const canDelete = role === "user" && isCurrentGroupAndStep;
	!fromOptions && !isAnalyzing && onDeleteMessage;

	if (role === "user" && fromOptions) {
		return (
			<div className="flex justify-end my-1 mb-6 animate-in fade-in zoom-in-95 duration-200">
				<div className="bg-gray-100 text-gray-600 px-4 py-1.5 rounded-full text-xs border border-gray-200 flex items-center gap-2 font-medium shadow-sm">
					<Check className="w-3 h-3 text-green-600" />
					{typeof content === "string" ? content : "Option sélectionnée"}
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
						<div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
							<Button
								variant="ghost"
								size="icon"
								className="h-8 w-8 rounded-full text-gray-400 hover:text-red-600 hover:bg-red-50"
								onClick={onDeleteMessage}
							>
								<Trash2 size={14} />
							</Button>
						</div>
					)}

					<div
						className={cn(
							"flex-1 rounded-[var(--radius)] text-sm transition-all duration-300",
							isPureFile
								? "bg-transparent border-none shadow-none"
								: role === "user"
									? "bg-slate-700 text-white rounded-tr-none shadow-sm"
									: "bg-white text-gray-800 border border-slate-200 rounded-tl-none shadow-sm",
						)}
					>
						{fileData && (
							<div
								className={cn(content ? "border-b border-slate-100/10" : "")}
							>
								<FilePreview fileData={fileData} showLabel={false} />
							</div>
						)}

						{content && (
							<div className="p-4">
								{role === "bot" ? (
									<div className="prose prose-sm text-left max-w-none wrap-break-words text-gray-800">
										<MarkdownRenderer content={(content as string) || ""} />
										{description && (
											<p className="mt-2 text-xs text-gray-500 italic border-t pt-2 border-gray-100">
												{description}
											</p>
										)}
									</div>
								) : (
									<div className="prose prose-sm max-w-none wrap-break-words prose-invert text-white whitespace-pre-wrap">
										{content as string}
									</div>
								)}
							</div>
						)}
					</div>
				</div>
			)}
		</div>
	);
};
