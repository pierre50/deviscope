"use client";

import { ChevronLeft, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type React from "react";
import { cn } from "@/lib/utils";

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
				"sticky top-0 z-30 w-full border-b bg-white/80 backdrop-blur-md px-6 pt-4",
				className,
			)}
		>
			<div className="max-w-7xl mx-auto flex items-center justify-between mb-4">
				<div className="flex items-center gap-4">
					{backHref && (
						<Link
							href={backHref}
							className="p-2 hover:bg-slate-100 rounded-full transition-colors"
						>
							<ChevronLeft size={20} className="text-slate-500" />
						</Link>
					)}

					<div>
						{loading ? (
							<div className="flex flex-col gap-1">
								<div className="h-6 w-48 bg-slate-200 animate-pulse rounded" />
								{subtitle && (
									<div className="h-3 w-24 bg-slate-100 animate-pulse rounded" />
								)}
							</div>
						) : (
							<>
								<div className="text-xl font-bold text-slate-900 leading-tight">
									{title}
								</div>
								{subtitle && (
									<p className="text-[10px] text-slate-400 font-mono uppercase tracking-widest">
										{subtitle}
									</p>
								)}
							</>
						)}
					</div>
				</div>

				{actions && <div className="flex items-center gap-2">{actions}</div>}
			</div>

			{tabs && tabs.length > 0 && (
				<nav className="max-w-7xl mx-auto flex gap-1">
					{tabs.map((tab) => (
						<Link
							key={tab.name}
							href={tab.href}
							className={cn(
								"flex items-center gap-2 px-4 py-2 text-sm font-medium border-b-2 transition-all -mb-[1px]",
								tab.active
									? "border-primary text-primary"
									: "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300",
							)}
						>
							<tab.icon size={18} />
							{tab.name}
						</Link>
					))}
				</nav>
			)}
		</header>
	);
}
