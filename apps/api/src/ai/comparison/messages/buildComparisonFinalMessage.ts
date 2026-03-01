import type {
	AIContext,
	ComparisonAnalysis,
	Message,
	ProjectAnalysis,
} from "@deviscope/shared";
import type { FastifyInstance } from "fastify";
import { newMessage } from "@/ai/helpers/message";

export async function buildComparisonFinalMessage(
	analysis: ProjectAnalysis<ComparisonAnalysis.Data>,
	context: AIContext,
	fastify: FastifyInstance,
): Promise<Message> {
	const comparisonResult = analysis.data;
	const {
		syntheseExecutive,
		classementFinal,
		recommandationFinale,
		alertesCritiques,
	} = comparisonResult || {};

	const { activeGroupId, projectId } = context;

	const blocks: string[] = [];

	/* ---------- Synthèse ---------- */

	const nbDevis = classementFinal?.length ?? 0;
	blocks.push(
		[`### Comparaison de ${nbDevis} devis`, syntheseExecutive ?? ""]
			.filter(Boolean)
			.join("\n"),
	);

	/* ---------- Classement ---------- */

	if (classementFinal?.length) {
		const MEDALS: Record<number, string> = { 1: "🥇", 2: "🥈", 3: "🥉" };
		const lignes = classementFinal
			.map((d) => {
				const medal = MEDALS[d.rang] ?? `${d.rang}.`;
				return `${medal} **${d.devis}** — ${d.note}/10`;
			})
			.join("\n");
		blocks.push(lignes);
	}

	/* ---------- Alertes critiques haute gravité ---------- */

	const alertesHautes = (alertesCritiques ?? []).filter(
		(a) => a.gravite === "haute",
	);

	if (alertesHautes.length) {
		const lignes = alertesHautes
			.map((a) => `- 🚨 **${a.devisConcerne}** — ${a.description}`)
			.join("\n");
		blocks.push(lignes);
	}

	/* ---------- Recommandation ---------- */

	if (recommandationFinale?.devisRecommande) {
		blocks.push(`**Recommandation : ${recommandationFinale.devisRecommande}**`);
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
