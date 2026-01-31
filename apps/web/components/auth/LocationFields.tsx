import { toast } from "sonner";
import { Input } from "@/components/ui/Input";
import { FormField } from "../ui/FormField";

export const LocationFields = ({ formData, setFormData, errors }: any) => {
	const handleZipChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const zip = e.target.value.replace(/\D/g, "").slice(0, 5);
		setFormData((prev: any) => ({ ...prev, zipCode: zip, region: "" })); // Reset région si zip change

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
			<FormField label="Code Postal" error={errors?.zipCode}>
				<Input
					id="zipCode"
					maxLength={5}
					value={formData.zipCode}
					error={!!errors?.zipCode}
					onChange={handleZipChange}
					className="h-9"
				/>
			</FormField>

			<FormField label="Département">
				<Input
					readOnly
					placeholder="Auto-complété"
					value={formData.region}
					className="bg-slate-50 border-slate-100 text-slate-500 h-9 cursor-not-allowed"
				/>
			</FormField>
		</div>
	);
};
