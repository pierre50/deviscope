import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import * as React from "react";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
	"inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius)] text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
	{
		variants: {
			variant: {
				default:
					"bg-primary text-primary-foreground shadow-lg shadow-primary/20 hover:bg-primary/90 hover:shadow-primary/30",
				primaryGlass:
					"bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 hover:border-primary/30",

				destructive:
					"bg-red-500 text-white shadow-lg shadow-red-200 hover:bg-red-600",
				destructiveGlass:
					"bg-red-50 text-red-600 border border-red-100 hover:bg-red-100",

				success:
					"bg-emerald-500 text-white shadow-lg shadow-emerald-200 hover:bg-emerald-600",
				successGlass:
					"bg-emerald-50 text-emerald-700 border border-emerald-100 hover:bg-emerald-100",

				outline:
					"border-2 border-slate-200 bg-transparent hover:border-primary hover:bg-primary/5 hover:text-primary",
				secondary: "bg-slate-100 text-slate-900 hover:bg-slate-200",
				ghost: "hover:bg-slate-100 hover:text-slate-900",
				link: "text-primary underline-offset-4 hover:underline",
			},
			shape: {
				default: "rounded-[var(--radius)]",
				pill: "rounded-full",
				square: "rounded-none",
			},
			fullWidth: {
				true: "w-full",
				false: "w-auto",
			},
			size: {
				default: "h-10 px-4 py-2",
				sm: "h-9 rounded-[var(--radius)] px-3",
				lg: "h-11 rounded-[var(--radius)] px-8",
				icon: "h-10 w-10",
			},
		},
		defaultVariants: {
			variant: "default",
			size: "default",
			shape: "default",
		},
	},
);

export interface ButtonProps
	extends React.ButtonHTMLAttributes<HTMLButtonElement>,
		VariantProps<typeof buttonVariants> {
	asChild?: boolean;
	loading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
	(
		{
			className,
			variant,
			size,
			shape,
			fullWidth,
			asChild = false,
			loading,
			children,
			disabled,
			...props
		},
		ref,
	) => {
		const Comp = asChild && !loading ? Slot : "button";

		return (
			<Comp
				className={cn(
					buttonVariants({ variant, size, shape, fullWidth, className }),
				)}
				ref={ref}
				disabled={loading || disabled}
				{...props}
			>
				{loading ? (
					<>
						<Loader2 className="mr-2 h-4 w-4 animate-spin" />
						{children}
					</>
				) : (
					children
				)}
			</Comp>
		);
	},
);
Button.displayName = "Button";

export { Button, buttonVariants };
