"use client";

import Link from "next/link";
import { Brand } from "@/components/ui/Brand";
import { cn } from "@/lib/utils";

interface FooterLink {
	label: string;
	href: string;
	target?: "_blank" | "_self";
}

interface FooterProps {
	variant?: "marketing" | "dashboard";
	description?: string;
	navigationLinks?: FooterLink[];
	legalLinks?: FooterLink[];
	copyright?: string;
	className?: string;
}

export function Footer({
	variant = "marketing",
	navigationLinks,
	legalLinks,
	copyright,
	className,
}: FooterProps) {
	// Liens par défaut selon le variant
	const defaultNavigationLinks: Record<
		"marketing" | "dashboard",
		FooterLink[]
	> = {
		marketing: [
			{ label: "Fonctionnalités", href: "/#features" },
			{ label: "Tarifs", href: "/#pricing" },
			{ label: "Contact", href: "/contact" },
		],
		dashboard: [
			{ label: "Dashboard", href: "/dashboard" },
			{ label: "Paramètres", href: "/settings" },
			{ label: "Aide", href: "/support" },
		],
	};

	// Liens légaux communs - FAQ en premier
	const defaultLegalLinks: FooterLink[] = [
		{ label: "FAQ", href: "/faq" },
		{ label: "Confidentialité", href: "/privacy" },
		{ label: "CGU / CGV", href: "/terms" },
		{ label: "Mentions Légales", href: "/mentions" },
	];

	// Copyright par défaut
	const defaultCopyright: string = `© ${new Date().getFullYear()} Deviscope. Tous droits réservés.`;

	// Utiliser les props ou les valeurs par défaut
	const navLinks = navigationLinks || defaultNavigationLinks[variant];
	const legLinks = legalLinks || defaultLegalLinks;
	const copyText = copyright || defaultCopyright;

	return (
		<footer className={cn("border-t py-16 bg-slate-50", className)}>
			<div className="max-w-6xl mx-auto px-6">
				{/* Grille principale */}
				<div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
					{/* Logo & Description */}
					<div className="col-span-1 md:col-span-2 space-y-4">
						<span className="text-xl font-black tracking-tighter">
							<Brand />
						</span>
						<p className="text-sm text-slate-500 max-w-xs leading-relaxed">
							{variant === "marketing"
								? "L'intelligence artificielle au service de vos devis. Ne signez plus jamais un contrat sans l'avoir analysé."
								: "L'intelligence artificielle au service de vos devis. Analysez, comprenez, négociez en toute confiance."}
						</p>
					</div>

					{/* Navigation */}
					<div className="flex flex-col gap-4">
						<span className="font-bold text-sm uppercase tracking-widest text-slate-900">
							{variant === "marketing" ? "Produit" : "Navigation"}
						</span>
						{navLinks.map((link) => (
							<Link
								key={link.href}
								href={link.href}
								target={link.target || "_self"}
								rel={
									link.target === "_blank" ? "noopener noreferrer" : undefined
								}
								className="text-sm text-slate-500 hover:text-primary transition-colors"
							>
								{link.label}
							</Link>
						))}
					</div>

					{/* Légal */}
					<div className="flex flex-col gap-4">
						<span className="font-bold text-sm uppercase tracking-widest text-slate-900">
							Ressources
						</span>
						{legLinks.map((link) => (
							<Link
								key={link.href}
								href={link.href}
								target={link.target || "_self"}
								rel={
									link.target === "_blank" ? "noopener noreferrer" : undefined
								}
								className={cn(
									"text-sm transition-colors",
									link.label === "FAQ"
										? "font-semibold text-primary hover:text-primary/80"
										: "text-slate-500 hover:text-primary",
								)}
							>
								{link.label}
							</Link>
						))}
					</div>
				</div>

				{/* Copyright */}
				<div className="pt-8 border-t flex flex-col md:flex-row justify-between items-center gap-4">
					<div className="text-xs text-slate-400 font-medium">{copyText}</div>
					<div className="flex gap-4">
						{/* Tu pourras ajouter tes réseaux sociaux ici */}
						{variant === "dashboard" && (
							<div className="text-xs text-slate-400">
								Connecté à votre espace professionnel
							</div>
						)}
					</div>
				</div>
			</div>
		</footer>
	);
}
