import { createClient } from "@/utils/supabase/client";

const API_URL =
	process.env.NEXT_PUBLIC_FASTIFY_API_URL || "http://localhost:3002/api";

async function getAuthHeaders(isFormData = false) {
	const supabase = createClient();
	const {
		data: { session },
	} = await supabase.auth.getSession();

	const headers: Record<string, string> = {};

	// Injection du Token JWT
	if (session?.access_token) {
		headers["Authorization"] = `Bearer ${session.access_token}`;
	}

	// Gestion du Content-Type
	if (!isFormData) {
		headers["Content-Type"] = "application/json";
	}

	return headers;
}

export const apiClient = {
	async get(
		endpoint: string,
		options: { responseType?: "json" | "blob" } = {},
	) {
		const { responseType = "json" } = options;
		const headers = await getAuthHeaders();
		const finalUrl = endpoint.startsWith("http")
			? endpoint
			: `${API_URL}${endpoint}`;

		const res = await fetch(finalUrl, {
			method: "GET",
			headers,
		});
		if (!res.ok) throw new Error("Erreur lors de la récupération");
		if (responseType === "blob") {
			return res.blob();
		}
		return res.json();
	},

	async post(endpoint: string, data: any, isFormData = false) {
		const headers = await getAuthHeaders(isFormData);
		const res = await fetch(`${API_URL}${endpoint}`, {
			method: "POST",
			headers,
			body: isFormData ? data : JSON.stringify(data),
		});
		if (!res.ok) throw new Error("Erreur lors de l'envoi");
		return res.json();
	},

	async patch(endpoint: string, data: any) {
		const headers = await getAuthHeaders();
		const res = await fetch(`${API_URL}${endpoint}`, {
			method: "PATCH",
			headers,
			body: JSON.stringify(data),
		});
		if (!res.ok) throw new Error("Erreur lors de la mise à jour");
		return res.json();
	},
};
