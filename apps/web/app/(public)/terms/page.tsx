"use client";

import { AlertTriangle, CreditCard, FileText, Zap } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function TermsPage() {
	return (
		<div className="min-h-screen bg-slate-50/50 py-12 px-6 scroll-mt-20">
			<div className="max-w-3xl mx-auto space-y-12">
				<div className="text-center space-y-4">
					<h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
						Conditions Générales
					</h1>
					<p className="text-muted-foreground">
						Dernière mise à jour : Janvier 2026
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
							<FileText size={20} className="text-primary" />
							1. Objet du service
						</h2>
						<p>
							Deviscope fournit un outil d'analyse de devis basé sur l'IA. Les
							résultats sont informatifs et ne remplacent pas une expertise
							juridique.
						</p>
					</section>
					<section className="space-y-3">
						<h2 className="text-2xl font-bold text-slate-900">
							2. Système de Crédits
						</h2>
						<ul className="list-disc pl-5 space-y-1">
							<li>Abonnement : Crédits mensuels (expirent chaque mois).</li>
							<li>Packs : Crédits à vie (n'expirent jamais).</li>
						</ul>
					</section>
				</div>
			</div>
		</div>
	);
}
