"use client";

import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface DataPointProps {
	icon: LucideIcon;
	label: string;
	value?: string | number | null;
	className?: string;
}

/**
 * DataPoint : Affiche une information extraite avec icône, label et valeur.
 * Utilisé pour les métadonnées de projet, d'entreprise ou de devis.
 */
export function DataPoint({
	icon: Icon,
	label,
	value,
	className,
}: DataPointProps) {
	// On ne rend rien si la valeur est absente ou vide
	if (value === undefined || value === null || value === "") return null;

	return (
		<div
			className={cn("flex items-center gap-3 group transition-all", className)}
		>
			{/* Conteneur d'icône aux couleurs de ta marque (Primary) */}
			<div className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-primary/5 rounded-[var(--radius)] border border-primary/10 group-hover:bg-primary/10 group-hover:border-primary/20 transition-colors">
				<Icon className="h-4 w-4 text-primary/80" />
			</div>

			<div className="min-w-0 flex flex-col">
				{/* Label : Petit, noir, espacé pour le côté "Expertise" */}
				<span className="text-[9px] text-slate-400 font-black uppercase tracking-widest leading-none mb-1">
					{label}
				</span>

				{/* Valeur : Gras et lisible */}
				<span className="text-xs text-slate-800 font-black truncate tracking-tight">
					{value}
				</span>
			</div>
		</div>
	);
}
