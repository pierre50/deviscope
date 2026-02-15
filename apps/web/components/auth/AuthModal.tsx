"use client";

import { useState } from "react";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/Dialog";
import { AuthForm } from "./AuthForm";
import { VerifyEmailMessage } from "./VerifyEmailMessage";

export function AuthModal({
	open,
	defaultMode = "login",
	initialSignupValues,
	onOpenChange,
}: {
	open: boolean;
	defaultMode?: "login" | "signup";
	onOpenChange: (open: boolean) => void;
	initialSignupValues: any;
}) {
	const [isAwaitingEmail, setIsAwaitingEmail] = useState(false);
	const [userEmail, setUserEmail] = useState("");

	const handleOpenChange = (newOpen: boolean) => {
		onOpenChange(newOpen);
		if (!newOpen) {
			setTimeout(() => setIsAwaitingEmail(false), 300);
		}
	};

	const handleSignupSuccess = (email: string) => {
		setUserEmail(email);
		setIsAwaitingEmail(true);
	};

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogContent className="sm:max-w-[420px] rounded-[var(--radius)] p-8">
				{!isAwaitingEmail ? (
					<>
						<DialogHeader className="space-y-3">
							<DialogTitle className="text-3xl font-black text-center tracking-tight">
								Deviscope
							</DialogTitle>
							<DialogDescription className="text-center text-muted-foreground font-medium">
								Connectez-vous pour lancer votre expertise IA et sauvegarder vos
								résultats.
							</DialogDescription>
						</DialogHeader>

						<AuthForm
							defaultMode={defaultMode}
							initialSignupValues={initialSignupValues}
							onSignupSuccess={handleSignupSuccess}
						/>
					</>
				) : (
					<VerifyEmailMessage
						email={userEmail}
						onBack={() => onOpenChange(false)}
					/>
				)}
			</DialogContent>
		</Dialog>
	);
}
