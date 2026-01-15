import type { StepConfig, StepId } from "@/types/steps";
import { autoSteps } from "./auto";
import { coreSteps } from "./core";
import { devisSteps } from "./devis";
import { immoSteps } from "./immo";
import { onboardingSteps } from "./onboarding";
import { travauxSteps } from "./travaux/index";

export * from "@/types/steps";

export const PROJECT_TREE: Record<StepId, StepConfig> = {
	...coreSteps,
	...onboardingSteps,
	...travauxSteps,
	...immoSteps,
	...devisSteps,
	...autoSteps,
} as Record<StepId, StepConfig>;
