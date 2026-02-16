"use client";

import type { InitialSignupValues } from "@deviscope/shared";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Typography } from "../ui/Typography";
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
		<div className="space-y-4">
			{mode === "login" ? (
				<LoginForm />
			) : (
				<SignUpForm
					initialValues={initialSignupValues}
					onSuccess={(email) => onSignupSuccess?.(email)}
				/>
			)}

			<div className="relative flex pt-3 justify-center">
				<Typography variant="xs" color="muted">
					Ou
				</Typography>
			</div>

			<Button
				variant="ghost"
				fullWidth
				onClick={() => setMode(mode === "login" ? "signup" : "login")}
			>
				{mode === "login"
					? "Pas encore de compte ? Inscrivez-vous"
					: "Déjà un compte ? Connectez-vous"}
			</Button>
		</div>
	);
}
