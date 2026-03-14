import type { QuoteAnalysis } from "@deviscope/shared";

// ─── Date helpers ────────────────────────────────────────────────────────────

function normalizeDate(d: string | null | undefined): string | null {
	if (!d) return null;
	const match = d.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
	if (match?.[1] && match?.[2] && match?.[3]) {
		return `${match[3]}-${match[2]}-${match[1]}`;
	}
	const parsed = new Date(d);
	return Number.isNaN(parsed.getTime())
		? null
		: (parsed.toISOString().split("T")[0] ?? null);
}

function computeExpirationDate(
	dateDevis: string | null,
	validiteJours: number | null,
): string | null {
	if (!dateDevis || !validiteJours) return null;
	const date = new Date(dateDevis);
	if (Number.isNaN(date.getTime())) return null;
	date.setDate(date.getDate() + validiteJours);
	return date.toISOString().split("T")[0] ?? null;
}

// ─── Scoring JS ──────────────────────────────────────────────────────────────

function computeScore(params: {
	siretValid: boolean;
	healthStatus: "OK" | "CRITICAL";
	procedureCount: number;
	insuranceMention: boolean;
	assurances: Array<{ assureur: string | null; numeroPolice: string | null }>;
	isRge: boolean;
	activeWorkTypes: string[];
	missingLegalFields: string[];
	numeroDevis: string | null;
	acomptePercent: number | null;
	conditionsPaiement: string | null;
	delaiExecution: string | null;
	validiteJours: number | null;
	remisePercent: number | null;
	priceFeeling: string;
	materialQuality: string;
	standing: string;
}): number {
	let score = 100;

	// Légal & Entreprise
	if (!params.siretValid) score -= 20;
	if (!params.insuranceMention) score -= 20;

	if (params.healthStatus === "CRITICAL") {
		score -= params.procedureCount >= 2 ? 35 : 25;
	}

	const rgeEligibleTypes = [
		"menuiserie",
		"isolation",
		"chauffage",
		"toiture",
		"plomberie",
	];
	const isRgeEligible = params.activeWorkTypes.some((w) =>
		rgeEligibleTypes.includes(w),
	);
	if (isRgeEligible && !params.isRge) score -= 15;

	const legalPenalty = Math.min(params.missingLegalFields.length * 5, 15);
	score -= legalPenalty;

	if (!params.numeroDevis) score -= 5;

	// Conditions financières
	const acompte = params.acomptePercent;
	if (acompte !== null) {
		if (acompte === 100) score -= 20;
		else if (acompte > 50) score -= 20;
		else if (acompte > 30) score -= 10;
	}

	if (!params.conditionsPaiement) score -= 5;
	if (!params.delaiExecution) score -= 5;
	if (!params.validiteJours) score -= 3;

	if ((params.remisePercent ?? 0) > 30) score -= 10;

	// Prix & Qualité
	if (
		params.priceFeeling === "ELEVE" &&
		(params.standing === "BAS" || params.standing === "STANDARD")
	) {
		score -= 10;
	}
	if (params.priceFeeling === "BAS") score -= 8;
	if (params.materialQuality === "BASSE") score -= 5;

	// Bonus
	if (params.siretValid && params.healthStatus === "OK") score += 10;

	const hasDetailedInsurance = params.assurances.some(
		(a) => a.assureur && a.numeroPolice,
	);
	if (hasDetailedInsurance) score += 5;

	if (isRgeEligible && params.isRge) score += 5;

	return Math.max(0, Math.min(100, score));
}

// ─── Strengths JS ────────────────────────────────────────────────────────────

