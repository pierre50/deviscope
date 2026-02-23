import type { AideFinanciere } from "@deviscope/shared";

export const aidesParWorkType: Record<string, AideFinanciere[]> = {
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
	plomberie: [
		{
			nom: "MaPrimeRénov' PAC air/eau",
			montantMin: 2000,
			montantMax: 7000,
			condition: "PAC air/eau COP ≥ 4, artisan RGE, logement > 2 ans",
			source: "ANAH",
		},
		{
			nom: "MaPrimeRénov' Chaudière biomasse",
			montantMin: 2000,
			montantMax: 8000,
			condition: "Chaudière bois/granulés uniquement, artisan RGE",
			source: "ANAH",
		},
		{
			nom: "CEE Chauffage",
			montantMin: 500,
			montantMax: 3000,
			condition:
				"Artisan RGE, remplacement chaudière fioul/gaz par système renouvelable",
			source: "CEE",
		},
		{
			nom: "Éco-PTZ Chauffage",
			montantMin: 0,
			montantMax: 50000,
			condition: "Logement > 2 ans, sans conditions de revenus",
			source: "Banques partenaires",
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
