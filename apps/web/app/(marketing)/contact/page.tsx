"use client";

import { APP_CONFIG } from "@deviscope/shared";
import { CheckCircle2, Mail, MessageSquare } from "lucide-react";
import { ContactForm } from "@/components/public/ContactForm";
import { Card, CardContent } from "@/components/ui/Card";

export default function ContactPage() {
	return (
		<div className="min-h-screen bg-white scroll-mt-20">
			{/* Hero Section */}
			<div className="bg-slate-900 py-20 text-white">
				<div className="max-w-5xl mx-auto px-6 text-center space-y-4">
					<h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
						Une question sur vos devis ?
					</h1>
					<p className="text-slate-400 text-lg max-w-2xl mx-auto">
						Travaux, automobile, jardin ou services pro : je suis là pour vous
						aider à décrypter vos factures et simulations.
					</p>
				</div>
			</div>

			<div className="max-w-6xl mx-auto px-6 -mt-10 pb-20">
				<div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
					{/* Colonne de gauche : Raisons de contacter */}
					<div className="space-y-8 order-2 lg:order-1">
						<div>
							<h2 className="text-2xl font-bold text-slate-900 mb-6">
								Pourquoi me contacter ?
							</h2>
							<ul className="space-y-4">
								<li className="flex gap-3 items-start">
									<CheckCircle2
										className="text-primary mt-1 shrink-0"
										size={18}
									/>
									<span className="text-slate-600 text-sm">
										<strong>Analyse multi-domaine :</strong> Habitat,
										automobile, jardin ou services pro - je décrypte tous vos
										devis.
									</span>
								</li>
								<li className="flex gap-3 items-start">
									<CheckCircle2
										className="text-primary mt-1 shrink-0"
										size={18}
									/>
									<span className="text-slate-600 text-sm">
										<strong>Vérification légale :</strong> Contrôle des SIREN,
										mentions obligatoires et assurances des prestataires.
									</span>
								</li>
								<li className="flex gap-3 items-start">
									<CheckCircle2
										className="text-primary mt-1 shrink-0"
										size={18}
									/>
									<span className="text-slate-600 text-sm">
										<strong>Support technique :</strong> Aide sur l'utilisation
										des outils de simulation et de comparaison.
									</span>
								</li>
								<li className="flex gap-3 items-start">
									<CheckCircle2
										className="text-primary mt-1 shrink-0"
										size={18}
									/>
									<span className="text-slate-600 text-sm">
										<strong>Retours & suggestions :</strong> Vous avez une idée
										pour améliorer Deviscope ? Je veux l'entendre.
									</span>
								</li>
							</ul>
						</div>

						<div className="space-y-4 pt-6 border-t">
							<div className="flex items-center gap-4 text-slate-600">
								<div className="p-2 bg-slate-100 rounded-full">
									<Mail size={18} />
								</div>
								<a
									href={`mailto:${APP_CONFIG.SUPPORT_EMAIL}`}
									className="text-sm hover:text-primary font-medium"
								>
									{APP_CONFIG.SUPPORT_EMAIL}
								</a>
							</div>
							<div className="flex items-center gap-4 text-slate-600">
								<div className="p-2 bg-slate-100 rounded-full">
									<MessageSquare size={18} />
								</div>
								<span className="text-sm">Réponse en 24-48h ouvrés</span>
							</div>
						</div>

						<div className="space-y-4">
							<div className="bg-blue-50 border border-blue-200 rounded-[var(--radius)] p-4 text-sm text-blue-900">
								<p>
									<strong>💡 Astuce :</strong> Consultez notre{" "}
									<a
										href="/faq"
										className="font-bold underline hover:no-underline"
									>
										FAQ
									</a>{" "}
									- vous y trouverez peut-être votre réponse instantanément.
								</p>
							</div>
							<div className="bg-amber-50 border border-amber-200 rounded-[var(--radius)] p-4 text-sm text-amber-900">
								<p>
									<strong>🚨 Urgent :</strong> Écrivez directement à{" "}
									<a
										href={`mailto:${APP_CONFIG.SUPPORT_EMAIL}?subject=URGENT`}
										className="font-bold underline hover:no-underline"
									>
										{APP_CONFIG.SUPPORT_EMAIL}
									</a>{" "}
									en mettant "URGENT" en objet.
								</p>
							</div>
						</div>
					</div>

					{/* Colonne de droite : Le Formulaire */}
					<Card className="lg:col-span-2 border-none shadow-2xl order-1 lg:order-2">
						<CardContent className="p-8 md:p-12">
							<h3 className="text-xl font-bold text-slate-900 mb-6">
								Envoyez-moi un message
							</h3>
							<ContactForm
								defaultValues={{
									subject: "Assistance Deviscope",
								}}
							/>
						</CardContent>
					</Card>
				</div>
			</div>
		</div>
	);
}
