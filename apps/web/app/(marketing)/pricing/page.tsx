"use client";

import { Check, HelpCircle, Minus } from "lucide-react";
import { MarketingPricing } from "@/components/marketing/MarketingPricing";
import { MarketingSection } from "@/components/marketing/MarketingSection";
import { Typography } from "@/components/ui/Typography";

export default function PricingPage() {
	return (
		<MarketingSection variant="hero" id="pricing">
			<div className="max-w-6xl mx-auto">
				{/* Header Section */}
				<div className="text-center mb-20 space-y-6">
					<h2 className="text-4xl md:text-6xl font-black tracking-tighter text-slate-900 leading-[1.1]">
						Prêt à lancer <br className="md:hidden" />
						<span className="text-primary">vos travaux ?</span>
					</h2>
					<Typography
						variant="p"
						className="max-w-2xl text-xl mx-auto text-slate-600 font-medium leading-relaxed"
					>
						Analysez vos premiers devis gratuitement. Passez au niveau supérieur
						pour une expertise illimitée et une sécurité totale.
					</Typography>
				</div>

				{/* Les Cartes de Prix */}
				<div className="max-w-4xl mx-auto mb-32">
					<MarketingPricing />
				</div>

				{/* Tableau de Comparaison Détaillé */}
				<div className="max-w-4xl mx-auto space-y-10">
					<div className="text-center">
						<h3 className="text-2xl font-black tracking-tight text-slate-900">
							Comparez les fonctionnalités
						</h3>
					</div>

					<div className="overflow-hidden rounded-[2.5rem] border border-slate-200 bg-white shadow-[0_20px_50px_rgba(0,0,0,0.04)]">
						<table className="w-full text-left border-collapse">
							<thead>
								<tr className="bg-slate-50/80 border-b border-slate-100">
									<th className="p-6 text-sm font-bold text-slate-900">
										Fonctionnalité
									</th>
									<th className="p-6 text-sm font-bold text-slate-500 text-center">
										Gratuit
									</th>
									<th className="p-6 text-sm font-bold text-primary text-center">
										Pro
									</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-slate-100">
								{[
									{ f: "Analyses de devis", g: "1 / mois", p: "Illimité" },
									{
										f: "Vérification légale (SIREN/RGE)",
										g: "Basique",
										p: "Approfondie",
									},
									{ f: "Détection des prix anormaux", g: true, p: true },
									{ f: "Comparaison intelligente", g: false, p: true },
									{ f: "Analyse des postes manquants", g: false, p: true },
									{ f: "Support prioritaire", g: false, p: true },
								].map((row, i) => (
									<tr
										key={i}
										className="hover:bg-slate-50/50 transition-colors group"
									>
										<td className="p-6 text-sm font-semibold text-slate-700">
											{row.f}
										</td>
										<td className="p-6 text-sm text-center text-slate-500">
											{row.g === true ? (
												<Check className="mx-auto text-emerald-500" size={20} />
											) : row.g === false ? (
												<Minus className="mx-auto text-slate-300" size={20} />
											) : (
												<span className="font-medium">{row.g}</span>
											)}
										</td>
										<td className="p-6 text-sm text-center">
											{row.p === true ? (
												<Check
													className="mx-auto text-primary"
													size={22}
													strokeWidth={3}
												/>
											) : (
												<span className="font-bold text-slate-900">
													{row.p}
												</span>
											)}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</div>

				{/* Section FAQ */}
				<div className="mt-40 max-w-4xl mx-auto pb-20">
					<div className="flex items-center gap-4 mb-12">
						<div className="h-12 w-12 rounded-2xl bg-white shadow-sm border border-slate-100 flex items-center justify-center">
							<HelpCircle className="text-primary" size={24} />
						</div>
						<h3 className="text-3xl font-black tracking-tight text-slate-900">
							Questions fréquentes
						</h3>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
						{[
							{
								q: "Puis-je annuler mon abonnement ?",
								a: "Oui, à tout moment en un clic depuis votre espace client. Aucun engagement de durée n'est imposé.",
							},
							{
								q: "Mes données sont-elles sécurisées ?",
								a: "Absolument. Vos documents sont cryptés et traités uniquement pour l'analyse. Nous utilisons Stripe pour la sécurité des paiements.",
							},
							{
								q: "Comment fonctionne l'IA Deviscope ?",
								a: "Elle croise les données de milliers de chantiers réels avec les registres légaux pour valider la fiabilité technique et financière.",
							},
							{
								q: "C'est vraiment gratuit ?",
								a: "Oui, le plan gratuit vous permet de tester la puissance de l'outil sans limite de temps et sans sortir votre carte bleue.",
							},
						].map((faq, i) => (
							<div
								key={i}
								className="space-y-3 p-6 rounded-3xl bg-white/50 border border-transparent hover:border-slate-200 transition-all"
							>
								<h4 className="font-bold text-slate-900 text-lg leading-snug">
									{faq.q}
								</h4>
								<p className="text-slate-500 text-sm leading-relaxed font-medium">
									{faq.a}
								</p>
							</div>
						))}
					</div>
				</div>

				{/* Footer Disclaimer */}
				<div className="mt-16 text-center space-y-2">
					<p className="text-slate-400 text-sm font-medium italic">
						Pas de carte bancaire requise pour le plan gratuit.
					</p>
					<p className="text-slate-400 text-xs uppercase font-bold tracking-tighter">
						Propulsé par Stripe • 100% Sécurisé
					</p>
				</div>
			</div>
		</MarketingSection>
	);
}
