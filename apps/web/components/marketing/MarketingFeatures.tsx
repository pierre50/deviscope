import { BarChart3, Search, TrendingUp } from "lucide-react";
import { MarketingSection } from "@/components/marketing/MarketingSection";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { IconBox } from "@/components/ui/IconBox";
import { List } from "@/components/ui/List";
import { Typography } from "@/components/ui/Typography";

export function MarketingFeatures() {
	return (
		<MarketingSection variant="white" id="features">
			<div className="max-w-6xl mx-auto">
				<div className="text-center mb-20 space-y-4">
					<h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
						Ce que vous allez obtenir
					</h2>
					<Typography variant="p" className="max-w-3xl mx-auto text-lg">
						Chaque devis analysé en détail. Chaque projet estimé avec précision.
					</Typography>
				</div>

				<div className="grid grid-cols-1 md:grid-cols-3 gap-8">
					{/* Audit légal */}
					<Card variant="muted" className="border-none bg-slate-50/50">
						<CardHeader>
							<IconBox icon={Search} size="xl" variant="primary" />
						</CardHeader>
						<CardContent>
							<h3 className="text-xl font-bold mb-3">Audit de Fiabilité</h3>
							<Typography variant="p" className="mb-6">
								Vérification instantanée de l'artisan auprès des registres
								officiels.
							</Typography>
							<List
								variant="checkCircle"
								items={[
									"Artisan en liquidation ?",
									"Assurance décennale valide ?",
									"Label RGE à jour ?",
									"SIREN et statut vérifiés",
								]}
							/>
						</CardContent>
					</Card>

					{/* Estimation financière */}
					<Card className="border-2 border-primary relative shadow-xl shadow-blue-100">
						<CardHeader>
							<IconBox icon={BarChart3} size="xl" variant="success" />
						</CardHeader>
						<CardContent>
							<h3 className="text-xl font-bold mb-3">Estimation Financière</h3>
							<Typography variant="p" className="mb-6">
								Détection des surcoûts et estimation avant de signer.
							</Typography>
							<List
								variant="checkCircle"
								items={[
									"Prix anormaux détectés",
									"Postes manquants identifiés",
									"Scénarios de risque analysés",
									"Fourchettes d'estimation",
								]}
							/>
						</CardContent>
					</Card>

					{/* Comparaison */}
					<Card variant="ghost">
						<CardHeader>
							<IconBox icon={TrendingUp} size="xl" variant="warning" />
						</CardHeader>
						<CardContent>
							<h3 className="text-xl font-bold mb-3">Lequel choisir ?</h3>
							<Typography variant="p" className="mb-6">
								Comparaison objective de vos devis avec recommandation.
							</Typography>
							<List
								variant="checkCircle"
								items={[
									"Comparaison poste par poste",
									"Alertes critiques mises en avant",
									"Score de conformité",
									"Recommandation d'expert",
								]}
							/>
						</CardContent>
					</Card>
				</div>
			</div>
		</MarketingSection>
	);
}
