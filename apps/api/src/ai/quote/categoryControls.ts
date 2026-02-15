/**
 * Contrôles supplémentaires pour enrichir l'analyse de devis par catégorie
 * Avant export PDF final
 */

import { CATEGORY_CONTROLS } from "@deviscope/shared";

// ============================================
// HELPER: RÉCUPÉRER CONTRÔLES D'UNE CATÉGORIE
// ============================================
export function getControlsForCategory(category: string) {
	return (CATEGORY_CONTROLS as any)[category] || {};
}

// ============================================
// HELPER: VÉRIFIER SI CONTRÔLE MANQUANT (ALERTE)
// ============================================
export function getMissingControls(
	category: string,
	extractedData: Record<string, any>,
) {
	const controls = getControlsForCategory(category);
	const missing: Array<{
		control: string;
		label: string;
		obligatoire: boolean;
		impact: string;
	}> = [];

	Object.entries(controls).forEach(([key, control]: any) => {
		// Vérifier si la donnée extraite contient ce contrôle
		const hasControl =
			extractedData[key] ||
			extractedData.garanties?.toLowerCase().includes(key) ||
			extractedData.missingLegalFields?.includes(key) === false;

		if (!hasControl && control.obligatoire) {
			missing.push({
				control: key,
				label: control.label,
				obligatoire: true,
				impact: control.impact,
			});
		}
	});

	return missing;
}

// ============================================
// HELPER: ENRICHIR DONNÉES AVEC CONTRÔLES
// ============================================
export function enrichAnalysisWithControls(analysis: any, category: string) {
	const controls = getControlsForCategory(category);
	const missing = getMissingControls(category, analysis.extraction || {});

	return {
		...analysis,
		categoryControls: {
			available: controls,
			missing,
			totalRequired: Object.values(controls).filter((c: any) => c.obligatoire)
				.length,
			missingRequired: missing.filter((m) => m.obligatoire).length,
			completeness: Math.max(
				0,
				100 -
					(missing.filter((m) => m.obligatoire).length /
						Object.values(controls).filter((c: any) => c.obligatoire).length) *
						100,
			),
		},
	};
}

// ============================================
// HELPER: GÉNÉRER ALERTES POUR PDF
// ============================================
export function generateControlAlerts(analysis: any, category: string) {
	const { categoryControls } = analysis;

	if (!categoryControls) return [];

	const alerts: Array<{
		type: "missing_required" | "missing_optional";
		control: string;
		label: string;
		impact: string;
		severity: "haute" | "moyenne" | "faible";
	}> = [];

	categoryControls.missing.forEach((missing: any) => {
		alerts.push({
			type: missing.obligatoire ? "missing_required" : "missing_optional",
			control: missing.control,
			label: missing.label,
			impact: missing.impact,
			severity: missing.obligatoire ? "haute" : "moyenne",
		});
	});

	return alerts;
}
