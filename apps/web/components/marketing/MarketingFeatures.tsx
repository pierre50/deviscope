import { BarChart3, Check, Search, TrendingUp } from "lucide-react";
import { MarketingSection } from "@/components/marketing/MarketingSection";
import { IconBox } from "@/components/ui/IconBox";
import { Typography } from "@/components/ui/Typography";

export function MarketingFeatures() {
	return (
		// Changement du fond de la section pour créer un contraste avec le Hero
		<MarketingSection
			variant="slate"
			id="features"
		>
			<div className="max-w-6xl mx-auto">
				<div className="text-center mb-16 space-y-4">
					<h2 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900">
						Ce que vous allez obtenir
					</h2>
					<Typography
						variant="p"
						className="max-w-2xl mx-auto text-lg text-slate-600 font-medium"
					>
						Une vision claire sur vos devis pour éviter les pièges et maîtriser
						votre budget travaux.
					</Typography>
				</div>

				<div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
					{/* Carte 1 : Audit (Style Glass) */}
					<div className="group p-8 rounded-[2rem] bg-white border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
						<IconBox
							icon={Search}
							size="xl"
							className="mb-6 bg-blue-50 text-blue-600 ring-4 ring-blue-50/50"
						/>
						<h3 className="text-2xl font-bold mb-3 text-slate-900">
							Audit de Fiabilité
						</h3>
						<p className="text-slate-600 mb-8 leading-relaxed">
							Vérification instantanée de l'artisan auprès des registres
							officiels.
						</p>
						<ul className="space-y-3">
							{[
								"Artisan en liquidation ?",
								"Assurance décennale valide ?",
								"Label RGE à jour ?",
								"SIREN et statut vérifiés",
							].map((item) => (
								<li
									key={item}
									className="flex items-center gap-3 text-sm font-semibold text-slate-700"
								>
									<div className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center">
										<Check size={12} className="text-blue-600 stroke-[3]" />
									</div>
									{item}
								</li>
							))}
						</ul>
					</div>

					{/* Carte 2 : Estimation (La carte "Héro" / Primary) */}
					<div className="group p-8 rounded-[2rem] bg-slate-900 text-white shadow-2xl shadow-blue-900/20 md:-translate-y-4 relative overflow-hidden">
						{/* Motif de fond subtil pour la carte sombre */}
						<div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 blur-[60px] -mr-16 -mt-16" />

						<IconBox
							icon={BarChart3}
							size="xl"
							className="mb-6 bg-primary text-white ring-4 ring-primary/20"
						/>
						<h3 className="text-2xl font-bold mb-3">Estimation Financière</h3>
						<p className="text-slate-400 mb-8 leading-relaxed font-medium">
							Détection des surcoûts et estimation technique avant de signer.
						</p>
						<ul className="space-y-3">
							{[
								"Prix anormaux détectés",
								"Postes manquants identifiés",
								"Scénarios de risque",
								"Fourchettes d'estimation",
							].map((item) => (
								<li
									key={item}
									className="flex items-center gap-3 text-sm font-semibold text-slate-200"
								>
									<div className="flex-shrink-0 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
										<Check size={12} className="text-white stroke-[3]" />
									</div>
									{item}
								</li>
							))}
						</ul>
					</div>

					{/* Carte 3 : Comparaison (Style Glass) */}
					<div className="group p-8 rounded-[2rem] bg-white border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
						<IconBox
							icon={TrendingUp}
							size="xl"
							className="mb-6 bg-emerald-50 text-emerald-600 ring-4 ring-emerald-50/50"
						/>
						<h3 className="text-2xl font-bold mb-3 text-slate-900">
							Lequel choisir ?
						</h3>
						<p className="text-slate-600 mb-8 leading-relaxed">
							Comparaison objective de vos devis avec recommandation d'expert.
						</p>
						<ul className="space-y-3">
							{[
								"Comparaison poste par poste",
								"Alertes critiques identifiées",
								"Score de conformité",
								"Verdict de l'IA",
							].map((item) => (
								<li
									key={item}
									className="flex items-center gap-3 text-sm font-semibold text-slate-700"
								>
									<div className="flex-shrink-0 w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center">
										<Check size={12} className="text-emerald-600 stroke-[3]" />
									</div>
									{item}
								</li>
							))}
						</ul>
					</div>
				</div>
			</div>
		</MarketingSection>
	);
}
