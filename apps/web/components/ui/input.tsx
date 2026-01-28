import * as React from "react";

import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
	({ className, type, ...props }, ref) => {
		return (
			<input
				type={type}
				className={cn(
					// Base
					"flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm transition-all",
					// File styles
					"file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
					// Placeholder
					"placeholder:text-muted-foreground",
					// FOCUS (C'est ici que la magie opère)
					"focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary",
					// Disabled
					"disabled:cursor-not-allowed disabled:opacity-50",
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
