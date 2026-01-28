"use client";

import type { ChatState, Project } from "@deviscope/shared";
import { BarChart3, Search, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { AuthModal } from "@/components/auth/AuthModal";
import { ConversationalForm } from "@/components/dashboard/conversationalForm/ConversationalForm";
import { CreditPackCard } from "@/components/pricing/CreditPackCard";
import { FeatureCard } from "@/components/pricing/FeatureCard";
import { SubscriptionPlanCard } from "@/components/pricing/SubscriptionPlanCard";
import { Button } from "@/components/ui/button";
import {
	CREDIT_PACKS,
	FREE_PLAN,
	SUBSCRIPTION_PLANS,
} from "@/constants/pricing";

export default function LandingPage() {
	const [initialData, setInitialData] = useState<
		Partial<Project> & { chatState: ChatState }
	>();
	const [isLoading, setIsLoading] = useState(true);
	const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

	useEffect(() => {
		const savedData = localStorage.getItem("temp_deviscope_project");
		if (savedData) {
			try {
				const result = JSON.parse(savedData);
				setInitialData({ chatState: result.chatState, name: result.name });
			} catch (e) {
				console.error("Erreur localStorage", e);
			}
		}
		setIsLoading(false);
	}, []);

	if (isLoading) return null;

	return (
		<div className="flex flex-col w-full">
			{/* BLOCK 1 : HERO & CHAT */}
			<section className="flex flex-col items-center justify-center text-center p-6 space-y-8 py-12 md:py-20 bg-gradient-to-b from-slate-50 to-white scroll-mt-20">
				<div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-1000">
					<h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900">
						Ne signez plus vos devis <br />
						<span className="text-primary italic">les yeux fermés.</span>
					</h1>
					<p className="max-w-[700px] mx-auto text-xl text-muted-foreground">
						Travaux, auto, services pro : Simulez vos prix et laissez notre IA
						analyser la conformité de vos devis en 30 secondes.
					</p>
				</div>

				<div className="w-full max-w-4xl aspect-[4/5] md:aspect-video max-h-[750px] bg-white rounded-md shadow-2xl shadow-primary/10 border border-slate-200 overflow-hidden relative">
					<ConversationalForm
						initialData={initialData}
						preventCreateProject={() => {}}
						preventUpdateProject={() => {}}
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

			{/* BLOCK 3 : PRICING */}
			<section
				id="pricing"
				className="py-24 bg-slate-50 px-6 border-y border-slate-200 scroll-mt-20"
			>
				<div className="max-w-6xl mx-auto">
					<div className="text-center mb-16 space-y-4">
						<h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900">
							Un tarif adapté à vos besoins
						</h2>
						<p className="text-muted-foreground text-lg max-w-2xl mx-auto">
							Commencez gratuitement pour tester, puis choisissez la formule qui
							correspond à l'ampleur de votre projet.
						</p>
					</div>

					<div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
						{/* 1. Plan Gratuit (Hardcoded car pas en constante) */}
						<SubscriptionPlanCard
							title={FREE_PLAN.title}
							subtitle={FREE_PLAN.subtitle}
							price={FREE_PLAN.price}
							unit={FREE_PLAN.unit}
							features={FREE_PLAN.features}
							buttonText="Commencer gratuitement"
							buttonVariant="outline"
							onAction={() => window.scrollTo({ top: 0, behavior: "smooth" })}
						/>

						{/* 2. Plan PRO (Mapping tes constantes) */}
						{SUBSCRIPTION_PLANS.map((plan) => (
							<SubscriptionPlanCard
								key={plan.id}
								// On passe les données de base (title, price, unit, features)
								{...plan}
								// On force le style Pro
								highlighted={true}
								buttonText={`Devenir ${plan.title}`}
								buttonVariant="default"
								onAction={() => setIsAuthModalOpen(true)}
							/>
						))}

						{/* 3. Packs de Crédits (Tes recharges) */}
						<div className="bg-slate-900 p-8 rounded-md text-white flex flex-col space-y-6 shadow-xl scroll-mt-20">
							<div>
								<h3 className="font-bold text-xl">Besoin ponctuel ?</h3>
								<p className="text-slate-400 text-sm mt-2 italic">
									Sans engagement, crédits à vie.
								</p>
							</div>
							<div className="space-y-3 grow">
								{CREDIT_PACKS.map((pack) => (
									<CreditPackCard
										key={pack.id}
										{...pack}
										variant="marketing"
										onAction={() => setIsAuthModalOpen(true)}
									/>
								))}
							</div>
							<p className="text-[10px] text-center text-slate-500 font-bold uppercase tracking-widest">
								Paiement sécurisé via Stripe
							</p>
						</div>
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
						Rejoignez les centaines d'utilisateurs qui ne signent plus leurs
						devis sans l'avis de Deviscope.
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
