"use client";

import {
	FREE_PLAN,
	type Project,
	type ProjectFile,
	STORAGE_KEYS,
	SUBSCRIPTION_PLANS,
} from "@deviscope/shared";
import {
	AlertTriangle,
	BarChart3,
	Search,
	ShieldCheck,
	TrendingUp,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AuthModal } from "@/components/auth/AuthModal";
import { ComparisonDetailPodium } from "@/components/dashboard/ComparisonDetail/components/ComparisonDetailPodium";
import { SCENARIO_1_GOOD_VS_BAD } from "@/components/dashboard/ComparisonDetail/mockData";
import { ConversationalForm } from "@/components/dashboard/conversationalForm/ConversationalForm";
import { useCreateProject } from "@/components/dashboard/hooks/useCreateProject";
import { QuoteAnalysisDetailGaranties } from "@/components/dashboard/QuoteAnalysisDetail/components/QuoteAnalysisDetailGaranties";
import { buildingCaseCritical } from "@/components/dashboard/QuoteAnalysisDetail/mockData/buildingCase";
import { SimulationDetailCost } from "@/components/dashboard/SimulationDetail/components/SimulationDetailCost";
import { SimulationDetailTechnical } from "@/components/dashboard/SimulationDetail/components/SimulationDetailTechnical";
import { SIMULATION_2_INSULATION_ATTIC } from "@/components/dashboard/SimulationDetail/mockData";
import { AnalysisPreviewCard } from "@/components/marketing/AnalysisPreviewCard";
import { MarketingSection } from "@/components/marketing/MarketingSection";
import { SubscriptionPlanCard } from "@/components/pricing/SubscriptionPlanCard";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { IconBox } from "@/components/ui/IconBox";
import { List } from "@/components/ui/List";
import { Typography } from "@/components/ui/Typography";
import { useProject } from "@/context/project/ProjectProvider";

