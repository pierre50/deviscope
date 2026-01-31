"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { apiClient } from "@/lib/api-client";
import { PASSWORD_MIN_LENGTH, validatePassword } from "@/lib/auth-validation";
import { IdentityFields } from "./IdentifyFields";
import { LocationFields } from "./LocationFields";

export function SignUpForm({
	onSuccess,
}: {
	onSuccess: (email: string) => void;
}) {
	const [loading, setLoading] = useState(false);
	const [formData, setFormData] = useState({
		email: "",
		password: "",
		firstName: "",
		lastName: "",
		zipCode: "",
		region: "",
	});

	const passwordError =
		formData.password.length > 0 ? validatePassword(formData.password) : null;
	const isEmailValid =
		formData.email.includes("@") && formData.email.includes(".");

	const canSubmit =
		formData.email &&
		isEmailValid &&
		formData.password.length >= PASSWORD_MIN_LENGTH &&
		formData.region &&
		formData.firstName &&
		formData.lastName;

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		if (!canSubmit) {
			toast.error("Veuillez remplir correctement tous les champs.");
			return;
		}

		setLoading(true);
		try {
			await apiClient.post("/auth/signup", {
				...formData,
				country: "France",
			});

			toast.success("Vérifiez votre boîte mail !");
			onSuccess(formData.email);
		} catch (error: any) {
			toast.error(
				error.response?.data?.message || "Erreur lors de l'inscription",
			);
		} finally {
			setLoading(false);
		}
	};

	return (
		<form
			onSubmit={handleSubmit}
			className="space-y-4 animate-in fade-in duration-500"
		>
			{/* Note: Pense à passer 'errors' à ces composants si tu veux du rouge dessus aussi */}
			<IdentityFields formData={formData} setFormData={setFormData} />

			<LocationFields formData={formData} setFormData={setFormData} />

			{/* Email avec FormField */}
			<FormField
				label="Email professionnel"
				error={
					formData.email.length > 5 && !isEmailValid ? "Email invalide" : null
				}
			>
				<Input
					id="email"
					type="email"
					required
					placeholder="expert@deviscope.fr"
					value={formData.email}
					error={formData.email.length > 5 && !isEmailValid}
					onChange={(e) => setFormData({ ...formData, email: e.target.value })}
					className="h-9"
				/>
			</FormField>

			{/* Password avec FormField + PasswordInput (Remplace PasswordField) */}
			<FormField label="Mot de passe" error={passwordError}>
				<PasswordInput
					value={formData.password}
					onChange={(e) =>
						setFormData({ ...formData, password: e.target.value })
					}
					error={!!passwordError}
					placeholder="6 caractères minimum"
					className="h-9"
				/>
			</FormField>

			<Button
				type="submit"
				className="w-full py-7 font-bold text-lg shadow-xl"
				disabled={loading || !canSubmit}
			>
				{loading ? (
					<Loader2 className="h-5 w-5 animate-spin" />
				) : (
					"Créer mon profil expert"
				)}
			</Button>
		</form>
	);
}
