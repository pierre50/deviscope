"use client";

import { Check, type LucideIcon, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";

interface BillingCardProps {
	title: string;
	description?: string;
	price: string;
	unit?: string;
	features?: string[];
	buttonText: string;
	buttonVariant?: "default" | "outline" | "secondary";
	onAction: () => void;
	highlight?: boolean;
	disabled?: boolean;
	icon?: LucideIcon;
	isPack?: boolean;
}

export function BillingCard({
	title,
	description,
	price,
	unit,
	features,
	buttonText,
	buttonVariant = "default",
	onAction,
	highlight,
	disabled,
	isPack,
}: BillingCardProps) {
	if (isPack) {
		return (
			<Button
				variant="outline"
				onClick={onAction}
				disabled={disabled}
				className="w-full h-auto flex items-center justify-between p-4 border rounded-xl hover:border-blue-400 hover:bg-blue-50/30 transition-all group disabled:opacity-50"
			>
				<div className="flex flex-col items-start">
					<span className="text-sm font-bold">{title}</span>
					<span className="text-[10px] text-slate-500">{description}</span>
				</div>
				<div className="flex items-center gap-3">
					<span className="font-bold">{price}€</span>
					<div className="p-1 bg-slate-100 rounded-full group-hover:bg-blue-600 group-hover:text-white transition-colors">
						<Plus size={14} />
					</div>
				</div>
			</Button>
		);
	}

	return (
		<Card
			className={`relative overflow-hidden transition-all ${highlight ? "border-blue-200 shadow-md scale-[1.02]" : "border-slate-200 shadow-none"}`}
		>
			{highlight && (
				<div className="absolute top-0 right-0 bg-blue-600 text-white text-[10px] font-bold px-3 py-1 rounded-bl-lg uppercase tracking-wider z-10">
					Conseillé
				</div>
			)}
			<CardHeader>
				<CardTitle>{title}</CardTitle>
				<div className="text-2xl font-bold mt-2">
					{price}€{" "}
					{unit && (
						<span className="text-sm font-normal text-slate-500">{unit}</span>
					)}
				</div>
				{description && <CardDescription>{description}</CardDescription>}
			</CardHeader>
			<CardContent>
				{features && (
					<ul className="space-y-3 text-sm">
						{features.map((feature) => (
							<li key={feature} className="flex items-center gap-2">
								<Check size={16} className="text-blue-600 shrink-0" /> {feature}
							</li>
						))}
					</ul>
				)}
			</CardContent>
			<CardFooter>
				<Button
					className="w-full rounded-xl py-6"
					variant={buttonVariant}
					onClick={onAction}
					disabled={disabled}
				>
					{buttonText}
				</Button>
			</CardFooter>
		</Card>
	);
}
