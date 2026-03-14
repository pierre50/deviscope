"use client";

import {
	type Message,
	type Project,
	type ProjectFile,
	STORAGE_KEYS,
} from "@deviscope/shared";
import { useState } from "react";
import { toast } from "sonner";
import { AuthModal } from "@/components/auth/AuthModal";
import { useCreateProject } from "@/components/dashboard/hooks/useCreateProject";
import { useProject } from "@/context/project/ProjectProvider";
import { MarketingHeroDevisView } from "./MarketingHeroDevisView";
import { MarketingHeroEstimationView } from "./MarketingHeroEstimationView";
import { MarketingHeroModeSelect } from "./MarketingHeroModeSelect";

type Mode = "select" | "estimation" | "devis";

export function MarketingHeroInteractive() {
	const [mode, setMode] = useState<Mode>("select");
	const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

	const [zipCode, setZipCode] = useState<string>();
	const { project, setProject } = useProject();
	const { createProject } = useCreateProject();

	const preventStartAnalyze = async (
		projectToCreate: Partial<Project> & { messages?: Message[] },
		files: ProjectFile[],
	) => {
		const zip = (projectToCreate?.messages || []).find(
			(message: Message) =>
				message.stepId === "LOCATION_UPDATE" && message.role === "user",
		)?.content;

		setZipCode(zip);
		setIsAuthModalOpen(true);

		if (!project) {
			try {
				const formData = new FormData();

				const projectMetadata = {
					...projectToCreate,
					zipCode: zip,
					files: files.map(({ file, url, ...rest }) => rest),
				};

				formData.append("project", JSON.stringify(projectMetadata));

				files.forEach((file) => {
					if (file.file) formData.append("files", file.file);
				});

				const newProject = await createProject(formData);

				setProject(newProject);

				localStorage.setItem(STORAGE_KEYS.TEMP_PROJECT_ID, newProject.id);
			} catch (error) {
				console.error(error);
				toast.error("Une erreur est survenue lors de la création du projet.");
			}
		}
	};

	const handleBackToSelect = () => setMode("select");

	return (
		<>
			{mode === "select" && (
				<MarketingHeroModeSelect
					onSelectEstimation={() => setMode("estimation")}
					onSelectDevis={() => setMode("devis")}
				/>
			)}

			{mode === "estimation" && (
				<MarketingHeroEstimationView
					onBack={handleBackToSelect}
					preventStartAnalyze={preventStartAnalyze}
				/>
			)}

			{mode === "devis" && (
				<MarketingHeroDevisView
					onBack={handleBackToSelect}
					onSuccess={() => setIsAuthModalOpen(true)}
				/>
			)}

			<AuthModal
				open={isAuthModalOpen}
				initialSignupValues={zipCode ? { zipCode } : undefined}
				defaultMode="signup"
				onOpenChange={setIsAuthModalOpen}
			/>
		</>
	);
}
