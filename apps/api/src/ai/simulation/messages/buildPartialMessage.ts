import type { AIContext, Message } from "@deviscope/shared";
import type { FastifyInstance } from "fastify";
import { newMessage } from "@/ai/helpers/message";
import type { AnalyzeProjectResult } from "../openai/analyzeProjectContext";
import {
	isWorkType,
	WORKTYPES_FR,
	type WorkType,
} from "../../helpers/getWorkTypes";

const COMPLEXITY_FR = {
	simple: "simple",
	moyenne: "de complexité moyenne",
	complexe: "techniquement complexe",
} as const;

export async function buildPartialMessage(
	visualAnalysis: AnalyzeProjectResult,
	context: AIContext,
	fastify: FastifyInstance,
): Promise<Message> {
	const {
		classification,
		technicalObservations,
		estimatedWorkDuration,
		notVisibleButCritical,
	} = visualAnalysis;

	const { activeGroupId, projectId } = context;

	const blocks: string[] = [];

	/* ---------- Intro + WorkTypes ---------- */

	type WorkTypeItem = {
		workType: string;
		confidence: number;
		pourcentage: number;
	};
	const topWorkTypes = (classification?.activeWorkTypes ?? [])
		.sort((a: WorkTypeItem, b: WorkTypeItem) => b.pourcentage - a.pourcentage)
		.slice(0, 3)
		.map((wt: WorkTypeItem) =>
			isWorkType(wt.workType)
				? WORKTYPES_FR[wt.workType as WorkType]
				: wt.workType.replace(/_/g, " "),
		);

	const surface = technicalObservations?.dimensionsEstimated?.surface;
	const height = technicalObservations?.dimensionsEstimated?.height;
	const dims = [surface, height && `hauteur ${height}`]
		.filter(Boolean)
		.join(", ");

	if (classification?.intent === "REPARATION") {
		const domaines = topWorkTypes.length
			? ` en **${topWorkTypes.join(", ")}**`
			: "";
		blocks.push(
			`Votre demande d'intervention ponctuelle${domaines} a bien été identifiée.${dims ? ` Surface concernée : ${dims}.` : ""}`,
		);
	} else {
		const sizeMap: Record<string, string> = {
			PETIT: "de petite envergure",
			MOYEN: "",
			GROS: "d'envergure",
		};
		const size = sizeMap[classification?.estimatedSize ?? "MOYEN"] ?? "";
		const domaines = topWorkTypes.length
			? `portant sur **${topWorkTypes.join(", ")}**`
			: "";
		blocks.push(
			[
				`Votre projet${size ? ` ${size}` : ""} a été analysé`,
				domaines,
				dims ? `sur une surface de ${dims}` : "",
			]
				.filter(Boolean)
				.join(", ") + ".",
		);
	}

	/* ---------- État + Matériaux + Défauts ---------- */

	const stateParts: string[] = [];

	if (technicalObservations?.currentState) {
		stateParts.push(technicalObservations.currentState);
	}

	if (technicalObservations?.materials?.length) {
		stateParts.push(
			`Les matériaux identifiés sont : ${technicalObservations.materials.join(", ")}.`,
		);
	}

	if (technicalObservations?.defectsVisible?.length) {
		stateParts.push(
			`Défauts visibles relevés : ${technicalObservations.defectsVisible.join(", ")}.`,
		);
	}

	if (stateParts.length) {
		blocks.push(stateParts.join(" "));
	}

	/* ---------- Complexité + Contraintes + Durée ---------- */

	const techParts: string[] = [];
	const complexity = technicalObservations?.workComplexity;

	if (complexity) {
		techParts.push(
			`Le chantier est ${COMPLEXITY_FR[complexity as keyof typeof COMPLEXITY_FR] ?? complexity}`,
		);
	}

	if (estimatedWorkDuration) {
		techParts.push(`avec une durée estimée de **${estimatedWorkDuration}**`);
	}

	if (technicalObservations?.accessConstraints?.length) {
		techParts.push(
			`sous contraintes d'accès (${technicalObservations.accessConstraints.join(", ")})`,
		);
	}

	if (techParts.length) {
		blocks.push(techParts.join(", ") + ".");
	}

	/* ---------- Standing + Urgence ---------- */

	const contextParts: string[] = [];

	if (classification?.standing === "LUXE") {
		contextParts.push("Des prestations **haut de gamme** ont été détectées");
	}

	if (classification?.isEmergency) {
		contextParts.push(
			"une **intervention urgente** est requise — les tarifs majorés s'appliquent",
		);
	}

	if (contextParts.length) {
		blocks.push(contextParts.join(" et ") + ".");
	}

	/* ---------- Points de vigilance ---------- */

	if (notVisibleButCritical?.length) {
		const items = notVisibleButCritical
			.slice(0, 3)
			.map((p: string) => `- ${p}`)
			.join("\n");
		blocks.push(`**Points de vigilance :**\n${items}`);
	}

	/* ---------- Conclusion ---------- */

	blocks.push("*Construction de l'estimation détaillée en cours...*");

	const content = blocks.join("\n\n");

	return await newMessage(
		projectId,
		{ groupId: activeGroupId, content },
		fastify,
	);
}
