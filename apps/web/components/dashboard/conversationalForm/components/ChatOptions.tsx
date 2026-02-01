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
import { Button } from "@/components/ui/Buttond";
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

export const ChatOptions = ({
	options,
	mode = "single",
	nextStepDefault,
	onSelect,
	onMultipleSelect,
}: ChatOptionsProps) => {
	const [selectedValues, setSelectedValues] = useState<string[]>([]);
	const isMultiple = mode === "multiple";
	const isSmartMode = options.some((opt) => opt.description || opt.iconName);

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
		const selectedLabels = options
			.filter((opt) => selectedValues.includes(opt.value))
			.map((opt) => opt.label)
			.join(", ");

		onMultipleSelect?.(nextStepDefault || null, selectedLabels, selectedValues);
	};

	const getColorClasses = (scheme = "gray", isSelected = false) => {
		if (isSelected) {
			const selectedColors = {
				blue: "border-blue-500 bg-blue-50 text-blue-700",
				purple: "border-purple-500 bg-purple-50 text-purple-700",
				emerald: "border-emerald-500 bg-emerald-50 text-emerald-700",
				orange: "border-orange-500 bg-orange-50 text-orange-700",
				gray: "border-gray-900 bg-gray-50 text-gray-900",
			};
			return selectedColors[scheme as keyof typeof selectedColors];
		}

		const hoverColors = {
			blue: "hover:border-blue-500 hover:bg-blue-50/50 text-blue-600",
			purple: "hover:border-purple-500 hover:bg-purple-50/50 text-purple-600",
			emerald:
				"hover:border-emerald-500 hover:bg-emerald-50/50 text-emerald-600",
			orange: "hover:border-orange-500 hover:bg-orange-50/50 text-orange-600",
			gray: "hover:border-gray-500 hover:bg-gray-50/50 text-gray-600",
		};
		return hoverColors[scheme as keyof typeof hoverColors];
	};

	const renderOptions = () => {
		if (isSmartMode) {
			return (
				<div className="grid grid-cols-1 gap-3 w-full max-w-lg animate-in fade-in slide-in-from-bottom-2 duration-500">
					{options.map((opt) => {
						const Icon = opt.iconName ? iconMap[opt.iconName] : null;
						const isSelected = selectedValues.includes(opt.value);

						return (
							<button
								key={opt.value}
								type="button"
								onClick={() => handleToggle(opt)}
								className={cn(
									"flex items-start gap-4 p-4 text-left border rounded-[var(--radius)] bg-white transition-all duration-200 shadow-sm active:scale-[0.98]",
									getColorClasses(opt.colorScheme, isSelected),
								)}
							>
								<div className="relative">
									{Icon && (
										<div
											className={cn(
												"p-2 rounded-[var(--radius)] shrink-0",
												isSelected ? "bg-white" : "bg-gray-50",
											)}
										>
											<Icon className="h-6 w-6" />
										</div>
									)}
									{isMultiple && isSelected && (
										<div className="absolute -top-1 -right-1 bg-primary rounded-full p-0.5 border-2 border-white">
											<Check className="h-3 w-3 text-white" />
										</div>
									)}
								</div>
								<div className="flex-1">
									<h4 className="font-semibold text-sm text-gray-900 leading-none mb-1">
										{opt.label}
									</h4>
									{opt.description && (
										<p className="text-xs text-gray-500 leading-relaxed">
											{opt.description}
										</p>
									)}
								</div>
							</button>
						);
					})}
				</div>
			);
		}

		return (
			<div className="flex flex-wrap gap-2 animate-in fade-in slide-in-from-bottom-2 duration-500">
				{options.map((opt) => {
					const isSelected = selectedValues.includes(opt.value);
					return (
						<Button
							key={opt.value}
							variant={isSelected ? "default" : "outline"}
							className={cn(
								"rounded-[var(--radius)] shadow-sm transition-all active:scale-95",
								isSelected
									? "bg-primary hover:bg-primary"
									: "bg-white hover:bg-slate-50 border-slate-200",
							)}
							onClick={() => handleToggle(opt)}
						>
							{isMultiple && isSelected && <Check className="mr-2 h-4 w-4" />}
							{opt.label}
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
				<div className="flex justify-end animate-in fade-in zoom-in duration-300">
					<Button
						disabled={selectedValues.length === 0}
						onClick={handleConfirmMultiple}
						className="rounded-full px-8 bg-primary hover:bg-primary text-white shadow-lg"
					>
						Valider la sélection{" "}
						{selectedValues.length > 0 && `(${selectedValues.length})`}
					</Button>
				</div>
			)}
		</div>
	);
};
