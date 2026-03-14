"use client";

import {
	isQuotaExhausted,
	MAX_FILES,
	MAX_SIZE_MB,
	validateDevisFile,
} from "@deviscope/shared";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { useProject } from "@/context/project/ProjectProvider";
import { useUser } from "@/context/UserContext";
import { apiClient } from "@/lib/api-client";
import { UploadDropzone } from "../ui/UploadDropZone";

export function BulkUploader() {
	const { project, refreshJobs, refreshAnalyses, refreshFiles } = useProject();
	const { plan, profile } = useUser();
	const [submitting, setSubmitting] = useState(false);

	const quotaExhausted = isQuotaExhausted(
		plan.limits,
		profile?.analysesRemaining ?? 0,
	);

	const analyzeFiles = useCallback(
		async (incoming: FileList | File[]) => {
			if (!project?.id) return;

			const valid: File[] = [];

			for (const file of Array.from(incoming)) {
				const validation = validateDevisFile(file);
				if (!validation.isValid) {
					toast.error(validation.error);
					continue;
				}
				valid.push(file);
			}

			if (valid.length === 0) return;

			if (valid.length > MAX_FILES) {
				toast.error(`Maximum ${MAX_FILES} fichiers par import`);
				valid.splice(MAX_FILES);
			}

			try {
				setSubmitting(true);
				const formData = new FormData();
				for (const file of valid) {
					formData.append("files", file);
				}

				await apiClient.post(
					`/projects/${project.id}/bulk-analyze`,
					formData,
					true,
				);

				toast.success(
					`${valid.length} analyse${valid.length > 1 ? "s" : ""} lancée${valid.length > 1 ? "s" : ""}`,
				);
				await Promise.all([refreshJobs(), refreshAnalyses(), refreshFiles()]);
			} catch (err: unknown) {
				const axiosError = err as {
					response?: { data?: { error?: string } };
					message?: string;
				};
				const message =
					axiosError?.response?.data?.error ||
					axiosError?.message ||
					"Erreur lors du lancement des analyses";
				toast.error(message);
			} finally {
				setSubmitting(false);
			}
		},
		[project?.id, refreshJobs, refreshAnalyses, refreshFiles],
	);

	return (
		<UploadDropzone
			accept="application/pdf"
			onFiles={analyzeFiles}
			loading={submitting}
			disabled={quotaExhausted}
			title="Déposez vos devis PDF ici"
			description={
				quotaExhausted
					? "Vous avez atteint votre quota d'analyses. Passez au plan Pro pour continuer."
					: `ou cliquez pour sélectionner — max ${MAX_FILES} fichiers, ${MAX_SIZE_MB} Mo chacun`
			}
		/>
	);
}
