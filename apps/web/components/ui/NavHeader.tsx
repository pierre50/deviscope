"use client";

import { ChevronLeft, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type React from "react";
import { cn } from "@/lib/utils";
import { Typography } from "./Typography";

interface Tab {
	name: string;
	href: string;
	icon: LucideIcon;
	active: boolean;
}

interface NavHeaderProps {
	title?: React.ReactNode;
	subtitle?: string;
	backHref?: string;
	loading?: boolean;
	actions?: React.ReactNode;
	tabs?: Tab[];
	className?: string;
}

export function NavHeader({
	title,
	subtitle,
	backHref,
	loading = false,
	actions,
	tabs,
	className,
}: NavHeaderProps) {
	return (
		<header
			className={cn(
				"sticky top-0 z-30 w-full border-b bg-white/80 backdrop-blur-md px-4 sm:px-6 pt-4",
				className,
			)}
		>
			<div className="max-w-7xl mx-auto flex items-center justify-between gap-2 mb-4">
				<div className="flex items-center gap-2 sm:gap-4 min-w-0">
					{/* min-w-0 pour éviter que le titre déborde */}
					{backHref && (
						<Link
							href={backHref}
							className="flex-shrink-0 p-2 hover:bg-muted/50 rounded-full transition-colors"
						>
							<ChevronLeft size={20} className="text-muted-foreground" />
						</Link>
					)}

					<div className="min-w-0 flex-1">
						{loading ? (
							<div className="flex flex-col gap-1">
								<div className="h-6 w-48 bg-slate-200 animate-pulse rounded" />
								{subtitle && (
									<div className="h-3 w-24 bg-muted/50 animate-pulse rounded" />
								)}
							</div>
						) : (
							<>
								<Typography variant="h3" truncate>
									{title}
								</Typography>
								{subtitle && (
									<Typography variant="xs" color="muted">
										{subtitle}
									</Typography>
								)}
							</>
						)}
					</div>
				</div>

				{actions && (
					<div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
						{actions}
					</div>
				)}
			</div>

			{tabs && tabs.length > 0 && (
				<nav className="max-w-7xl mx-auto flex gap-1 overflow-x-auto pb-2 -mb-2">
					{/* overflow-x-auto pour les tabs longues */}
					{tabs.map((tab) => (
						<Link
							key={tab.name}
							href={tab.href}
							className={cn(
								"flex items-center gap-2 px-3 sm:px-4 py-2 font-medium border-b-2 transition-all -mb-[1px] flex-shrink-0 whitespace-nowrap",
								tab.active
									? "border-primary text-primary"
									: "border-transparent hover:border-slate-300",
							)}
						>
							<tab.icon size={16} className="hidden sm:block" />
							{tab.name}
						</Link>
					))}
				</nav>
			)}
		</header>
	);
}
