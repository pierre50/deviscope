// components/layouts/PublicLayout.tsx
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Buttond";
import { cn } from "@/lib/utils";

interface PublicLayoutProps {
	children: React.ReactNode;
	showBackButton?: boolean;
	backButtonText?: string;
	backButtonHref?: string;
	centerContent?: boolean;
	contentPadding?: "none" | "sm" | "md" | "lg";
	showFooter?: boolean;
	footerText?: string;
	className?: string;
	background?: "default" | "gradient" | "white";
}

export function PublicLayout({
	children,
	showBackButton = true,
	backButtonText = "Retour au site",
	backButtonHref = "/",
	centerContent = true,
	contentPadding = "md",
	showFooter = true,
	footerText = "© 2026 Deviscope — Sécurisez vos projets.",
	className,
	background = "default",
}: PublicLayoutProps) {
	const backgroundClass = {
		default: "bg-slate-50",
		gradient: "bg-gradient-to-br from-slate-50 to-blue-50",
		white: "bg-white",
	}[background];

	const paddingClass = {
		none: "px-0",
		sm: "px-4",
		md: "px-6",
		lg: "px-8",
	}[contentPadding];

	return (
		<div
			className={cn("min-h-screen flex flex-col", backgroundClass, className)}
		>
			{/* Header */}
			{showBackButton && (
				<header className={cn("py-6", paddingClass)}>
					<Link href={backButtonHref}>
						<Button
							variant="ghost"
							size="sm"
							className="gap-2 text-slate-500 hover:text-slate-900 transition-colors"
						>
							<ArrowLeft size={16} />
							{backButtonText}
						</Button>
					</Link>
				</header>
			)}

			{/* Contenu principal */}
			<main
				className={cn(
					"flex-1",
					centerContent && "flex items-center justify-center",
					paddingClass,
					"pb-8",
				)}
			>
				<div className="w-full max-w-xl">{children}</div>
			</main>

			{/* Footer */}
			{showFooter && (
				<footer className={cn("py-6 text-center", paddingClass)}>
					<p className="text-xs text-slate-400 font-medium">{footerText}</p>
				</footer>
			)}
		</div>
	);
}
