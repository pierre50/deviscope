"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { IdentityFields, LocationFields } from "@/components/auth/FormFields";
import { PasswordField } from "@/components/auth/PasswordField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiClient } from "@/lib/api-client";
import { PASSWORD_MIN_LENGTH } from "@/lib/auth-validation";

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

	const isPasswordValid = formData.password.length >= PASSWORD_MIN_LENGTH;
	const canSubmit = formData.email && isPasswordValid && formData.region;

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		if (!formData.region) {
			toast.error("Veuillez saisir un code postal valide.");
			return;
		}

		if (!isPasswordValid) {
			toast.error(
				`Le mot de passe doit faire au moins ${PASSWORD_MIN_LENGTH} caractères.`,
			);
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

			<div className="space-y-2">
				<Label htmlFor="email" className="text-slate-700 font-semibold text-xs">
					Email professionnel
				</Label>
				<Input
					id="email"
					type="email"
					required
					placeholder="expert@deviscope.fr"
					value={formData.email}
					onChange={(e) => setFormData({ ...formData, email: e.target.value })}
					className="rounded-md border-slate-200 h-9"
				/>
			</div>

			<PasswordField
				label="Mot de passe"
				value={formData.password}
				onChange={(val) => setFormData({ ...formData, password: val })}
				showError={formData.password.length > 0}
			/>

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