function computeStrengths(params: {
	siretValid: boolean;
	healthStatus: "OK" | "CRITICAL";
	insuranceMention: boolean;
	assurances: Array<{ assureur: string | null; numeroPolice: string | null }>;
	delaiExecution: string | null;
	conditionsPaiement: string | null;
	garanties: string | null;
	isRge: boolean;
	postesCount: number;
	hasPrixUnitaires: boolean;
	dateVisite: string | null;
	mediateur: string | null;
	ecoContribution: number | null;
	missingItems: string[];
}): string[] {
	const strengths: string[] = [];

	if (params.siretValid && params.healthStatus === "OK")
		strengths.push("Entreprise vérifiée et active.");

	if (params.insuranceMention) {
		const hasDetail = params.assurances.some(
			(a) => a.assureur && a.numeroPolice,
		);
		strengths.push(
			hasDetail
				? "Assurance décennale présente avec assureur et numéro de police."
				: "Assurance décennale mentionnée.",
		);
	}

	if (params.delaiExecution)
		strengths.push("Délai de réalisation clairement indiqué.");

	if (params.conditionsPaiement)
		strengths.push("Modalités de paiement détaillées.");

	if (params.garanties) strengths.push("Garanties produits/pose précisées.");

	if (params.hasPrixUnitaires)
		strengths.push("Devis détaillé avec prix unitaires.");

	if (params.isRge) strengths.push("Certification RGE validée.");

	if (params.dateVisite)
		strengths.push("Visite technique sur site effectuée avant devis.");

	if (params.mediateur)
		strengths.push("Médiateur de la consommation mentionné.");

	// Éco-contribution : strength seulement si présente ET pas signalée manquante par GPT
	const ecoMissingByGpt = params.missingItems.some(
		(m) =>
			m.toLowerCase().includes("eco-contribution") ||
			m.toLowerCase().includes("rep pmcb"),
	);
	if (params.ecoContribution != null && !ecoMissingByGpt)
		strengths.push("Éco-contribution REP PMCB mentionnée (conforme).");

	return strengths.slice(0, 5);
}

// ─── RedFlags JS ─────────────────────────────────────────────────────────────

function computeRedFlags(params: {
	acomptePercent: number | null;
	acompteMontant: number | null;
	remisePercent: number | null;
	remiseMotif: string | null;
	remiseDateFinPromo: string | null;
	dateDevis: string | null;
	delaiExecution: string | null;
	numeroDevis: string | null;
	siretValid: boolean;
	tvaIntracom: string | null;
	healthStatus: "OK" | "CRITICAL";
	procedureCount: number;
	insuranceMention: boolean;
	assurances: Array<{ assureur: string | null; numeroPolice: string | null }>;
	soustraitance: boolean;
	incoherences: string[];
}): string[] {
	const flags: string[] = [];

	// Acompte
	if (params.acomptePercent !== null) {
		if (params.acomptePercent === 100) {
			flags.push(
				"Paiement intégral à la commande : pratique illégale pour travaux > 3 000 €.",
			);
		} else if (params.acomptePercent > 30) {
			const montantStr = params.acompteMontant
				? ` (${params.acompteMontant.toLocaleString("fr-FR")} €)`
				: "";
			flags.push(
				`Acompte de ${params.acomptePercent}%${montantStr} supérieur au plafond recommandé de 30%.`,
			);
		}
	}

	// Remise
	if ((params.remisePercent ?? 0) > 30) {
		flags.push(
			`Remise de ${params.remisePercent}% anormalement élevée — risque de vente agressive.`,
		);
	}

	if (params.remiseDateFinPromo && params.dateDevis) {
		if (new Date(params.remiseDateFinPromo) < new Date(params.dateDevis)) {
			flags.push(
				`Remise promotionnelle "${params.remiseMotif ?? "sans motif"}" : date de fin de promo (${params.remiseDateFinPromo}) antérieure à la date du devis.`,
			);
		}
	}

	// Légal
	if (!params.siretValid)
		flags.push(
			"SIRET absent ou invalide — impossible de vérifier l'entreprise.",
		);

	if (!params.insuranceMention)
		flags.push("Assurance décennale absente — risque majeur.");
	else {
		const hasDetail = params.assurances.some(
			(a) => a.assureur && a.numeroPolice,
		);
		if (!hasDetail)
			flags.push(
				"Assurance décennale mentionnée sans assureur ni numéro de police.",
			);
	}

	if (params.healthStatus === "CRITICAL") {
		flags.push(
			params.procedureCount >= 2
				? "Plusieurs procédures judiciaires détectées (BODACC) — risque très élevé."
				: "Procédure judiciaire détectée (BODACC) — risque élevé.",
		);
	}

	// Sous-traitance
	if (params.soustraitance)
		flags.push(
			"Sous-traitance mentionnée — vérifier le contrat de sous-traitance et la garantie décennale du sous-traitant.",
		);

	// Structure devis
	if (!params.delaiExecution)
		flags.push("Aucun délai de réalisation précisé — risque en cas de litige.");

	if (!params.numeroDevis)
		flags.push("Numéro de devis absent — mention légale obligatoire.");

	// Incohérences détectées par GPT extraction
	for (const inc of params.incoherences ?? []) {
		flags.push(inc);
	}

	return flags;
}

