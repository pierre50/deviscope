import type { StepConfig } from "@/types/steps";
import { appartementAccesSteps } from "./appartementAccessSteps";
import { facadeSteps } from "./facadeSteps";
import { garageSteps } from "./garageSteps";
import { sdbSteps } from "./sdbStep";

const COMMON_OPTIONS = [
	{ label: "Salle de bain et/ou wc", value: "sdb_wc" },
	{ label: "Cuisine", value: "cuisine" },
	{ label: "Revêtements / Peinture", value: "revêtements" },
	{ label: "Fenêtre – Porte – Escalier", value: "menuiserie" },
	{ label: "Chauffage – Clim – Ventilation", value: "hvac" },
	{ label: "Isolation", value: "isolation" },
	{ label: "Cloison – Verrière", value: "cloisons" },
	{ label: "Démolition de mur", value: "demolition" },
	{ label: "Electricité", value: "elec" },
	{ label: "Plomberie", value: "plomberie" },
];

const MAISON_ONLY_OPTIONS = [
	{ label: "Garage", value: "garage" },
	{ label: "Façade", value: "facade" },
];

export const createLogementSteps = (
	type: "appartement" | "maison",
): Record<string, StepConfig> => {
	const label = type === "appartement" ? "votre appartement" : "votre maison";
	const prefix = type.toUpperCase();

	const options =
		type === "maison"
			? [...COMMON_OPTIONS, ...MAISON_ONLY_OPTIONS]
			: COMMON_OPTIONS;

	return {
		[`${prefix}_SURFACE`]: {
			question: `Quelle est la surface totale de ${label} (en m²) ?`,
			inputMode: "text-only",
			completenessWeight: 10,
			nextStep: `${prefix}_PIECES`,
		},

		[`${prefix}_PIECES`]: {
			question: `Combien de pièces comporte ${label} ?`,
			inputMode: "text-only",
			completenessWeight: 10,
			nextStep: `${prefix}_METIERS`,
		},

		[`${prefix}_METIERS`]: {
			question: `Quels travaux voulez-vous effectuer dans ${label} ?`,
			description: "Plusieurs choix possibles.",
			inputMode: "none",
			optionsMode: "multiple",
			options,
			conditionalNextSteps: [
				{
					sourceStep: `${prefix}_METIERS`,
					value: "sdb_wc",
					nextStep: "SDB_COUNT",
				},
				{
					sourceStep: `${prefix}_METIERS`,
					value: "revêtements",
					nextStep: `${prefix}_REVETEMENTS`,
				},
				{
					sourceStep: `${prefix}_METIERS`,
					value: "hvac",
					nextStep: `${prefix}_HVAC`,
				},
				{
					sourceStep: `${prefix}_METIERS`,
					value: "cloisons",
					nextStep: `${prefix}_CLOISONS`,
				},
				{
					sourceStep: `${prefix}_METIERS`,
					value: "elec",
					nextStep: `${prefix}_ELEC_BASE`,
				},

				{
					sourceStep: `${prefix}_METIERS`,
					value: "isolation",
					nextStep: `${prefix}_ISOLATION`,
				},
				{
					sourceStep: `${prefix}_METIERS`,
					value: "cuisine",
					nextStep: `${prefix}_CUISINE_SURFACE`,
				},
				{
					sourceStep: `${prefix}_METIERS`,
					value: "menuiserie",
					nextStep: `${prefix}_MENUISERIE`,
				},
				{
					sourceStep: `${prefix}_METIERS`,
					value: "demolition",
					nextStep: `${prefix}_DEMOLITION`,
				},
				{
					sourceStep: `${prefix}_METIERS`,
					value: "plomberie",
					nextStep: `${prefix}_PLOMBERIE_TYPE`,
				},
				{
					sourceStep: "TYPE_LOGEMENT",
					value: "APPART",
					nextStep: "APPART_ETAGE",
				},
				{
					sourceStep: "TYPE_LOGEMENT",
					value: "MAISON",
					nextStep: "MAISON_FACADE",
				},
				{
					sourceStep: "TYPE_LOGEMENT",
					value: "MAISON",
					nextStep: "MAISON_GARAGE_SURFACE",
				},
			],
			nextStep: "FINAL_CONFIRM",
			completenessWeight: 30,
		},

		[`${prefix}_REVETEMENTS`]: {
			question: `Quels types de revêtements souhaitez-vous pour la rénovation de ${label} ?`,
			description:
				"Sélectionnez les travaux que vous souhaitez réaliser. En fonction de vos choix, différentes options seront affichées pour chaque catégorie.",
			inputMode: "none",
			optionsMode: "multiple",
			options: [
				{ label: "Sols", value: "sols" },
				{ label: "Murs", value: "murs" },
				{ label: "Plafond", value: "plafond" },
				{ label: "Peinture d’éléments", value: "peinture_elements" },
			],
			nextStep: null,
		},

		[`${prefix}_HVAC`]: {
			question:
				"Quels travaux de chauffage, climatisation ou ventilation souhaitez-vous réaliser ?",
			description:
				"En général, ces travaux impliquent des modifications supplémentaires non comptabilisées ici. Pour un chiffrage précis, utilisez la rénovation pièce par pièce.",
			inputMode: "none",
			optionsMode: "multiple",
			options: [
				{ label: "Chaudière", value: "chaudiere" },
				{ label: "Plancher chauffant", value: "plancher_chauffant" },
				{ label: "Poêle et insert à bois", value: "poele_bois" },
				{ label: "Radiateur", value: "radiateur" },
				{ label: "Climatisation (AIR-AIR)", value: "clim" },
				{ label: "Ventilation (VMC)", value: "vmc" },
			],
			nextStep: null,
		},
		[`${prefix}_CLOISONS`]: {
			question: "Quel type de cloisons ou verrières souhaitez-vous installer ?",
			description: "Sélectionnez les éléments à créer dans votre projet.",
			inputMode: "none",
			optionsMode: "multiple",
			options: [
				{ label: "Cloison", value: "cloison" },
				{ label: "Muret", value: "muret" },
				{ label: "Verrière", value: "verriere" },
				{ label: "Verrière sur muret", value: "verriere_muret" },
			],
			nextStep: null,
		},
		[`${prefix}_ELEC_BASE`]: {
			question: "Quels travaux d'électricité souhaitez-vous réaliser ?",
			description: "Sélectionnez le niveau de rénovation souhaité.",
			inputMode: "none",
			optionsMode: "single",
			options: [
				{
					label: "Rénovation complète de l’installation électrique",
					value: "elec_complet",
				},
				{
					label: "Mise en sécurité d’un tableau électrique",
					value: "elec_securite",
					description:
						"Remplacement par un tableau neuf avec protections différentielles sans changement des câbles.",
				},
			],
			nextStep: `${prefix}_ELEC_BESOINS`,
		},

		[`${prefix}_DEMOLITION`]: {
			question: "Quels travaux de démolition souhaitez-vous réaliser ?",
			description:
				"Les honoraires de l’ingénieur structure sont inclus dans notre estimation pour les travaux porteurs.",
			inputMode: "none",
			optionsMode: "multiple",
			options: [
				{
					label: "Ouverture d’une trémie dans une dalle béton",
					value: "tremie_beton",
				},
				{
					label: "Démolition d’un mur non porteur",
					value: "mur_non_porteur",
				},
				{
					label: "Démolition d’un mur porteur",
					value: "mur_porteur",
					description:
						"Nécessite l'intervention d'un bureau d'études structure.",
				},
				{
					label: "Démolition d’un escalier en béton",
					value: "escalier_beton",
				},
			],
			nextStep: null,
		},

		[`${prefix}_ELEC_BESOINS`]: {
			question: "Avez-vous d’autres besoins d’alimentation électrique ?",
			description:
				"Mise en place d’un tableau électrique neuf comprise selon la norme NF C 15-100.",
			inputMode: "none",
			optionsMode: "multiple",
			options: [
				{ label: "Pour un radiateur électrique", value: "alim_radiateur" },
				{ label: "Pour un sèche-serviettes", value: "alim_seche_serviette" },
				{
					label: "Pour une climatisation (split intérieur)",
					value: "alim_clim",
				},
				{ label: "Pour un cumulus", value: "alim_cumulus" },
				{ label: "Pour un volet roulant", value: "alim_volet" },
				{ label: "Pour un store extérieur", value: "alim_store" },
				{ label: "Pour une prise extérieure", value: "alim_prise_ext" },
				{ label: "Pour un éclairage extérieur", value: "alim_eclairage_ext" },
			],
			nextStep: null,
		},
		[`${prefix}_CUISINE_SURFACE`]: {
			question: "Quelle est la surface de la cuisine ?",
			inputMode: "text-only",
			nextStep: `${prefix}_CUISINE_ELEMENTS`,
		},

		[`${prefix}_CUISINE_ELEMENTS`]: {
			question: "Quels éléments souhaitez-vous installer dans la cuisine ?",
			optionsMode: "multiple",
			options: [
				{ label: "Meubles de cuisine", value: "meubles" },
				{ label: "Plan de travail", value: "plan_travail" },
				{ label: "Electroménagers", value: "electro" },
			],
			conditionalNextSteps: [
				{
					sourceStep: `${prefix}_CUISINE_ELEMENTS`,
					value: "meubles",
					nextStep: `${prefix}_CUISINE_MEUBLES_TYPE`,
				},
			],
			nextStep: null,
		},

		[`${prefix}_CUISINE_MEUBLES_TYPE`]: {
			question: "Meubles de cuisine (Fourniture et pose comprises)",
			optionsMode: "single",
			options: [
				{ label: "Meubles bas", value: "bas" },
				{ label: "Meubles haut", value: "haut" },
				{ label: "Meubles bas & haut", value: "bas_haut" },
			],
			nextStep: `${prefix}_CUISINE_GAMME`,
		},

		[`${prefix}_CUISINE_GAMME`]: {
			question: "Quelle gamme de cuisine souhaitez-vous installer ?",
			options: [
				{ label: "Entrée de gamme (Leroy Merlin, Ikea…)", value: "eco" },
				{ label: "Moyenne gamme", value: "medium" },
				{ label: "Haut de gamme", value: "premium" },
			],
			nextStep: `${prefix}_CUISINE_CONFIG`,
		},

		[`${prefix}_CUISINE_CONFIG`]: {
			question: "Quelle sera la configuration de vos meubles ?",
			options: [
				{ label: "Linéaire", value: "lineaire" },
				{ label: "En L", value: "l" },
				{ label: "En U", value: "u" },
			],
			nextStep: `${prefix}_CUISINE_ILOT`,
		},

		[`${prefix}_CUISINE_ILOT`]: {
			question: "Souhaitez-vous un îlot central ?",
			options: [
				{ label: "Sans îlot central", value: "no_ilot" },
				{ label: "Avec un îlot central", value: "ilot" },
			],
			nextStep: null,
		},
		[`${prefix}_MENUISERIE`]: {
			question: "Quel type de menuiserie souhaitez-vous installer ?",
			description:
				"Vous pouvez sélectionner plusieurs éléments (bois, PVC, alu, etc.).",
			inputMode: "none",
			optionsMode: "multiple",
			options: [
				{ label: "Fenêtres", value: "fenetres" },
				{ label: "Porte fenêtres", value: "porte_fenetres" },
				{ label: "Baie coulissante", value: "baie_coulissante" },
				{ label: "Fenêtre de toit (Velux)", value: "velux" },
				{ label: "Porte d’entrée", value: "porte_entree" },
				{ label: "Porte d’intérieur", value: "porte_interieur" },
				{ label: "Volets", value: "volets" },
				{ label: "Escalier", value: "escalier" },
			],
			nextStep: null,
		},
		[`${prefix}_ISOLATION`]: {
			question: "Quels travaux d'isolation souhaitez-vous réaliser ?",
			description:
				"L'isolation permet d'améliorer la performance énergétique de votre logement.",
			inputMode: "none",
			optionsMode: "multiple",
			options: [
				{ label: "Toiture", value: "toiture" },
				{ label: "Plancher sous toiture", value: "plancher_sous_toiture" },
				{ label: "Dalle", value: "dalle" },
				{ label: "Mur", value: "mur" },
				{ label: "Plafond", value: "plafond" },
			],
			nextStep: null,
		},
		[`${prefix}_PLOMBERIE_TYPE`]: {
			question:
				"Quels sont vos besoins en plomberie et production d'eau chaude ?",
			inputMode: "none",
			optionsMode: "multiple",
			options: [
				{ label: "Cumulus standard", value: "cumulus_std" },
				{ label: "Cumulus extra-plat", value: "cumulus_plat" },
				{ label: "Cumulus sous évier", value: "cumulus_evier" },
				{ label: "Chauffe-eau instantané", value: "cumulus_instant" },
				{ label: "Point d’eau extérieur", value: "point_eau_ext" },
			],
			conditionalNextSteps: [
				{
					sourceStep: `${prefix}_PLOMBERIE_TYPE`,
					value: "cumulus_std",
					nextStep: `${prefix}_CUMULUS_STD`,
				},
				{
					sourceStep: `${prefix}_PLOMBERIE_TYPE`,
					value: "cumulus_plat",
					nextStep: `${prefix}_CUMULUS_PLAT`,
				},
			],
			nextStep: null,
		},

		[`${prefix}_CUMULUS_STD`]: {
			question: "Quelle capacité pour votre cumulus standard ?",
			options: [
				{ label: "50L (1 pers)", value: "50l" },
				{ label: "100L (2 pers)", value: "100l" },
				{ label: "150L (3 pers)", value: "150l" },
				{ label: "200L (4 pers)", value: "200l" },
				{ label: "300L (6 pers)", value: "300l" },
			],
			nextStep: null,
		},

		[`${prefix}_CUMULUS_PLAT`]: {
			question: "Quelle capacité pour votre cumulus extra-plat ?",
			options: [
				{ label: "40L (1 pers)", value: "40l" },
				{ label: "60L (2 pers)", value: "60l" },
				{ label: "80L (3 pers)", value: "80l" },
				{ label: "100L (4 pers)", value: "100l" },
				{ label: "120L (5 pers)", value: "120l" },
				{ label: "150L (6 pers)", value: "150l" },
			],
			nextStep: null,
		},
	};
};

export const logementSteps: Partial<Record<string, StepConfig>> = {
	TYPE_LOGEMENT: {
		question: "De quel type de bien s'agit-il ?",
		options: [
			{
				label: "Appartement",
				value: "APPART",
				nextStep: "APPARTEMENT_SURFACE",
			},
			{ label: "Maison", value: "MAISON", nextStep: "MAISON_SURFACE" },
		],
	},
	...createLogementSteps("appartement"),
	...createLogementSteps("maison"),
	...sdbSteps,
	...appartementAccesSteps,
	...facadeSteps,
	...garageSteps,
};
