export const BUILDING_CONTROLS: Record<
	string,
	{ label: string; obligatoire: boolean; impact: string }
> = {
	rge: {
		label: "Certification RGE",
		obligatoire: true,
		impact: "Éligibilité MaPrimeRénov', CEE, éco-PTZ",
	},
	assuranceDecennale: {
		label: "Assurance Décennale",
		obligatoire: true,
		impact: "Protection juridique 10 ans",
	},
	garantieFinanciere: {
		label: "Garantie Financière",
		obligatoire: false,
		impact: "Sécurité en cas de faillite",
	},
	certificatConformite: {
		label: "Certificat de Conformité NF",
		obligatoire: false,
		impact: "Qualité des matériaux",
	},
	performanceThermique: {
		label: "Performance Thermique RT2012",
		obligatoire: false,
		impact: "Respect normes énergétiques",
	},
	detaiAssuranceIncendie: {
		label: "Assurance Incendie Matériaux",
		obligatoire: false,
		impact: "Protection stockage sur site",
	},
};
