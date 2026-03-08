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
		<div className="min-h-screen bg-background scroll-mt-20">
			{/* Hero Section */}
			<div className="bg-secondary py-20">
				<div className="max-w-5xl mx-auto px-6 text-center space-y-4">
					<Typography variant="h1" color="white">
						Une question sur vos devis ?
					</Typography>
					<Typography variant="h3" color="mutedDark">
						Rénovation, toiture, isolation, salle de bain ou menuiserie : je
						suis là pour vous aider à vérifier et estimer vos devis de travaux.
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
										<strong>Analyse spécialisée Bâtiment :</strong> Rénovation
										intérieure, toiture, isolation, menuiseries, plomberie,
										électricité — 27 types de travaux couverts.
									</Typography>,
									<Typography variant="p" key="2">
										<strong>Vérification légale :</strong> Contrôle SIRET,
										BODACC, RGE et assurance décennale de vos artisans.
									</Typography>,
									<Typography variant="p" key="3">
										<strong>Estimation avant devis :</strong> Obtenez une
										fourchette de prix réaliste avant de solliciter des
										artisans.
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
