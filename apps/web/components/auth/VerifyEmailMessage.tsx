"use client";

import { MailCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface VerifyEmailMessageProps {
	email: string;
	onBack: () => void;
}

export function VerifyEmailMessage({ email, onBack }: VerifyEmailMessageProps) {
	return (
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
					<span className="font-semibold text-slate-900">{email}</span>.
				</p>
			</div>

			<p className="text-xs text-slate-400 italic">
				Votre compte sera activé dès que vous aurez cliqué sur le lien.
			</p>

			<Button
				className="w-full rounded-[var(--radius)] py-6 font-bold"
				onClick={onBack}
			>
				Retour à la connexion
			</Button>
		</div>
	);
}
