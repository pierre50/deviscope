import type React from "react";

export function FeatureCard({
	icon,
	title,
	description,
}: {
	icon: React.ReactNode;
	title: string;
	description: string;
}) {
	return (
		<div className="flex flex-col items-center text-center space-y-4 p-8 rounded-[var(--radius)] border border-transparent hover:border-slate-100 hover:bg-slate-50 transition-all duration-300">
			<div className="p-4 bg-white rounded-[var(--radius)] shadow-sm border border-slate-100">
				{icon}
			</div>
			<h3 className="font-bold text-xl text-slate-900">{title}</h3>
			<p className="text-slate-600 leading-relaxed text-sm">{description}</p>
		</div>
	);
}
