import type { FastifyInstance } from "fastify";
import { ProjectAnalysisService } from "./project.analysis.service";
import { ProjectCoreService } from "./project.core.service";
import { ProjectFilesService } from "./project.files.service";
import { ProjectJobsService } from "./project.jobs.service";
import { ProjectMessagesService } from "./project.messages.service";

export class ProjectService {
	readonly core: ProjectCoreService;
	readonly files: ProjectFilesService;
	readonly jobs: ProjectJobsService;
	readonly analysis: ProjectAnalysisService;
	readonly messages: ProjectMessagesService;

	constructor(fastify: FastifyInstance) {
		this.core = new ProjectCoreService(fastify);
		this.files = new ProjectFilesService(fastify);
		this.jobs = new ProjectJobsService(fastify);
		this.analysis = new ProjectAnalysisService(fastify);
		this.messages = new ProjectMessagesService(fastify);
	}
}

export { ProjectAnalysisService } from "./project.analysis.service";
export { ProjectCoreService } from "./project.core.service";
export { ProjectFilesService } from "./project.files.service";
export { ProjectJobsService } from "./project.jobs.service";
export { ProjectMessagesService } from "./project.messages.service";
