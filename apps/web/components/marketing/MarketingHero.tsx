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
import { HeroBackground } from "./HeroBackground";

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
			<MarketingSection variant="gradient" className="relative overflow-hidden">
				<HeroBackground />

				<div className="flex flex-col items-center text-center gap-12">
					{/* TEXT HERO */}
					<div className="max-w-3xl space-y-6 animate-in fade-in slide-in-from-top-4 duration-700">
						<h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-[1.05]">
							Vérifiez un devis travaux
							<br />
							<span className="text-primary">avant de signer.</span>
						</h1>

						<Typography
							variant="p"
							className="text-lg md:text-xl text-muted-foreground"
						>
							Analyse des prix, vérification SIRET, assurances et détection des
							oublis en quelques secondes.
						</Typography>

						<div className="flex flex-wrap justify-center gap-6 pt-4 text-sm text-muted-foreground">
							<span className="flex items-center gap-2">
								<ShieldCheck size={16} className="text-primary" />
								Vérification SIREN & TVA
							</span>

							<span className="flex items-center gap-2">
								<AlertTriangle size={16} className="text-primary" />
								Détection artisans non assurés
							</span>

							<span>✨ Inscription gratuite</span>
						</div>
					</div>

					{/* PRODUCT HERO */}
					<div className="w-full max-w-4xl animate-in fade-in zoom-in-95 duration-700 delay-200">
						<div className="relative group">
							<div className="relative bg-white/90 backdrop-blur-sm rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.1),0_10px_15px_rgba(0,0,0,0.05)] border border-white/50 overflow-hidden">
								<ConversationalForm
									className="h-[520px] border-0"
									preventStartAnalyze={preventStartAnalyze}
								/>
							</div>
						</div>
					</div>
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
