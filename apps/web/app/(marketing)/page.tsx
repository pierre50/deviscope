"use client";

import { FREE_PLAN, SUBSCRIPTION_PLANS } from "@deviscope/shared";
import {
	AlertCircle,
	BarChart3,
	CheckCircle2,
	Lock,
	Search,
	ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import { AuthModal } from "@/components/auth/AuthModal";
import { ConversationalForm } from "@/components/dashboard/conversationalForm/ConversationalForm";
import { FeatureCard } from "@/components/pricing/FeatureCard";
import { SubscriptionPlanCard } from "@/components/pricing/SubscriptionPlanCard";
import { Button } from "@/components/ui/Button";
import { useProject } from "@/context/project/ProjectProvider";

export default function LandingPage() {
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
						<h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
							Ne signez plus vos devis <br />
							<span className="text-primary italic">sans vérification.</span>
						</h1>
						<p className="max-w-[500px] text-lg md:text-xl text-muted-foreground">
							Analysez vos devis en 30 secondes. Détectez les prix anormaux, les
							anomalies de TVA et les artisans non assurés.
						</p>

						{/* Trust signals */}
						<div className="flex flex-col gap-3 pt-4 text-sm font-medium text-slate-600">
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
					<div className="text-center mb-16 space-y-2">
						<h2 className="text-3xl font-bold tracking-tight text-slate-900">
							L'expertise Deviscope à votre service
						</h2>
						<p className="text-muted-foreground text-lg">
							La puissance de l'IA pour protéger votre budget et votre sérénité.
						</p>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-3 gap-12">
						<FeatureCard
							icon={<Search className="text-blue-600" />}
							title="Vérification SIREN"
							description="Nous vérifions instantanément la santé légale et les assurances de vos prestataires."
						/>
						<FeatureCard
							icon={<BarChart3 className="text-emerald-600" />}
							title="Analyse des Prix"
							description="Notre base de données compare chaque ligne de votre devis aux prix réels du marché."
						/>
						<FeatureCard
							icon={<ShieldCheck className="text-orange-600" />}
							title="Détection d'Anomalies"
							description="Frais cachés, TVA erronée ou mentions manquantes : rien ne nous échappe."
						/>
					</div>
				</div>
			</section>

			{/* BLOCK 2.5 : DÉTAILS DES CONTRÔLES */}
			<section className="py-24 bg-gradient-to-b from-blue-50 to-slate-50 px-6">
				<div className="max-w-6xl mx-auto">
					<div className="text-center mb-16 space-y-2">
						<h2 className="text-3xl font-bold tracking-tight text-slate-900">
							Contrôles automatisés de vos devis
						</h2>
						<p className="text-muted-foreground text-lg">
							Chaque analyse inclut une batterie de 15+ vérifications pour
							sécuriser votre achat.
						</p>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
						{/* SIREN/SIRET */}
						<div className="bg-white p-6 rounded-[var(--radius)] border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
							<div className="flex items-start gap-3 mb-3">
								<CheckCircle2 className="h-5 w-5 text-emerald-500 mt-0.5 flex-shrink-0" />
								<h3 className="font-bold text-slate-900">
									Vérification SIREN/SIRET
								</h3>
							</div>
							<p className="text-sm text-slate-600">
								Confirmation de l'existence et de l'identité légale de
								l'entreprise via INSEE.
							</p>
						</div>

						{/* BODACC */}
						<div className="bg-white p-6 rounded-[var(--radius)] border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
							<div className="flex items-start gap-3 mb-3">
								<AlertCircle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
								<h3 className="font-bold text-slate-900">
									Santé Légale (BODACC)
								</h3>
							</div>
							<p className="text-sm text-slate-600">
								Détection des redressements, liquidations et procédures
								collectives en cours.
							</p>
						</div>

						{/* HISTORIQUE BODACC */}
						<div className="bg-white p-6 rounded-[var(--radius)] border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
							<div className="flex items-start gap-3 mb-3">
								<AlertCircle className="h-5 w-5 text-orange-500 mt-0.5 flex-shrink-0" />
								<h3 className="font-bold text-slate-900">Historique Légal</h3>
							</div>
							<p className="text-sm text-slate-600">
								Analyse de l'historique complet : récidives, pattern de risque,
								stabilité.
							</p>
						</div>

						{/* RGE */}
						<div className="bg-white p-6 rounded-[var(--radius)] border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
							<div className="flex items-start gap-3 mb-3">
								<CheckCircle2 className="h-5 w-5 text-emerald-500 mt-0.5 flex-shrink-0" />
								<h3 className="font-bold text-slate-900">Certification RGE</h3>
							</div>
							<p className="text-sm text-slate-600">
								Vérification de la certification environnementale pour les
								rénovations énergétiques.
							</p>
						</div>

						{/* ASSURANCE DÉCENNALE */}
						<div className="bg-white p-6 rounded-[var(--radius)] border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
							<div className="flex items-start gap-3 mb-3">
								<ShieldCheck className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />
								<h3 className="font-bold text-slate-900">
									Assurance Décennale
								</h3>
							</div>
							<p className="text-sm text-slate-600">
								Détection des mentions d'assurance professionnelle et couverture
								légale.
							</p>
						</div>

						{/* ANALYSE TECHNIQUE */}
						<div className="bg-white p-6 rounded-[var(--radius)] border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
							<div className="flex items-start gap-3 mb-3">
								<BarChart3 className="h-5 w-5 text-emerald-600 mt-0.5 flex-shrink-0" />
								<h3 className="font-bold text-slate-900">Analyse de Prix</h3>
							</div>
							<p className="text-sm text-slate-600">
								Comparaison avec les prix du marché, détection des tarifs
								anormaux ou suspects.
							</p>
						</div>

						{/* POSTES DÉTAILLÉS */}
						<div className="bg-white p-6 rounded-[var(--radius)] border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
							<div className="flex items-start gap-3 mb-3">
								<CheckCircle2 className="h-5 w-5 text-emerald-500 mt-0.5 flex-shrink-0" />
								<h3 className="font-bold text-slate-900">Détail des Postes</h3>
							</div>
							<p className="text-sm text-slate-600">
								Extraction et analyse ligne par ligne : matériaux, quantités,
								prix unitaires.
							</p>
						</div>

						{/* TVA & TAXES */}
						<div className="bg-white p-6 rounded-[var(--radius)] border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
							<div className="flex items-start gap-3 mb-3">
								<AlertCircle className="h-5 w-5 text-orange-500 mt-0.5 flex-shrink-0" />
								<h3 className="font-bold text-slate-900">Vérification TVA</h3>
							</div>
							<p className="text-sm text-slate-600">
								Contrôle des taux TVA appliqués, détection des erreurs de
								calcul.
							</p>
						</div>

						{/* MENTIONS LÉGALES */}
						<div className="bg-white p-6 rounded-[var(--radius)] border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
							<div className="flex items-start gap-3 mb-3">
								<AlertCircle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
								<h3 className="font-bold text-slate-900">Mentions Légales</h3>
							</div>
							<p className="text-sm text-slate-600">
								Vérification des délais de rétractation, conditions de paiement
								et garanties.
							</p>
						</div>

						{/* QUALITÉ MATÉRIAUX */}
						<div className="bg-white p-6 rounded-[var(--radius)] border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
							<div className="flex items-start gap-3 mb-3">
								<CheckCircle2 className="h-5 w-5 text-emerald-500 mt-0.5 flex-shrink-0" />
								<h3 className="font-bold text-slate-900">
									Qualité des Matériaux
								</h3>
							</div>
							<p className="text-sm text-slate-600">
								Évaluation de la gamme des matériaux : entrée, standard ou haut
								de gamme.
							</p>
						</div>

						{/* COMPARAISON SIMULATION */}
						<div className="bg-white p-6 rounded-[var(--radius)] border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
							<div className="flex items-start gap-3 mb-3">
								<BarChart3 className="h-5 w-5 text-emerald-600 mt-0.5 flex-shrink-0" />
								<h3 className="font-bold text-slate-900">
									Comparaison Simulation
								</h3>
							</div>
							<p className="text-sm text-slate-600">
								Si simulation créée : vérification de la cohérence avec votre
								projet initial.
							</p>
						</div>

						{/* SCORE GLOBAL */}
						<div className="bg-white p-6 rounded-[var(--radius)] border border-slate-200 shadow-sm hover:shadow-md transition-shadow lg:col-span-3 lg:max-w-sm lg:mx-auto">
							<div className="flex items-start gap-3 mb-3">
								<ShieldCheck className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
								<h3 className="font-bold text-slate-900">
									Score Final (0-100)
								</h3>
							</div>
							<p className="text-sm text-slate-600">
								Synthèse de tous les contrôles en un score actionnable +
								recommandation d'expert.
							</p>
						</div>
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
						<h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900">
							Commencez gratuitement
						</h2>
						<p className="text-muted-foreground text-lg max-w-2xl mx-auto">
							Testez la puissance de l'IA pour analyser vos devis et simuler vos
							projets. Aucune carte bancaire requise.
						</p>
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
								<p className="text-center text-sm text-muted-foreground mb-6">
									Besoin de plus ? Découvrez nos offres premium pour les
									professionnels.
								</p>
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
						size="lg"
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
