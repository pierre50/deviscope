export const STORAGE_KEYS = {
	TEMP_PROJECT_ID: "temp_deviscope_project_id",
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
