// components/auth/PasswordField.tsx
import { Label } from "@/components/ui/Labeld";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { validatePassword } from "@/lib/auth-validation";

interface PasswordFieldProps {
	label: string;
	value: string;
	onChange: (value: string) => void;
	placeholder?: string;
	showError?: boolean;
}

export function PasswordField({
	label,
	value,
	onChange,
	placeholder,
	showError,
}: PasswordFieldProps) {
	const errorMessage = showError ? validatePassword(value) : null;

	return (
		<div className="space-y-1.5">
			<Label className="text-xs font-semibold text-slate-700">{label}</Label>
			<PasswordInput
				value={value}
				onChange={(e) => onChange(e.target.value)}
				placeholder={placeholder}
				error={!!errorMessage}
				className="h-9"
			/>
			{errorMessage && (
				<p className="text-[10px] text-red-500 font-medium animate-in fade-in slide-in-from-top-1">
					{errorMessage}
				</p>
			)}
		</div>
	);
}
