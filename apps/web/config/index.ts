import type { StepConfig, StepId } from "@deviscope/shared";
import { commonSteps } from "./common";
import { coreSteps } from "./core";

export const PROJECT_TREE: Record<StepId, StepConfig> = {
	...coreSteps,
	...commonSteps,
} as Record<StepId, StepConfig>;
