"use client";

import type {
	Message,
	OptionsMode,
	StepConfigOption,
	StepId,
} from "@deviscope/shared";
import { Check, Pencil, PlusCircle, RefreshCcw, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { MarkdownRenderer } from "@/components/ui/MarkdownRenderer";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { FilePreview } from "../../FilePreview";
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
	onSaveEdit?: (messageId: string, newContent: any, stepId: StepId) => void;
	onDeleteMessage?: () => void;
}

export const ChatMessageItem = ({
	id,
	stepId,
	role,
	content,
	description,
	optionsMode,
	type,
	options,
	fileData,
	fromOptions,
	activeGroupId,
	groupId,
	onSelect,
	onMultipleSelect,
	onSaveEdit,
	onDeleteMessage,
}: ChatMessageItemProps) => {
	const [isEditing, setIsEditing] = useState(false);
	const [tempContent, setTempContent] = useState(content as string);
	const fileInputRef = useRef<HTMLInputElement>(null);

	const hasFiles = type === "file" || !!fileData;
	const isPureFile = fileData && !content && !isEditing;

	const isCurrentGroup = groupId === activeGroupId;
	const canEdit = role === "user" && isCurrentGroup && !fromOptions;

	const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;
		console.log("Fichier sélectionné :", file.name);
	};

	const handleSave = () => {
		onSaveEdit?.(id, tempContent, stepId);
		setIsEditing(false);
	};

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
					{canEdit && !isEditing && (
						<div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
							<Button
								variant="ghost"
								size="icon"
								className="h-8 w-8 rounded-full text-gray-400 hover:text-black hover:bg-gray-100"
								onClick={() => setIsEditing(true)}
							>
								<Pencil size={14} />
							</Button>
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
							"flex-1 rounded-md text-sm transition-all duration-300",
							isEditing
								? "bg-white text-slate-900 shadow-2xl ring-1 ring-slate-200 scale-[1.01] border-l-4 border-l-primary"
								: isPureFile
									? "bg-transparent border-none shadow-none"
									: role === "user"
										? "bg-slate-700 text-white rounded-tr-none shadow-sm"
										: "bg-white text-gray-800 border border-slate-200 rounded-tl-none shadow-sm",
						)}
					>
						{isEditing ? (
							<div className="flex flex-col">
								{hasFiles && (
									<div className="p-4 bg-slate-50/50 border-b border-slate-100 space-y-3">
										<div className="flex flex-wrap gap-2">
											{fileData && (
												<FilePreview fileData={fileData} showLabel={false} />
											)}
										</div>
										<Button
											variant="outline"
											size="sm"
											className="text-xs text-slate-500 hover:text-primary h-8 border-slate-200 bg-white"
											onClick={() => fileInputRef.current?.click()}
										>
											<RefreshCcw size={12} className="mr-2" />
											Remplacer le fichier
										</Button>
									</div>
								)}

								<div className="p-4 flex flex-col gap-3">
									<Textarea
										id={`edit-${id}`}
										className="w-full bg-transparent text-slate-900 border-none focus-visible:ring-0 p-0 text-sm resize-none shadow-none min-h-[60px] placeholder:text-slate-400"
										value={tempContent}
										onChange={(e) => setTempContent(e.target.value)}
										placeholder="Modifier votre message..."
										autoFocus
									/>

									<input
										aria-label="Sélectionner un fichier"
										type="file"
										ref={fileInputRef}
										className="hidden"
										onChange={handleFileChange}
										accept="image/*,application/pdf"
									/>

									<div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
										<Button
											variant="ghost"
											size="sm"
											className="h-8 text-xs text-slate-500 hover:bg-slate-100"
											onClick={() => setIsEditing(false)}
										>
											Annuler
										</Button>
										<Button
											variant="default"
											size="sm"
											className="h-8 text-xs font-bold bg-primary text-white hover:bg-primary shadow-sm"
											onClick={handleSave}
										>
											Enregistrer
										</Button>
									</div>
								</div>

								{!fileData && (
									<div className="p-4 bg-slate-50/30 border-t border-slate-100">
										<Button
											variant="ghost"
											className="text-xs text-slate-500 hover:text-primary h-8"
											onClick={() => fileInputRef.current?.click()}
										>
											<PlusCircle size={12} className="mr-2" />
											Ajouter un fichier
										</Button>
									</div>
								)}
							</div>
						) : (
							<>
								{fileData && (
									<div
										className={cn(
											content ? "border-b border-slate-100/10" : "",
										)}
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
							</>
						)}
					</div>
				</div>
			)}
		</div>
	);
};
