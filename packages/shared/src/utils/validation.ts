import type { ProjectFile } from "../types/project";

export const MAX_FILE_SIZE = 10 * 1024 * 1024;
export const ALLOWED_MIME_TYPES = [
	"application/pdf",
	"image/png",
	"image/jpeg",
	"image/webp",
];

export interface ValidationResult {
	isValid: boolean;
	error?: string;
}

interface MinimalFile {
	name: string;
	size: number;
	type: string;
}

export function validateProjectFile(
	file: MinimalFile,
	existingFiles: ProjectFile[],
	constraints: {
		allowedMode?: "images" | "pdfs" | "all";
		activeGroupId?: string | null;
		planLimits: any;
	},
): ValidationResult {
	if (constraints.activeGroupId) {
		const filesInGroup = existingFiles.filter(
			(f) => f.groupId === constraints.activeGroupId,
		);
		if (filesInGroup.length >= constraints.planLimits.maxFilesPerAnalysis) {
			return {
				isValid: false,
				error: `Limite de ${constraints.planLimits.maxFilesPerAnalysis} fichiers atteinte pour cette analyse.`,
			};
		}
	}
	const isDuplicate = existingFiles.some(
		(f) => f.name === file.name && f.size === file.size,
	);

	if (isDuplicate) {
		return { isValid: false, error: "Ce document est déjà présent." };
	}

	if (file.size > MAX_FILE_SIZE) {
		return { isValid: false, error: "Fichier trop lourd (max 10 Mo)." };
	}

	if (!ALLOWED_MIME_TYPES.includes(file.type)) {
		return { isValid: false, error: "Format non supporté." };
	}

	if (constraints.allowedMode === "images" && !file.type.startsWith("image/")) {
		return {
			isValid: false,
			error: "Désolé, je n'accepte que des images pour cette étape.",
		};
	}
	if (constraints.allowedMode === "pdfs" && file.type !== "application/pdf") {
		return {
			isValid: false,
			error: "Veuillez envoyer un document au format PDF.",
		};
	}

	return { isValid: true };
}
