"use client";

import type React from "react";
import { NavHeader } from "@/components/ui/nav-header";

export default function SettingsLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<div className="flex flex-col min-h-screen bg-slate-50/50">
			<NavHeader
				title="Support & Assistance"
				subtitle="Une question ou un problème ? Envoyez-nous un message."
				backHref="/dashboard"
			/>

			<main className="flex-1 max-w-5xl w-full mx-auto p-6 animate-in fade-in duration-300">
				{children}
			</main>
		</div>
	);
}
