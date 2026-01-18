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
        <div className="mx-3 mt-4 p-4 rounded-xl border border-slate-200 bg-white shadow-sm group-data-[state=collapsed]:hidden">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <Zap className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                    <span className="text-[11px] font-bold tracking-tight uppercase text-slate-500">
                        Consommation
                    </span>
                </div>
                {isPro && (
                    <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-medium border border-slate-200">
                        PRO
                    </span>
                )}
            </div>

            <div className="space-y-2">
                <div className="flex items-baseline justify-between">
                    <span className="text-xl font-semibold text-slate-900">{credits}</span>
                    <span className="text-[10px] text-slate-400 font-medium">sur {maxCredits} unités</span>
                </div>

                <Progress 
                    value={percentage} 
                    className="h-1 bg-slate-100" 
                />

                <Link
                    href="/settings/pricing"
                    className="flex items-center justify-center gap-2 w-full py-2 mt-2 text-[11px] font-semibold text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-all shadow-sm"
                >
                    <PlusCircle className="h-3 w-3" />
                    Mettre à niveau
                </Link>
            </div>
        </div>
    );
}