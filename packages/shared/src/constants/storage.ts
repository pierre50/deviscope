export const STORAGE_KEYS = {
	TEMP_PROJECT_ID: "temp_deviscope_project_id",
	TEMP_REDIRECT_SUFFIX: "temp_deviscope_redirect_suffix",
	TEMP_DEVIS_FILE_IDS: "temp_deviscope_devis_file_ids",
	ACCESS_TOKEN: "supabase.access_token",
	REFRESH_TOKEN: "supabase.refresh_token",
	SESSION_ID: "session_id",
} as const;

export const APP_CONFIG = {
	IS_BETA: false,
	BETA_MESSAGE:
		"Deviscope est en phase bêta. Les fonctionnalités et tarifs peuvent changer.",
	SUPPORT_EMAIL: "contact@deviscope.fr",
} as const;

export const MAX_FILES = 10;
export const MAX_SIZE_MB = 10;
export const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;
