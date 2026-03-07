"use client";

import type { OptionsMode, StepConfigOption, StepId } from "@deviscope/shared";
import {
	Archive,
	ArrowRight,
	Building2,
	Calculator,
	Car,
	Check,
	FileSearch,
	Home,
	Key,
	Laptop,
	Layers,
	MapPin,
	PenTool,
	PlusCircle,
	Sparkles,
	TreePine,
	TrendingUp,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { IconBox } from "@/components/ui/IconBox";
import { Typography } from "@/components/ui/Typography";
import { useProject } from "@/context/project/ProjectProvider";
import { cn } from "@/lib/utils";

interface ChatOptionsProps {
	options: StepConfigOption[];
	mode?: OptionsMode;
	nextStepDefault?: StepId | null;
	onSelect?: (option: StepConfigOption) => void;
	onMultipleSelect?: (
		nextStep: StepId | null,
		label: string,
		value: any,
	) => void;
}

const iconMap = {
	Home,
	Key,
	TrendingUp,
	Building2,
	Calculator,
	FileSearch,
	Layers,
	PenTool,
	Sparkles,
	PlusCircle,
	MapPin,
	Archive,
	ArrowRight,
	Check,
	Car,
	Laptop,
	TreePine,
} as const;

// Filtre les options selon les conditions HAS_*/HAS_NOT_*
function filterOptions(
	options: StepConfigOption[],
	countSimulation: number,
	countQuote: number,
): StepConfigOption[] {
	const conditionMap: Record<string, boolean> = {
		HAS_SIMULATION: countSimulation > 0,
		HAS_NOT_SIMULATION: countSimulation === 0,
		HAS_QUOTE_ANALYSIS: countQuote > 0,
		HAS_NOT_QUOTE_ANALYSIS: countQuote === 0,
	};

	// Déduplique par value — garde la première option dont la condition est remplie
	const seen = new Set<string>();
	return options.filter((opt) => {
		if (seen.has(opt.value)) return false;
		const conditionOk = !opt.condition || conditionMap[opt.condition] === true;
		if (conditionOk) seen.add(opt.value);
		return conditionOk;
	});
}

export const ChatOptions = ({
	options,
	mode = "single",
	nextStepDefault,
	onSelect,
	onMultipleSelect,
}: ChatOptionsProps) => {
	const { analyses } = useProject();
	const [selectedValues, setSelectedValues] = useState<string[]>([]);
	const isMultiple = mode === "multiple";

	const countQuoteAnalysis = analyses.filter(
		(analyse) => analyse.type === "quote_analysis",
	).length;
	const countSimulationAnalysis = analyses.filter(
		(analyse) => analyse.type === "simulation",
	).length;

	const filteredOptions = filterOptions(
		options,
		countSimulationAnalysis,
		countQuoteAnalysis,
	);

	const isSmartMode = filteredOptions.some(
		(opt) => opt.description || opt.iconName,
	);

	const handleToggle = (opt: StepConfigOption) => {
		if (isMultiple) {
			setSelectedValues((prev) =>
				prev.includes(opt.value)
					? prev.filter((v) => v !== opt.value)
					: [...prev, opt.value],
			);
		} else {
			onSelect?.(opt);
		}
	};

	const handleConfirmMultiple = () => {
		const selectedLabels = filteredOptions
			.filter((opt) => selectedValues.includes(opt.value))
			.map((opt) => opt.label)
			.join(", ");
		onMultipleSelect?.(nextStepDefault || null, selectedLabels, selectedValues);
	};

	const renderOptions = () => {
		if (isSmartMode) {
			return (
				<div className="grid grid-cols-1 gap-3 w-full max-w-lg animate-in fade-in slide-in-from-bottom-2 duration-500">
					{filteredOptions.map((opt) => {
						const Icon = opt.iconName ? iconMap[opt.iconName] : null;
						const isSelected = selectedValues.includes(opt.value);

						return (
							<button
								key={opt.value}
								type="button"
								onClick={() => handleToggle(opt)}
								className={cn(
									"flex items-start gap-4 p-4 rounded-(--radius) border transition-all duration-200 bg-white cursor-pointer",
									isSelected
										? "border-primary ring-1 ring-primary/20 bg-primary/[0.02]"
										: "border-slate-200 hover:border-slate-300 hover:bg-slate-50/50",
								)}
							>
								{Icon && (
									<IconBox
										icon={Icon}
										variant={isSelected ? "primary" : "muted"}
										size="md"
									/>
								)}

								<div className="flex flex-col text-left min-w-0 pt-0.5">
									<Typography
										variant="p"
										color={isSelected ? "primary" : "default"}
										bold={isSelected}
									>
										{opt.label}
									</Typography>

									{opt.description && (
										<Typography variant="sm" color="muted">
											{opt.description}
										</Typography>
									)}
								</div>

								{isMultiple && (
									<div
										className={cn(
											"ml-auto h-5 w-5 rounded-full border flex items-center justify-center transition-all",
											isSelected
												? "bg-primary border-primary"
												: "border-slate-200 bg-white",
										)}
									>
										{isSelected && (
											<Check size={12} className="text-white" strokeWidth={3} />
										)}
									</div>
								)}
							</button>
						);
					})}
				</div>
			);
		}

		return (
			<div className="flex flex-wrap gap-2 animate-in fade-in slide-in-from-bottom-2 duration-500">
				{filteredOptions.map((opt) => {
					const isSelected = selectedValues.includes(opt.value);
					return (
						<Button
							key={opt.value}
							variant={isSelected ? "primary" : "outline"}
							shape="pill"
							onClick={() => handleToggle(opt)}
						>
							<Typography
								variant="p"
								color={isSelected ? "white" : "default"}
								bold={isSelected}
							>
								{opt.label}
							</Typography>
						</Button>
					);
				})}
			</div>
		);
	};

	return (
		<div className="flex flex-col gap-4 w-full">
			{renderOptions()}

			{isMultiple && (
				<div className="flex justify-end pt-2">
					<Button
						disabled={selectedValues.length === 0}
						onClick={handleConfirmMultiple}
						shape="pill"
					>
						Valider {selectedValues.length > 0 && `(${selectedValues.length})`}
					</Button>
				</div>
			)}
		</div>
	);
};
