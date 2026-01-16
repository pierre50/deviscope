const API_URL =
	process.env.NEXT_PUBLIC_FASTIFY_API_URL || "http://localhost:3002/api";

async function getAuthHeaders(isFormData = false, hasBody = false) {
	const token =
		typeof window !== "undefined"
			? localStorage.getItem("supabase.access_token")
			: null;

	const headers: Record<string, string> = {};

	if (token) {
		headers["Authorization"] = `Bearer ${token}`;
	}

	if (!isFormData && hasBody) {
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

	async post(
		endpoint: string,
		data: any,
		isFormData = false,
		customHeaders = {},
	) {
		const defaultHeaders = await getAuthHeaders(isFormData, !isFormData);
		const res = await fetch(`${API_URL}${endpoint}`, {
			method: "POST",
			headers: {
				...defaultHeaders,
				...customHeaders,
			},
			body: isFormData ? data : JSON.stringify(data),
		});
		if (!res.ok) throw new Error("Erreur lors de l'envoi");
		return res.json();
	},

	async patch(endpoint: string, data: any) {
		const headers = await getAuthHeaders(false, true);
		const res = await fetch(`${API_URL}${endpoint}`, {
			method: "PATCH",
			headers,
			body: JSON.stringify(data),
		});
		if (!res.ok) throw new Error("Erreur lors de la mise à jour");
		return res.json();
	},

	async delete(endpoint: string) {
		const headers = await getAuthHeaders();
		const finalUrl = endpoint.startsWith("http")
			? endpoint
			: `${API_URL}${endpoint}`;

		const res = await fetch(finalUrl, {
			method: "DELETE",
			headers,
		});

		if (!res.ok) throw new Error("Erreur lors de la suppression");

		if (res.status === 204) return null;

		return res.json();
	},
};
