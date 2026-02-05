"use client";

import { APP_CONFIG } from "@deviscope/shared";
import { EyeOff, Lock, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/Card";

export default function PrivacyPage() {
	const lastUpdate = new Date().toLocaleDateString("fr-FR", {
		year: "numeric",
		month: "long",
		day: "numeric",
	});

	return (
		<div className="min-h-screen bg-slate-50/50 py-12 px-6 scroll-mt-20">
			<div className="max-w-3xl mx-auto space-y-12">
				{/* Header */}
				<div className="text-center space-y-4">
					<h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
						Politique de Confidentialité
					</h1>
					<p className="text-muted-foreground">
						Dernière mise à jour : {lastUpdate}
					</p>
				</div>

				{/* Main Pillars */}
				<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
					<Card className="border-none shadow-sm bg-white">
						<CardContent className="p-6 text-center space-y-2">
							<Lock className="mx-auto text-primary" size={24} />
							<h3 className="font-bold text-sm">Sécurité</h3>
							<p className="text-[10px] text-muted-foreground leading-tight">
								Chiffrement de vos documents et données.
							</p>
						</CardContent>
					</Card>
					<Card className="border-none shadow-sm bg-white">
						<CardContent className="p-6 text-center space-y-2">
							<EyeOff className="mx-auto text-primary" size={24} />
							<h3 className="font-bold text-sm">Vie Privée</h3>
							<p className="text-[10px] text-muted-foreground leading-tight">
								Vos données ne sont jamais revendues.
							</p>
						</CardContent>
					</Card>
					<Card className="border-none shadow-sm bg-white">
						<CardContent className="p-6 text-center space-y-2">
							<ShieldCheck className="mx-auto text-primary" size={24} />
							<h3 className="font-bold text-sm">RGPD</h3>
							<p className="text-[10px] text-muted-foreground leading-tight">
								Conformité totale avec les normes UE.
							</p>
						</CardContent>
					</Card>
				</div>

				{/* Content Sections */}
				<div className="prose prose-slate max-w-none space-y-8 text-slate-700">
					<section className="space-y-3">
						<h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
							1. Collecte des données
						</h2>
						<p>
							Dans le cadre de l'utilisation de <strong>Deviscope</strong>, nous
							collectons les informations suivantes :
						</p>
						<ul className="list-disc pl-5 space-y-2 text-sm">
							<li>
								Informations de compte (Nom, Email) via authentification
								sécurisée.
							</li>
							<li>
								Documents uploadés (Devis, factures) pour analyse automatisée.
							</li>
							<li>Photos de chantiers pour les simulations de budget.</li>
							<li>Données de navigation techniques (IP, Device, Analytics).</li>
						</ul>
					</section>

					<section className="space-y-3">
						<h2 className="text-2xl font-bold text-slate-900">
							2. Utilisation des données
						</h2>
						<p>Vos données sont utilisées exclusivement pour :</p>
						<ul className="list-disc pl-5 space-y-2 text-sm">
							<li>
								Extraire et analyser les informations de vos documents (OCR).
							</li>
							<li>Fournir des analyses IA sur les prix et conformité.</li>
							<li>Générer des simulations et comparaisons de devis.</li>
							<li>Vous contacter pour le support technique.</li>
						</ul>
					</section>

					<section className="space-y-3">
						<h2 className="text-2xl font-bold text-slate-900">
							3. Traitement des documents
						</h2>
						<div className="bg-slate-50 p-4 rounded-[var(--radius)] space-y-3">
							<div>
								<h3 className="font-semibold text-slate-900 mb-2">
									Extraction de données (OCR)
								</h3>
								<p className="text-sm">
									Lors de l'upload d'un devis ou d'une facture, nous utilisons
									un service OCR (reconnaissance optique de caractères) pour
									extraire automatiquement les prix, matériaux et détails
									techniques.
								</p>
								<p className="text-sm italic mt-2">
									Cette opération est <strong>obligatoire</strong> pour analyser
									vos devis.
								</p>
							</div>
							<div className="border-t border-slate-200 pt-3">
								<h3 className="font-semibold text-slate-900 mb-2">
									Simulations de budget
								</h3>
								<p className="text-sm">
									Pour les simulations basées sur des photos ou des estimations
									textuelles, l'OCR n'est <strong>pas utilisé</strong>. Les
									données sont traitées directement par notre IA.
								</p>
							</div>
						</div>
					</section>

					<section className="space-y-3">
						<h2 className="text-2xl font-bold text-slate-900">
							4. Partage avec des prestataires tiers
						</h2>
						<p>Nous utilisons les prestataires de confiance suivants :</p>
						<ul className="list-disc pl-5 space-y-2 text-sm">
							<li>
								<strong>Supabase</strong> : Stockage sécurisé de vos projets et
								données.
							</li>
							<li>
								<strong>Stripe</strong> : Traitement des paiements (PCI-DSS
								conforme).
							</li>
							<li>
								<strong>Resend</strong> : Envoi d'emails de support et
								notifications.
							</li>
							<li>
								<strong>OpenAI</strong> : Analyse IA des documents et génération
								de rapports.
							</li>
						</ul>
						<p className="text-sm italic bg-slate-100 p-3 rounded-[var(--radius)] border-l-4 border-slate-300 mt-3">
							Important : Aucune donnée personnelle permettant de vous
							identifier n'est conservée par ces prestataires après traitement.
							Les données sont traitées de manière anonymisée ou supprimées
							automatiquement selon les délais contractuels.
						</p>
					</section>

					<section className="space-y-3">
						<h2 className="text-2xl font-bold text-slate-900">
							5. Utilisation anonymisée des données
						</h2>
						<p>
							Pour améliorer continuellement nos services, nous analysons
							certaines données de manière{" "}
							<strong>entièrement anonymisée</strong> :
						</p>
						<ul className="list-disc pl-5 space-y-2 text-sm">
							<li>Prix moyens par catégorie de travaux et région.</li>
							<li>
								Patterns d'anomalies détectées (sans identifier l'utilisateur).
							</li>
							<li>Évolution des prix du marché au fil du temps.</li>
						</ul>
						<p className="text-sm mt-2">
							Ces données ne peuvent <strong>jamais</strong> être revendues ou
							utilisées à des fins commerciales sans votre consentement
							explicite.
						</p>
					</section>

					<section className="space-y-3">
						<h2 className="text-2xl font-bold text-slate-900">
							6. Durée de conservation
						</h2>
						<div className="bg-slate-50 p-4 rounded-[var(--radius)] space-y-2 text-sm">
							<p>
								<span className="font-semibold">Projets actifs :</span>{" "}
								Conservés tant que votre compte est actif.
							</p>
							<p>
								<span className="font-semibold">Projets archivés :</span>{" "}
								Conservés pendant 2 ans après archivage, puis supprimés
								automatiquement.
							</p>
							<p>
								<span className="font-semibold">Données de compte :</span>{" "}
								Supprimées immédiatement à votre demande de fermeture de compte.
							</p>
							<p>
								<span className="font-semibold">Analytics et logs :</span>{" "}
								Conservés 90 jours maximum, puis anonymisés.
							</p>
						</div>
					</section>

					<section className="space-y-3">
						<h2 className="text-2xl font-bold text-slate-900">
							7. Cookies et suivi
						</h2>
						<p>Nous utilisons des cookies essentiels uniquement pour :</p>
						<ul className="list-disc pl-5 space-y-1 text-sm">
							<li>Maintenir votre session de connexion.</li>
							<li>Mémoriser vos préférences (mode sombre, langue).</li>
							<li>
								Analytics basique (nombre de visites) via Vercel Analytics.
							</li>
						</ul>
						<p className="text-sm mt-2">
							Aucun cookie de tracking publicitaire n'est utilisé. Vous pouvez
							refuser les cookies non-essentiels à tout moment.
						</p>
					</section>

					<section className="space-y-3">
						<h2 className="text-2xl font-bold text-slate-900">
							8. Vos droits (RGPD)
						</h2>
						<p>Vous disposez des droits suivants sur vos données :</p>
						<ul className="list-disc pl-5 space-y-2 text-sm">
							<li>
								<strong>Droit d'accès :</strong> Obtenir une copie de vos
								données.
							</li>
							<li>
								<strong>Droit de rectification :</strong> Corriger des
								informations inexactes.
							</li>
							<li>
								<strong>Droit à l'oubli :</strong> Demander la suppression de
								vos données.
							</li>
							<li>
								<strong>Droit à la portabilité :</strong> Exporter vos données
								dans un format standard.
							</li>
							<li>
								<strong>Droit d'opposition :</strong> Refuser certains
								traitements.
							</li>
						</ul>
						<p className="text-sm mt-3">
							Pour exercer ces droits, contactez-nous à{" "}
							<strong>{APP_CONFIG.SUPPORT_EMAIL}</strong>.
						</p>
					</section>

					<section className="space-y-3">
						<h2 className="text-2xl font-bold text-slate-900">
							9. Sécurité des données
						</h2>
						<ul className="list-disc pl-5 space-y-2 text-sm">
							<li>Chiffrement TLS/SSL pour tous les transferts.</li>
							<li>Authentification sécurisée (JWT + sessions).</li>
							<li>Stockage chiffré des documents sensibles.</li>
							<li>Audits de sécurité réguliers et conformité SOC2.</li>
						</ul>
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
