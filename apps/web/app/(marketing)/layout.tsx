"use client";

import { APP_CONFIG, STORAGE_KEYS } from "@deviscope/shared";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Navbar } from "@/components/marketing/NavBar";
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
				<Navbar />

				<main className="flex-1">
					{APP_CONFIG.IS_BETA && (
						<Alert
							variant="default"
							className="absolute rounded-none text-center"
						>
							{APP_CONFIG.BETA_MESSAGE}{" "}
							<a href="/faq#is-beta" className="underline font-medium">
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
