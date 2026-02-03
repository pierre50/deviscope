"use client";

import { APP_CONFIG, STORAGE_KEYS } from "@deviscope/shared";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Footer } from "@/components/public/Footer";
import { Brand } from "@/components/ui/Brand";
import { Button } from "@/components/ui/Button";
import { ProjectProvider } from "@/context/project/ProjectProvider";

export default function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const [projectId, setProjectId] = useState<string>();
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		const projectId = localStorage.getItem(STORAGE_KEYS.TEMP_PROJECT_ID);
		if (projectId) {
			setProjectId(projectId);
		}
		setIsLoading(false);
	}, []);

	if (isLoading) return null;

	return (
		<ProjectProvider projectId={projectId}>
			<div className="flex flex-col min-h-screen">
				{/* HEADER - Sticky & Glassmorphism */}
				<header className="p-4 flex justify-between items-center border-b bg-white/80 backdrop-blur-md sticky top-0 z-50">
					<div className="flex items-center gap-8">
						<Link
							href="/"
							className="text-2xl font-black tracking-tighter text-slate-900"
						>
							<Brand />
						</Link>
						<nav className="hidden md:flex gap-6 text-sm font-semibold text-slate-600">
							<Link
								href="/#features"
								className="hover:text-primary transition-colors"
							>
								Fonctionnalités
							</Link>
							<Link
								href="/#pricing"
								className="hover:text-primary transition-colors"
							>
								Tarifs
							</Link>
							<Link
								href="/contact"
								className="hover:text-primary transition-colors"
							>
								Contact
							</Link>
						</nav>
					</div>

					<div className="flex items-center gap-3">
						<Link href="/login">
							<Button variant="ghost" className="hidden sm:flex font-bold">
								Connexion
							</Button>
						</Link>
						<Link href="/login?mode=signup">
							<Button className="rounded-[var(--radius)] font-bold px-6 shadow-lg shadow-primary/20">
								Démarrer gratuitement
							</Button>
						</Link>
					</div>
				</header>

				{APP_CONFIG.IS_BETA && (
					<div className="bg-amber-50 border-b border-amber-200">
						<div className="max-w-6xl mx-auto px-6 py-3">
							<p className="text-sm text-amber-800 text-center">
								<strong>🚧 {APP_CONFIG.BETA_MESSAGE}</strong>{" "}
								<a
									href="/faq#is-beta"
									className="underline font-medium hover:text-amber-900"
								>
									En savoir plus
								</a>
							</p>
						</div>
					</div>
				)}

				<main className="flex-1">{children}</main>

				<Footer variant="marketing" />
			</div>
		</ProjectProvider>
	);
}
