import { Label } from "@/components/ui/Labeld";
import { cn } from "@/lib/utils";

interface FormFieldProps {
	label?: string;
	error?: string | null;
	children: React.ReactNode;
	className?: string;
}

export function FormField({
	label,
	error,
	children,
	className,
}: FormFieldProps) {
	return (
		<div className={cn("space-y-1.5 w-full", className)}>
			{label && (
				<Label
					className={cn(
						"text-xs font-semibold text-slate-700",
						error && "text-red-500",
					)}
				>
					{label}
				</Label>
			)}

			{/* Ici on injecte l'Input ou le PasswordInput */}
			{children}

			{error && (
				<p className="text-[10px] text-red-500 font-medium animate-in fade-in slide-in-from-top-1">
					{error}
				</p>
			)}
		</div>
	);
}
