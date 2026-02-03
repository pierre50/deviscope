"use client";

import {
	type InitialSignupValues,
	validatePasswordFrontend,
} from "@deviscope/shared";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { apiClient } from "@/lib/api-client";
import { IdentityFields } from "./IdentifyFields";
import { LocationFields } from "./LocationFields";
import { PasswordRequirements } from "./PasswordRequirement";

export function SignUpForm({
	onSuccess,
	initialValues,
}: {
	onSuccess: (email: string) => void;
	initialValues?: InitialSignupValues;
}) {
	const [loading, setLoading] = useState(false);
	const [formData, setFormData] = useState({
		email: "",
		password: "",
		firstName: "",
		lastName: "",
		zipCode: initialValues?.zipCode || "",
		region: "",
	});

	const passwordValidation = validatePasswordFrontend(formData.password);
	const passwordError =
		formData.password.length > 0
			? !passwordValidation.isValid
				? "Le mot de passe ne respecte pas tous les critères"
				: null
			: null;

	const isEmailValid =
		formData.email.includes("@") && formData.email.includes(".");

	const canSubmit =
		formData.email &&
		isEmailValid &&
		passwordValidation.isValid &&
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
			<IdentityFields formData={formData} setFormData={setFormData} />

			<LocationFields formData={formData} setFormData={setFormData} />

			{/* Email */}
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

			{/* Password */}
			<FormField label="Mot de passe" error={passwordError}>
				<PasswordInput
					value={formData.password}
					onChange={(e) =>
						setFormData({ ...formData, password: e.target.value })
					}
					error={!!passwordError}
					placeholder="Au moins 8 caractères"
					className="h-9"
				/>

				{/* ✅ Afficher les critères du mot de passe */}
				{formData.password && (
					<PasswordRequirements validation={passwordValidation} />
				)}
			</FormField>

			<Button
				type="submit"
				loading={loading}
				className="w-full py-7 font-bold text-lg shadow-xl"
				disabled={!canSubmit}
			>
				Créer mon compte
			</Button>
		</form>
	);
}
