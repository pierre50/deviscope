"use client";

import type {
	Project,
	ProjectAnalysis,
	ProjectFile,
	ProjectJob,
} from "@deviscope/shared";
import type React from "react";
import { createContext } from "react";

export type ProjectContextType = {
	project: Project | null;
	isAnalyzing?: boolean;
	jobs: ProjectJob[];
	analyzeJob?: ProjectJob | null;
	files: ProjectFile[];
	analyses: ProjectAnalysis[];
	setProject: React.Dispatch<React.SetStateAction<Project | null>>;
	setJobs: React.Dispatch<React.SetStateAction<ProjectJob[]>>;
	setFiles: React.Dispatch<React.SetStateAction<ProjectFile[]>>;
	setAnalyses: React.Dispatch<React.SetStateAction<ProjectAnalysis[]>>;
	loading: boolean;
	refreshProject: () => Promise<void>;
	refreshJobs: () => Promise<void>;
	refreshFiles: () => Promise<void>;
	refreshAnalyses: () => Promise<void>;
	isUpdating?: boolean;
	updateProject: (payload: Partial<Project>) => Promise<Project>;
};

export const ProjectContext = createContext<ProjectContextType | undefined>(
	undefined,
);

export const fallbackProjectContext: ProjectContextType = {
	project: null,
	isAnalyzing: false,
	jobs: [],
	analyzeJob: null,
	files: [],
	analyses: [],
	setProject: () => {},
	setJobs: () => {},
	setFiles: () => {},
	setAnalyses: () => {},
	loading: false,
	refreshProject: async () => {},
	refreshJobs: async () => {},
	refreshFiles: async () => {},
	refreshAnalyses: async () => {},
	isUpdating: false,
	updateProject: async () => {
		throw new Error("ProjectProvider not found");
	},
};
