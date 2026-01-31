"use client";

import { CheckCircle2, Mail, MapPin, MessageSquare } from "lucide-react";
import { ContactForm } from "@/components/public/ContactForm";
import { Card, CardContent } from "@/components/ui/Card";

export default function MarketingContactPage() {
	return (
		<div className="min-h-screen bg-white scroll-mt-20">
			{/* Hero Section - Message plus universel */}
			<div className="bg-slate-900 py-20 text-white">
				<div className="max-w-5xl mx-auto px-6 text-center space-y-4">
					<h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
						Une question sur vos devis ?
					</h1>
					<p className="text-slate-400 text-lg max-w-2xl mx-auto">
						Que ce soit pour vos travaux, votre véhicule ou vos besoins pro,
						notre équipe et notre IA vous aident à décrypter vos factures.
					</p>
				</div>
			</div>

			<div className="max-w-6xl mx-auto px-6 -mt-10 pb-20">
				<div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
					{/* Colonne de gauche : Réassurance multi-catégories */}
					<div className="space-y-8 order-2 lg:order-1">
						<div>
							<h2 className="text-2xl font-bold text-slate-900 mb-6">
								Pourquoi nous contacter ?
							</h2>
							<ul className="space-y-4">
								<li className="flex gap-3 items-start">
									<CheckCircle2
										className="text-primary mt-1 shrink-0"
										size={18}
									/>
									<span className="text-slate-600 text-sm">
										<strong>Analyse multi-domaine :</strong> Aide à la
										compréhension de devis complexes (Bâtiment, Auto, IT).
									</span>
								</li>
								<li className="flex gap-3 items-start">
									<CheckCircle2
										className="text-primary mt-1 shrink-0"
										size={18}
									/>
									<span className="text-slate-600 text-sm">
										<strong>Vérification légale :</strong> Contrôle des SIREN,
										des mentions obligatoires et des assurances.
									</span>
								</li>
								<li className="flex gap-3 items-start">
									<CheckCircle2
										className="text-primary mt-1 shrink-0"
										size={18}
									/>
									<span className="text-slate-600 text-sm">
										<strong>Support IA :</strong> Accompagnement technique sur
										nos outils de simulation et de comparaison.
									</span>
								</li>
							</ul>
						</div>

						<div className="space-y-4 pt-6 border-t">
							<div className="flex items-center gap-4 text-slate-600">
								<div className="p-2 bg-slate-100 rounded-full">
									<Mail size={18} />
								</div>
								<span className="text-sm">contact@deviscope.fr</span>
							</div>
							<div className="flex items-center gap-4 text-slate-600">
								<div className="p-2 bg-slate-100 rounded-full">
									<MessageSquare size={18} />
								</div>
								<span className="text-sm">Réponse sous 24h ouvrées</span>
							</div>
							<div className="flex items-center gap-4 text-slate-600">
								<div className="p-2 bg-slate-100 rounded-full">
									<MapPin size={18} />
								</div>
								<span className="text-sm">Basé à Paris, France 🇫🇷</span>
							</div>
						</div>
					</div>

					{/* Colonne de droite : Le Formulaire */}
					<Card className="lg:col-span-2 border-none shadow-2xl order-1 lg:order-2">
						<CardContent className="p-8 md:p-12">
							<ContactForm
								defaultValues={{ subject: "Demande de renseignements" }}
							/>
						</CardContent>
					</Card>
				</div>
			</div>
		</div>
	);
}
