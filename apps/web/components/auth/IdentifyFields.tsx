import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";

export const IdentityFields = ({ formData, setFormData, errors }: any) => (
	<div className="grid grid-cols-2 gap-4">
		<FormField label="Prénom" error={errors?.firstName}>
			<Input
				id="firstName"
				value={formData.firstName}
				error={!!errors?.firstName}
				onChange={(e) =>
					setFormData({ ...formData, firstName: e.target.value })
				}
				className="h-9"
			/>
		</FormField>

		<FormField label="Nom" error={errors?.lastName}>
			<Input
				id="lastName"
				value={formData.lastName}
				error={!!errors?.lastName}
				onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
				className="h-9"
			/>
		</FormField>
	</div>
);