// ─── Recommendation JS ───────────────────────────────────────────────────────

function computeRecommendation(
	score: number,
	redFlags: string[],
): "SIGNER" | "NEGOCIER" | "REFUSER" {
	const criticalKeywords = [
		"pratique illégale",
		"BODACC",
		"SIRET absent ou invalide",
		"absente — risque majeur",
	];
	const hasCritical = redFlags.some((f) =>
		criticalKeywords.some((k) => f.includes(k)),
	);

	if (score < 50 || hasCritical) return "REFUSER";
	if (score < 80) return "NEGOCIER";
	return "SIGNER";
}

// ─── Local types for AI output ───────────────────────────────────────────────

type RawWorkType = {
	workType?: string;
	confidence?: number;
	pourcentage?: number;
};
type RawPoste = {
	label?: string;
	quantite?: number;
	unite?: string;
	prixUnitaireHt?: number;
	totalHt?: number;
	tva?: number;
	totalTtc?: number | null;
	estVague?: boolean;
	estPhantom?: boolean;
};
type RawAssurance = {
	type?: string;
	assureur: string | null;
	numeroPolice: string | null;
	validiteJusquau: string | null;
};

interface RawFinalAnalysis {
	titre?: string;
	classification?: {
		intent?: string;
		standing?: string;
		complexity?: string;
		activeWorkTypes?: RawWorkType[];
	};
	extraction?: {
		entreprise?: string;
		siret?: string | null;
		adresse?: string;
		email?: string | null;
		telephone?: string | null;
		contactNom?: string | null;
		contactTelephone?: string | null;
		iban?: string | null;
		tvaIntracom?: string;
		soustraitance?: string | boolean | null;
		totalTtc?: number | null;
		totalHt?: number | null;
		tva?: number | null;
		tauxTva?: number | string | null;
		dateDevis?: string | null;
		dateVisite?: string | null;
		numeroDevis?: string | null;
		validiteJours?: number | null;
		ecoContribution?: number | null;
		acompte?: {
			percent?: number | null;
			montant?: number | null;
			echeances?: string[];
		};
		remise?: {
			percent?: number | null;
			montant?: number | null;
			motif?: string | null;
			dateFinPromo?: string | null;
		};
		postes?: RawPoste[];
		conditionsPaiement?: string | null;
		delaiExecution?: string | null;
		garanties?: string | null;
		mediateur?: string | null;
		incoherences?: string[];
	};
	legalAudit?: {
		siret?: string | null;
		healthStatus?: "OK" | "CRITICAL";
		siretValid?: boolean;
		companyName?: string | null;
		address?: string | null;
		activityCode?: string | null;
		creationDate?: string | null;
		isClosed?: boolean;
		lastProcedureType?: string;
		historique?: Array<{ type: string; date: string; daysAgo: number }>;
		insuranceMention?: boolean;
		missingLegalFields?: string[];
		assurances?: RawAssurance[];
		isRge?: boolean;
		rgeMessage?: string | null;
		certifications?: Array<{
			qualification: string;
			organisme: string;
			dateDebut: string;
			dateFin: string;
		}>;
	};
	expertAnalysis?: {
		priceFeeling?: string;
		materialQuality?: string;
		missingItems?: string[];
		expertVerdict?: string;
	};
	technicalAnalysis?: { visualSummary?: string };
	categoryControls?: {
		category?: string;
		detected?: Record<string, boolean>;
		missing?: Array<{ label: string; obligatoire: boolean }>;
	};
}

// ─── Main normalize ──────────────────────────────────────────────────────────

