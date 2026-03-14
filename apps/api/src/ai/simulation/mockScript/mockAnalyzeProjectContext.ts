import type { AnalyzeProjectResult } from "../openai/analyzeProjectContext";

const MOCK_CASES: AnalyzeProjectResult[] = [
	// Cas 0 : SDB standard
	{
		classification: {
			intent: "PROJET",
			activeWorkTypes: [
				{ workType: "salle_de_bain", confidence: 0.9, pourcentage: 60 },
				{ workType: "plomberie", confidence: 0.75, pourcentage: 25 },
				{ workType: "carrelage", confidence: 0.7, pourcentage: 15 },
			],
			standing: "STANDARD",
			isEmergency: false,
			estimatedSize: "PETIT",
			confidence: 85,
			commentaire: "Rénovation complète salle de bain standard",
		},
		technicalObservations: {
			materials: ["carrelage céramique", "faïence", "sanitaires"],
			dimensionsEstimated: { surface: "8m²", height: "2.5m" },
			currentState: "Salle de bain ancienne à rénover complètement.",
			defectsVisible: ["carrelage fissuré", "robinetterie oxydée"],
			accessConstraints: [],
			workComplexity: "moyenne",
		},
		estimatedWorkDuration: "5-7 jours",
		notVisibleButCritical: ["état des évacuations", "étanchéité existante"],
	},

	// Cas 1 : Réparation urgente plomberie
	{
		classification: {
			intent: "REPARATION",
			activeWorkTypes: [
				{ workType: "plomberie", confidence: 0.95, pourcentage: 100 },
			],
			standing: "STANDARD",
			isEmergency: true,
			estimatedSize: "PETIT",
			confidence: 95,
			commentaire: "Intervention urgente fuite plomberie",
		},
		technicalObservations: {
			materials: ["tuyaux PVC", "joint"],
			dimensionsEstimated: {},
			currentState: "Fuite active sous évier cuisine.",
			defectsVisible: ["joint défaillant", "traces d'humidité"],
			accessConstraints: ["accès sous meuble limité"],
			workComplexity: "simple",
		},
		estimatedWorkDuration: "1-2 heures",
	},

	// Cas 2 : Peinture appartement
	{
		classification: {
			intent: "PROJET",
			activeWorkTypes: [
				{ workType: "peinture", confidence: 0.85, pourcentage: 40 },
				{ workType: "revetement_sol", confidence: 0.8, pourcentage: 35 },
				{ workType: "renovation_interieure", confidence: 0.7, pourcentage: 25 },
			],
			standing: "STANDARD",
			isEmergency: false,
			estimatedSize: "MOYEN",
			confidence: 80,
			commentaire: "Rafraîchissement appartement peinture + sol",
		},
		technicalObservations: {
			materials: ["parquet stratifié", "peinture acrylique"],
			dimensionsEstimated: { surface: "60m²", height: "2.5m" },
			currentState: "Appartement à rafraîchir, revêtements usés.",
			defectsVisible: ["peinture écaillée", "parquet rayé"],
			accessConstraints: [],
			workComplexity: "simple",
		},
		estimatedWorkDuration: "1-2 semaines",
	},

	// Cas 3 : LUXE Haussmannien
	{
		classification: {
			intent: "PROJET",
			activeWorkTypes: [
				{ workType: "peinture", confidence: 0.9, pourcentage: 45 },
				{ workType: "revetement_sol", confidence: 0.85, pourcentage: 35 },
				{ workType: "platerie_cloisons", confidence: 0.75, pourcentage: 20 },
			],
			standing: "LUXE",
			isEmergency: false,
			estimatedSize: "GROS",
			confidence: 90,
			commentaire: "Rénovation haut de gamme appartement Haussmannien",
		},
		technicalObservations: {
			materials: [
				"parquet point de Hongrie",
				"moulures staff",
				"pierre de taille",
			],
			dimensionsEstimated: { surface: "120m²", height: "3.2m" },
			currentState:
				"Appartement Haussmannien avec moulures et parquet ancien à restaurer.",
			defectsVisible: ["moulures abîmées", "parquet à poncer"],
			accessConstraints: ["hauteur sous plafond > 2.7m", "immeuble classé"],
			workComplexity: "complexe",
		},
		estimatedWorkDuration: "3-4 semaines",
		notVisibleButCritical: ["état chape sous parquet", "solidité des moulures"],
	},

	// Cas 4 : Extension bois
	{
		classification: {
			intent: "PROJET",
			activeWorkTypes: [
				{ workType: "extension", confidence: 0.9, pourcentage: 70 },
				{ workType: "electricite", confidence: 0.7, pourcentage: 15 },
				{ workType: "isolation", confidence: 0.7, pourcentage: 15 },
			],
			standing: "STANDARD",
			isEmergency: false,
			estimatedSize: "GROS",
			confidence: 85,
			commentaire: "Extension bois RE2020",
		},
		technicalObservations: {
			materials: ["ossature bois", "isolation laine de roche", "bardage"],
			dimensionsEstimated: { surface: "25m²" },
			currentState: "Jardin plat, accès chantier facile.",
			defectsVisible: [],
			accessConstraints: [],
			workComplexity: "complexe",
		},
		estimatedWorkDuration: "6-8 semaines",
		notVisibleButCritical: [
			"nature du sol",
			"réseaux enterrés",
			"déclaration préalable",
		],
	},
];

export async function mockAnalyzeProjectContext(): Promise<
	AnalyzeProjectResult & { _mockIndex: number }
> {
	await new Promise((resolve) =>
		setTimeout(resolve, 5000 + Math.random() * 1000),
	);

	const randomIndex = Math.floor(Math.random() * MOCK_CASES.length);
	const picked = MOCK_CASES[randomIndex] ?? MOCK_CASES[0];
	if (!picked) throw new Error("No mock case available");
	return { ...picked, _mockIndex: randomIndex };
}
