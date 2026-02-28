import type { AIContext, Message } from "@deviscope/shared";
import type { FastifyInstance } from "fastify";
import {
	isWorkType,
	WORKTYPES_FR,
	type WorkType,
} from "../helpers/getWorkTypes";

const MATERIAL_QUALITY_FR: Record<string, string> = {
	HAUTE: "haut de gamme",
	CORRECTE: "correcte",
	BASSE: "entrée de gamme",
	NON_PRECISÉE: "non précisée",
};

const COMPLEXITY_FR: Record<string, string> = {
	simple: "simple",
	moyenne: "de complexité moyenne",
	complexe: "techniquement complexe",
};

export async function buildQuotePartialMessage(
	quoteAnalysis: any,
	context: AIContext,
	fastify: FastifyInstance,
): Promise<Message> {
	const { extraction, classification, technicalAnalysis, legalAudit } =
		quoteAnalysis;

	const { activeGroupId, projectId } = context;

	const blocks: string[] = [];

	/* ---------- Intro + WorkTypes + Montant ---------- */

	const entreprise = extraction?.entreprise
		? `**${extraction.entreprise}**`
		: null;

	const topWorkTypes = (classification?.activeWorkTypes ?? [])
		.sort((a: any, b: any) => b.pourcentage - a.pourcentage)
		.slice(0, 3)
		.map((wt: any) =>
			isWorkType(wt.workType)
				? WORKTYPES_FR[wt.workType as WorkType]
				: wt.workType.replace(/_/g, " "),
		);

	const nbPostes = extraction?.postes?.length ?? 0;
	const totalHt = extraction?.totalHt;
	const totalTtc = extraction?.totalTtc;

	const domaines = topWorkTypes.length
		? `**${topWorkTypes.join(", ")}**`
		: null;

	const montantParts = [
		nbPostes ? `${nbPostes} poste${nbPostes > 1 ? "s" : ""}` : null,
		totalHt ? `${Math.round(totalHt).toLocaleString("fr-FR")} € HT` : null,
		totalTtc
			? `**${Math.round(totalTtc).toLocaleString("fr-FR")} € TTC**`
			: null,
	]
		.filter(Boolean)
		.join(" · ");

	if (classification?.intent === "REPARATION") {
		blocks.push(
			[
				`Devis d'intervention ponctuelle${entreprise ? ` de ${entreprise}` : ""} analysé`,
				domaines ? `pour des travaux de ${domaines}` : null,
				montantParts ? `— ${montantParts}` : null,
			]
				.filter(Boolean)
				.join(" ") + ".",
		);
	} else {
		blocks.push(
			[
				`Devis${entreprise ? ` de ${entreprise}` : ""} analysé`,
				domaines ? `pour des travaux de ${domaines}` : null,
				montantParts ? `— ${montantParts}` : null,
			]
				.filter(Boolean)
				.join(" ") + ".",
		);
	}

	/* ---------- Résumé visuel + Qualité matériaux ---------- */

	const summaryParts: string[] = [];

	if (technicalAnalysis?.visualSummary) {
		summaryParts.push(technicalAnalysis.visualSummary);
	}

	if (
		technicalAnalysis?.materialQuality &&
		technicalAnalysis.materialQuality !== "NON_PRECISÉE"
	) {
		summaryParts.push(
			`Qualité des matériaux estimée **${MATERIAL_QUALITY_FR[technicalAnalysis.materialQuality] ?? technicalAnalysis.materialQuality}**.`,
		);
	}

	if (summaryParts.length) {
		blocks.push(summaryParts.join(" "));
	}

	/* ---------- Complexité + Standing ---------- */

	const contextParts: string[] = [];

	const complexity = classification?.complexity;
	if (complexity && complexity !== "simple") {
		contextParts.push(`Chantier ${COMPLEXITY_FR[complexity] ?? complexity}`);
	}

	if (classification?.standing === "LUXE") {
		contextParts.push("prestations **haut de gamme** détectées");
	}

	if (contextParts.length) {
		blocks.push(contextParts.join(", ") + ".");
	}

	/* ---------- Légal ---------- */

	const legalParts: string[] = [];

	const decennale = legalAudit?.assurances?.find((a: any) =>
		a.type?.toLowerCase().includes("décennale"),
	);

	if (decennale) {
		const assureur = decennale.assureur ? ` (${decennale.assureur})` : "";
		legalParts.push(`✓ Garantie décennale${assureur} présente`);
	}

	if (extraction?.delaiExecution) {
		legalParts.push(`✓ Délai d'exécution : ${extraction.delaiExecution}`);
	}

	if (legalAudit?.missingLegalFields?.length) {
		const missing = legalAudit.missingLegalFields.slice(0, 3);
		legalParts.push(`⚠ Mentions manquantes : ${missing.join(", ")}`);
	}

	if (legalParts.length) {
		blocks.push(legalParts.join("\n"));
	}

	/* ---------- Conclusion ---------- */

	blocks.push("*Analyse juridique et technique en cours...*");

	const message = blocks.join("\n\n");

	const finalMessage = {
		id: crypto.randomUUID(),
		groupId: activeGroupId,
		role: "bot",
		type: "text",
		content: message,
		stepId: "ANALYZE_CONFIRM",
	} as Message;

	await fastify.supabase.rpc("append_chat_message", {
		p_project_id: projectId,
		p_new_msg: finalMessage,
	});

	return finalMessage;
}
