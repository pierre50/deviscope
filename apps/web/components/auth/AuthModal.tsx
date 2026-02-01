"use client";

import { MailCheck } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Buttond";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/Dialogd";
import { AuthForm } from "./AuthForm";

export function AuthModal({
	open,
	defaultMode = "login",
	onOpenChange,
}: {
	open: boolean;
	defaultMode?: "login" | "signup";
	onOpenChange: (open: boolean) => void;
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
							<DialogDescription className="text-center text-slate-500 font-medium">
								Connectez-vous pour lancer votre expertise IA et sauvegarder vos
								résultats.
							</DialogDescription>
						</DialogHeader>

						<AuthForm
							defaultMode={defaultMode}
							onLoginSuccess={() => onOpenChange(false)}
							onSignupSuccess={handleSignupSuccess}
						/>
					</>
				) : (
					<div className="py-6 flex flex-col items-center text-center space-y-6">
						<div className="bg-primary/10 p-4 rounded-full">
							<MailCheck className="h-12 w-12 text-primary" />
						</div>

						<div className="space-y-2">
							<h3 className="text-2xl font-bold tracking-tight">
								Vérifiez vos emails
							</h3>
							<p className="text-slate-500 text-sm leading-relaxed">
								Un lien de confirmation a été envoyé à <br />
								<span className="font-semibold text-slate-900">
									{userEmail}
								</span>
								.
							</p>
						</div>

						<p className="text-xs text-slate-400 italic">
							Le projet sera automatiquement créé dès que vous aurez cliqué sur
							le lien.
						</p>

						<Button
							className="w-full rounded-[var(--radius)] py-6 font-bold"
							onClick={() => onOpenChange(false)}
						>
							Fermer
						</Button>
					</div>
				)}
			</DialogContent>
		</Dialog>
	);
}
