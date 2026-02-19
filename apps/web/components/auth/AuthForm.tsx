"use client";

import type { InitialSignupValues } from "@deviscope/shared";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Typography } from "../ui/Typography";
import { LoginForm } from "./LoginForm";
import { SignUpForm } from "./SignupForm";

interface AuthFormProps {
	defaultMode?: "login" | "signup";
	initialSignupValues?: InitialSignupValues;
}
export function AuthForm({
	initialSignupValues,
	defaultMode = "login",
}: AuthFormProps) {
	const [mode, setMode] = useState<"login" | "signup">(defaultMode);

	console.log("initialSignupValues", initialSignupValues);
	return (
		<div className="space-y-4">
			{mode === "login" ? (
				<LoginForm />
			) : (
				<SignUpForm initialValues={initialSignupValues} />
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
