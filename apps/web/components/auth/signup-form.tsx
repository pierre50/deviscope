"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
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

	const handleZipChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const zip = e.target.value.replace(/\D/g, "").slice(0, 5);
		setFormData((prev) => ({ ...prev, zipCode: zip }));

		if (zip.length === 5) {
			try {
				const res = await fetch(
					`https://geo.api.gouv.fr/communes?codePostal=${zip}&fields=nom,departement`,
				);
				const data = await res.json();
				if (data.length > 0) {
					setFormData((prev) => ({ ...prev, region: data[0].departement.nom }));
				} else {
					toast.error("Code postal inconnu");
				}
			} catch (err) {
				console.error("Erreur géo-api", err);
			}
		}
	};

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
			<div className="grid grid-cols-2 gap-4">
				<div className="space-y-2">
					<Label htmlFor="firstName" className="text-slate-700 font-semibold">
						Prénom
					</Label>
					<Input
						id="firstName"
						required
						placeholder="Jean"
						value={formData.firstName}
						onChange={(e) =>
							setFormData({ ...formData, firstName: e.target.value })
						}
						className="rounded-xl border-slate-200"
					/>
				</div>
				<div className="space-y-2">
					<Label htmlFor="lastName" className="text-slate-700 font-semibold">
						Nom
					</Label>
					<Input
						id="lastName"
						required
						placeholder="Dupont"
						value={formData.lastName}
						onChange={(e) =>
							setFormData({ ...formData, lastName: e.target.value })
						}
						className="rounded-xl border-slate-200"
					/>
				</div>
			</div>

			<div className="grid grid-cols-2 gap-4">
				<div className="space-y-2">
					<Label htmlFor="zipCode" className="text-slate-700 font-semibold">
						Code Postal
					</Label>
					<Input
						id="zipCode"
						required
						placeholder="75001"
						maxLength={5}
						value={formData.zipCode}
						onChange={handleZipChange}
						className="rounded-xl border-slate-200"
					/>
				</div>
				<div className="space-y-2">
					<Label className="text-slate-700 font-semibold opacity-50">
						Département
					</Label>
					<Input
						readOnly
						placeholder="..."
						value={formData.region}
						className="bg-slate-50 border-slate-200 text-slate-500 rounded-xl cursor-not-allowed"
					/>
				</div>
			</div>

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
				className="w-full py-7 bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg rounded-2xl shadow-xl shadow-blue-100 transition-all active:scale-[0.98]"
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
