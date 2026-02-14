"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AuthForm } from "@/components/auth/AuthForm";
import { VerifyEmailMessage } from "@/components/auth/VerifyEmailMessage";
import { Brand } from "@/components/ui/Brand";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Typography } from "@/components/ui/Typography";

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
			<div className="w-full max-w-md">
				<Card>
					<CardContent>
						<VerifyEmailMessage
							email={userEmail}
							onBack={handleBackFromEmail}
						/>
					</CardContent>
				</Card>
			</div>
		);
	}

	return (
		<div className="w-full max-w-md">
			<Card>
				<CardHeader>
					<div className="flex flex-col items-center space-y-2">
						<Brand />
						<Typography variant="p">
							{mode === "signup"
								? "Créez votre compte expert en quelques secondes"
								: "Heureux de vous revoir !"}
						</Typography>
					</div>
				</CardHeader>
				<CardContent>
					{error && (
						<div className="mb-6">
							<Typography variant="p">
								{error === "otp_expired"
									? "Le lien de vérification a expiré. Demandez un nouveau lien."
									: error === "otp_invalid"
										? "Le lien de vérification est invalide."
										: error === "no_code"
											? "Code d'authentification manquant."
											: `Erreur d'authentification: ${error}`}
							</Typography>
							{error === "otp_expired" && (
								<Button
									className="mt-4"
									fullWidth
									variant="default"
									onClick={() => router.push("?mode=login")}
								>
									Demander un nouveau lien
								</Button>
							)}
						</div>
					)}

					<AuthForm defaultMode={mode} onSignupSuccess={handleSignupSuccess} />
				</CardContent>
			</Card>
		</div>
	);
}

export default function LoginPage() {
	return (
		<div className="flex items-center justify-center min-h-[calc(100vh-64px)] bg-slate-50 px-4">
			<Suspense fallback={<Typography variant="p">Chargement...</Typography>}>
				<LoginContent />
			</Suspense>
		</div>
	);
}
