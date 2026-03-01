import type {
	AIContext,
	Message,
	ProjectAnalysis,
	QuoteAnalysis,
} from "@deviscope/shared";
import type { FastifyInstance } from "fastify";
import { newMessage } from "@/ai/helpers/message";

const PRICE_FEELING_FR: Record<string, string> = {
	COHERENT: "Cohérent",
	ELEVE: "Élevé",
	BAS: "Bas",
	NON_EVALUABLE: "Non évaluable",
};

export async function buildQuoteFinalMessage(
	analysis: ProjectAnalysis<QuoteAnalysis.Data>,
	context: AIContext,
	fastify: FastifyInstance,
): Promise<Message> {
	const quoteResult = analysis.data;
	const { rawExtraction, legalAudit, technicalAnalysis, verdict } =
		quoteResult || {};

	const { activeGroupId, projectId } = context;

	const blocks: string[] = [];

	/* ---------- Intro + Statut légal ---------- */

	const entreprise =
		legalAudit?.companyName ||
		rawExtraction?.entreprise ||
		"Entreprise non identifiée";

	const hasCriticalHealth = legalAudit?.healthStatus === "CRITICAL";
	const isSiretOk = legalAudit?.siretValid || false;
	const hasInsurance = legalAudit?.insuranceMention || false;
	const isRge = legalAudit?.isRge || false;

	let legalBadge: string;
	if (hasCriticalHealth) {
		legalBadge = "🚨 **ALERTE CRITIQUE** — Santé légale (BODACC)";
	} else if (isSiretOk && hasInsurance) {
		legalBadge = isRge
			? "✅ **Entreprise vérifiée & certifiée RGE**"
			: "✅ **Entreprise vérifiée**";
	} else {
		legalBadge = "⚠️ **Points de vigilance légale**";
	}

	const totalTtc = rawExtraction?.totalTtc
		? new Intl.NumberFormat("fr-FR", {
				style: "currency",
				currency: "EUR",
			}).format(rawExtraction.totalTtc)
		: null;

	blocks.push(
		[
			`### Analyse de devis — **${entreprise}**`,
			`${legalBadge}${totalTtc ? ` · Montant total : **${totalTtc}**` : ""}`,
		].join("\n"),
	);

	/* ---------- Verdict ---------- */

	const score = verdict?.globalScore ?? 0;
	const priceFeeling =
		PRICE_FEELING_FR[technicalAnalysis?.priceFeeling] ?? "Non évalué";
	const pointFort = technicalAnalysis?.strengths?.[0] ?? null;

	const verdictLines = [
		`- **Note globale :** **${score}/100**`,
		`- **Tarif :** ${priceFeeling}`,
		pointFort ? `- **Point fort :** ${pointFort}` : null,
	]
		.filter(Boolean)
		.join("\n");

	blocks.push(`**Verdict**\n${verdictLines}`);

	/* ---------- Red flags ---------- */

	const redFlags = technicalAnalysis?.redFlags ?? [];
	if (redFlags.length) {
		const flags = redFlags.map((f: string) => `- ⚠️ ${f}`).join("\n");
		blocks.push(`**Points d'alerte**\n${flags}`);
	}

	/* ---------- Avis expert ---------- */

	const avis = verdict?.expertVerdict;
	if (avis) {
		blocks.push(`> **Avis de l'expert :** ${avis}`);
	}

	const content = blocks.join("\n\n");

	return await newMessage(
		projectId,
		{
			groupId: activeGroupId,
			content,
			metadata: {
				analysisId: analysis.id,
				type: analysis.type,
			},
		},
		fastify,
	);
}
