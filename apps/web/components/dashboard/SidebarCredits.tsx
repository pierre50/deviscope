"use client";

import { PlusCircle, Zap } from "lucide-react";
import Link from "next/link";
import { useUser } from "@/context/UserContext";
import { Progress } from "../ui/Progress";

export function SidebarCredits() {
	const { profile, loading } = useUser();

	if (loading || !profile) return null;

	const credits = profile.creditsBalance || 0;
	const isPro = profile.planType === "pro";
	const maxCredits = isPro ? 500 : 10;
	const percentage = Math.min((credits / maxCredits) * 100, 100);

	return (
		<div className="mx-4 mb-4 p-4 rounded-xl bg-slate-900 text-white shadow-lg group-data-[state=collapsed]:hidden">
			<div className="flex items-center justify-between mb-3">
				<div className="flex items-center gap-2">
					<div className="p-1.5 bg-blue-600 rounded-lg">
						<Zap className="h-3.5 w-3.5 fill-white" />
					</div>
					<span className="text-xs font-semibold tracking-wide uppercase text-slate-400">
						Crédits
					</span>
				</div>
				{isPro && (
					<span className="text-[10px] bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full border border-blue-500/30">
						PRO
					</span>
				)}
			</div>

			<div className="space-y-3">
				<div className="flex items-baseline justify-between">
					<span className="text-2xl font-bold">{credits}</span>
					<span className="text-xs text-slate-400">/ {maxCredits}</span>
				</div>

				<Progress value={percentage} className="h-1.5 bg-slate-800" />

				<Link
					href="/settings/pricing"
					className="flex items-center justify-center gap-2 w-full py-2 mt-2 text-xs font-bold bg-white text-black rounded-lg hover:bg-slate-200 transition-colors"
				>
					<PlusCircle className="h-3.5 w-3.5" />
					Recharger
				</Link>
			</div>
		</div>
	);
}
