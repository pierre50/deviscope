import type {
	ChatState,
	ProjectAnalysis,
	ProjectAnalysisType,
	ProjectCategory,
} from "@deviscope/shared";
import Bull from "bull";
import type { FastifyInstance } from "fastify";

export interface AnalyzeJobData {
	projectId: string;
	userId: string;
	chatState: ChatState;
	currentStep: string;
	type: ProjectAnalysisType;
	category: ProjectCategory;
}

export interface JobResult {
	jobId: string;
	status: string;
	progress: number;
	createdAt?: Date;
	completedAt?: Date;
	error?: any;
	result?: any;
}

let fastifyInstance: FastifyInstance;
let analyzeQueue: Bull.Queue<AnalyzeJobData>;

export function initializeQueue(fastify: FastifyInstance) {
	fastifyInstance = fastify;
	analyzeQueue = new Bull<AnalyzeJobData>(
		"project-analyze",
		fastify.config.REDIS_URL,
	);

	fastify.log.info("Queue initialized");
}

export async function enqueueAnalysis(
	data: Omit<AnalyzeJobData, "dbJobId">,
): Promise<string> {
	if (!analyzeQueue) throw new Error("Queue not initialized");

	const job = await analyzeQueue.add(data, {
		attempts: 3,
		backoff: { type: "exponential", delay: 2000 },
		removeOnComplete: false,
		removeOnFail: false,
	});

	return job.id.toString();
}

export async function getJobStatus(jobId: string): Promise<JobResult> {
	try {
		const job = await analyzeQueue.getJob(Number(jobId));

		if (job) {
			const statusKey = job.data.currentStep || "START";
			return {
				jobId: job.id.toString(),
				status: statusKey as any,
				progress: job.progress(),
				result: job.returnvalue,
			};
		}

		const { data: record, error } = await fastifyInstance.supabase
			.from("project_jobs")
			.select("*")
			.eq("job_id", jobId)
			.single();

		if (error) {
			fastifyInstance.log.error({ error }, `Supabase error for job ${jobId}:`);
			throw new Error(`Job ${jobId} not found: ${error.message}`);
		}

		if (!record) {
			throw new Error(`Job ${jobId} not found in database`);
		}

		return {
			jobId,
			progress: record.data.progress,
			status: record.data.status,
			result: record.data.result,
		};
	} catch (err) {
		fastifyInstance.log.error({ err }, `getJobStatus error:`);
		throw err;
	}
}

export async function waitForJob(
	jobId: string,
	timeoutMs = 60000,
): Promise<ProjectAnalysis> {
	if (!analyzeQueue) throw new Error("Queue not initialized");

	const job = await analyzeQueue.getJob(jobId);
	if (!job) throw new Error(`Job ${jobId} not found`);

	return new Promise<ProjectAnalysis>((resolve, reject) => {
		const timeout = setTimeout(() => {
			reject(new Error(`Job ${jobId} timeout`));
		}, timeoutMs);

		const checkStatus = async () => {
			const state = await job.getState();

			if (state === "completed") {
				clearTimeout(timeout);
				resolve(job.returnvalue);
			} else if (state === "failed") {
				clearTimeout(timeout);
				reject(new Error(`Job ${jobId} failed: ${job.failedReason}`));
			} else {
				setTimeout(checkStatus, 500);
			}
		};

		checkStatus();
	});
}

export async function cleanupOldJobs(daysOld = 7) {
	if (!analyzeQueue) throw new Error("Queue not initialized");

	const completed = await analyzeQueue.clean(
		daysOld * 24 * 60 * 1000,
		"completed",
	);
	const failed = await analyzeQueue.clean(daysOld * 24 * 60 * 1000, "failed");

	await fastifyInstance.supabase
		.from("project_jobs")
		.delete()
		.lt("processed_at", new Date(Date.now() - daysOld * 24 * 60 * 1000))
		.not("processed_at", "is", null);

	console.log(`✅ Cleaned ${completed.length + failed.length} old jobs`);
}

export function getQueue(): Bull.Queue<AnalyzeJobData> {
	if (!analyzeQueue) throw new Error("Queue not initialized");
	return analyzeQueue;
}

export function getFastify(): FastifyInstance {
	if (!fastifyInstance) throw new Error("Fastify not initialized");
	return fastifyInstance;
}
