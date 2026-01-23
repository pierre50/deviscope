import { CheckCircle2, Info, XCircle } from "lucide-react";

export function StatusBadge({
	status,
	label,
}: {
	status?: boolean;
	label: string;
}) {
	const isUnknown = status === undefined;

	return (
		<div
			className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${
				isUnknown
					? "bg-slate-100 text-slate-500"
					: status
						? "bg-emerald-100 text-emerald-700"
						: "bg-red-100 text-red-700"
			}`}
		>
			{isUnknown ? (
				<Info className="h-3.5 w-3.5" />
			) : status ? (
				<CheckCircle2 className="h-3.5 w-3.5" />
			) : (
				<XCircle className="h-3.5 w-3.5" />
			)}
			{label}
		</div>
	);
}
