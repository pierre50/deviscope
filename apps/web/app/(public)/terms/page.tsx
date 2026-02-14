"use client";

import { FREE_PLAN, SUBSCRIPTION_PLANS } from "@deviscope/shared";
import { AlertTriangle, CreditCard, Zap } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import { List } from "@/components/ui/List";
import { Typography } from "@/components/ui/Typography";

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
		<div className="space-y-12">
			{/* Header */}
			<div className="text-center space-y-4">
				<Typography variant="h1">Conditions Générales</Typography>
				<Typography variant="p" color="muted">
					Dernière mise à jour : {lastUpdate}
				</Typography>
			</div>

			{/* Main Pillars */}
			<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
				<Card>
					<CardContent>
						<div className="text-center space-y-2">
							<Zap className="mx-auto text-primary" size={24} />
							<Typography variant="p" bold>
								Service
							</Typography>
							<Typography variant="p" color="muted">
								Analyse IA informative.
							</Typography>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent>
						<div className="text-center space-y-2">
							<CreditCard className="mx-auto text-primary" size={24} />
							<Typography variant="p" bold>
								Paiement
							</Typography>
							<Typography variant="p" color="muted">
								Sécurisé via Stripe.
							</Typography>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent>
						<div className="text-center space-y-2">
							<AlertTriangle className="mx-auto text-primary" size={24} />
							<Typography variant="p" bold>
								Responsabilité
							</Typography>
							<Typography variant="p" color="muted">
								L'utilisateur décide seul.
							</Typography>
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Content Sections */}
			<div className="space-y-8">
				{/* Section 1 */}
				<section className="space-y-4">
					<Typography variant="h2">1. Objet du service</Typography>
					<Typography variant="p">
						Deviscope fournit un outil d'analyse de devis basé sur l'IA. Les
						résultats sont informatifs et ne remplacent pas une expertise
						juridique ou professionnelle.
					</Typography>
					<Typography variant="p">
						L'utilisateur reste seul responsable de ses décisions basées sur les
						analyses fournies.
					</Typography>
				</section>

				{/* Section 2 */}
				<section className="space-y-4">
					<Typography variant="h2">2. Plans et Limites</Typography>
					<div className="bg-slate-50 p-6 rounded-[var(--radius)] space-y-6">
						{/* Plan Gratuit */}
						<div>
							<Typography variant="h3">{FREE_PLAN.title}</Typography>
							<div className="space-y-3 mt-3">
								<div>
									<Typography variant="xs" bold className="uppercase">
										Projets
									</Typography>
									<Typography variant="p" color="muted">
										{formatLimit(FREE_PLAN.limits.maxProjects)}
									</Typography>
								</div>
								<div>
									<Typography variant="xs" bold className="uppercase">
										Analyses par projet
									</Typography>
									<Typography variant="p" color="muted">
										{formatLimit(FREE_PLAN.limits.maxAnalysesPerProject)}
									</Typography>
								</div>
								<div>
									<Typography variant="xs" bold className="uppercase">
										Fichiers par analyse
									</Typography>
									<Typography variant="p" color="muted">
										{formatLimit(FREE_PLAN.limits.maxFilesPerAnalysis)}
									</Typography>
								</div>
								<div>
									<Typography
										variant="xs"
										bold
										className="uppercase mb-2 block"
									>
										Fonctionnalités
									</Typography>
									<List variant="dot" size="sm" items={FREE_PLAN.features} />
								</div>
							</div>
						</div>

						{/* Plan Pro */}
						{proPlan && (
							<div className="border-t border-slate-200 pt-6">
								<Typography variant="h3">
									{proPlan.title} ({proPlan.price}€{proPlan.unit})
								</Typography>
								<div className="space-y-3 mt-3">
									<div>
										<Typography variant="xs" bold className="uppercase">
											Projets
										</Typography>
										<Typography variant="p" color="muted">
											{formatLimit(proPlan.limits.maxProjects)}
										</Typography>
									</div>
									<div>
										<Typography variant="xs" bold className="uppercase">
											Analyses par projet
										</Typography>
										<Typography variant="p" color="muted">
											{formatLimit(proPlan.limits.maxAnalysesPerProject)}
										</Typography>
									</div>
									<div>
										<Typography variant="xs" bold className="uppercase">
											Fichiers par analyse
										</Typography>
										<Typography variant="p" color="muted">
											{formatLimit(proPlan.limits.maxFilesPerAnalysis)}
										</Typography>
									</div>
									<div>
										<Typography
											variant="xs"
											bold
											className="uppercase mb-2 block"
										>
											Fonctionnalités
										</Typography>
										<List variant="dot" size="sm" items={proPlan.features} />
									</div>
								</div>
							</div>
						)}
					</div>
				</section>

				{/* Section 3 */}
				<section className="space-y-4">
					<Typography variant="h2">3. Gestion des Projets</Typography>
					<List
						variant="dot"
						size="default"
						items={[
							`Les projets archivés comptent dans votre limite (plan ${FREE_PLAN.title.toLowerCase()}).`,
							"Vous pouvez réactiver un projet archivé à tout moment.",
							"La suppression d'un projet est définitive. Les données ne pourront pas être récupérées.",
							...(proPlan
								? [
										`Pour le plan ${proPlan.title}, les projets sont illimités et aucune limite n'applique.`,
									]
								: []),
						]}
					/>
				</section>

				{/* Section 4 */}
				<section className="space-y-4">
					<Typography variant="h2">4. Facturation</Typography>
					<List
						variant="dot"
						size="default"
						items={[
							...(proPlan
								? [
										`L'abonnement ${proPlan.title} se renouvelle automatiquement chaque mois au tarif de ${proPlan.price}€.`,
									]
								: []),
							"Vous pouvez vous désabonner à tout moment depuis votre espace utilisateur.",
							`Aucune facture n'est émise pour le plan ${FREE_PLAN.title.toLowerCase()}.`,
							"Tous les paiements sont traités par Stripe, notre partenaire de paiement de confiance.",
						]}
					/>
				</section>

				{/* Section 5 */}
				<section className="space-y-4">
					<Typography variant="h2">5. Données et Confidentialité</Typography>
					<List
						variant="dot"
						size="default"
						items={[
							"Vos données sont chiffrées et sécurisées.",
							"Nous respectons le RGPD et la confidentialité de vos données.",
							"Vous pouvez demander l'accès, la correction ou la suppression de vos données à tout moment.",
							"Les données des analyses peuvent être utilisées de manière anonymisée pour améliorer nos services.",
						]}
					/>
				</section>

				{/* Section 6 */}
				<section className="space-y-4">
					<Typography variant="h2">6. Limitation de Responsabilité</Typography>
					<Typography variant="p">
						Deviscope fournit les analyses à titre informatif. Les résultats ne
						constituent pas :
					</Typography>
					<List
						variant="dot"
						size="default"
						items={[
							"Un conseil juridique ou comptable",
							"Une expertise professionnelle",
							"Une garantie de conformité",
						]}
					/>
					<Typography variant="p" className="mt-3">
						L'utilisateur est seul responsable de ses décisions et de
						l'utilisation qu'il fait des résultats. Deviscope décline toute
						responsabilité en cas de préjudice ou perte financière.
					</Typography>
				</section>

				{/* Section 7 */}
				<section className="space-y-4">
					<Typography variant="h2">7. Modifications des CGU</Typography>
					<Typography variant="p">
						Nous nous réservons le droit de modifier ces conditions à tout
						moment. Les modifications seront notifiées via email aux
						utilisateurs concernés.
					</Typography>
				</section>
			</div>
		</div>
	);
}
