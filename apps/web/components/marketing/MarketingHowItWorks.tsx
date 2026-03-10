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

export function MarketingHowItWorks() {
	return (
		<MarketingSection variant="white" id="how-it-works">
			<div className="max-w-7xl mx-auto space-y-7">
				{/* Étape 1 : Audit légal */}
				<div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
					<div className="flex-1 space-y-8 w-full">
						<div className="space-y-4">
							<Badge size="lg" variant="destructiveGlass">
								Sécurité Critique
							</Badge>
							<h2 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">
								Vérifiez l'artisan <br className="hidden lg:block" /> avant de
								signer.
							</h2>
						</div>
						<Typography variant="p" className="text-lg">
							Vous avez un devis ? On vérifie immédiatement si l'entreprise est
							fiable. Assurance décennale ? RGE ? SIREN valide ? On vous le dit
							en 30 secondes.
						</Typography>
						<div className="flex items-center gap-4 p-4">
							<div className="h-10 w-10 rounded-full bg-white flex items-center justify-center shadow-sm shrink-0">
								<div className="h-3 w-3 rounded-full bg-primary" />
							</div>
							<Typography variant="p">
								Vérification SIREN/BODACC/RGE en temps réel via APIs
								officielles.
							</Typography>
						</div>
					</div>
					<div className="flex-1 w-full relative">
						<AnalysisPreviewCard className="w-full max-w-none">
							<QuoteAnalysisDetailGaranties
								legalAudit={buildingCaseCritical.legalAudit || {}}
								categoryControls={buildingCaseCritical.categoryControls}
								rawExtraction={buildingCaseCritical.rawExtraction}
							/>
						</AnalysisPreviewCard>
					</div>
				</div>

				{/* Étape 2 : Comparaison */}
				<div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
					<div className="flex-1 space-y-8 w-full lg:order-2">
						<div className="space-y-4">
							<Badge variant="successGlass" size="lg">
								Comparaison Intelligente
							</Badge>
							<h2 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">
								Comparez vos devis <br className="hidden lg:block" />{" "}
								objectivement.
							</h2>
						</div>
						<Typography variant="p" className="text-lg">
							L'IA normalise les postes de chaque devis pour créer une
							comparaison claire. Vous voyez d'un coup d'œil qui surfacture et
							pourquoi.
						</Typography>
					</div>
					<div className="flex-1 w-full relative lg:order-1">
						<AnalysisPreviewCard className="w-full max-w-none">
							<ComparisonDetailPodium
								classementFinal={SCENARIO_1_GOOD_VS_BAD.classementFinal || []}
								analyseParDevis={SCENARIO_1_GOOD_VS_BAD.analyseParDevis || []}
							/>
						</AnalysisPreviewCard>
					</div>
				</div>

				{/* Étape 3 : Estimation */}
				<div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
					<div className="flex-1 space-y-8 w-full">
						<div className="space-y-4">
							<Badge size="lg" variant="primaryGlass">
								Estimation Avant Devis
							</Badge>
							<h2 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">
								Estimez avant de <br className="hidden lg:block" /> demander des
								devis.
							</h2>
						</div>
						<Typography variant="p" className="text-lg">
							Vous avez une photo de votre projet ? L'IA estime le coût probable
							en fonction de votre région. Vous saurez tout de suite si c'est
							dans votre budget.
						</Typography>
					</div>
					<div className="flex-1 w-full relative">
						<AnalysisPreviewCard className="w-full max-w-none">
							<div className="space-y-6">
								<SimulationDetailCost
									chiffrage={SIMULATION_2_INSULATION_ATTIC.chiffrage || {}}
								/>
								<SimulationDetailTechnical
									details={
										SIMULATION_2_INSULATION_ATTIC.chiffrage?.detailsGeneraux ||
										[]
									}
								/>
							</div>
						</AnalysisPreviewCard>
					</div>
				</div>
			</div>
		</MarketingSection>
	);
}
