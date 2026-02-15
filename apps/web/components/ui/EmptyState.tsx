"use client";

import type { LucideIcon } from "lucide-react";
import type React from "react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "./Card";
import { Typography } from "./Typography";

interface EmptyStateProps {
	title: React.ReactNode;
	description?: React.ReactNode;
	icon?: LucideIcon;
	className?: string;
	action?: React.ReactNode;
}

export function EmptyState({
	title,
	description,
	icon: Icon,
	action,
}: EmptyStateProps) {
	return (
		<Card variant="dashed">
			<CardContent className="flex flex-col items-center justify-center text-center">
				{Icon && (
					<div className="bg-white p-4 rounded-full shadow-sm mb-4 ring-8 ring-slate-50/50">
						<Icon className="h-8 w-8 text-muted-foreground" />
					</div>
				)}

				<Typography variant="p" bold color="default">
					{title}
				</Typography>

				{description && (
					<div className="mt-2 max-w-[300px]">
						<Typography variant="xs" color="muted">
							{description}
						</Typography>
					</div>
				)}

				{action && <div className="mt-6">{action}</div>}
			</CardContent>
		</Card>
	);
}
