/*import type { StepConfig } from "@deviscope/shared";

export const immoSteps: Partial<Record<string, StepConfig>> = {
	IMMO: {
		question: "Quel est l'objectif de cet achat ?",
		options: [
			{
				value: "residence_principale",
				label: "Résidence (Principale ou Secondaire)",
				description:
					"Vivre dans le bien : confort, isolation et finitions sur-mesure.",
				iconName: "Home",
				colorScheme: "blue",
				nextStep: "IMMO_DETAIL",
			},
			{
				value: "invest_locatif",
				label: "Investissement Locatif",
				description:
					"Rentabilité : que ce soit pour du Airbnb, de la colocation ou du bail classique.",
				iconName: "Key",
				colorScheme: "emerald",
				nextStep: "IMMO_DETAIL",
			},
			{
				value: "marchand",
				label: "Achat / Revente (Marchand)",
				description:
					"Plus-value : rénovation stratégique pour une revente rapide.",
				iconName: "TrendingUp",
				colorScheme: "orange",
				nextStep: "IMMO_DETAIL",
			},
			{
				value: "pro_specifique",
				label: "Local Pro ou Spécifique",
				description:
					"Bureaux, commerces ou projets atypiques avec normes spécifiques.",
				iconName: "Building2",
				colorScheme: "gray",
				nextStep: "IMMO_DETAIL",
			},
		],
	},

	IMMO_DETAIL: {
		question:
			"Précisez le prix d'achat et joignez les photos ou le texte de l'annonce. Je vais estimer les travaux et calculer votre budget global.",
		inputMode: "mixed",
		allowedFileTypes: "all",
		uploadSuccessMessage:
			"Annonce reçue ! Je prépare l'estimation des travaux (Éco, Standard, Luxe) et le calcul du coût total.",
		actionLabel: "Lancer l'expertise",
		nextStep: "ANALYZE_CONFIRM",
	},
};
*/
