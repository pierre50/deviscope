"use client";

import { APP_CONFIG } from "@deviscope/shared";
import { Check, Mail, MessageSquare } from "lucide-react";
import { ContactForm } from "@/components/public/ContactForm";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";

export function MarketingContact() {
	return (
		<div className="max-w-6xl mx-auto px-6 pb-24">
			<div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
				{/* Colonne gauche (5/12) */}
				<div className="lg:col-span-5 space-y-10 order-2 lg:order-1">
					<div className="space-y-6">
						<h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">
							Pourquoi me contacter ?
						</h2>
						<ul className="space-y-6">
							{[
								{
									t: "Analyse spécialisée",
									d: "27 types de travaux couverts, de la toiture à la salle de bain.",
								},
								{
									t: "Vérification légale",
									d: "Contrôle SIRET, décennale et labels RGE en temps réel.",
								},
								{
									t: "Estimation précise",
									d: "Une fourchette de prix réaliste avant de signer quoi que ce soit.",
								},
							].map((item, i) => (
								<li key={i} className="flex gap-4">
									<div className="mt-1 flex-shrink-0 w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center">
										<Check size={14} className="text-emerald-600 stroke-[3]" />
									</div>
									<div>
										<p className="font-bold text-slate-900">{item.t}</p>
										<p className="text-slate-500 text-sm leading-relaxed">
											{item.d}
										</p>
									</div>
								</li>
							))}
						</ul>
					</div>

					<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
						<a
							href={`mailto:${APP_CONFIG.SUPPORT_EMAIL}`}
							className="p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:border-primary/30 transition-colors group"
						>
							<Mail
								className="text-primary mb-2 group-hover:scale-110 transition-transform"
								size={20}
							/>
							<p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
								Email
							</p>
							<p className="text-sm font-bold text-slate-900 truncate">
								{APP_CONFIG.SUPPORT_EMAIL}
							</p>
						</a>
						<div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
							<MessageSquare className="text-primary mb-2" size={20} />
							<p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
								Réponse
							</p>
							<p className="text-sm font-bold text-slate-900">Sous 24-48h</p>
						</div>
					</div>
				</div>

				{/* Colonne droite (7/12) */}
				<div className="lg:col-span-7 order-1 lg:order-2">
					<div className="relative group">
						<div className="absolute -inset-4 bg-gradient-to-tr from-primary/10 to-transparent blur-3xl opacity-50" />
						<Card className="relative bg-white rounded-[2.5rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] border border-slate-200 overflow-hidden">
							<CardHeader className="bg-slate-50/50 border-b border-slate-100 p-8">
								<h3 className="text-2xl font-black text-slate-900">
									Envoyez-moi un message
								</h3>
								<p className="text-slate-500 font-medium">
									Je reviens vers vous avec une réponse personnalisée.
								</p>
							</CardHeader>
							<CardContent className="p-8">
								<ContactForm
									defaultValues={{ subject: "Assistance Deviscope" }}
								/>
							</CardContent>
						</Card>
					</div>
				</div>
			</div>
		</div>
	);
}
