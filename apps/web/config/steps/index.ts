import type { StepConfig, StepId } from "@deviscope/shared";
import { commonSteps } from "./common";
import { coreSteps } from "./core";
import { devisSteps } from "./devis";
import { simulationSteps } from "./simulation";

export * from "@deviscope/shared";

export const PROJECT_TREE: Record<StepId, StepConfig> = {
	...coreSteps,
	...commonSteps,
	...devisSteps,
	...simulationSteps,
} as Record<StepId, StepConfig>;
