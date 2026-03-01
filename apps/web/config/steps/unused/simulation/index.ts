import type { StepConfig } from "@deviscope/shared";
import { autoSteps } from "./auto";
import { habitatSteps } from "./habitat";

export const simulationSteps: Partial<Record<string, StepConfig>> = {
	...autoSteps,
	...habitatSteps,
};
