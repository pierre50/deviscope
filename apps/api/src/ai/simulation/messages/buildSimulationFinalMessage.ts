import type {
	AIContext,
	Message,
	ProjectAnalysis,
	SimulationAnalysis,
} from "@deviscope/shared";
import type { FastifyInstance } from "fastify";
import { newMessage } from "@/ai/helpers/message";

const formatCurrency = (value?: number) =>
	typeof value === "number"
		? new Intl.NumberFormat("fr-FR", {
				style: "currency",
				currency: "EUR",
			}).format(value)
		: null;

export async function buildSimulationFinalMessage(
	analysis: ProjectAnalysis<SimulationAnalysis.Data>,
	context: AIContext,
	fastify: FastifyInstance,
): Promise<Message> {
	const simulationResult = analysis.data;
	const { entete, chiffrage, metreEstime, conseilsTechniques, fiabilite } =
		simulationResult || {};

	const { activeGroupId, projectId } = context;

	const blocks: string[] = [];

	/* ---------- Titre + Synthèse ---------- */

	const metier = entete?.titreMetier || "Expertise Technique";
	const synthese = entete?.syntheseProjet || "";
	const lieu = entete?.localisationStylisee || "";

	blocks.push(
		[
			`### ${entete?.titre ? `${entete.titre} — ` : ""}${metier}`,
			[synthese, lieu].filter(Boolean).join(" · "),
		]
			.filter(Boolean)
			.join("\n"),
	);

	/* ---------- Budget ---------- */

	const total = formatCurrency(chiffrage?.totalTtcProbable);
	const min = formatCurrency(chiffrage?.fourchetteEstimation?.min);
	const max = formatCurrency(chiffrage?.fourchetteEstimation?.max);

	const budgetLine =
		min && max
			? `Entre **${min}** et **${max}** TTC`
			: total
				? `**${total}** TTC`
				: "Non chiffré";

	const tva =
		chiffrage?.tauxTva != null ? ` (TVA ${chiffrage.tauxTva * 100}%)` : "";

	blocks.push(`**Estimation budgétaire :** ${budgetLine}${tva}`);

	/* ---------- Métrés ---------- */

	const surfaces = metreEstime?.items?.filter(
		(i: any) =>
			i.label?.toLowerCase().includes("surface") ||
			i.label?.toLowerCase().includes("linéaire") ||
			i.label?.toLowerCase().includes("quantité"),
	);

	if (surfaces?.length) {
		const lignes = surfaces
			.map(
				(i: any) =>
					`- **${i.label} :** ${i.valeur}${i.precision ? ` *(${i.precision})*` : ""}`,
			)
			.join("\n");
		blocks.push(`**Métrés estimés**\n${lignes}`);
	}

	/* ---------- Fiabilité ---------- */

	if (fiabilite?.niveauRisque) {
		const niveaux: Record<string, string> = {
			STABLE: "✅ Estimation stable",
			INCERTAIN: "⚠️ Estimation incertaine",
			RISQUÉ: "🚨 Estimation risquée",
		};
		const label = niveaux[fiabilite.niveauRisque];
		const facteurs = fiabilite.facteursLimitants?.slice(0, 2).join(", ");
		blocks.push(`${label}${facteurs ? ` — ${facteurs}` : ""}.`);
	}

	/* ---------- Conseil ---------- */

	const conseil = conseilsTechniques?.[0];
	if (conseil) {
		blocks.push(`> **Conseil :** ${conseil}`);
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
