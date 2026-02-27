"use client";

import { APP_CONFIG } from "@deviscope/shared";
import { Lightbulb, Mail, MessageSquare, Zap } from "lucide-react";
import { ContactForm } from "@/components/public/ContactForm";
import { Callout } from "@/components/ui/Callout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { IconBox } from "@/components/ui/IconBox";
import { List } from "@/components/ui/List";
import { Typography } from "@/components/ui/Typography";

export default function ContactPage() {
	return (
		<div className="min-h-screen bg-white scroll-mt-20">
			{/* Hero Section */}
			<div className="bg-secondary py-20">
				<div className="max-w-5xl mx-auto px-6 text-center space-y-4">
					<Typography variant="h1" color="white">
						Une question sur vos devis ?
					</Typography>
					<Typography variant="h3" color="slate">
						Rénovation, isolation, toiture ou salle de bain : je suis là pour
						vous aider à vérifier et estimer vos devis de travaux.
					</Typography>
				</div>
			</div>

			<div className="max-w-6xl mx-auto px-6 pb-20">
				<div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
					{/* Colonne de gauche : Raisons de contacter */}
					<div className="space-y-8 order-2 lg:order-1">
						<div>
							<Typography variant="h2" className="my-4">
								Pourquoi me contacter ?
							</Typography>
							<List
								variant="checkCircle"
								color="primary"
								className="space-y-4"
								items={[
									<Typography variant="p" key="1">
										<strong>Analyse multi-domaine :</strong> Habitat,
										automobile, jardin ou services pro - je décrypte tous vos
										devis.
									</Typography>,
									<Typography variant="p" key="2">
										<strong>Vérification légale :</strong> Contrôle des SIREN,
										mentions obligatoires et assurances des prestataires.
									</Typography>,
									<Typography variant="p" key="3">
										<strong>Support technique :</strong> Aide sur l'utilisation
										des outils de simulation et de comparaison.
									</Typography>,
									<Typography variant="p" key="4">
										<strong>Retours & suggestions :</strong> Vous avez une idée
										pour améliorer Deviscope ? Je veux l'entendre.
									</Typography>,
								]}
							/>
						</div>

						<div className="space-y-4 pt-6 border-t">
							<div className="flex items-center gap-4">
								<IconBox icon={Mail} />
								<Typography variant="p">
									<a
										href={`mailto:${APP_CONFIG.SUPPORT_EMAIL}`}
										className="hover:text-primary"
									>
										{APP_CONFIG.SUPPORT_EMAIL}
									</a>
								</Typography>
							</div>
							<div className="flex items-center gap-4">
								<IconBox icon={MessageSquare} />
								<Typography variant="p">Réponse en 24-48h ouvrés</Typography>
							</div>
						</div>

						<div className="space-y-4">
							<Callout iconVariant="primary" icon={Lightbulb}>
								<Typography variant="p" bold>
									Astuce
								</Typography>
								<Typography variant="p">
									Consultez notre{" "}
									<a
										href="/faq"
										className="font-bold underline hover:no-underline"
									>
										FAQ
									</a>{" "}
									- vous y trouverez peut-être votre réponse instantanément.
								</Typography>
							</Callout>
							<Callout iconVariant="muted" icon={Zap}>
								<Typography variant="p" bold>
									Urgent
								</Typography>
								<Typography variant="p">
									Écrivez directement à{" "}
									<a
										href={`mailto:${APP_CONFIG.SUPPORT_EMAIL}?subject=URGENT`}
										className="font-bold underline hover:no-underline"
									>
										{APP_CONFIG.SUPPORT_EMAIL}
									</a>{" "}
									en mettant "URGENT" en objet.
								</Typography>
							</Callout>
						</div>
					</div>

					{/* Colonne de droite : Le Formulaire */}
					<div className="lg:col-span-2 order-1 -mt-10 lg:order-2 z-10">
						<Card>
							<CardHeader>
								<CardTitle>Envoyez-moi un message</CardTitle>
							</CardHeader>

							<CardContent>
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
		</div>
	);
}