export function normalizeQuoteResult(
	finalAnalysis: RawFinalAnalysis,
	fullPrompt: { system: string; user: string },
): QuoteAnalysis.Result {
	const classification = finalAnalysis.classification || {};
	const extraction = finalAnalysis.extraction || {};
	const legalAudit = finalAnalysis.legalAudit || {};
	const expertAnalysis = finalAnalysis.expertAnalysis || {};

	// Dates normalisées
	const dateDevis = normalizeDate(extraction.dateDevis) ?? null;
	const expirationDate = computeExpirationDate(
		dateDevis,
		extraction.validiteJours ?? null,
	);

	// Acompte / remise
	const acomptePercent = extraction.acompte?.percent ?? null;
	const acompteMontant = extraction.acompte?.montant ?? null;
	const remisePercent = extraction.remise?.percent ?? null;

	// Légal
	const siretValid = legalAudit.siretValid ?? false;
	const healthStatus = legalAudit.healthStatus ?? "OK";
	const procedureCount = legalAudit.historique?.length ?? 0;
	const insuranceMention = legalAudit.insuranceMention ?? false;
	const assurances = legalAudit.assurances ?? [];
	const isRge = legalAudit.isRge ?? false;
	const activeWorkTypes = (classification.activeWorkTypes ?? []).map(
		(w: RawWorkType) => w.workType ?? "",
	);

	const priceFeeling = (expertAnalysis.priceFeeling ?? "NON_EVALUABLE") as
		| "COHERENT"
		| "ELEVE"
		| "BAS"
		| "NON_EVALUABLE";
	const materialQuality = (expertAnalysis.materialQuality ?? "NON_PRECISÉE") as
		| "HAUTE"
		| "CORRECTE"
		| "BASSE"
		| "NON_PRECISÉE";
	const missingItems = expertAnalysis.missingItems ?? [];

	// Calculs JS
	const strengths = computeStrengths({
		siretValid,
		healthStatus,
		insuranceMention,
		assurances,
		delaiExecution: extraction.delaiExecution ?? null,
		conditionsPaiement: extraction.conditionsPaiement ?? null,
		garanties: extraction.garanties ?? null,
		isRge,
		postesCount: extraction.postes?.length ?? 0,
		hasPrixUnitaires: (extraction.postes ?? []).some(
			(p: RawPoste) => p.prixUnitaireHt && p.prixUnitaireHt > 0,
		),
		dateVisite: normalizeDate(extraction.dateVisite) ?? null,
		mediateur: extraction.mediateur ?? null,
		ecoContribution: extraction.ecoContribution ?? null,
		missingItems,
	});

	const redFlags = computeRedFlags({
		acomptePercent,
		acompteMontant,
		remisePercent,
		remiseMotif: extraction.remise?.motif ?? null,
		remiseDateFinPromo: normalizeDate(extraction.remise?.dateFinPromo) ?? null,
		dateDevis,
		delaiExecution: extraction.delaiExecution ?? null,
		numeroDevis: extraction.numeroDevis ?? null,
		siretValid,
		tvaIntracom: extraction.tvaIntracom ?? null,
		healthStatus,
		procedureCount,
		insuranceMention,
		assurances,
		soustraitance: !!extraction.soustraitance,
		incoherences: extraction.incoherences ?? [],
	});

	const globalScore = computeScore({
		siretValid,
		healthStatus,
		procedureCount,
		insuranceMention,
		assurances,
		isRge,
		activeWorkTypes,
		missingLegalFields: legalAudit.missingLegalFields ?? [],
		numeroDevis: extraction.numeroDevis ?? null,
		acomptePercent,
		conditionsPaiement: extraction.conditionsPaiement ?? null,
		delaiExecution: extraction.delaiExecution ?? null,
		validiteJours: extraction.validiteJours ?? null,
		remisePercent,
		priceFeeling,
		materialQuality,
		standing: classification.standing ?? "STANDARD",
	});

	const recommendation = computeRecommendation(globalScore, redFlags);

	return {
		data: {
			entete: { titre: finalAnalysis.titre ?? "Analyse de devis" },

			classification: {
				intent: (classification.intent || "PROJET") as "PROJET" | "REPARATION",
				standing: (classification.standing || "STANDARD") as
					| "LUXE"
					| "STANDARD"
					| "BAS",
				complexity: (classification.complexity || "moyenne") as
					| "simple"
					| "moyenne"
					| "complexe",
				activeWorkTypes: (classification.activeWorkTypes || []).map(
					(w: RawWorkType) => ({
						workType: w.workType || "Inconnu",
						confidence: w.confidence || 0,
						pourcentage: w.pourcentage || 0,
					}),
				),
			},

			rawExtraction: {
				entreprise: extraction.entreprise || "Non renseigné",
				siret: extraction.siret || "Non renseigné",
				adresse: extraction.adresse || "Non renseigné",
				email: extraction.email || null,
				telephone: extraction.telephone || null,
				contactNom: extraction.contactNom || null,
				contactTelephone: extraction.contactTelephone || null,
				iban: extraction.iban || null,
				tvaIntracom: extraction.tvaIntracom ?? undefined,
				soustraitance: String(
					extraction.soustraitance ?? false,
				) as unknown as string,
				totalTtc: extraction.totalTtc ?? 0,
				totalHt: extraction.totalHt ?? 0,
				tva: extraction.tva ?? null,
				tauxTva:
					typeof extraction.tauxTva === "string"
						? parseFloat(extraction.tauxTva) || null
						: (extraction.tauxTva ?? null),
				dateDevis,
				dateVisite: normalizeDate(extraction.dateVisite) ?? null,
				numeroDevis: extraction.numeroDevis || null,
				validiteJours: extraction.validiteJours || null,
				expirationDate,
				ecoContribution: extraction.ecoContribution ?? null,
				acompte: {
					percent: extraction.acompte?.percent ?? null,
					montant: extraction.acompte?.montant ?? null,
					echeances: extraction.acompte?.echeances ?? [],
				},
				remise: {
					percent: extraction.remise?.percent ?? null,
					montant: extraction.remise?.montant ?? null,
					motif: extraction.remise?.motif ?? null,
					dateFinPromo: extraction.remise?.dateFinPromo ?? null,
				},
				postes: (extraction.postes || []).map((p: RawPoste) => ({
					label: p.label || "Poste non identifié",
					quantite: p.quantite || 1,
					unite: p.unite || "unité",
					prixUnitaireHt: p.prixUnitaireHt || 0,
					totalHt: p.totalHt || 0,
					tva: p.tva || 0,
					totalTtc: p.totalTtc || 0,
					estVague: p.estVague ?? false,
					estPhantom: p.estPhantom ?? false,
				})),
				conditionsPaiement: extraction.conditionsPaiement || null,
				delaiExecution: extraction.delaiExecution || null,
				garanties: extraction.garanties || null,
				mediateur: extraction.mediateur || null,
				incoherences: extraction.incoherences || [],
			},

			legalAudit: {
				siret: legalAudit.siret || null,
				healthStatus,
				siretValid,
				companyName: legalAudit.companyName || null,
				address: legalAudit.address || null,
				activityCode: legalAudit.activityCode || null,
				creationDate: legalAudit.creationDate || null,
				isClosed: legalAudit.isClosed || false,
				lastProcedureType: legalAudit.lastProcedureType,
				historique: legalAudit.historique,
				insuranceMention,
				missingLegalFields: legalAudit.missingLegalFields || [],
				assurances: assurances.map((a: RawAssurance) => ({
					type: a.type || "Inconnue",
					assureur: a.assureur || null,
					numeroPolice: a.numeroPolice || null,
					validiteJusquau: a.validiteJusquau || null,
				})),
				isRge,
				rgeMessage: legalAudit.rgeMessage || null,
				certifications: legalAudit.certifications || [],
			},

			technicalAnalysis: {
				materialQuality,
				priceFeeling,
				visualSummary: finalAnalysis.technicalAnalysis?.visualSummary || "",
				strengths,
				redFlags,
				missingItems,
			},

			verdict: {
				globalScore,
				recommendation,
				expertVerdict: expertAnalysis.expertVerdict || "Analyse non disponible",
			},

			categoryControls: finalAnalysis.categoryControls
				? {
						category: finalAnalysis.categoryControls.category || "",
						detected: finalAnalysis.categoryControls.detected || {},
						missing: finalAnalysis.categoryControls.missing || [],
					}
				: undefined,
		},

		metadata: {
			generatedAt: new Date().toISOString(),
			fullPrompt,
			version: "3.2",
		},
	};
}