export default function MarketingPage() {
	const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
	const { project, setProject } = useProject();
	const { createProject } = useCreateProject();
	const [zipCode, setZipCode] = useState<string>();

	const preventStartAnalyze = async (
		projectToCreate: Partial<Project>,
		files: ProjectFile[],
	) => {
		const zipCode =
			projectToCreate?.chatState?.answers?.[
				projectToCreate?.chatState?.activeGroupId
			]?.LOCATION_UPDATE?.[0];
		setZipCode(zipCode);
		setIsAuthModalOpen(true);
		if (!project) {
			try {
				const formData = new FormData();
				const projectMetadata = {
					...projectToCreate,
					zipCode,
					chatState: projectToCreate.chatState ?? { currentStep: "START" },
					files: files.map(({ file, url, ...rest }) => rest),
				};
				formData.append("project", JSON.stringify(projectMetadata));

				files.forEach((file) => {
					if (file.file) {
						formData.append("files", file.file);
					}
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
		<div className="flex flex-col w-full scroll-mt-30">
			{/* BLOCK 1 : HERO & CHAT */}
			<MarketingSection variant="gradient">
				<div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
					{/* COLONNE GAUCHE : Texte & Accroche */}
					<div className="text-left space-y-6 animate-in fade-in slide-in-from-left-4 duration-1000">
						<h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-foreground leading-[1.1]">
							Analysez vos devis <br />
							<span className="text-primary italic">
								ou estimez vos travaux.
							</span>
						</h1>
						<Typography
							variant="p"
							className="max-w-[500px] text-lg md:text-xl"
						>
							Vous avez des devis pour votre rénovation, toiture ou isolation ?
							On vous dit lequel choisir. Vous avez une idée de travaux ? On
							vous estime le coût avant de demander des devis.
						</Typography>

						{/* Trust signals */}
						<div className="flex flex-col gap-3 pt-4 text-sm font-medium text-foreground">
							<span className="flex items-center gap-2">
								<ShieldCheck size={16} className="text-primary" />
								Vérification SIREN & TVA en temps réel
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

					{/* COLONNE DROITE : Le Chat */}
					<ConversationalForm
						className="h-[calc(100vh-200px)]"
						preventStartAnalyze={preventStartAnalyze}
					/>
				</div>
			</MarketingSection>

			{/* BLOCK 1B : INFO SIGNUP */}
			<Alert variant="primary" className="rounded-none text-center">
				<div className="flex items-center justify-center gap-3">
					<div className="flex-shrink-0 mt-0.5">
						<ShieldCheck size={20} className="text-primary" />
					</div>
					<div>
						<Typography variant="p" className="text-primary" bold>
							Le process : Répondez aux questions, uploadez vos devis ou
							décrivez votre projet. Créez un compte gratuit pour voir l'analyse
							complète.
						</Typography>
					</div>
				</div>
			</Alert>

			{/* BLOCK 2 : FEATURES */}
			<MarketingSection variant="white" id="features">
				<div className="max-w-6xl mx-auto">
					<div className="text-center mb-20 space-y-4">
						<Typography variant="h1">Ce que vous allez obtenir</Typography>
						<Typography variant="p" className="max-w-3xl mx-auto text-lg">
							Chaque devis analysé en détail. Chaque projet estimé avec
							précision.
						</Typography>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-3 gap-8">
						{/* GROUPE 1 : AUDIT LÉGAL */}
						<Card variant="muted" className="border-none bg-slate-50/50">
							<CardHeader>
								<IconBox icon={Search} size="xl" variant="primary" />
							</CardHeader>

							<CardContent>
								<Typography variant="h3" className="mb-3">
									Audit de Fiabilité
								</Typography>
								<Typography variant="p" className="mb-6">
									Vérification instantanée de l'artisan auprès des registres
									officiels.
								</Typography>
								<List
									variant="checkCircle"
									items={[
										"Artisan en liquidation ?",
										"Assurance décennale valide ?",
										"Label RGE à jour ?",
										"SIREN et statut vérifiés",
									]}
								/>
							</CardContent>
						</Card>

						{/* GROUPE 2 : PRIX ET SCÉNARIOS */}
						<Card className="border-2 border-primary relative shadow-xl shadow-blue-100">
							<CardHeader>
								<IconBox icon={BarChart3} size="xl" variant="success" />
							</CardHeader>
							<CardContent>
								<Typography variant="h3" className="mb-3">
									Estimation Financière
								</Typography>
								<Typography variant="p" className="mb-6">
									Détection des surcoûts et estimation avant de signer.
								</Typography>
								<List
									variant="checkCircle"
									items={[
										"Prix anormaux détectés",
										"Postes manquants identifiés",
										"Scénarios de risque analysés",
										"Fourchettes d'estimation",
									]}
								/>
							</CardContent>
						</Card>

						{/* GROUPE 3 : COMPARAISON */}
						<Card variant="ghost">
							<CardHeader>
								<IconBox icon={TrendingUp} size="xl" variant="warning" />
							</CardHeader>
							<CardContent>
								<Typography variant="h3" className="mb-3">
									Lequel choisir ?
								</Typography>
								<Typography variant="p" className="mb-6">
									Comparaison objective de vos devis avec recommandation.
								</Typography>
								<List
									variant="checkCircle"
									items={[
										"Comparaison poste par poste",
										"Alertes critiques mises en avant",
										"Score de conformité",
										"Recommandation d'expert",
									]}
								/>
							</CardContent>
						</Card>
					</div>
				</div>
			</MarketingSection>

			{/* BLOCK 3 : HOW IT WORKS */}
			<MarketingSection variant="white" id="how-it-works">
				<div className="max-w-7xl mx-auto px-6 lg:px-8 space-y-7">
					{/* ÉTAPE 1 : L'AUDIT LÉGAL */}
					<div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
						{/* TEXTE */}
						<div className="flex-1 space-y-8 w-full">
							<div className="space-y-4">
								<Badge size="lg" variant="destructiveGlass">
									Sécurité Critique
								</Badge>
								<Typography variant="h1">
									Vérifiez l'artisan <br className="hidden lg:block" /> avant de
									signer.
								</Typography>
							</div>
							<Typography variant="p" className="text-lg">
								Vous avez un devis ? On vérifie immédiatement si l'entreprise
								est fiable. Assurance décennale ? RGE ? SIREN valide ? On vous
								le dit en 30 secondes.
							</Typography>
							<div className="flex items-center gap-4 p-4 ">
								<div className="h-10 w-10 rounded-full bg-white flex items-center justify-center shadow-sm flex-shrink-0">
									<div className="h-3 w-3 rounded-full bg-primary" />
								</div>
								<Typography variant="p">
									Vérification SIREN/BODACC/RGE en temps réel via APIs
									officielles.
								</Typography>
							</div>
						</div>

						{/* VISUEL */}
						<div className="flex-1 w-full relative">
							<AnalysisPreviewCard className="w-full max-w-none">
								<QuoteAnalysisDetailGaranties
									legalAudit={
										buildingCaseCritical.analysis?.data?.legalAudit || {}
									}
									categoryControls={
										buildingCaseCritical.analysis?.data?.categoryControls
									}
								/>
							</AnalysisPreviewCard>
						</div>
					</div>

					{/* ÉTAPE 2 : LA COMPARAISON */}
					<div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
						{/* TEXTE */}
						<div className="flex-1 space-y-8 w-full lg:order-2">
							<div className="space-y-4">
								<Badge variant="successGlass" size="lg">
									Comparaison Intelligente
								</Badge>
								<Typography variant="h1">
									Comparez vos devis <br className="hidden lg:block" />{" "}
									objectivement.
								</Typography>
							</div>
							<Typography variant="p" className="text-lg">
								L'IA normalise les postes de chaque devis pour créer une
								comparaison claire. Vous voyez d'un coup d'œil qui surfacture et
								pourquoi.
							</Typography>
						</div>

						{/* VISUEL */}
						<div className="flex-1 w-full relative lg:order-1">
							<AnalysisPreviewCard className="w-full max-w-none">
								<ComparisonDetailPodium
									classementFinal={SCENARIO_1_GOOD_VS_BAD.classementFinal || []}
									analyseParDevis={SCENARIO_1_GOOD_VS_BAD.analyseParDevis || []}
								/>
							</AnalysisPreviewCard>
						</div>
					</div>

					{/* ÉTAPE 3 : ESTIMATION */}
					<div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
						{/* TEXTE */}
						<div className="flex-1 space-y-8 w-full">
							<div className="space-y-4">
								<Badge size="lg" variant="primaryGlass">
									Estimation Avant Devis
								</Badge>
								<Typography variant="h1">
									Estimez avant de <br className="hidden lg:block" /> demander
									des devis.
								</Typography>
							</div>
							<Typography variant="p" className="text-lg">
								Vous avez une photo de votre projet ? L'IA estime le coût
								probable en fonction de votre région. Vous saurez tout de suite
								si c'est dans votre budget.
							</Typography>
						</div>

						{/* VISUEL */}
						<div className="flex-1 w-full relative">
							<AnalysisPreviewCard className="w-full max-w-none ">
								<div className="space-y-6">
									<SimulationDetailCost
										chiffrage={
											SIMULATION_2_INSULATION_ATTIC.data?.chiffrage || {}
										}
									/>
									<SimulationDetailTechnical
										details={
											SIMULATION_2_INSULATION_ATTIC.data?.chiffrage
												?.detailsGeneraux || []
										}
									/>
								</div>
							</AnalysisPreviewCard>
						</div>
					</div>
				</div>
			</MarketingSection>

			{/* BLOCK 4 : PRICING */}
			<MarketingSection variant="slate" id="pricing">
				<div className="max-w-6xl mx-auto">
					<div className="text-center mb-16 space-y-4">
						<Typography variant="h1">Plans de tarification</Typography>
						<Typography variant="p" className="max-w-2xl text-lg mx-auto">
							Commencez gratuitement. Passez à Pro si vous en avez besoin.
						</Typography>
					</div>

					<div className="max-w-5xl mx-auto">
						<div className="grid grid-cols-1 md:grid-cols-2 gap-8">
							{/* Plan Gratuit */}
							<SubscriptionPlanCard
								title={FREE_PLAN.title}
								subtitle={FREE_PLAN.subtitle}
								price={FREE_PLAN.price}
								unit={FREE_PLAN.unit}
								features={FREE_PLAN.features}
								buttonText="Commencer gratuitement"
								buttonVariant="default"
								onAction={() =>
									window.scrollTo({
										top: 0,
										behavior: "smooth",
									})
								}
							/>

							{/* Plan Pro */}
							{SUBSCRIPTION_PLANS.length > 0 &&
								SUBSCRIPTION_PLANS.map((plan) => (
									<SubscriptionPlanCard
										key={plan.id}
										{...plan}
										buttonText={`Passer à ${plan.title}`}
										buttonVariant="outline"
										onAction={() => setIsAuthModalOpen(true)}
									/>
								))}
						</div>
					</div>
				</div>
			</MarketingSection>

			{/* BLOCK 5 : CTA FINAL */}
			<MarketingSection variant="dark">
				<div className="max-w-4xl mx-auto text-center px-6 space-y-8 relative z-10">
					<h2 className="text-4xl md:text-5xl font-bold">Prêt à tester ?</h2>
					<Typography variant="p" color="muted" className="text-lg">
						Créez un compte gratuit. Analysez vos premiers devis ou estimations.
						Aucune limite de temps.
					</Typography>
					<Button
						className="h-14 px-10 text-lg font-bold transition-all hover:scale-105"
						onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
					>
						Commencer maintenant
					</Button>
				</div>
			</MarketingSection>

			{zipCode && (
				<AuthModal
					open={isAuthModalOpen}
					initialSignupValues={{
						zipCode,
					}}
					defaultMode="signup"
					onOpenChange={setIsAuthModalOpen}
				/>
			)}
		</div>
	);
}
