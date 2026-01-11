"use client";

import { ConversationalForm } from "@/components/dashboard/conversationalForm/conversational-form";

export default function DashboardPage() {
	return (
		<div className="max-w-5xl mx-auto p-4 md:p-8 space-y-8">
			{/* Header simplifié car le Chat prend le relai sur l'explication */}
			<div className="text-center space-y-2">
				<h2 className="text-3xl font-extrabold tracking-tight text-gray-900">
					Expertise Deviscope
				</h2>
				<p className="text-muted-foreground">
					Devis, travaux ou immo : je vous accompagne dans votre analyse.
				</p>
			</div>

			{/* Le cœur de l'expérience */}
			<div className="mt-8">
				<ConversationalForm />
			</div>

			{/* Section Aide / Info en dessous si besoin */}
			<div className="flex justify-center gap-8 pt-8 border-t text-xs text-gray-400 font-medium uppercase tracking-widest">
				<span>🔒 Données sécurisées</span>
				<span>⚡ Analyse en 2026</span>
				<span>🛠 Support Expert</span>
			</div>
		</div>
	);
}
