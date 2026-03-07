"use client";

import type React from "react";
import { NavHeader } from "@/components/ui/NavHeader";

export default function SettingsLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<div className="flex flex-col min-h-screen bg-background">
			<NavHeader
				title="Mes projets"
				subtitle="Retrouvez et gérez l'ensemble de vos projets et expertises."
			/>

			<main className="flex-1 max-w-5xl w-full mx-auto p-6 animate-in fade-in duration-300">
				{children}
			</main>
		</div>
	);
}
