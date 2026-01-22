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
	optionsMode?: OptionsMode;
	onSelect?: (option: StepConfigOption) => void;
	onMultipleSelect?: (
		nextStep: StepId | null,
		label: string,
		value: any,
	) => void;
	fromOptions: boolean;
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
	onSelect,
	onMultipleSelect,
	onSaveEdit,
	onDeleteMessage,
}: ChatMessageItemProps) => {
	const [isEditing, setIsEditing] = useState(false);
	const [tempContent, setTempContent] = useState(content as string);
	const fileInputRef = useRef<HTMLInputElement>(null);

	const hasFiles = type === "file" || !!fileData;

	const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;

		// Ici tu peux soit :
		// 1. Uploader direct via pnpm/votre API et récupérer l'URL
		// 2. Ou stocker le fichier localement pour l'envoyer au clic sur "Enregistrer"
		console.log("Fichier sélectionné :", file.name);

		// Si tu as besoin d'une preview immédiate :
		// const previewUrl = URL.createObjectURL(file);
	};

	const handleSave = () => {
		onSaveEdit?.(id, tempContent, stepId);
		setIsEditing(false);
	};

	// Rendu pour les badges d'options (Immuables)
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
					{/* 1. Actions au survol (User uniquement) */}
					{role === "user" && !isEditing && (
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

					{/* 2. La Bulle */}
					<div
						className={cn(
							"flex-1 rounded-2xl text-sm shadow-sm overflow-hidden",
							role === "user"
								? "bg-black text-white rounded-tr-none"
								: "bg-white text-gray-800 border rounded-tl-none",
							isEditing && "ring-2 ring-blue-500/20 shadow-lg",
						)}
					>
						{isEditing ? (
							<div className="flex flex-col">
								{hasFiles && (
									<div className="p-4 bg-white/5 border-b border-white/10 space-y-3">
										<div className="flex flex-wrap gap-2">
											{fileData && (
												<FilePreview fileData={fileData} showLabel />
											)}
										</div>
										<Button
											variant="ghost"
											size="sm"
											className="text-xs text-gray-400 hover:text-white h-8"
											onClick={() => fileInputRef.current?.click()}
										>
											<RefreshCcw size={12} className="mr-2" />
											Remplacer le fichier
										</Button>
									</div>
								)}

								<div className="p-4 flex flex-col gap-3">
									<label htmlFor={`edit-${id}`} className="sr-only">
										Modifier votre message
									</label>
									<Textarea
										id={`edit-${id}`}
										className="w-full bg-transparent text-white border-none focus-visible:ring-0 p-0 text-sm resize-none shadow-none min-h-[60px]"
										value={tempContent}
										onChange={(e) => setTempContent(e.target.value)}
										placeholder="Modifier votre message..."
										autoFocus
									/>

									<input
										type="file"
										ref={fileInputRef}
										className="hidden"
										onChange={handleFileChange}
										accept="image/*,application/pdf"
										aria-label="Sélectionner un fichier"
									/>

									<div className="flex justify-end gap-2 pt-2 border-t border-white/10">
										<Button
											variant="ghost"
											size="sm"
											className="h-8 text-xs text-gray-400 hover:text-white"
											onClick={() => setIsEditing(false)}
										>
											Annuler
										</Button>
										<Button
											variant="secondary"
											size="sm"
											className="h-8 text-xs font-bold bg-white text-black hover:bg-gray-200"
											onClick={handleSave}
										>
											Enregistrer
										</Button>
									</div>
								</div>

								{!fileData && (
									<div className="p-4 bg-white/5 border-b border-white/10 space-y-3">
										<Button
											variant="ghost"
											className="text-xs text-gray-400 hover:text-white h-8"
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
										className={cn(content ? "border-b border-white/10" : "")}
									>
										<FilePreview fileData={fileData} showLabel />
									</div>
								)}

								<div className="p-4">
									{role === "bot" ? (
										<div className="prose prose-sm max-w-none wrap-break-words text-gray-800">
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
							</>
						)}
					</div>
				</div>
			)}
		</div>
	);
};
