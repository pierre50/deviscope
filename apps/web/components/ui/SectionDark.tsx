import { cn } from "@/lib/utils";

interface SectionDarkProps extends React.HTMLAttributes<HTMLDivElement> {
	withGlow?: boolean;
}

export function SectionDark({
	children,
	className,
	withGlow = true,
	...props
}: SectionDarkProps) {
	return (
		<div
			className={cn(
				"relative overflow-hidden bg-secondary py-20 text-secondary-foreground",
				className,
			)}
			{...props}
		>
			{/* 1. Le dégradé de profondeur (radial gradient) */}
			{withGlow && (
				<div
					className="absolute inset-0 pointer-events-none"
					style={{
						background: `radial-gradient(circle at 50% 0%, rgba(255,255,255,0.03) 0%, transparent 75%)`,
					}}
				/>
			)}

			{/* 2. Un léger effet de grain ou de "mesh" (optionnel) */}
			<div className="absolute inset-0 opacity-[0.02] pointer-events-none bg-[url('/noise.svg')]" />

			{/* 3. L'accent de ta couleur Primary (221 83% 53%) */}
			{withGlow && (
				<div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
			)}

			<div className="relative z-10 max-w-6xl mx-auto px-6">{children}</div>
		</div>
	);
}
