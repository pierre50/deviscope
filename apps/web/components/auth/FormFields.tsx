import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const IdentityFields = ({ formData, setFormData }: any) => (
	<div className="grid grid-cols-2 gap-4">
		<div className="space-y-2">
			<Label htmlFor="firstName" className="text-slate-700 font-semibold">
				Prénom
			</Label>
			<Input
				id="firstName"
				required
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
				value={formData.lastName}
				onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
				className="rounded-xl border-slate-200"
			/>
		</div>
	</div>
);

export const LocationFields = ({ formData, setFormData }: any) => {
	const handleZipChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const zip = e.target.value.replace(/\D/g, "").slice(0, 5);
		setFormData((prev: any) => ({ ...prev, zipCode: zip }));

		if (zip.length === 5) {
			try {
				const res = await fetch(
					`https://geo.api.gouv.fr/communes?codePostal=${zip}&fields=nom,departement`,
				);
				const data = await res.json();
				if (data.length > 0) {
					setFormData((prev: any) => ({
						...prev,
						region: data[0].departement.nom,
					}));
				} else {
					toast.error("Code postal inconnu");
				}
			} catch (err) {
				console.error("Erreur géo-api", err);
			}
		}
	};

	return (
		<div className="grid grid-cols-2 gap-4">
			<div className="space-y-2">
				<Label htmlFor="zipCode" className="text-slate-700 font-semibold">
					Code Postal
				</Label>
				<Input
					id="zipCode"
					required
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
					value={formData.region}
					className="bg-slate-50 border-slate-200 text-slate-500 rounded-xl cursor-not-allowed"
				/>
			</div>
		</div>
	);
};
