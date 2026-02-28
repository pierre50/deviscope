interface RegionTarifs {
	region: string;
	coefficientTarif: number;
	ville?: string;
}

const GRANDES_VILLES_PREFIXES = {
	METROPOLE_RANG_1: ["750", "690", "130"], // Paris, Lyon, Marseille
	METROPOLE_RANG_2: ["330", "310", "060", "440", "590", "670", "340"], // Bordeaux, Toulouse, Nice, Nantes, Lille, Strasbourg, Montpellier
};

export function getRegionFromPostalCode(postalCode: string): RegionTarifs {
	const dept = postalCode.substring(0, 2);
	const prefix3 = postalCode.substring(0, 3);

	const regionMapping: Record<string, RegionTarifs> = {
		// Île-de-France (75, 77, 78, 91, 92, 93, 94, 95) - Tarifs élevés
		"75": { region: "Île-de-France (Paris)", coefficientTarif: 1.35 },
		"92": { region: "Île-de-France (Hauts-de-Seine)", coefficientTarif: 1.25 },
		"93": {
			region: "Île-de-France (Seine-Saint-Denis)",
			coefficientTarif: 1.2,
		},
		"94": { region: "Île-de-France (Val-de-Marne)", coefficientTarif: 1.2 },
		"95": { region: "Île-de-France (Val-d'Oise)", coefficientTarif: 1.15 },

		// Normandie (14, 27, 50, 61, 76) - Tarifs modérés
		"14": { region: "Normandie (Calvados)", coefficientTarif: 1.0 },
		"27": { region: "Normandie (Eure)", coefficientTarif: 1.0 },
		"50": { region: "Normandie (Manche)", coefficientTarif: 0.98 },
		"61": { region: "Normandie (Orne)", coefficientTarif: 0.95 },
		"76": { region: "Normandie (Seine-Maritime)", coefficientTarif: 1.0 },

		// Provence-Alpes-Côte d'Azur (04, 05, 06, 13, 83, 84) - Tarifs élevés
		"04": { region: "PACA (Alpes-de-Haute-Provence)", coefficientTarif: 1.05 },
		"05": { region: "PACA (Hautes-Alpes)", coefficientTarif: 1.05 },
		"06": { region: "PACA (Alpes-Maritimes)", coefficientTarif: 1.25 },
		"13": { region: "PACA (Bouches-du-Rhône)", coefficientTarif: 1.15 },
		"83": { region: "PACA (Var)", coefficientTarif: 1.1 },
		"84": { region: "PACA (Vaucluse)", coefficientTarif: 1.05 },

		// Auvergne-Rhône-Alpes (01, 03, 07, 15, 26, 38, 42, 43, 63, 69, 73, 74)
		"01": { region: "Auvergne-Rhône-Alpes (Ain)", coefficientTarif: 1.05 },
		"38": { region: "Auvergne-Rhône-Alpes (Isère)", coefficientTarif: 1.08 },
		"69": { region: "Auvergne-Rhône-Alpes (Rhône)", coefficientTarif: 1.12 },
		"73": { region: "Auvergne-Rhône-Alpes (Savoie)", coefficientTarif: 1.08 },
		"74": {
			region: "Auvergne-Rhône-Alpes (Haute-Savoie)",
			coefficientTarif: 1.2,
		},

		// Bretagne (22, 29, 35, 56) - Tarifs modérés
		"22": { region: "Bretagne (Côtes-d'Armor)", coefficientTarif: 0.98 },
		"29": { region: "Bretagne (Finistère)", coefficientTarif: 1.0 },
		"35": { region: "Bretagne (Ille-et-Vilaine)", coefficientTarif: 1.02 },
		"56": { region: "Bretagne (Morbihan)", coefficientTarif: 1.0 },

		// Occitanie (09, 11, 12, 30, 31, 32, 34, 46, 48, 65, 66, 81, 82)
		"31": { region: "Occitanie (Haute-Garonne)", coefficientTarif: 1.08 },
		"34": { region: "Occitanie (Hérault)", coefficientTarif: 1.05 },

		// Nouvelle-Aquitaine (16, 17, 19, 23, 24, 33, 40, 47, 64, 79, 86, 87)
		"33": { region: "Nouvelle-Aquitaine (Gironde)", coefficientTarif: 1.1 },
		"64": {
			region: "Nouvelle-Aquitaine (Pyrénées-Atlantiques)",
			coefficientTarif: 1.05,
		},

		// Grand Est (08, 10, 51, 52, 54, 55, 57, 67, 68, 88)
		"67": { region: "Grand Est (Bas-Rhin)", coefficientTarif: 1.05 },
		"68": { region: "Grand Est (Haut-Rhin)", coefficientTarif: 1.05 },

		// Hauts-de-France (02, 59, 60, 62, 80)
		"59": { region: "Hauts-de-France (Nord)", coefficientTarif: 1.02 },
		"62": { region: "Hauts-de-France (Pas-de-Calais)", coefficientTarif: 1.0 },

		// Centre-Val de Loire (18, 28, 36, 37, 41, 45)
		"37": {
			region: "Centre-Val de Loire (Indre-et-Loire)",
			coefficientTarif: 1.0,
		},
		"45": { region: "Centre-Val de Loire (Loiret)", coefficientTarif: 1.02 },

		// Bourgogne-Franche-Comté (21, 25, 39, 58, 70, 71, 89, 90)
		"21": {
			region: "Bourgogne-Franche-Comté (Côte-d'Or)",
			coefficientTarif: 1.0,
		},
		"25": { region: "Bourgogne-Franche-Comté (Doubs)", coefficientTarif: 1.0 },

		// Pays de la Loire (44, 49, 53, 72, 85)
		"44": {
			region: "Pays de la Loire (Loire-Atlantique)",
			coefficientTarif: 1.05,
		},
		"49": {
			region: "Pays de la Loire (Maine-et-Loire)",
			coefficientTarif: 1.0,
		},

		// DOM-TOM - Tarifs majorés
		"971": { region: "Guadeloupe", coefficientTarif: 1.3 },
		"972": { region: "Martinique", coefficientTarif: 1.3 },
		"973": { region: "Guyane", coefficientTarif: 1.35 },
		"974": { region: "La Réunion", coefficientTarif: 1.3 },
		"976": { region: "Mayotte", coefficientTarif: 1.25 },
	};

	const regionInfo = regionMapping[prefix3] ||
		regionMapping[dept] || {
			region: "France métropolitaine",
			coefficientTarif: 1.0,
		};

	let bonusUrbain = 1.0;

	if (GRANDES_VILLES_PREFIXES.METROPOLE_RANG_1.includes(prefix3)) {
		bonusUrbain = 1.1;
	} else if (GRANDES_VILLES_PREFIXES.METROPOLE_RANG_2.includes(prefix3)) {
		bonusUrbain = 1.06;
	}

	return {
		...regionInfo,
		coefficientTarif: Number(
			(regionInfo.coefficientTarif * bonusUrbain).toFixed(2),
		),
	};
}

export function adjustTarif(tarifBase: number, postalCode: string): number {
	const { coefficientTarif } = getRegionFromPostalCode(postalCode);
	return Math.round(tarifBase * coefficientTarif);
}

export function formatTarifRange(
	min: number,
	max: number,
	postalCode: string,
): string {
	const { coefficientTarif } = getRegionFromPostalCode(postalCode);
	const minAdjusted = Math.round(min * coefficientTarif);
	const maxAdjusted = Math.round(max * coefficientTarif);
	return `${minAdjusted}-${maxAdjusted} €/h`;
}

export function resolveRegion(postalCode?: string) {
	if (!postalCode) {
		return { region: "France métropolitaine", coefficientTarif: 1.0 };
	}
	return getRegionFromPostalCode(postalCode);
}
