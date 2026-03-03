import type {
	ChatState,
	ProjectAnalysisType,
	ProjectCategory,
	ProjectJob,
} from "@deviscope/shared";
import type { FastifyInstance } from "fastify";
import { enqueueAnalysis } from "@/services/jobs/jobQueue";
import { mapToCamel } from "@/utils/mapping";
import { verifyProjectOwnership } from "./helpers";

export class ProjectJobsService {
	constructor(protected fastify: FastifyInstance) {}

	async getActiveJobs(
		projectId: string,
		userId: string,
	): Promise<ProjectJob[]> {
		await verifyProjectOwnership(projectId, userId, null, this.fastify);

		const { data, error } = await this.fastify.supabase
			.from("project_jobs")
			.select("*")
			.eq("project_id", projectId)
			.is("processed_at", null)
			.order("created_at", { ascending: false });

		if (error) throw error;
		return mapToCamel<ProjectJob[]>(data);
	}

	async analyzeViaQueue(
		id: string,
		userId: string,
		context: {
			chatState: ChatState;
			type: ProjectAnalysisType;
			category: ProjectCategory;
		},
	) {
		await verifyProjectOwnership(id, userId, null, this.fastify);

		const { error: errorPricing } = await this.fastify.supabase.rpc(
			"decrement_analyses",
			{ user_id: userId },
		);

		if (errorPricing) throw new Error("Impossible de décrémenter les analyses");

		const { data: profile, error: profileError } = await this.fastify.supabase
			.from("profiles")
			.select("analyses_remaining")
			.eq("id", userId)
			.single();

		if (profileError || !profile)
			throw new Error("Impossible de récupérer le compteur");

		const job = await enqueueAnalysis({
			projectId: id,
			userId,
			chatState: context.chatState,
			type: context.type,
			category: context.category,
			currentStep: "START",
		});

		const { data: jobRecord, error } = await this.fastify.supabase
			.from("project_jobs")
			.insert({
				project_id: id,
				type: context.type,
				status: "START",
				progress: 0,
				job_id: job,
			})
			.select()
			.single();

		if (error || !jobRecord)
			throw new Error("Impossible de créer le job en DB");

		return {
			job: mapToCamel<ProjectJob>(jobRecord),
			analysesRemaining: profile.analyses_remaining,
		};
	}

	async countAnalysesByProjectId(
		projectId: string,
		options: { excludeTypes: string[] },
	): Promise<number> {
		const { count, error } = await this.fastify.supabase
			.from("project_analyses")
			.select("*", { count: "exact", head: true })
			.eq("project_id", projectId)
			.not("type", "in", `(${options.excludeTypes.join(",")})`);

		if (error) throw error;
		return count || 0;
	}
}
