"use client";

import type { Project } from "@deviscope/shared";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { LoginForm } from "./LoginForm";
import { SignUpForm } from "./SignupForm";

interface AuthFormProps {
	onLoginSuccess?: (project?: Project) => void;
	onSignupSuccess?: (email: string) => void;
	defaultMode?: "login" | "signup";
}
export function AuthForm({
	onLoginSuccess,
	onSignupSuccess,
	defaultMode = "login",
}: AuthFormProps) {
	const [mode, setMode] = useState<"login" | "signup">(defaultMode);

	return (
		<div className="space-y-6">
			{mode === "login" ? (
				<LoginForm onSuccess={(project) => onLoginSuccess?.(project)} />
			) : (
				<SignUpForm onSuccess={(email) => onSignupSuccess?.(email)} />
			)}

			<div className="relative flex justify-center text-xs uppercase">
				<span className="px-2 text-slate-400">Ou</span>
			</div>

			<Button
				variant="ghost"
				onClick={() => setMode(mode === "login" ? "signup" : "login")}
				className="w-full text-sm text-slate-500 rounded-[var(--radius)]"
			>
				{mode === "login"
					? "Pas encore de compte ? Inscrivez-vous"
					: "Déjà un compte ? Connectez-vous"}
			</Button>
		</div>
	);
}
