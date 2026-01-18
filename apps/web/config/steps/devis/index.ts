import type { StepConfig } from "@deviscope/shared";
export const devisSteps: Partial<Record<string, StepConfig>> = {
	// 1. On demande le nombre d'entreprises (Le compteur de la boucle)
	DEVIS_COUNT: {
		question: "### 🏢 Combien d'entreprises souhaitez-vous comparer ?",
		inputMode: "text-only",
		description: "Si vous n'avez qu'un seul devis, indiquez 1.",
		nextStep: "DEVIS_NOM_ENTREPRISE",
	},

	// 2. Début de la boucle : Nom de l'artisan
	DEVIS_NOM_ENTREPRISE: {
		question: "Quel est le nom de l'entreprise n°{n} ?",
		inputMode: "text-only",
		placeholder: "Ex: Plomberie Durand",
		nextStep: "DEVIS_ASSOCIATION_FILES",
		loopConfig: {
			loopId: "devislist",
		},
	},

	// 3. Association des fichiers (C'est là que l'utilisateur trie ses uploads)
	DEVIS_ASSOCIATION_FILES: {
		question:
			"Quels fichiers appartiennent à **{devis_nom_entreprise}** (n°{n}) ?",
		inputMode: "file-only",
		optionsMode: "multiple",
		description: "Cochez le devis et les photos/annexes liés à cet artisan.",
		loopConfig: {
			counterValueKey: "DEVIS_COUNT",
			loopId: "devislist",
			restartStep: "DEVIS_NOM_ENTREPRISE",
		},
		// Une fois la boucle finie, on part vers le scan IA
		nextStep: "FLASH_SCAN_START",
	},
};
