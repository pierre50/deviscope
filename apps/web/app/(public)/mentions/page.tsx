"use client";

import { APP_CONFIG } from "@deviscope/shared";
import { Globe, Mail, User } from "lucide-react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/Card";

export default function MentionsLegalesPage() {
	const lastUpdate = new Date().toLocaleDateString("fr-FR", {
		year: "numeric",
		month: "long",
		day: "numeric",
	});

	return (
		<div className="min-h-screen bg-slate-50/50 py-12 px-6 scroll-mt-20">
			<div className="max-w-3xl mx-auto space-y-12">
				<div className="text-center space-y-4">
					<h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
						Mentions Légales
					</h1>
					<p className="text-muted-foreground">
						Dernière mise à jour : {lastUpdate}
					</p>
				</div>

				<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
					<Card className="border-none shadow-sm bg-white">
						<CardContent className="p-6 text-center space-y-2">
							<User className="mx-auto text-primary" size={24} />
							<h3 className="font-bold text-sm">Éditeur</h3>
							<p className="text-[10px] text-muted-foreground">
								Pierre Nicolas, particulier.
							</p>
						</CardContent>
					</Card>
					<Card className="border-none shadow-sm bg-white">
						<CardContent className="p-6 text-center space-y-2">
							<Globe className="mx-auto text-primary" size={24} />
							<h3 className="font-bold text-sm">Hébergement</h3>
							<p className="text-[10px] text-muted-foreground">
								Vercel Inc (Frontend).
							</p>
						</CardContent>
					</Card>
					<Card className="border-none shadow-sm bg-white">
						<CardContent className="p-6 text-center space-y-2">
							<Mail className="mx-auto text-primary" size={24} />
							<h3 className="font-bold text-sm">Contact</h3>
							<p className="text-[10px] text-muted-foreground">
								{APP_CONFIG.SUPPORT_EMAIL}
							</p>
						</CardContent>
					</Card>
				</div>

				<div className="prose prose-slate max-w-none space-y-8 text-slate-700">
					<section className="space-y-3">
						<h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
							1. Édition du site
						</h2>
						<p>
							Le site <strong>Deviscope</strong> est édité par{" "}
							<strong>Pierre Nicolas</strong>, agissant en qualité de
							particulier, domicilié en France.
						</p>
						<p>
							<span className="font-semibold">Email :</span>{" "}
							{APP_CONFIG.SUPPORT_EMAIL}
						</p>
					</section>

					<section className="space-y-3">
						<h2 className="text-2xl font-bold text-slate-900">
							2. Hébergement et prestataires
						</h2>
						<p>
							Le site est hébergé et exploité par les prestataires suivants :
						</p>
						<div className="bg-slate-50 p-4 rounded-[var(--radius)] space-y-2 text-sm">
							<p>
								<span className="font-semibold">Frontend :</span> Vercel Inc,
								340 S Lemon Ave, Walnut, CA 91789, USA
							</p>
							<p>
								<span className="font-semibold">Backend & Données :</span>{" "}
								Supabase (PostgREST), Dublin, Irlande
							</p>
							<p>
								<span className="font-semibold">Paiements :</span> Stripe Inc,
								San Francisco, USA
							</p>
							<p>
								<span className="font-semibold">Emails :</span> Resend, San
								Francisco, USA
							</p>
							<p>
								<span className="font-semibold">Analyse IA :</span> OpenAI, San
								Francisco, USA
							</p>
						</div>
					</section>

					<section className="space-y-3">
						<h2 className="text-2xl font-bold text-slate-900">
							3. Propriété intellectuelle
						</h2>
						<p>
							L'ensemble des contenus publiés sur le site{" "}
							<strong>Deviscope</strong> (textes, logos, images, algorithmes,
							code source) est la propriété exclusive de Pierre Nicolas.
						</p>
						<p>
							Toute reproduction, adaptation ou exploitation de ces contenus
							sans autorisation préalable écrite est interdite et constitue une
							contrefaçon passible de poursuites judiciaires.
						</p>
						<p>
							Les utilisateurs sont autorisés à utiliser le service pour un
							usage personnel uniquement, dans le cadre de l'utilisation
							autorisée par les présentes conditions.
						</p>
					</section>

					<section className="space-y-3">
						<h2 className="text-2xl font-bold text-slate-900">
							4. Limitation de responsabilité
						</h2>
						<p>
							Deviscope est fourni "tel quel" sans garantie d'aucune sorte.
							Pierre Nicolas décline toute responsabilité en cas de :
						</p>
						<ul className="list-disc pl-5 space-y-1 text-sm">
							<li>Indisponibilité ou interruption du service.</li>
							<li>Erreurs ou imprécisions des analyses IA.</li>
							<li>Perte ou altération de données.</li>
							<li>
								Dommages directs ou indirects résultant de l'utilisation du
								service.
							</li>
							<li>
								Résultats ou décisions prises basés sur les analyses fournies.
							</li>
						</ul>
						<p className="text-sm italic mt-3">
							Les analyses fournies sont à titre informatif et ne remplacent pas
							un conseil juridique ou professionnel.
						</p>
					</section>

					<section className="space-y-3">
						<h2 className="text-2xl font-bold text-slate-900">
							5. Conditions d'utilisation
						</h2>
						<p>
							L'accès et l'utilisation du site sont soumis aux conditions
							générales publiées dans la section{" "}
							<strong>Conditions Générales</strong>.
						</p>
						<p>
							L'utilisateur s'engage à respecter la législation applicable et à
							ne pas utiliser le service à des fins illégales ou contraires à
							l'ordre public.
						</p>
					</section>

					<section className="space-y-3">
						<h2 className="text-2xl font-bold text-slate-900">
							6. Données personnelles
						</h2>
						<p>
							Le traitement des données personnelles est soumis à la politique
							de confidentialité disponible dans la section{" "}
							<strong>Politique de Confidentialité</strong>.
						</p>
						<p>
							Vous disposez d'un droit d'accès, de rectification et de
							suppression de vos données conformément au RGPD. Pour exercer ces
							droits, veuillez contacter{" "}
							<strong>{APP_CONFIG.SUPPORT_EMAIL}</strong>.
						</p>
					</section>

					<section className="space-y-3">
						<h2 className="text-2xl font-bold text-slate-900">
							7. Droit applicable
						</h2>
						<p>
							Les présentes mentions légales sont régies par le droit français.
						</p>
						<p>
							En cas de litige, les utilisateurs peuvent saisir les juridictions
							compétentes ou le tribunal d'instance du lieu du domicile du
							défendeur.
						</p>
					</section>

					<section className="space-y-3">
						<h2 className="text-2xl font-bold text-slate-900">
							8. Modifications
						</h2>
						<p>
							Pierre Nicolas se réserve le droit de modifier les présentes
							mentions légales à tout moment. Les modifications sont effectives
							dès leur publication sur le site.
						</p>
						<p>
							L'utilisation continue du site après modification constitue
							l'acceptation des nouvelles mentions légales.
						</p>
					</section>

					<section className="space-y-3">
						<h2 className="text-2xl font-bold text-slate-900">
							9. Signalement d'abus
						</h2>
						<p>
							Si vous constatez un contenu illégal ou une violation des droits,
							veuillez le signaler à <strong>{APP_CONFIG.SUPPORT_EMAIL}</strong>{" "}
							au plus tôt. Nous traiterons votre demande dans les meilleurs
							délais.
						</p>
					</section>
				</div>

				<div className="pt-8 border-t text-center">
					<p className="text-sm text-muted-foreground">
						Une question sur votre vie privée ?{" "}
						<Link
							href="/contact"
							className="text-primary hover:underline font-medium"
						>
							Contactez-nous
						</Link>
						.
					</p>
				</div>
			</div>
		</div>
	);
}
