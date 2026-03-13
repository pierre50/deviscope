import { useEffect, useRef } from "react";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";

interface LocationFormData {
	zipCode: string;
	region?: string;
}

interface LocationFieldsProps<T extends LocationFormData> {
	formData: T;
	setFormData: (updater: (prev: T) => T) => void;
	errors?: { zipCode?: string } | null;
}

export function LocationFields<T extends LocationFormData>({
	formData,
	setFormData,
	errors,
}: LocationFieldsProps<T>) {
	const isInitialMount = useRef(true);

	const fetchRegion = async (zip: string) => {
		if (zip.length !== 5) return;
		try {
			const res = await fetch(
				`https://geo.api.gouv.fr/communes?codePostal=${zip}&fields=nom,departement`,
			);
			const data = await res.json();
			if (data.length > 0) {
				setFormData((prev) => ({ ...prev, region: data[0].departement.nom }) as T);
			}
		} catch (err) {
			console.error("Erreur géo-api", err);
		}
	};

	const handleZipChange = (value: string) => {
		const zip = value.replace(/\D/g, "").slice(0, 5);
		setFormData((prev) => ({ ...prev, zipCode: zip, region: "" }) as T);
		fetchRegion(zip);
	};

	// Hydrate region on mount if zipCode already set (e.g. when editing)
	// biome-ignore lint/correctness/useExhaustiveDependencies: only runs on mount
	useEffect(() => {
		if (isInitialMount.current && formData.zipCode.length === 5) {
			fetchRegion(formData.zipCode);
		}
		isInitialMount.current = false;
	}, []);

	return (
		<div className="grid grid-cols-2 gap-4">
			<FormField id="zipCode" label="Code Postal" error={errors?.zipCode}>
				<Input
					id="zipCode"
					maxLength={5}
					value={formData.zipCode}
					error={!!errors?.zipCode}
					onChange={(evt: React.ChangeEvent<HTMLInputElement>) =>
						handleZipChange(evt.target.value)
					}
				/>
			</FormField>

			<FormField id="country" label="Département">
				<Input
					id="country"
					readOnly
					placeholder="Auto-complété"
					value={formData.region}
				/>
			</FormField>
		</div>
	);
}
