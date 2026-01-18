"use client";

import { useEffect } from "react";

export default function AuthSessionPage() {
	useEffect(() => {
		const params = new URLSearchParams(window.location.search);
		const accessToken = params.get("access_token");
		const refreshToken = params.get("refresh_token");

		if (accessToken && refreshToken) {
			localStorage.setItem("supabase.access_token", accessToken);
			localStorage.setItem("supabase.refresh_token", refreshToken);

			window.location.replace("/dashboard");
		} else {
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
