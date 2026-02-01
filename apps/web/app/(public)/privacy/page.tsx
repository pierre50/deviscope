"use client";

import { EyeOff, FileText, Lock, ShieldCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import { useUser } from "@/context/UserContext";

export default function PrivacyPage() {
	const lastUpdate = "28 Janvier 2026";

	const { profile } = useUser();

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

				{/* Main Pillars - Harmonisés avec Mentions/Terms */}
				<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
					<Card className="border-none shadow-sm bg-white">
						<CardContent className="p-6 text-center space-y-2">
							<Lock className="mx-auto text-primary" size={24} />
							<h3 className="font-bold text-sm">Sécurité</h3>
							<p className="text-[10px] text-muted-foreground leading-tight">
								Chiffrement de bout en bout de vos documents.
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
							<FileText size={20} className="text-primary" />
							1. Collecte des données
						</h2>
						<p>
							Dans le cadre de l'utilisation de <strong>Deviscope</strong>, nous
							collectons les informations suivantes :
						</p>
						<ul className="list-disc pl-5 space-y-2 text-sm">
							<li>Informations de compte (Nom, Email via Supabase).</li>
							<li>Documents téléchargés (Devis, factures) pour analyse.</li>
							<li>Photos de chantiers pour les simulations.</li>
							<li>Données de navigation techniques.</li>
						</ul>
					</section>

					<section className="space-y-3">
						<h2 className="text-2xl font-bold text-slate-900">
							2. Utilisation des données
						</h2>
						<p>Vos données sont utilisées exclusivement pour :</p>
						<ul className="list-disc pl-5 space-y-2 text-sm">
							<li>Extraire et analyser les prix de vos travaux via IA.</li>
							<li>Générer des simulations visuelles.</li>
							<li>Vous contacter pour le support technique.</li>
						</ul>
					</section>

					<section className="space-y-3">
						<h2 className="text-2xl font-bold text-slate-900">
							3. Partage et Stockage
						</h2>
						<p>
							Nous utilisons des prestataires tiers de confiance :
							<strong> Supabase</strong> (Stockage),
							<strong> Resend</strong> (Emails), et
							<strong> OpenAI/Anthropic</strong> (Analyse).
						</p>
						<p className="italic text-xs bg-slate-100 p-3 rounded-[var(--radius)] border-l-4 border-slate-300">
							Note : Aucune donnée personnelle permettant de vous identifier
							n'est utilisée pour entraîner des modèles d'IA tiers sans
							anonymisation préalable.
						</p>
					</section>

					<section className="space-y-3">
						<h2 className="text-2xl font-bold text-slate-900">4. Vos Droits</h2>
						<p>
							Vous disposez d'un droit d'accès, de rectification et de
							suppression. Contactez-nous à tout moment pour supprimer
							l'intégralité de vos documents de nos serveurs.
						</p>
					</section>
				</div>

				<div className="pt-8 border-t text-center">
					<p className="text-sm text-muted-foreground">
						Une question ?{" "}
						<a
							href={profile ? "/support" : "/contact"}
							className="text-primary hover:underline font-medium"
						>
							Contactez Pierre
						</a>
						.
					</p>
				</div>
			</div>
		</div>
	);
}
