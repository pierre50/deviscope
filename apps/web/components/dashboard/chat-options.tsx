"use client";

import { Building2, Home, Key, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { StepConfigOption, StepId } from "@/config/steps";
import { cn } from "@/lib/utils";

interface ChatOptionsProps {
	options: StepConfigOption[];
	onSelect: (nextStep: StepId, label: string, value: string) => void;
}

const iconMap = {
	Home,
	Key,
	TrendingUp,
	Building2,
} as const;

export const ChatOptions = ({ options, onSelect }: ChatOptionsProps) => {
	const isSmartMode = options.some((opt) => opt.description || opt.iconName);

	const getColorClasses = (scheme = "gray") => {
		const colors = {
			blue: "hover:border-blue-500 hover:bg-blue-50/50 text-blue-600",
			purple: "hover:border-purple-500 hover:bg-purple-50/50 text-purple-600",
			emerald:
				"hover:border-emerald-500 hover:bg-emerald-50/50 text-emerald-600",
			orange: "hover:border-orange-500 hover:bg-orange-50/50 text-orange-600",
			gray: "hover:border-gray-500 hover:bg-gray-50/50 text-gray-600",
		};
		return colors[scheme as keyof typeof colors];
	};

	if (isSmartMode) {
		return (
			<div className="grid grid-cols-1 gap-3 w-full max-w-lg animate-in fade-in slide-in-from-bottom-2 duration-500">
				{options.map((opt) => {
					const Icon = opt.iconName ? iconMap[opt.iconName] : null;

					return (
						<button
							key={opt.value}
							type="button"
							onClick={() => onSelect(opt.nextStep, opt.label, opt.value)}
							className={cn(
								"flex items-start gap-4 p-4 text-left border rounded-2xl bg-white transition-all duration-200 shadow-sm active:scale-[0.98]",
								getColorClasses(opt.colorScheme),
							)}
						>
							{Icon && (
								<div className="p-2 bg-gray-50 rounded-xl shrink-0">
									<Icon className="h-6 w-6" />
								</div>
							)}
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
			{options.map((opt) => (
				<Button
					key={opt.value}
					variant="outline"
					className="bg-white hover:bg-slate-50 border-slate-200 rounded-xl shadow-sm transition-all active:scale-95"
					onClick={() => onSelect(opt.nextStep, opt.label, opt.value)}
				>
					{opt.label}
				</Button>
			))}
		</div>
	);
};
