"use client";

import { Loader2, Trash2 } from "lucide-react";
import type React from "react";
import { useState } from "react";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@/components/ui/AlertDialog";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";

interface DangerZoneActionProps {
	title: string;
	description: string;
	buttonText: string;
	dialogTitle: string;
	dialogDescription: string;
	confirmationValue: string;
	onConfirm: () => Promise<void>;
	isLoading?: boolean;
}

export function DangerZoneAction({
	title,
	description,
	buttonText,
	dialogTitle,
	dialogDescription,
	confirmationValue,
	onConfirm,
	isLoading = false,
}: DangerZoneActionProps) {
	const [inputValue, setInputValue] = useState("");

	// On affiche une "erreur" visuelle seulement si l'utilisateur a commencé à taper
	// et que ça ne correspond pas encore à la valeur attendue.
	const isError = inputValue.length > 0 && inputValue !== confirmationValue;

	const handleConfirm = async (e: React.MouseEvent) => {
		e.preventDefault();
		await onConfirm();
		setInputValue("");
	};

	return (
		<div className="p-6 border border-red-100 bg-red-50/50 rounded-[var(--radius)] flex flex-col md:flex-row md:items-center justify-between gap-4">
			<div className="space-y-1">
				<p className="font-semibold text-red-900">{title}</p>
				<p className="text-sm text-red-700/80">{description}</p>
			</div>

			<AlertDialog>
				<AlertDialogTrigger asChild>
					<Button variant="destructive">
						<Trash2 size={16} />
						{buttonText}
					</Button>
				</AlertDialogTrigger>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle className="text-red-900 font-bold">
							{dialogTitle}
						</AlertDialogTitle>
						<div className="space-y-4">
							<p className="text-sm text-slate-600">{dialogDescription}</p>

							<div className="bg-amber-50 border border-amber-200 p-3 rounded-[var(--radius)] text-amber-800 text-xs leading-relaxed">
								Pour confirmer, veuillez saisir{" "}
								<span className="inline-flex items-center rounded-[var(--radius)] border border-amber-300 bg-amber-100 px-1.5 py-0.5 font-mono font-semibold text-amber-900 select-all">
									{confirmationValue}
								</span>
							</div>

							<FormField
								label="Confirmation de sécurité"
								error={isError ? "Le texte ne correspond pas" : null}
							>
								<Input
									id="confirm-value"
									value={inputValue}
									onChange={(e) => setInputValue(e.target.value)}
									placeholder={confirmationValue}
									error={isError}
									autoComplete="off"
								/>
							</FormField>
						</div>
					</AlertDialogHeader>
					<AlertDialogFooter className="mt-4">
						<AlertDialogCancel
							onClick={() => setInputValue("")}
							className="font-medium"
						>
							Annuler
						</AlertDialogCancel>
						<AlertDialogAction asChild>
							<Button
								variant="destructive"
								loading={isLoading}
								disabled={inputValue !== confirmationValue || isLoading}
								onClick={handleConfirm}
							>
								Confirmer la suppression
							</Button>
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}
