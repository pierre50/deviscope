"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { type LucideIcon, X } from "lucide-react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { IconBox } from "./IconBox";

const alertVariants = cva(
	"relative w-full rounded-[var(--radius)] border p-4 flex gap-3 items-start antialiased",
	{
		variants: {
			variant: {
				default: "bg-slate-50 border-slate-200 text-foreground",
				primary: "bg-primary/10 border-primary text-primary",
				error: "bg-destructive/10 border-destructive text-destructive",
				success: "bg-success/10 border-success text-success",
				warning: "bg-warning/10 border-warning text-warning",
				info: "bg-info/10 border-info text-info",
			},
		},
		defaultVariants: {
			variant: "default",
		},
	},
);

interface AlertProps
	extends React.HTMLAttributes<HTMLDivElement>,
		VariantProps<typeof alertVariants> {
	icon?: LucideIcon;
	title?: string;
	onClose?: () => void;
}

export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
	(
		{ className, variant, icon: Icon, title, children, onClose, ...props },
		ref,
	) => {
		return (
			<div
				ref={ref}
				role="alert"
				className={cn(alertVariants({ variant }), className)}
				{...props}
			>
				{Icon && <IconBox icon={Icon} variant={variant as any} size="sm" />}

				<div className="flex-1 flex flex-col gap-1">
					{title && (
						<span className="font-bold text-base leading-none tracking-tight">
							{title}
						</span>
					)}
					<div className="text-base opacity-90 leading-relaxed">{children}</div>
				</div>

				{onClose && (
					<button
						title="Fermer l'alerte"
						type="button"
						onClick={onClose}
						className="flex-shrink-0 p-1 rounded-md hover:bg-black/5 transition-colors"
					>
						<X size={16} className="opacity-50 hover:opacity-100" />
					</button>
				)}
			</div>
		);
	},
);
Alert.displayName = "Alert";
