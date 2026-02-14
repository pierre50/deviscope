import { Check } from "lucide-react";

export function PricingFeature({
	text,
	highlighted = false,
}: {
	text: string;
	highlighted?: boolean;
}) {
	return (
		<li
			className={`flex items-start gap-3 text-sm ${highlighted ? "text-slate-800 font-medium" : "text-slate-800"}`}
		>
			<Check
				className={`${highlighted ? "text-primary" : "text-emerald-500"} shrink-0 mt-0.5`}
				size={18}
			/>
			{text}
		</li>
	);
}
