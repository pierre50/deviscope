"use client";

import type { InitialSignupValues } from "@deviscope/shared";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { LoginForm } from "./LoginForm";
import { SignUpForm } from "./SignupForm";

interface AuthFormProps {
	onSignupSuccess?: (email: string) => void;
	defaultMode?: "login" | "signup";
	initialSignupValues?: InitialSignupValues;
}
export function AuthForm({
	onSignupSuccess,
	initialSignupValues,
	defaultMode = "login",
}: AuthFormProps) {
	const [mode, setMode] = useState<"login" | "signup">(defaultMode);

	return (
		<div className="space-y-6">
			{mode === "login" ? (
				<LoginForm />
			) : (
				<SignUpForm
					initialValues={initialSignupValues}
					onSuccess={(email) => onSignupSuccess?.(email)}
				/>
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
