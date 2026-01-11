import { autoSteps } from "./auto";
import { coreSteps } from "./core";
import { devisSteps } from "./devis";
import { immoSteps } from "./immo";
import { onboardingSteps } from "./onboarding";
import { travauxSteps } from "./travaux";
import type { StepConfig, StepId } from "./types";

export * from "./types";

export const PROJECT_TREE: Record<StepId, StepConfig> = {
	...coreSteps,
	...onboardingSteps,
	...travauxSteps,
	...immoSteps,
	...devisSteps,
	...autoSteps,
} as Record<StepId, StepConfig>;
