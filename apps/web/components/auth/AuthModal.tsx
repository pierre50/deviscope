"use client";

import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/Dialog";
import { Brand } from "../ui/Brand";
import { AuthForm } from "./AuthForm";

export function AuthModal({
	open,
	defaultMode = "login",
	initialSignupValues,
	onOpenChange,
}: {
	open: boolean;
	defaultMode?: "login" | "signup";
	onOpenChange: (open: boolean) => void;
	initialSignupValues?: any;
}) {
	const handleOpenChange = (newOpen: boolean) => {
		onOpenChange(newOpen);
	};

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogContent className="sm:max-w-[420px]">
				<DialogHeader className="space-y-3">
					<DialogTitle className="text-center">
						<Brand />
					</DialogTitle>
					<DialogDescription className="text-center">
						Connectez-vous pour accéder à votre analyse complète.
					</DialogDescription>
				</DialogHeader>

				<AuthForm
					defaultMode={defaultMode}
					initialSignupValues={initialSignupValues}
				/>
			</DialogContent>
		</Dialog>
	);
}
