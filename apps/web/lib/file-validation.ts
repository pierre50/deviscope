import type { ProjectFile } from "@/types/project";

export const MAX_FILE_SIZE = 10 * 1024 * 1024;
export const ALLOWED_MIME_TYPES = [
	"application/pdf",
	"image/png",
	"image/jpeg",
	"image/webp",
];

interface ValidationResult {
	isValid: boolean;
	error?: string;
}

export function validateProjectFile(
	file: File,
	existingFiles: ProjectFile[],
	constraints: { allowedMode?: "images" | "pdfs" | "all" } = {},
): ValidationResult {
	if (existingFiles.length >= 10) {
		return {
			isValid: false,
			error: "Vous avez atteint la limite de 10 fichiers pour ce projet.",
		};
	}

	const isDuplicate = existingFiles.some(
		(f) => f.name === file.name && f.size === file.size,
	);
	if (isDuplicate) {
		return {
			isValid: false,
			error: "Ce document est déjà présent dans votre dossier.",
		};
	}

	if (file.size > MAX_FILE_SIZE) {
		return {
			isValid: false,
			error: "Ce fichier est trop lourd. La limite est de 10 Mo.",
		};
	}

	if (!ALLOWED_MIME_TYPES.includes(file.type)) {
		return {
			isValid: false,
			error: "Format non supporté (PDF ou Images uniquement).",
		};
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
