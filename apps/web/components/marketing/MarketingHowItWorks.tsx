import { ComparisonDetailPodium } from "@/components/dashboard/ComparisonDetail/components/ComparisonDetailPodium";
import { SCENARIO_1_GOOD_VS_BAD } from "@/components/dashboard/ComparisonDetail/mockData";
import { QuoteAnalysisDetailGaranties } from "@/components/dashboard/QuoteAnalysisDetail/components/QuoteAnalysisDetailGaranties";
import { buildingCaseCritical } from "@/components/dashboard/QuoteAnalysisDetail/mockData/buildingCase";
import { SimulationDetailCost } from "@/components/dashboard/SimulationDetail/components/SimulationDetailCost";
import { SimulationDetailTechnical } from "@/components/dashboard/SimulationDetail/components/SimulationDetailTechnical";
import { SIMULATION_2_INSULATION_ATTIC } from "@/components/dashboard/SimulationDetail/mockData";
import { AnalysisPreviewCard } from "@/components/marketing/AnalysisPreviewCard";
import { MarketingSection } from "@/components/marketing/MarketingSection";
import { Badge } from "@/components/ui/Badge";
import { Typography } from "@/components/ui/Typography";

// ... tes imports

export function MarketingHowItWorks() {
	return (
		<MarketingSection variant="white" id="how-it-works" className="py-32">
			<div className="max-w-7xl mx-auto space-y-32">
				{" "}
				{/* Augmentation du gap vertical */}
				{/* Étape 1 : Audit légal */}
				<div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
					<div className="space-y-8 animate-in fade-in slide-in-from-left-8 duration-700">
						<div className="space-y-6">
							<span className="text-6xl font-black text-slate-100 absolute -mt-12 -ml-4 z-0">
								01
							</span>
							<div className="relative z-10 space-y-4">
								<Badge
									size="lg"
									variant="destructiveGlass"
									className="rounded-full"
								>
									Sécurité & Légalité
								</Badge>
								<h2 className="text-4xl md:text-5xl font-black tracking-tighter text-slate-900">
									Vérifiez l'artisan <br /> avant de signer.
								</h2>
							</div>
						</div>
						<Typography
							variant="p"
							className="text-xl text-slate-600 leading-relaxed"
						>
							Ne jouez pas avec votre assurance. On vérifie en temps réel le
							SIREN, le BODACC et les labels RGE pour vous garantir un chantier
							sans cauchemars.
						</Typography>

						{/* Petit détail de réassurance */}
						<div className="flex items-start gap-4 p-5 bg-slate-50 rounded-2xl border border-slate-100">
							<div className="h-10 w-10 rounded-xl bg-white flex items-center justify-center shadow-sm shrink-0 border border-slate-100">
								<div className="h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse" />
							</div>
							<p className="text-sm text-slate-500 italic">
								"80% des litiges proviennent d'artisans dont les assurances ne
								sont pas à jour."
							</p>
						</div>
					</div>

					<div className="relative group">
						{/* Ombre portée stylisée derrière le composant dashboard */}
						<AnalysisPreviewCard>
							<QuoteAnalysisDetailGaranties
								legalAudit={buildingCaseCritical.legalAudit || {}}
								categoryControls={buildingCaseCritical.categoryControls}
								rawExtraction={buildingCaseCritical.rawExtraction}
							/>
						</AnalysisPreviewCard>
					</div>
				</div>
				{/* Étape 2 : Comparaison (Inversée) */}
				<div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
					<div className="lg:order-2 space-y-8">
						<span className="text-6xl font-black text-slate-100 absolute -mt-12 -ml-4 z-0">
							02
						</span>
						<div className="relative z-10 space-y-4">
							<Badge variant="successGlass" size="lg" className="rounded-full">
								Analyse de Prix
							</Badge>
							<h2 className="text-4xl md:text-5xl font-black tracking-tighter text-slate-900">
								Comparez les prix <br /> du marché.
							</h2>
						</div>
						<Typography
							variant="p"
							className="text-xl text-slate-600 leading-relaxed"
						>
							L'IA décompose chaque ligne de vos devis. Vous savez enfin si le
							prix du carrelage est cohérent ou si la main d'œuvre est
							surestimée.
						</Typography>
					</div>

					<div className="lg:order-1 relative group">
						<AnalysisPreviewCard>
							<ComparisonDetailPodium
								classementFinal={SCENARIO_1_GOOD_VS_BAD.classementFinal || []}
								analyseParDevis={SCENARIO_1_GOOD_VS_BAD.analyseParDevis || []}
							/>
						</AnalysisPreviewCard>
					</div>
				</div>
				{/* Étape 3 : Estimation (Photo/IA) */}
				<div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
					<div className="space-y-8">
						<span className="text-6xl font-black text-slate-100 absolute -mt-12 -ml-4 z-0">
							03
						</span>
						<div className="relative z-10 space-y-4">
							<Badge size="lg" variant="primaryGlass" className="rounded-full">
								Simulation Express
							</Badge>
							<h2 className="text-4xl md:text-5xl font-black tracking-tighter text-slate-900">
								Chiffrez votre projet <br /> en un clin d'œil.
							</h2>
						</div>
						<Typography
							variant="p"
							className="text-xl text-slate-600 leading-relaxed"
						>
							Pas encore de devis ? Décrivez votre projet ou uploadez une photo.
							Deviscope génère une estimation complète basée sur les tarifs
							réels de votre région.
						</Typography>
					</div>

					<div className="relative group">
						<AnalysisPreviewCard>
							<div className="space-y-6 max-h-[500px] overflow-hidden">
								<SimulationDetailCost
									chiffrage={SIMULATION_2_INSULATION_ATTIC.chiffrage || {}}
								/>
								<SimulationDetailTechnical
									details={
										SIMULATION_2_INSULATION_ATTIC.chiffrage?.detailsGeneraux ||
										[]
									}
								/>
								{/* Overlay de fondu pour suggérer qu'il y a plus à voir */}
								<div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-white to-transparent" />
							</div>
						</AnalysisPreviewCard>
					</div>
				</div>
			</div>
		</MarketingSection>
	);
}
