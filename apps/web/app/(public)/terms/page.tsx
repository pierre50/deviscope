"use client";

import { FREE_PLAN, SUBSCRIPTION_PLANS } from "@deviscope/shared";
import { AlertTriangle, CreditCard, Zap } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";

export default function TermsPage() {
	const proPlan = SUBSCRIPTION_PLANS[0];

	const lastUpdate = new Date().toLocaleDateString("fr-FR", {
		year: "numeric",
		month: "long",
		day: "numeric",
	});

	const formatLimit = (limit: number | string): string => {
		if (limit === -1) return "Illimité";
		return String(limit);
	};

	return (
		<div className="min-h-screen bg-slate-50/50 py-12 px-6 scroll-mt-20">
			<div className="max-w-3xl mx-auto space-y-12">
				<div className="text-center space-y-4">
					<h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
						Conditions Générales
					</h1>
					<p className="text-muted-foreground">
						Dernière mise à jour : {lastUpdate}
					</p>
				</div>

				<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
					<Card className="border-none shadow-sm bg-white">
						<CardContent className="p-6 text-center space-y-2">
							<Zap className="mx-auto text-primary" size={24} />
							<h3 className="font-bold text-sm">Service</h3>
							<p className="text-[10px] text-muted-foreground">
								Analyse IA informative.
							</p>
						</CardContent>
					</Card>
					<Card className="border-none shadow-sm bg-white">
						<CardContent className="p-6 text-center space-y-2">
							<CreditCard className="mx-auto text-primary" size={24} />
							<h3 className="font-bold text-sm">Paiement</h3>
							<p className="text-[10px] text-muted-foreground">
								Sécurisé via Stripe.
							</p>
						</CardContent>
					</Card>
					<Card className="border-none shadow-sm bg-white">
						<CardContent className="p-6 text-center space-y-2">
							<AlertTriangle className="mx-auto text-primary" size={24} />
							<h3 className="font-bold text-sm">Responsabilité</h3>
							<p className="text-[10px] text-muted-foreground">
								L'utilisateur décide seul.
							</p>
						</CardContent>
					</Card>
				</div>

				<div className="prose prose-slate max-w-none space-y-8 text-slate-700">
					<section className="space-y-3">
						<h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
							1. Objet du service
						</h2>
						<p>
							Deviscope fournit un outil d'analyse de devis basé sur l'IA. Les
							résultats sont informatifs et ne remplacent pas une expertise
							juridique ou professionnelle.
						</p>
						<p>
							L'utilisateur reste seul responsable de ses décisions basées sur
							les analyses fournies.
						</p>
					</section>

					<section className="space-y-3">
						<h2 className="text-2xl font-bold text-slate-900">
							2. Plans et Limites
						</h2>
						<div className="bg-slate-50 p-6 rounded-[var(--radius)] space-y-4">
							{/* Plan Gratuit - Dynamique */}
							<div>
								<h3 className="font-bold text-slate-900 mb-3">
									{FREE_PLAN.title}
								</h3>
								<div className="space-y-2 text-sm">
									<p>
										<span className="font-semibold">Projets :</span>{" "}
										{formatLimit(FREE_PLAN.limits.maxProjects)}
									</p>
									<p>
										<span className="font-semibold">Analyses par projet :</span>{" "}
										{formatLimit(FREE_PLAN.limits.maxAnalysesPerProject)}
									</p>
									<p>
										<span className="font-semibold">
											Fichiers par analyse :
										</span>{" "}
										{formatLimit(FREE_PLAN.limits.maxFilesPerAnalysis)}
									</p>
									<div className="pt-2">
										<p className="font-semibold mb-1">Fonctionnalités :</p>
										<ul className="list-disc pl-5 space-y-1">
											{FREE_PLAN.features.map((feature, i) => (
												<li key={i}>{feature}</li>
											))}
										</ul>
									</div>
								</div>
							</div>

							{/* Plan Pro - Dynamique */}
							{proPlan && (
								<div className="border-t border-slate-200 pt-4">
									<h3 className="font-bold text-slate-900 mb-3">
										{proPlan.title} ({proPlan.price}€{proPlan.unit})
									</h3>
									<div className="space-y-2 text-sm">
										<p>
											<span className="font-semibold">Projets :</span>{" "}
											{formatLimit(proPlan.limits.maxProjects)}
										</p>
										<p>
											<span className="font-semibold">
												Analyses par projet :
											</span>{" "}
											{formatLimit(proPlan.limits.maxAnalysesPerProject)}
										</p>
										<p>
											<span className="font-semibold">
												Fichiers par analyse :
											</span>{" "}
											{formatLimit(proPlan.limits.maxFilesPerAnalysis)}
										</p>
										<div className="pt-2">
											<p className="font-semibold mb-1">Fonctionnalités :</p>
											<ul className="list-disc pl-5 space-y-1">
												{proPlan.features.map((feature, i) => (
													<li key={i}>{feature}</li>
												))}
											</ul>
										</div>
									</div>
								</div>
							)}
						</div>
					</section>

					<section className="space-y-3">
						<h2 className="text-2xl font-bold text-slate-900">
							3. Gestion des Projets
						</h2>
						<ul className="list-disc pl-5 space-y-2">
							<li>
								Les projets archivés comptent dans votre limite (plan{" "}
								{FREE_PLAN.title.toLowerCase()}).
							</li>
							<li>Vous pouvez réactiver un projet archivé à tout moment.</li>
							<li>
								La suppression d'un projet est définitive. Les données ne
								pourront pas être récupérées.
							</li>
							{proPlan && (
								<li>
									Pour le plan {proPlan.title}, les projets sont illimités et
									aucune limite n's'applique.
								</li>
							)}
						</ul>
					</section>

					<section className="space-y-3">
						<h2 className="text-2xl font-bold text-slate-900">
							4. Facturation
						</h2>
						<ul className="list-disc pl-5 space-y-2">
							{proPlan && (
								<li>
									L'abonnement {proPlan.title} se renouvelle automatiquement
									chaque mois au tarif de {proPlan.price}€.
								</li>
							)}
							<li>
								Vous pouvez vous désabonner à tout moment depuis votre espace
								utilisateur.
							</li>
							<li>
								Aucune facture n'est émise pour le plan{" "}
								{FREE_PLAN.title.toLowerCase()}.
							</li>
							<li>
								Tous les paiements sont traités par Stripe, notre partenaire de
								paiement de confiance.
							</li>
						</ul>
					</section>

					<section className="space-y-3">
						<h2 className="text-2xl font-bold text-slate-900">
							5. Données et Confidentialité
						</h2>
						<ul className="list-disc pl-5 space-y-2">
							<li>Vos données sont chiffrées et sécurisées.</li>
							<li>
								Nous respectons le RGPD et la confidentialité de vos données.
							</li>
							<li>
								Vous pouvez demander l'accès, la correction ou la suppression de
								vos données à tout moment.
							</li>
							<li>
								Les données des analyses peuvent être utilisées de manière
								anonymisée pour améliorer nos services.
							</li>
						</ul>
					</section>

					<section className="space-y-3">
						<h2 className="text-2xl font-bold text-slate-900">
							6. Limitation de Responsabilité
						</h2>
						<p>
							Deviscope fournit les analyses à titre informatif. Les résultats
							ne constituent pas :
						</p>
						<ul className="list-disc pl-5 space-y-1">
							<li>Un conseil juridique ou comptable</li>
							<li>Une expertise professionnelle</li>
							<li>Une garantie de conformité</li>
						</ul>
						<p className="pt-2">
							L'utilisateur est seul responsable de ses décisions et de
							l'utilisation qu'il fait des résultats. Deviscope décline toute
							responsabilité en cas de préjudice ou perte financière.
						</p>
					</section>

					<section className="space-y-3">
						<h2 className="text-2xl font-bold text-slate-900">
							7. Modifications des CGU
						</h2>
						<p>
							Nous nous réservons le droit de modifier ces conditions à tout
							moment. Les modifications seront notifiées via email aux
							utilisateurs concernés.
						</p>
					</section>
				</div>
			</div>
		</div>
	);
}
