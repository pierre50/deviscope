"use client";

import { STORAGE_KEYS } from "@deviscope/shared";
import { useEffect } from "react";
import { toast } from "sonner";
import { apiClient } from "@/lib/api-client";

export default function AuthSessionPage() {
	useEffect(() => {
		const handleAuthCallback = async () => {
			const hash = window.location.hash.substring(1);
			const params = new URLSearchParams(hash);

			const accessToken = params.get("access_token");
			const refreshToken = params.get("refresh_token");

			if (!accessToken || !refreshToken) {
				window.location.replace("/login?error=session_invalid");
				return;
			}

			localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
			localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken); 

			const projectId = localStorage.getItem(STORAGE_KEYS.TEMP_PROJECT_ID);

			if (projectId) {
				try {
					await apiClient.post("/projects/migrate-from-session", {
						projectId,
					});
					toast.success("Vos projets ont été synchronisés");
				} catch (error) {
					console.warn("Migration failed:", error);
				}

				localStorage.removeItem(STORAGE_KEYS.TEMP_PROJECT_ID);
			}

			window.location.replace("/dashboard");
		};

		handleAuthCallback();
	}, []);

	return (
		<div
			style={{
				display: "flex",
				justifyContent: "center",
				alignItems: "center",
				height: "100vh",
			}}
		>
			<p>Finalisation de la connexion en cours...</p>
		</div>
	);
}
