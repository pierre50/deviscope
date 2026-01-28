import { Loader2, Trash2 } from "lucide-react";
import type React from "react";
import { useState } from "react";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface DangerZoneActionProps {
	title: string;
	description: string;
	buttonText: string;
	dialogTitle: string;
	dialogDescription: string;
	confirmationValue: string; // L'email ou le texte à copier pour valider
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

	const handleConfirm = async (e: React.MouseEvent) => {
		e.preventDefault(); // On empêche la fermeture auto pour gérer l'async
		await onConfirm();
		setInputValue("");
	};

	return (
		<div className="p-6 border border-red-100 bg-red-50/50 rounded-md flex flex-col md:flex-row md:items-center justify-between gap-4">
			<div className="space-y-1">
				<p className="font-semibold text-red-900">{title}</p>
				<p className="text-sm text-red-700/80">{description}</p>
			</div>

			<AlertDialog>
				<AlertDialogTrigger asChild>
					<Button variant="destructive" className="gap-2 shrink-0">
						<Trash2 size={16} />
						{buttonText}
					</Button>
				</AlertDialogTrigger>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle className="text-red-900">
							{dialogTitle}
						</AlertDialogTitle>
						<AlertDialogDescription asChild className="space-y-4">
							<div>
								<p className="text-slate-600">{dialogDescription}</p>

								<div className="bg-amber-100 border border-amber-200 p-3 rounded-md text-amber-800 text-sm">
									Veuillez saisir <strong>{confirmationValue}</strong> pour
									confirmer.
								</div>

								<div className="space-y-2">
									<Label htmlFor="confirm-value">Confirmation</Label>
									<Input
										id="confirm-value"
										value={inputValue}
										onChange={(e) => setInputValue(e.target.value)}
										placeholder={confirmationValue}
										className="bg-white"
									/>
								</div>
							</div>
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel onClick={() => setInputValue("")}>
							Annuler
						</AlertDialogCancel>
						<AlertDialogAction
							disabled={inputValue !== confirmationValue || isLoading}
							onClick={handleConfirm}
							className="bg-red-600 hover:bg-red-700 text-white"
						>
							{isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
							Confirmer la suppression
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}
