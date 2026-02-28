import type { SimulationAnalysis } from "@deviscope/shared";

export const aidesParWorkType: Record<
	string,
	SimulationAnalysis.AideFinanciere[]
> = {
	isolation: [
		{
			nom: "MaPrimeRénov' Isolation",
			montantMin: 2000,
			montantMax: 18000,
			condition:
				"Artisan RGE, logement > 15 ans, revenus modestes/intermédiaires",
			source: "ANAH",
		},
		{
			nom: "CEE Isolation",
			montantMin: 500,
			montantMax: 4000,
			condition: "Artisan RGE (cumulable avec MaPrimeRénov)",
			source: "CEE",
		},
		{
			nom: "Éco-PTZ Isolation",
			montantMin: 0,
			montantMax: 50000,
			condition: "Logement > 2 ans, sans conditions de revenus",
			source: "Banques partenaires",
		},
	],
	menuiserie: [
		{
			nom: "MaPrimeRénov' Fenêtres",
			montantMin: 500,
			montantMax: 5000,
			condition: "Artisan RGE, remplacement par menuiseries Uw ≤ 1.3 W/m²K",
			source: "ANAH",
		},
		{
			nom: "CEE Menuiseries",
			montantMin: 200,
			montantMax: 2000,
			condition: "Artisan RGE, double vitrage minimum",
			source: "CEE",
		},
	],
	chauffage: [
		{
			nom: "MaPrimeRénov' PAC air/eau",
			montantMin: 2000,
			montantMax: 9000,
			condition:
				"PAC air/eau COP ≥ 4, artisan RGE, remplacement chaudière fossile",
			source: "ANAH",
		},
		{
			nom: "MaPrimeRénov' Chaudière biomasse",
			montantMin: 2000,
			montantMax: 10000,
			condition: "Chaudière bois/granulés, artisan RGE, flamme verte 7*",
			source: "ANAH",
		},
		{
			nom: "CEE Chauffage",
			montantMin: 500,
			montantMax: 5000,
			condition: "Coup de pouce chauffage, artisan RGE",
			source: "CEE",
		},
		{
			nom: "Éco-PTZ Chauffage",
			montantMin: 0,
			montantMax: 30000,
			condition: "Logement > 2 ans, sans conditions de revenus",
			source: "Banques partenaires",
		},
	],
	cheminee: [
		{
			nom: "MaPrimeRénov' Poêle à bois/granulés",
			montantMin: 1000,
			montantMax: 3500,
			condition: "Équipement labellisé Flamme Verte, artisan RGE",
			source: "ANAH",
		},
		{
			nom: "CEE Poêle",
			montantMin: 200,
			montantMax: 800,
			condition: "Artisan RGE, selon zone géographique",
			source: "CEE",
		},
	],
	facade: [
		{
			nom: "MaPrimeRénov' ITE",
			montantMin: 3000,
			montantMax: 15000,
			condition:
				"ITE uniquement (pas ravalement seul), artisan RGE, R ≥ 3.7 m²K/W",
			source: "ANAH",
		},
		{
			nom: "CEE ITE",
			montantMin: 1000,
			montantMax: 5000,
			condition: "Artisan RGE, isolation extérieure conforme",
			source: "CEE",
		},
	],
	toiture: [
		{
			nom: "MaPrimeRénov' Isolation toiture terrasse",
			montantMin: 1500,
			montantMax: 6000,
			condition: "Artisan RGE, performance thermique certifiée",
			source: "ANAH",
		},
		{
			nom: "MaPrimeRénov' Forfait Rénovation Globale",
			montantMin: 5000,
			montantMax: 35000,
			condition: "Audit énergétique préalable, gain minimal de 35% d'énergie",
			source: "ANAH",
		},
	],
	salle_de_bain: [
		{
			nom: "MaPrimeAdapt'",
			montantMin: 2000,
			montantMax: 15000,
			condition:
				"Adaptation logement seniors ou handicap, plafonds de ressources",
			source: "ANAH",
		},
		{
			nom: "Crédit d'impôt Accessibilité",
			montantMin: 0,
			montantMax: 5000,
			condition:
				"Remplacement baignoire par douche sécurisée, handicap/seniors",
			source: "Fisc",
		},
	],
	amenagement_interieur: [
		{
			nom: "MaPrimeRénov' Isolation combles",
			montantMin: 1500,
			montantMax: 8000,
			condition: "Isolation thermique combles aménagés, artisan RGE",
			source: "ANAH",
		},
	],
};
