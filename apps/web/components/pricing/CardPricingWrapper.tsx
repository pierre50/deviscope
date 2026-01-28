import type React from "react";

export function CardPricingWrapper({
	children,
	highlighted = false,
}: {
	children: React.ReactNode;
	highlighted?: boolean;
}) {
	return (
		<div
			className={`bg-white p-8 rounded-2xl flex flex-col relative transition-all duration-300 ${
				highlighted
					? "border-2 border-primary shadow-2xl shadow-primary/10 scale-105 z-10"
					: "border border-slate-200 shadow-sm"
			}`}
		>
			{children}
		</div>
	);
}
