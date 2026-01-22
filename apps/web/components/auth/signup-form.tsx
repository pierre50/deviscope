"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { IdentityFields, LocationFields } from "@/components/auth/FormFields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { apiClient } from "@/lib/api-client";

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

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		if (!formData.region) {
			toast.error("Veuillez saisir un code postal valide.");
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
				<Label htmlFor="email" className="text-slate-700 font-semibold">
					Email professionnel
				</Label>
				<Input
					id="email"
					type="email"
					required
					placeholder="expert@deviscope.fr"
					value={formData.email}
					onChange={(e) => setFormData({ ...formData, email: e.target.value })}
					className="rounded-xl border-slate-200"
				/>
			</div>

			<div className="space-y-2">
				<Label htmlFor="password" className="text-slate-700 font-semibold">
					Mot de passe
				</Label>
				<PasswordInput
					id="password"
					required
					value={formData.password}
					onChange={(e) =>
						setFormData({ ...formData, password: e.target.value })
					}
					className="rounded-xl border-slate-200"
				/>
			</div>

			<Button
				type="submit"
				className="w-full py-7 bg-primary hover:bg-primary text-white font-bold text-lg rounded-2xl shadow-xl shadow-primary/10 transition-all active:scale-[0.98]"
				disabled={loading}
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
