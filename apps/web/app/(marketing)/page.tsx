"use client";

import { FREE_PLAN, SUBSCRIPTION_PLANS } from "@deviscope/shared";
import {
	AlertTriangle,
	BarChart3,
	Lock,
	Search,
	ShieldCheck,
} from "lucide-react";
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
			<section className="min-h-[80vh] flex items-center bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-primary/5 via-slate-50 to-white pt-10 pb-12 px-6">
				<div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
					{/* COLONNE GAUCHE : Texte & Accroche */}
					<div className="text-left space-y-6 animate-in fade-in slide-in-from-left-4 duration-1000">
						<h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-foreground leading-[1.1]">
							Ne signez plus vos devis <br />
							<span className="text-primary italic">sans vérification.</span>
						</h1>
						<p className="max-w-[500px] text-lg md:text-xl text-muted-foreground">
							Analysez vos devis en 30 secondes. Détectez les prix anormaux, les
							anomalies de TVA et les artisans non assurés.
						</p>

						{/* Trust signals */}
						<div className="flex flex-col gap-3 pt-4 text-sm font-medium text-foreground">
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
						className="h-[calc(100vh-200px)]"
						preventStartAnalyze={() => setIsAuthModalOpen(true)}
					/>
				</div>
			</section>

			{/* BLOCK 2 : FEATURES */}
			<section id="features" className="py-24 bg-white px-6 scroll-mt-20">
				<div className="max-w-6xl mx-auto">
					<div className="text-center mb-20 space-y-4">
						<Typography variant="h2" className="text-slate-900 font-black">
							L'audit de chantier version haute précision
						</Typography>
						<Typography
							variant="p"
							className="max-w-3xl mx-auto text-slate-500 text-lg"
						>
							Grâce à notre moteur d'IA spécialisé dans le bâtiment, nous
							analysons plus de 50 points de données critiques pour sécuriser
							votre investissement.
						</Typography>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-3 gap-8">
						{/* GROUPE 1 : AUDIT LÉGAL (Ton type LegalAudit) */}
						<Card variant="muted" className="border-none bg-slate-50/50">
							<CardHeader>
								<div className="h-12 w-12 rounded-xl bg-blue-100 flex items-center justify-center">
									<Search className="text-[hsl(221,83%,53%)] h-6 w-6" />
								</div>
							</CardHeader>

							<CardContent>
								<Typography variant="h3" className="mb-3 font-bold">
									Audit de Fiabilité
								</Typography>
								<Typography variant="p" className="mb-6 text-slate-600">
									Notre IA interroge en temps réel les bases d'État pour
									certifier l'artisan.
								</Typography>
								<List
									variant="checkCircle"
									items={[
										"Santé financière & BODACC",
										"Validité temps réel du label RGE",
										"Historique des procédures collectives",
										"Vérification SIREN et activité (APE)",
									]}
								/>
							</CardContent>
						</Card>

						{/* GROUPE 2 : PRIX ET SCÉNARIOS (Ton type FinancialSimulation + RiskScenario) */}
						<Card className="border-2 border-[hsl(221,83%,53%)] relative shadow-xl shadow-blue-100">
							<div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[hsl(221,83%,53%)] text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full">
								Propulsé par IA
							</div>
							<CardHeader>
								<div className="h-12 w-12 rounded-xl bg-emerald-100 flex items-center justify-center">
									<BarChart3 className="text-emerald-600 h-6 w-6" />
								</div>
							</CardHeader>
							<CardContent>
								<Typography variant="h3" className="mb-3 font-bold">
									Simulation Financière
								</Typography>
								<Typography variant="p" className="mb-6 text-slate-600">
									Détection des coûts cachés et benchmarking des prix au m² par
									région.
								</Typography>
								<List
									variant="checkCircle"
									items={[
										"Estimation Probable (Fourchettes)",
										"Détection des postes manquants",
										"Analyse de probabilité des risques",
										"Métré estimé par OCR intelligent",
									]}
								/>
							</CardContent>
						</Card>

						{/* GROUPE 3 : COMPARAISON (Ton type AnalysisComparisonData) */}
						<Card variant="muted" className="border-none bg-slate-50/50">
							<CardHeader>
								<div className="h-12 w-12 rounded-xl bg-orange-100 flex items-center justify-center">
									<ShieldCheck className="text-orange-600 h-6 w-6" />
								</div>
							</CardHeader>
							<CardContent>
								<Typography variant="h3" className="mb-3 font-bold">
									Verdict Comparatif
								</Typography>
								<Typography variant="p" className="mb-6 text-slate-600">
									Comparez jusqu'à 3 devis simultanément avec un arbitrage
									neutre.
								</Typography>
								<List
									variant="checkCircle"
									items={[
										"Tableau d'écart max par poste",
										"Identification des alertes critiques",
										"Score de conformité légale",
										"Recommandation finale d'expert",
									]}
								/>
							</CardContent>
						</Card>
					</div>
				</div>
			</section>

			<section className="py-16 bg-slate-50 px-6 border-y border-slate-100">
				<div className="max-w-6xl mx-auto">
					<div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6">
						<div>
							<Typography variant="h3" className="mb-2">
								Analyse exhaustive
							</Typography>
							<Typography variant="p" color="muted">
								Chaque devis passe par un scan complet de 15 points de sécurité.
							</Typography>
						</div>
						<div className="flex gap-2">
							<div className="px-4 py-2 bg-white rounded-full border border-slate-200 shadow-sm flex items-center gap-2">
								<div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
								<Typography
									variant="xs"
									bold
									className="uppercase tracking-wider"
								>
									Bases de données à jour
								</Typography>
							</div>
						</div>
					</div>

					<div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
						{[
							{ label: "Validité SIRET", icon: "🏢" },
							{ label: "Santé BODACC", icon: "📊" },
							{ label: "Labels RGE", icon: "🌱" },
							{ label: "Taux TVA", icon: "💶" },
							{ label: "Assurance Décennale", icon: "🛡️" },
							{ label: "Postes Manquants", icon: "🔍" },
							{ label: "Prix au m² local", icon: "📍" },
							{ label: "Mentions Légales", icon: "⚖️" },
							{ label: "Délais d'exécution", icon: "📅" },
							{ label: "Calcul des acomptes", icon: "💰" },
							{ label: "Qualité Matériaux", icon: "🏗️" },
							{ label: "Risques de chantier", icon: "⚠️" },
							{ label: "Cohérence Métrés", icon: "📏" },
							{ label: "Garanties offertes", icon: "🤝" },
							{ label: "Score Fiabilité", icon: "📈" },
						].map((item, idx) => (
							<div
								key={idx}
								className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col items-center text-center hover:border-[hsl(221,83%,53%)] transition-colors group"
							>
								<span className="text-2xl mb-2 group-hover:scale-110 transition-transform">
									{item.icon}
								</span>
								<Typography variant="xs" bold className="text-slate-700">
									{item.label}
								</Typography>
							</div>
						))}
					</div>
				</div>
			</section>

			<section id="how-it-works" className="py-24 bg-white space-y-32">
				<div className="max-w-6xl mx-auto px-6">
					{/* ÉTAPE 1 : L'AUDIT LÉGAL */}
					<div className="flex flex-col md:flex-row items-center gap-16">
						<div className="flex-1 space-y-6">
							<div className="inline-flex items-center px-3 py-1 rounded-full bg-red-50 text-red-600 text-xs font-bold uppercase tracking-wider border border-red-100">
								Sécurité Critique
							</div>
							<Typography
								variant="h2"
								className="text-3xl md:text-4xl font-black leading-tight"
							>
								Ne signez plus avec un artisan en difficulté.
							</Typography>
							<Typography variant="p" className="text-slate-600 text-lg">
								Notre moteur interroge instantanément les registres officiels.
								Si l'entreprise est en liquidation, si son assurance décennale
								est expirée ou si son label RGE est invalide, vous êtes prévenu
								immédiatement.
							</Typography>
							<div className="pt-4">
								<div className="flex items-start gap-4 mb-4">
									<div className="h-6 w-6 rounded-full bg-blue-100 flex items-center justify-center mt-1">
										<div className="h-2 w-2 rounded-full bg-[hsl(221,83%,53%)]" />
									</div>
									<Typography
										variant="p"
										className="text-slate-700 font-medium"
									>
										Scan automatique du BODACC et des bases INPI
									</Typography>
								</div>
							</div>
						</div>

						<div className="flex-1 relative group">
							<div className="absolute -inset-4 bg-slate-100 rounded-3xl scale-95 group-hover:scale-100 transition-transform duration-500" />
							<div className="relative bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden transform group-hover:-translate-y-2 transition-transform duration-500">
								{/* Simulation Screenshot Audit Légal */}
								<div className="bg-slate-50 border-b p-3 flex items-center gap-2">
									<div className="flex gap-1.5">
										<div className="w-3 h-3 rounded-full bg-red-400" />
										<div className="w-3 h-3 rounded-full bg-amber-400" />
										<div className="w-3 h-3 rounded-full bg-emerald-400" />
									</div>
								</div>
								<div className="p-6 space-y-4">
									<div className="flex justify-between items-center border-b pb-4">
										<Typography bold>SARL Construction Durable</Typography>
										<span className="px-2 py-1 bg-red-100 text-red-700 text-[10px] font-bold rounded">
											RISQUE ÉLEVÉ
										</span>
									</div>
									<div className="space-y-3">
										<div className="h-8 w-full bg-red-50 rounded border border-red-100 flex items-center px-3 gap-2">
											<AlertTriangle className="h-4 w-4 text-red-600" />
											<div className="h-2 w-24 bg-red-200 rounded" />
										</div>
										<div className="h-20 w-full bg-slate-50 rounded border border-slate-100 p-3 space-y-2">
											<div className="h-2 w-1/2 bg-slate-200 rounded" />
											<div className="h-2 w-full bg-slate-200 rounded opacity-50" />
											<div className="h-2 w-3/4 bg-slate-200 rounded opacity-50" />
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>

					{/* ÉTAPE 2 : LA COMPARAISON (IMAGE À GAUCHE) */}
					<div className="flex flex-col md:flex-row-reverse items-center gap-16">
						<div className="flex-1 space-y-6">
							<div className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-50 text-emerald-600 text-xs font-bold uppercase tracking-wider border border-emerald-100">
								Analyse Comparative
							</div>
							<Typography
								variant="h2"
								className="text-3xl md:text-4xl font-black leading-tight"
							>
								Comparez des pommes avec des pommes.
							</Typography>
							<Typography variant="p" className="text-slate-600 text-lg">
								L'IA normalise les postes de vos différents devis pour créer un
								tableau comparatif objectif. Détectez d'un coup d'œil quel
								artisan surfacture la main d'œuvre ou les fournitures.
							</Typography>
						</div>

						<div className="flex-1 relative group">
							<div className="absolute -inset-4 bg-emerald-50 rounded-3xl scale-95 group-hover:scale-100 transition-transform duration-500" />
							<div className="relative bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden transform group-hover:-translate-y-2 transition-transform duration-500">
								<div className="p-6">
									<div className="grid grid-cols-3 gap-2 mb-4">
										<div className="h-10 bg-slate-100 rounded flex items-center justify-center text-[10px] font-bold">
											POSTE
										</div>
										<div className="h-10 bg-slate-100 rounded flex items-center justify-center text-[10px] font-bold">
											DEVIS A
										</div>
										<div className="h-10 bg-slate-100 rounded flex items-center justify-center text-[10px] font-bold">
											DEVIS B
										</div>
									</div>
									<div className="space-y-2">
										<div className="grid grid-cols-3 gap-2 items-center border-b pb-2 text-[10px]">
											<span className="font-medium italic">Isolation</span>
											<span className="text-center">2 400€</span>
											<span className="text-center text-red-600 font-bold">
												4 100€ ⚠️
											</span>
										</div>
										<div className="grid grid-cols-3 gap-2 items-center border-b pb-2 text-[10px]">
											<span className="font-medium italic">Placo</span>
											<span className="text-center">1 200€</span>
											<span className="text-center">1 150€</span>
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>

					{/* ÉTAPE 3 : ESTIMATION IA */}
					<div className="flex flex-col md:flex-row items-center gap-16">
						<div className="flex-1 space-y-6">
							<div className="inline-flex items-center px-3 py-1 rounded-full bg-blue-50 text-[hsl(221,83%,53%)] text-xs font-bold uppercase tracking-wider border border-blue-100">
								Intelligence Artificielle
							</div>
							<Typography
								variant="h2"
								className="text-3xl md:text-4xl font-black leading-tight"
							>
								Anticipez les oublis avant le premier coup de pioche.
							</Typography>
							<Typography variant="p" className="text-slate-600 text-lg">
								Notre moteur de risque identifie les scénarios de travaux
								imprévus. Si un artisan a "oublié" de chiffrer l'évacuation des
								gravats ou la préparation des supports, Deviscope vous le dit.
							</Typography>
						</div>

						<div className="flex-1 relative group">
							<div className="absolute -inset-4 bg-blue-50 rounded-3xl scale-95 group-hover:scale-100 transition-transform duration-500" />
							<div className="relative bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden transform group-hover:-translate-y-2 transition-transform duration-500">
								<div className="p-6 space-y-4">
									<div className="flex items-center gap-3">
										<div className="h-10 w-10 rounded-full bg-[hsl(221,83%,53%)] flex items-center justify-center text-white">
											🤖
										</div>
										<div className="space-y-1">
											<div className="h-2 w-32 bg-slate-200 rounded" />
											<div className="h-2 w-20 bg-slate-100 rounded" />
										</div>
									</div>
									<div className="p-4 bg-[hsl(221,83%,53%)]/5 rounded-xl border border-[hsl(221,83%,53%)]/10 space-y-3">
										<Typography bold variant="xs" color="primary">
											ALERTE SCÉNARIO DE RISQUE
										</Typography>
										<Typography
											variant="xs"
											className="text-slate-600 leading-relaxed italic"
										>
											"Attention : La dépose du revêtement existant n'apparaît
											pas dans ce devis. Prévoyez un surcoût potentiel de 1 200€
											à 1 800€."
										</Typography>
									</div>
								</div>
							</div>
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
			<section className="py-24 bg-secondary text-white overflow-hidden relative">
				<div className="max-w-4xl mx-auto text-center px-6 space-y-8 relative z-10">
					<h2 className="text-4xl md:text-5xl font-bold">
						Prêt à sécuriser votre budget ?
					</h2>
					<p className="text-muted-foreground text-lg">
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
