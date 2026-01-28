"use client";

import { PricingFeature } from "@/components/pricing/PricingFeature";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SubscriptionPlanCardProps {
	title: string;
	subtitle?: string; // Optionnel pour le plan Free
	price: string | number;
	unit: string;
	features: string[];
	highlighted?: boolean;
	buttonText: string;
	buttonVariant?: "default" | "outline";
	onAction: () => void;
	isLoading?: boolean; // Ajoute celle-ci
	disabled?: boolean;
}

export function SubscriptionPlanCard({
	title,
	subtitle,
	price,
	unit,
	features,
	highlighted = false,
	buttonText,
	buttonVariant = "default",
	isLoading = false,
	onAction,
}: SubscriptionPlanCardProps) {
	return (
		<div
			className={cn(
				"bg-white p-8 rounded-md flex flex-col relative transition-all duration-300",
				highlighted
					? "border-2 border-primary shadow-2xl shadow-primary/10 lg:scale-[1.02] z-10"
					: "border border-slate-200 shadow-sm",
			)}
		>
			{/* Badge conditionnel */}
			{highlighted && (
				<div className="absolute top-0 right-0 bg-primary text-white text-[10px] font-bold px-3 py-1 rounded-bl-lg uppercase tracking-widest">
					Abonnement
				</div>
			)}

			<div className="space-y-1">
				<h3 className="font-bold text-xl text-slate-900">{title}</h3>
				{subtitle && (
					<p className="text-xs text-slate-500 font-medium">{subtitle}</p>
				)}
			</div>

			<div className="mt-4 flex items-baseline gap-1">
				<span className="text-4xl font-extrabold text-slate-900">{price}€</span>
				<span className="text-slate-500 text-sm font-medium">{unit}</span>
			</div>

			<ul className="space-y-3 py-8 grow">
				{features.map((feature, i) => (
					<PricingFeature key={i} text={feature} highlighted={highlighted} />
				))}
			</ul>

			<Button
				variant={buttonVariant}
				loading={isLoading} // Ton bouton gère maintenant le spinner tout seul
				disabled={isLoading}
				className={cn(
					"w-full py-6 font-bold transition-all",
					highlighted
						? "shadow-lg shadow-primary/20"
						: "border-slate-200 hover:bg-slate-50",
				)}
				onClick={onAction}
			>
				{buttonText}
			</Button>
		</div>
	);
}
