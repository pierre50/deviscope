"use client";

import { STORAGE_KEYS } from "@deviscope/shared";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";
import { Typography } from "@/components/ui/Typography";
import { useUser } from "@/context/UserContext";
import { apiClient } from "@/lib/api-client";

export default function AuthSessionPage() {
	const router = useRouter();
	const { login } = useUser();

	// biome-ignore lint/correctness/useExhaustiveDependencies: scroll needs to trigger whenever messages array updates
	useEffect(() => {
		const handleAuthCallback = async () => {
			const searchParams = new URLSearchParams(window.location.search);
			const code = searchParams.get("code");

			if (code) {
				try {
					// On appelle ta nouvelle route Fastify
					const response = await apiClient.post("/auth/google/callback", {
						code,
					});
					const { data } = response;

					if (data.success && data.data.session) {
						login(
							data.data.session.accessToken,
							data.data.session.refreshToken,
						);
						window.location.replace("/dashboard");
						return;
					}
				} catch (error) {
					console.error("Google Auth Error:", error);
					toast.error("Échec de la connexion avec Google");
					router.push("/login?error=google_failed");
					return;
				}
			}

			const hash = window.location.hash.substring(1);
			const params = new URLSearchParams(hash);

			const accessToken = params.get("access_token");
			const refreshToken = params.get("refresh_token");
			const type = params.get("type");
			const errorCode = params.get("error_code");
			const error = params.get("error");

			if (errorCode === "otp_expired") {
				toast.error("Le lien a expiré");
				router.push("/login?error=otp_expired");
				return;
			}

			if (errorCode === "otp_invalid") {
				toast.error("Le lien est invalide");
				router.push("/login?error=otp_invalid");
				return;
			}

			if (error) {
				toast.error("Erreur d'authentification");
				router.push("/login?error=auth_failed");
				return;
			}

			if (type === "recovery" && accessToken) {
				router.push(`/auth/reset-password#access_token=${accessToken}`);
				return;
			}

			if (type === "signup" && accessToken && refreshToken) {
				login(accessToken, refreshToken);
				window.location.replace("/dashboard");
				return;
			}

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
			<Typography>Finalisation en cours...</Typography>
		</div>
	);
}
