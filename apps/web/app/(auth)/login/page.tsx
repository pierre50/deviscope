"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AuthForm } from "@/components/auth/AuthForm";
import { VerifyEmailMessage } from "@/components/auth/VerifyEmailMessage";
import { Brand } from "@/components/ui/Brand";

function LoginContent() {
	const router = useRouter();
	const searchParams = useSearchParams();

	const mode = (searchParams.get("mode") as "login" | "signup") || "login";
	const error = searchParams.get("error");

	const [isAwaitingEmail, setIsAwaitingEmail] = useState(false);
	const [userEmail, setUserEmail] = useState("");

	const handleSignupSuccess = (email: string) => {
		setUserEmail(email);
		setIsAwaitingEmail(true);
	};

	const handleBackFromEmail = () => {
		setIsAwaitingEmail(false);
		router.push("/login?mode=login");
	};

	if (isAwaitingEmail) {
		return (
			<div className="w-full max-w-md p-8 bg-white rounded-[var(--radius)] border shadow-xl shadow-slate-200/50">
				<VerifyEmailMessage email={userEmail} onBack={handleBackFromEmail} />
			</div>
		);
	}

	return (
		<div className="w-full max-w-md p-8 bg-white rounded-[var(--radius)] border shadow-xl shadow-slate-200/50">
			<div className="flex flex-col items-center mb-8 space-y-2">
				<Brand />
				<p className="text-sm text-slate-500 font-medium">
					{mode === "signup"
						? "Créez votre compte expert en quelques secondes"
						: "Heureux de vous revoir !"}
				</p>
			</div>

			{error && (
				<div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-[var(--radius)]">
					<p className="text-sm text-red-700 font-medium">
						{error === "otp_expired"
							? "Le lien de vérification a expiré. Demandez un nouveau lien."
							: error === "otp_invalid"
								? "Le lien de vérification est invalide."
								: error === "no_code"
									? "Code d'authentification manquant."
									: `Erreur d'authentification: ${error}`}
					</p>
					{error === "otp_expired" && (
						<button
							type="button"
							onClick={() => router.push("?mode=login")}
							className="mt-3 text-sm text-red-600 hover:text-red-700 underline"
						>
							Demander un nouveau lien
						</button>
					)}
				</div>
			)}

			<AuthForm defaultMode={mode} onSignupSuccess={handleSignupSuccess} />
		</div>
	);
}

export default function LoginPage() {
	return (
		<div className="flex items-center justify-center min-h-[calc(100vh-64px)] bg-slate-50 px-4">
			<Suspense
				fallback={
					<div className="text-slate-400 font-medium">Chargement...</div>
				}
			>
				<LoginContent />
			</Suspense>
		</div>
	);
}
