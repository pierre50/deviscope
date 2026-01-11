import { createClient } from "@supabase/supabase-js";

// On utilise un "getter" pour s'assurer que process.env est prêt au moment de l'accès
export const supabase = {
	get client() {
		return createClient(
			process.env.SUPABASE_URL!,
			process.env.SUPABASE_SERVICE_ROLE_KEY!,
		);
	},
};
