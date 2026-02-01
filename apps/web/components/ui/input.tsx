"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

// On étend l'interface pour inclure explicitement 'error'
export interface InputProps
	extends React.InputHTMLAttributes<HTMLInputElement> {
	error?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
	({ className, type, error, ...props }, ref) => {
		return (
			<input
				type={type}
				className={cn(
					"flex h-10 w-full rounded-[var(--radius)] border border-input bg-background px-3 py-2 text-sm transition-all",
					"file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
					"placeholder:text-muted-foreground",
					"focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary",
					"disabled:cursor-not-allowed disabled:opacity-50",
					// --- Styles d'erreur ---
					error &&
						"border-red-500 text-red-900 placeholder:text-red-300 focus-visible:ring-red-500/20 focus-visible:border-red-500",
					className,
				)}
				ref={ref}
				{...props}
			/>
		);
	},
);
Input.displayName = "Input";

export { Input };
