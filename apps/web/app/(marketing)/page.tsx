"use client";

import { FREE_PLAN, SUBSCRIPTION_PLANS } from "@deviscope/shared";
import { BarChart3, Lock, Search, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { AuthModal } from "@/components/auth/AuthModal";
import { ConversationalForm } from "@/components/dashboard/conversationalForm/ConversationalForm";
import { SubscriptionPlanCard } from "@/components/pricing/SubscriptionPlanCard";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { List } from "@/components/ui/List";
import { Typography } from "@/components/ui/Typography";
import { useProject } from "@/context/project/ProjectProvider";

export default function MarketingPage() {
	const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
	const { project } = useProject();
	const zipCode =
		project?.chatState?.answers?.[project?.chatState?.activeGroupId]
			?.LOCATION_UPDATE?.[0];

	return (
		<div className="flex flex-col w-full scroll-mt-30">
			{/* BLOCK 1 : HERO & CHAT */}
			<section className="min-h-[80vh] flex items-center bg-gradient-to-b from-slate-50 to-white pt-10 pb-12 px-6">
				<div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
					{/* COLONNE GAUCHE : Texte & Accroche */}
					<div className="text-left space-y-6 animate-in fade-in slide-in-from-left-4 duration-1000">
						<h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-800 leading-[1.1]">
							Ne signez plus vos devis <br />
							<span className="text-primary italic">sans vérification.</span>
						</h1>
						<p className="max-w-[500px] text-lg md:text-xl text-muted-foreground">
							Analysez vos devis en 30 secondes. Détectez les prix anormaux, les
							anomalies de TVA et les artisans non assurés.
						</p>

						{/* Trust signals */}
						<div className="flex flex-col gap-3 pt-4 text-sm font-medium text-slate-800">
							<span className="flex items-center gap-2">
								<Lock size={16} className="text-primary" />
								Données chiffrées et sécurisées
							</span>
							<span className="flex items-center gap-2">
								<ShieldCheck size={16} className="text-primary" />
								Vérification instantanée SIREN & TVA
							</span>
							<span className="flex items-center gap-2">
								✨ Essai gratuit, sans carte bancaire
							</span>
						</div>
					</div>

					{/* COLONNE DROITE : Le Tchat */}
					<ConversationalForm
						preventStartAnalyze={() => setIsAuthModalOpen(true)}
					/>
				</div>
			</section>

			{/* BLOCK 2 : FEATURES */}
			<section id="features" className="py-24 bg-white px-6 scroll-mt-20">
				<div className="max-w-6xl mx-auto">
					<div className="text-center mb-20 space-y-4">
						<Typography variant="h2">
							L'audit le plus complet du marché
						</Typography>
						<Typography variant="p" className="max-w-2xl mx-auto">
							Là où les autres survolent, nous analysons 15 points de contrôle
							critiques pour sécuriser votre projet de rénovation.
						</Typography>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-3 gap-8">
						{/* GROUPE 1 : FIABILITÉ */}
						<Card variant="muted">
							<CardHeader>
								<div className="h-12 w-12 rounded-xl bg-blue-100 flex items-center justify-center">
									<Search className="text-blue-600 h-6 w-6" />
								</div>
							</CardHeader>

							<CardContent>
								<Typography variant="h3" className="mb-3">
									Fiabilité de l'Artisan
								</Typography>
								<Typography variant="p" className="mb-6">
									Assurez-vous que l'entreprise est solide avant de verser le
									premier acompte.
								</Typography>
								<List
									variant="checkCircle"
									items={[
										"Identité SIRET/INSEE",
										"Santé financière (BODACC)",
										"Historique et pattern de risque",
										"Certification RGE",
									]}
								/>
							</CardContent>
						</Card>

						{/* GROUPE 2 : PRIX */}
						<Card>
							<CardHeader>
								<div className="h-12 w-12 rounded-xl bg-emerald-100 flex items-center justify-center">
									<BarChart3 className="text-emerald-600 h-6 w-6" />
								</div>
							</CardHeader>
							<CardContent>
								<Typography variant="h3" className="mb-3">
									Justesse des Prix
								</Typography>
								<Typography variant="p" className="mb-6">
									Ne payez plus jamais "le prix fort". Nous décortiquons chaque
									euro.
								</Typography>
								<List
									variant="checkCircle"
									items={[
										"Analyse comparative du marché",
										"Détail matériaux & main d'œuvre",
										"Qualité des gammes choisies",
										"Cohérence avec votre estimation",
									]}
								/>
							</CardContent>
						</Card>

						{/* GROUPE 3 : CONFORMITÉ */}
						<Card variant="muted">
							<CardHeader>
								<div className="h-12 w-12 rounded-xl bg-orange-100 flex items-center justify-center">
									<ShieldCheck className="text-orange-600 h-6 w-6" />
								</div>
							</CardHeader>
							<CardContent>
								<Typography variant="h3" className="mb-3">
									Conformité Légale
								</Typography>
								<Typography variant="p" className="mb-6">
									Le diable est dans les détails. On vérifie les petites lignes
									pour vous.
								</Typography>
								<List
									variant="checkCircle"
									items={[
										"Assurance Décennale active",
										"Taux de TVA applicables",
										"Délais et conditions de paiement",
										"Mentions obligatoires",
									]}
								/>
							</CardContent>
						</Card>
					</div>
				</div>
			</section>

			{/* BLOCK 3 : PRICING */}
			<section
				id="pricing"
				className="py-24 bg-slate-50 px-6 border-y border-slate-200"
			>
				<div className="max-w-6xl mx-auto">
					<div className="text-center mb-16 space-y-4">
						<Typography variant="h2">Commencez gratuitement</Typography>
						<Typography variant="p" className="max-w-2xl mx-auto">
							Testez la puissance de l'IA pour analyser vos devis et simuler vos
							projets. Aucune carte bancaire requise.
						</Typography>
					</div>

					<div className="max-w-2xl mx-auto">
						{/* Plan Gratuit - Full width, centré */}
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

						{/* Plan Pro - Petit badge "Plus tard" */}
						{SUBSCRIPTION_PLANS.length > 0 && (
							<div className="mt-12 pt-12 border-t border-slate-200">
								<Typography variant="p" className="text-center mb-6">
									Besoin de plus ? Découvrez nos offres premium pour les
									professionnels.
								</Typography>
								<div className="grid grid-cols-1 gap-8">
									{SUBSCRIPTION_PLANS.map((plan) => (
										<SubscriptionPlanCard
											key={plan.id}
											{...plan}
											buttonText={`Essayer ${plan.title}`}
											buttonVariant="outline"
											onAction={() => setIsAuthModalOpen(true)}
											badge="Pour les pros"
										/>
									))}
								</div>
							</div>
						)}
					</div>
				</div>
			</section>

			{/* BLOCK 4 : CTA FINAL */}
			<section className="py-24 bg-slate-950 text-white overflow-hidden relative">
				<div className="max-w-4xl mx-auto text-center px-6 space-y-8 relative z-10">
					<h2 className="text-4xl md:text-5xl font-bold">
						Prêt à sécuriser votre budget ?
					</h2>
					<p className="text-slate-400 text-lg">
						Analysez vos devis en 30 secondes. Sans inscription préalable,
						directement depuis le chat.
					</p>
					<Button
						className="h-14 px-10 text-lg font-bold transition-all hover:scale-105"
						onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
					>
						Analyser mon premier devis
					</Button>
				</div>
				<div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/20 blur-[120px] rounded-full opacity-50" />
			</section>

			<AuthModal
				open={isAuthModalOpen}
				initialSignupValues={{
					zipCode,
				}}
				defaultMode="signup"
				onOpenChange={setIsAuthModalOpen}
			/>
		</div>
	);
}
