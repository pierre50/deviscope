"use client";

import {
	type Message,
	type ProjectFile,
	STORAGE_KEYS,
} from "@deviscope/shared";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AuthModal } from "@/components/auth/AuthModal";
import { ConversationalForm } from "@/components/dashboard/conversationalForm/ConversationalForm";
import { useCreateProject } from "@/components/dashboard/hooks/useCreateProject";
import { MarketingSection } from "@/components/marketing/MarketingSection";
import { Typography } from "@/components/ui/Typography";
import { useProject } from "@/context/project/ProjectProvider";

export function MarketingHero() {
	const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
	const { project, setProject } = useProject();
	const { createProject } = useCreateProject();
	const [zipCode, setZipCode] = useState<string>();

	const preventStartAnalyze = async (
		projectToCreate: any,
		files: ProjectFile[],
	) => {
		const zipCode = (projectToCreate?.messages || []).find(
			(message: Message) =>
				message.stepId === "LOCATION_UPDATE" && message.role === "user",
		)?.content;
		setZipCode(zipCode);
		setIsAuthModalOpen(true);
		if (!project) {
			try {
				const formData = new FormData();
				const projectMetadata = {
					...projectToCreate,
					zipCode,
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

	return (
		<>
			<MarketingSection variant="gradient">
				<div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
					{/* Colonne gauche : texte */}
					<div className="text-left space-y-6 animate-in fade-in slide-in-from-left-4 duration-1000">
						<h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-[1.1]">
							Analysez vos devis <br />
							<span className="text-primary italic">
								ou estimez vos travaux.
							</span>
						</h1>
						<Typography variant="p" className="max-w-125 text-lg md:text-xl">
							Vous avez des devis pour votre rénovation, toiture ou isolation ?
							On vous dit lequel choisir. Vous avez une idée de travaux ? On
							vous estime le coût avant de demander des devis.
						</Typography>
						<div className="flex flex-col gap-3 pt-4">
							<span className="flex items-center gap-2">
								<ShieldCheck size={16} className="text-primary" />
								Vérification SIREN &amp; TVA en temps réel
							</span>
							<span className="flex items-center gap-2">
								<AlertTriangle size={16} className="text-primary" />
								Détection des artisans non assurés
							</span>
							<span className="flex items-center gap-2">
								✨ Inscription gratuite, aucune carte bancaire
							</span>
						</div>
					</div>

					{/* Colonne droite : chat */}
					<ConversationalForm
						className="h-[calc(100vh-230px)]"
						preventStartAnalyze={preventStartAnalyze}
					/>
				</div>
			</MarketingSection>

			{zipCode && (
				<AuthModal
					open={isAuthModalOpen}
					initialSignupValues={{ zipCode }}
					defaultMode="signup"
					onOpenChange={setIsAuthModalOpen}
				/>
			)}
		</>
	);
}
