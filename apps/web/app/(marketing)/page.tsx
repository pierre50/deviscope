"use client";

import { FREE_PLAN, STORAGE_KEYS, SUBSCRIPTION_PLANS } from "@deviscope/shared";
import { BarChart3, Lock, Search, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { AuthModal } from "@/components/auth/AuthModal";
import { ConversationalForm } from "@/components/dashboard/conversationalForm/ConversationalForm";
import { FeatureCard } from "@/components/pricing/FeatureCard";
import { SubscriptionPlanCard } from "@/components/pricing/SubscriptionPlanCard";
import { Button } from "@/components/ui/Button";
import { ProjectProvider } from "@/context/project/ProjectProvider";

export default function LandingPage() {
	const [projectId, setProjectId] = useState<string>();
	const [isLoading, setIsLoading] = useState(true);
	const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

	useEffect(() => {
		const projectId = localStorage.getItem(STORAGE_KEYS.TEMP_PROJECT_ID);
		if (projectId) {
			setProjectId(projectId);
		}
		setIsLoading(false);
	}, []);

	if (isLoading) return null;

	return (
		<div className="flex flex-col w-full">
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
					<div className="w-full h-[600px] md:h-[650px] bg-white rounded-[var(--radius)] shadow-2xl shadow-primary/10 border border-slate-200 overflow-hidden relative">
						<ProjectProvider projectId={projectId}>
							<ConversationalForm
								preventStartAnalyze={() => setIsAuthModalOpen(true)}
							/>
						</ProjectProvider>
					</div>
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
				defaultMode="signup"
				onOpenChange={setIsAuthModalOpen}
			/>
		</div>
	);
}
