"use client";

import { PricingFeature } from "@/components/pricing/PricingFeature";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "../ui/Card";
import { List } from "../ui/List";
import { Typography } from "../ui/Typography";

interface SubscriptionPlanCardProps {
	title: string;
	subtitle?: string;
	price: string | number;
	unit: string;
	features: string[];
	highlighted?: boolean;
	buttonText: string;
	buttonVariant?: "default" | "outline";
	onAction: () => void;
	isLoading?: boolean;
	disabled?: boolean;
	badge?: string;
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
	badge,
}: SubscriptionPlanCardProps) {
	return (
		<Card className="flex flex-col">
			{badge && (
				<div className="absolute top-0 right-0 bg-secondary text-white text-[10px] font-bold px-3 py-1 rounded-bl-lg uppercase tracking-widest">
					{badge}
				</div>
			)}
			<CardHeader>
				<CardTitle>{title}</CardTitle>
				{subtitle && <CardDescription>{subtitle}</CardDescription>}
			</CardHeader>

			<CardContent className="flex-1">
				<div className="mb-4 flex items-baseline gap-1">
					<Typography variant="h1">{price}€</Typography>
					<Typography variant="xs" color="muted">
						{unit}
					</Typography>
				</div>

				<List variant="check" items={features} />
			</CardContent>

			<CardFooter>
				<Button
					variant={buttonVariant}
					loading={isLoading}
					disabled={isLoading}
					fullWidth
					onClick={onAction}
				>
					{buttonText}
				</Button>
			</CardFooter>
		</Card>
	);
}
