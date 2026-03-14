"use client";

import type {
	Message,
	Project,
	ProjectAnalysis,
	ProjectFile,
	ProjectJob,
	ProjectJobResult,
} from "@deviscope/shared";
import type React from "react";
import { createContext } from "react";

export type ProjectContextType = {
	project: Project | null;
	isSimulating?: boolean;
	isComparisonRunning?: boolean;
	isWaiting?: boolean;
	jobs: ProjectJob[];
	simulationJob?: ProjectJob | null;
	files: ProjectFile[];
	analyses: ProjectAnalysis[];
	backMessages: Message[];
	completedResult: ProjectJobResult | null;
	setProject: React.Dispatch<React.SetStateAction<Project | null>>;
	setJobs: React.Dispatch<React.SetStateAction<ProjectJob[]>>;
	setFiles: React.Dispatch<React.SetStateAction<ProjectFile[]>>;
	setAnalyses: React.Dispatch<React.SetStateAction<ProjectAnalysis[]>>;
	setBackMessages: React.Dispatch<React.SetStateAction<Message[]>>;
	setCompletedResult: React.Dispatch<
		React.SetStateAction<ProjectJobResult | null>
	>;
	loading: boolean;
	canCreateAnalysis: boolean;
	refreshProject: () => Promise<void>;
	refreshJobs: () => Promise<void>;
	refreshFiles: () => Promise<void>;
	refreshAnalyses: () => Promise<void>;
	refreshMessages: () => Promise<void>;
	resetJobs: () => Promise<void>;
	isUpdating?: boolean;
	isDeleting?: boolean;
	updateProject: (payload: Partial<Project>) => Promise<Project>;
	deleteProject: () => Promise<void>;
	deleteFile: (fileId: string) => Promise<true | undefined>;
	createMessage: (message: Partial<Message>) => Promise<Message | undefined>;
	updateMessage: (
		messageId: string,
		patch: { content?: string; metadata?: Message["metadata"] },
	) => Promise<Message | undefined>;
	deleteMessage: (messageId: string) => Promise<void>;
	submitFeedback: (analysisId: string, rating: 0 | 1) => Promise<void>;
};

export const ProjectContext = createContext<ProjectContextType | undefined>(
	undefined,
);

export const fallbackProjectContext: ProjectContextType = {
	project: null,
	isSimulating: false,
	isComparisonRunning: false,
	isWaiting: false,
	jobs: [],
	simulationJob: null,
	files: [],
	analyses: [],
	backMessages: [],
	completedResult: null,
	setProject: () => {},
	setJobs: () => {},
	setFiles: () => {},
	setAnalyses: () => {},
	setBackMessages: () => {},
	setCompletedResult: () => {},
	loading: false,
	canCreateAnalysis: true,
	refreshProject: async () => {},
	refreshJobs: async () => {},
	refreshFiles: async () => {},
	refreshAnalyses: async () => {},
	refreshMessages: async () => {},
	resetJobs: async () => {},
	isUpdating: false,
	isDeleting: false,
	updateProject: async () => {
		throw new Error("ProjectProvider not found");
	},
	deleteFile: async () => undefined,
	deleteProject: async () => {},
	createMessage: async () => undefined,
	updateMessage: async () => undefined,
	deleteMessage: async () => {},
	submitFeedback: async () => {},
};
