"use client";

import { CreditCard, ShieldCheck, User } from "lucide-react";
import { usePathname } from "next/navigation";
import type React from "react";
import { Button } from "@/components/ui/Buttond";
import { NavHeader } from "@/components/ui/NavHeader";
import { useUser } from "@/context/UserContext";

export default function SettingsLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const { logout } = useUser();
	const pathname = usePathname();

	const tabs = [
		{
			name: "Profil",
			href: "/settings",
			icon: User,
			active: pathname === "/settings",
		},
		/*{
			name: "Apparence",
			href: "/settings/appearance",
			icon: Palette,
			active: pathname === "/settings/appearance",
		},
		{
			name: "Notifications",
			href: "/settings/notifications",
			icon: Bell,
			active: pathname === "/settings/notifications",
		},*/
		{
			name: "Facturation",
			href: "/settings/pricing",
			icon: CreditCard,
			active: pathname === "/settings/pricing",
		},
		{
			name: "Sécurité",
			href: "/settings/security",
			icon: ShieldCheck,
			active: pathname === "/settings/security",
		},
	];

	return (
		<div className="flex flex-col min-h-screen bg-slate-50/50">
			<NavHeader
				title="Paramètres du compte"
				subtitle="Gérez vos préférences et votre abonnement"
				backHref="/dashboard"
				tabs={tabs}
				actions={
					<Button onClick={logout} variant="outline" size="sm">
						Déconnexion
					</Button>
				}
			/>

			<main className="flex-1 max-w-5xl w-full mx-auto p-6 animate-in fade-in duration-300">
				{children}
			</main>
		</div>
	);
}
