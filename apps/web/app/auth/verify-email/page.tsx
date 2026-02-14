"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";
import { Typography } from "@/components/ui/Typography";
import { useUser } from "@/context/UserContext";

export default function VerifyEmailPage() {
	const router = useRouter();
	const { login } = useUser();

	useEffect(() => {
		const handleVerification = async () => {
			try {
				// ✅ Parser le fragment
				const hash = window.location.hash.substring(1);
				const params = new URLSearchParams(hash);

				const accessToken = params.get("access_token");
				const refreshToken = params.get("refresh_token");
				const error = params.get("error");
				const errorCode = params.get("error_code");

				// ❌ Erreur : lien expiré
				if (errorCode === "otp_expired") {
					toast.error("Le lien a expiré");
					router.push("/auth/request-verification-email?error=otp_expired");
					return;
				}

				// ❌ Erreur : lien invalide
				if (errorCode === "otp_invalid") {
					toast.error("Le lien est invalide");
					router.push("/auth/request-verification-email?error=otp_invalid");
					return;
				}

				// ❌ Autre erreur
				if (error) {
					toast.error("Erreur d'authentification");
					router.push("/login?error=auth_failed");
					return;
				}

				if (accessToken && refreshToken) {
					await login(accessToken, refreshToken);
					return;
				}

				router.push("/login?error=session_invalid");
			} catch (error: any) {
				console.error("Verification error:", error);
				toast.error("Erreur lors de la vérification");
				router.push("/login?error=verification_failed");
			}
		};

		handleVerification();
	}, [router, login]);

	return (
		<div className="flex items-center justify-center min-h-screen">
			<Typography>Vérification en cours...</Typography>
		</div>
	);
}
