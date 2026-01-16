"use client";

import { useEffect } from "react";

export default function AuthSessionPage() {
	useEffect(() => {
		// 1. On récupère les tokens dans l'URL (query params)
		const params = new URLSearchParams(window.location.search);
		const accessToken = params.get("access_token");
		const refreshToken = params.get("refresh_token");

		if (accessToken && refreshToken) {
			// 2. On stocke les tokens dans le localStorage
			// Utilise les clés standards ou celles attendues par ton futur client API
			localStorage.setItem("supabase.access_token", accessToken);
			localStorage.setItem("supabase.refresh_token", refreshToken);

			// 3. On redirige vers l'application (le dashboard)
			// On utilise replace pour que l'utilisateur ne revienne pas sur cette page via "Précédent"
			window.location.replace("/dashboard");
		} else {
			// En cas de problème, retour au login avec une erreur
			window.location.replace("/login?error=session_invalid");
		}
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
