"use client";

import type {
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
	isAnalyzing?: boolean;
	isWaiting?: boolean;
	jobs: ProjectJob[];
	analyzeJob?: ProjectJob | null;
	files: ProjectFile[];
	analyses: ProjectAnalysis[];
	completedResult: ProjectJobResult | null;
	setProject: React.Dispatch<React.SetStateAction<Project | null>>;
	setJobs: React.Dispatch<React.SetStateAction<ProjectJob[]>>;
	setFiles: React.Dispatch<React.SetStateAction<ProjectFile[]>>;
	setAnalyses: React.Dispatch<React.SetStateAction<ProjectAnalysis[]>>;
	setCompletedResult: React.Dispatch<
		React.SetStateAction<ProjectJobResult | null>
	>;
	loading: boolean;
	canCreateAnalysis: boolean;
	refreshProject: () => Promise<void>;
	refreshJobs: () => Promise<void>;
	refreshFiles: () => Promise<void>;
	refreshAnalyses: () => Promise<void>;
	resetJobs: () => Promise<void>;
	isUpdating?: boolean;
	isDeleting?: boolean;
	updateProject: (payload: Partial<Project>) => Promise<Project>;
	deleteProject: () => Promise<void>;
	deleteFile: (fileId: string) => Promise<true | undefined>;
};

export const ProjectContext = createContext<ProjectContextType | undefined>(
	undefined,
);

export const fallbackProjectContext: ProjectContextType = {
	project: null,
	isAnalyzing: false,
	isWaiting: false,
	jobs: [],
	analyzeJob: null,
	files: [],
	analyses: [],
	completedResult: null,
	setProject: () => {},
	setJobs: () => {},
	setFiles: () => {},
	setAnalyses: () => {},
	setCompletedResult: () => {},
	loading: false,
	canCreateAnalysis: true,
	refreshProject: async () => {},
	refreshJobs: async () => {},
	refreshFiles: async () => {},
	refreshAnalyses: async () => {},
	resetJobs: async () => {},
	isUpdating: false,
	isDeleting: false,

	updateProject: async () => {
		throw new Error("ProjectProvider not found");
	},
	deleteFile: async () => {
		return undefined;
	},
	deleteProject: async () => {
		return undefined;
	},
};
