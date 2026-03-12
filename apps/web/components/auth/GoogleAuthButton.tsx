"use client";
import { useEffect } from "react";
import { toast } from "sonner";
import { useUser } from "@/context/UserContext";
import { apiClient } from "@/lib/api-client";

declare global {
	interface Window {
		google: {
			accounts: {
				id: {
					initialize: (config: object) => void;
					renderButton: (element: HTMLElement, config: object) => void;
					prompt: () => void;
				};
			};
		};
	}
}

export function GoogleAuthButton() {
	const { login } = useUser();

	const handleCredential = async (response: { credential: string }) => {
		try {
			const { data } = await apiClient.post("/auth/google/callback", {
				credential: response.credential,
			});
			await login(data.session.accessToken, data.session.refreshToken);
		} catch (err) {
			console.error("Erreur Google Auth:", err);
			toast.error("Connexion Google échouée, veuillez réessayer");
		}
	};

	const initializeGoogle = () => {
		if (!window.google) return;

		window.google.accounts.id.initialize({
			client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!,
			callback: handleCredential,
			use_fedcm_for_prompt: true,
			auto_select: true,
			itp_support: true,
		});

		const buttonEl = document.getElementById("google-signin-button");
		if (buttonEl) {
			window.google.accounts.id.renderButton(buttonEl, {
				theme: "outline",
				size: "large",
				width: buttonEl.offsetWidth,
				text: "continue_with",
				locale: "fr",
				shape: "rectangular",
			});
		}

		window.google.accounts.id.prompt();
	};

	useEffect(() => {
		if (
			document.querySelector(
				`script[src="https://accounts.google.com/gsi/client"]`,
			)
		) {
			initializeGoogle();
			return;
		}

		const script = document.createElement("script");
		script.src = "https://accounts.google.com/gsi/client";
		script.async = true;
		script.onload = initializeGoogle;
		document.body.appendChild(script);
	}, []);

	return (
		<div className="w-full space-y-4 mb-6">
			<div id="google-signin-button" className="w-full" />

			<div className="relative flex items-center">
				<div className="flex-grow border-t border-slate-100" />
				<span className="flex-shrink mx-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">
					ou
				</span>
				<div className="flex-grow border-t border-slate-100" />
			</div>
		</div>
	);
}
