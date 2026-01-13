"use client";

import { FileText, PlusCircle } from "lucide-react";
import { useRef } from "react";
import { toast } from "sonner";
import { apiClient } from "@/lib/api-client";
import { validateProjectFile } from "@/lib/file-validation";
import type { ProjectFile } from "@/types/project";
import { Button } from "../ui/button";
import { FilePreview } from "./file-preview";

interface DocumentGridProps {
	projectId: string;
	files: ProjectFile[];
	onUploadSuccess: (newFile: ProjectFile) => void;
}

export const DocumentGrid = ({
	projectId,
	files,
	onUploadSuccess,
}: DocumentGridProps) => {
	const fileInputRef = useRef<HTMLInputElement>(null);

	const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;

		const validation = validateProjectFile(file, files, {
			allowedMode: "all",
		});

		if (!validation.isValid) {
			toast.error(validation.error);
			e.target.value = "";
			return;
		}

		const formData = new FormData();
		formData.append("file", file);

		try {
			const res = await apiClient.post(
				`/projects/${projectId}/upload`,
				formData,
				true,
			);
			if (res.data?.file) {
				toast.success("Fichier ajouté !");
				onUploadSuccess(res.data.file);
			}
		} catch (err) {
			toast.error("Erreur lors de l'envoi au serveur.");
		}
	};

	return (
		<div className="flex flex-col gap-3">
			<div className="flex items-center justify-between px-1">
				<h3 className="text-xs font-bold uppercase text-slate-500 tracking-wider flex items-center gap-2">
					<FileText className="h-3.5 w-3.5" />
					Pièces jointes ({files.length})
				</h3>
			</div>

			<div
				className="h-[450px] w-full pr-2 overflow-y-auto scrollbar-thin"
				style={{
					scrollbarWidth: "thin",
					scrollbarColor: "#e2e8f0 transparent",
				}}
			>
				<div className="grid grid-cols-2 gap-3 pb-4">
					<div className="flex flex-col">
						<input
							id={`file-upload-${projectId}`}
							type="file"
							ref={fileInputRef}
							className="hidden"
							onChange={handleFileChange}
						/>
						<Button
							asChild
							className="h-32 border-2 border-dashed border-slate-200 rounded-t-2xl flex flex-col items-center justify-center gap-2 text-slate-400 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50/50 transition-all group bg-white/50"
						>
							<label
								htmlFor={`file-upload-${projectId}`}
								className="cursor-pointer w-full h-full flex flex-col items-center justify-center"
							>
								<PlusCircle className="h-6 w-6 group-hover:scale-110 transition-transform" />
								<span className="text-[10px] font-medium">Ajouter</span>
							</label>
						</Button>
						<div className="h-[45px] border-2 border-t-0 border-dashed border-slate-100 bg-slate-50/30 rounded-b-2xl flex items-center justify-center">
							<div className="w-12 h-1.5 bg-slate-200 rounded-full opacity-50" />
						</div>
					</div>

					{files.map((file) => (
						<div
							key={file.id}
							className="animate-in fade-in zoom-in-95 duration-300"
						>
							<FilePreview
								fileData={{
									name: file.name,
									url: file.url,
									type: file.type,
									size: file.size,
								}}
							/>
						</div>
					))}
				</div>
			</div>

			<style jsx>{`
                .scrollbar-thin::-webkit-scrollbar {
                    width: 5px;
                }
                .scrollbar-thin::-webkit-scrollbar-track {
                    background: transparent;
                }
                .scrollbar-thin::-webkit-scrollbar-thumb {
                    background: #e2e8f0;
                    border-radius: 20px;
                }
                .scrollbar-thin::-webkit-scrollbar-thumb:hover {
                    background: #cbd5e1;
                }
            `}</style>
		</div>
	);
};
