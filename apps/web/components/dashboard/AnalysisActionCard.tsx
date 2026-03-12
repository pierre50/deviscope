"use client";

import { cva, type VariantProps } from "class-variance-authority";
import type { ElementType, ReactNode } from "react";
import {
	Card,
	CardContent,
	CardFooter,
	CardHeader,
	CardTitle,
} from "../ui/Card";

const cardVariants = cva("transition-all", {
	variants: {},
	defaultVariants: {
		variant: "neutral",
	},
});

interface AnalysisActionCardProps extends VariantProps<typeof cardVariants> {
	title?: string;
	icon?: ElementType;
	columns?: 1 | 2;
	children: ReactNode;
	footer?: ReactNode;
	noPadding?: boolean;
	className?: string;
}

export function AnalysisActionCard({
	title,
	children,
	footer,
	noPadding = false,
	className,
}: AnalysisActionCardProps) {
	return (
		<Card className={className}>
			{title && (
				<CardHeader>
					<CardTitle>{title}</CardTitle>
				</CardHeader>
			)}

			<CardContent className={noPadding ? "p-0" : ""}>{children}</CardContent>
			{footer && <CardFooter>{footer}</CardFooter>}
		</Card>
	);
}
