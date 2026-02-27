"use client";

import { APP_CONFIG, STORAGE_KEYS } from "@deviscope/shared";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Footer } from "@/components/public/Footer";
import { Alert } from "@/components/ui/Alert";
import { Brand } from "@/components/ui/Brand";
import { Button } from "@/components/ui/Button";
import { Typography } from "@/components/ui/Typography";
import { ProjectProvider } from "@/context/project/ProjectProvider";

export default function MarketingLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const [projectId, setProjectId] = useState<string | null>(null);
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
							className="text-2xl font-black tracking-tighter text-foreground"
						>
							<Brand />
						</Link>
						<nav className="hidden md:flex gap-6">
							<Link href="/#features">
								<Typography
									variant="p"
									className="hover:text-primary transition-colors"
								>
									Fonctionnalités
								</Typography>
							</Link>
							<Link href="/#pricing">
								<Typography
									variant="p"
									className="hover:text-primary transition-colors"
								>
									Tarifs
								</Typography>
							</Link>
							<Link href="/contact">
								<Typography
									variant="p"
									className="hover:text-primary transition-colors"
								>
									Contact
								</Typography>
							</Link>
						</nav>
					</div>

					<div className="flex items-center gap-1 sm:gap-3">
						<Link href="/login">
							<Button variant="ghost">Connexion</Button>
						</Link>
						<Link href="/login?mode=signup">
							<Button className="px-4 sm:px-6">
								<span className="sm:hidden">Démarrer</span>
								<span className="hidden sm:inline">Démarrer gratuitement</span>
							</Button>
						</Link>
					</div>
				</header>

				<main className="flex-1">
					{APP_CONFIG.IS_BETA && (
						<Alert
							variant="warning"
							className="absolute rounded-none text-center"
						>
							{APP_CONFIG.BETA_MESSAGE}{" "}
							<a
								href="/faq#is-beta"
								className="underline font-medium hover:text-amber-900"
							>
								En savoir plus
							</a>
						</Alert>
					)}

					{children}
				</main>

				<Footer variant="marketing" />
			</div>
		</ProjectProvider>
	);
}
