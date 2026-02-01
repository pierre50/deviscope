"use client";

import { SUBSCRIPTION_PLANS } from "@deviscope/shared";
import { CreditCard, InfinityIcon, Loader2, Zap } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { SubscriptionPlanCard } from "@/components/pricing/SubscriptionPlanCard";
import { Button } from "@/components/ui/Buttond";
import { Progress } from "@/components/ui/Progress";
import { useProjects } from "@/context/ProjectsContext";
import { useUser } from "@/context/UserContext";
import { apiClient } from "@/lib/api-client";
import { cn } from "@/lib/utils";

export default function PricingSettings() {
	const hasShownToast = useRef(false);
	const { profile, isPro, plan: currentPlan } = useUser();
	const { activeProjects } = useProjects();
	const [loadingId, setLoadingId] = useState<string | null>(null);

	const maxProjects = currentPlan.limits.maxProjects;
	const currentProjectsCount = activeProjects?.length ?? 0;

	const isUnlimited = maxProjects === -1;
	const percentage = isUnlimited
		? 100
		: Math.min((currentProjectsCount / maxProjects) * 100, 100);

	const searchParams = useSearchParams();

	const handleCheckout = async (priceId: string) => {
		setLoadingId(priceId);
		try {
			const { data } = await apiClient.post("/billing/create-checkout", {
				priceId,
				isSubscription: true,
			});
			if (data.url) window.location.href = data.url;
		} catch (error) {
			toast.error("Erreur lors de l'initialisation du paiement");
		} finally {
			setLoadingId(null);
		}
	};

	const handleOpenPortal = async () => {
		setLoadingId("portal");
		try {
			const { data } = await apiClient.post("/billing/create-portal");
			if (data.url) window.location.href = data.url;
		} catch (error) {
			toast.error("Impossible d'ouvrir le portail de facturation");
		} finally {
			setLoadingId(null);
		}
	};

	useEffect(() => {
		if (hasShownToast.current) return;
		if (searchParams.get("success")) {
			toast.success("Compte mis à jour !");
		}
		hasShownToast.current = true;
	}, [searchParams]);

	return (
		<div className="space-y-10">
			{/* 1. RÉCAPITULATIF DU PLAN */}
			<div className="bg-white border border-slate-200 rounded-[var(--radius)] p-8 shadow-sm">
				<div className="flex justify-between items-start mb-6">
					<div>
						<h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
							<Zap className="text-primary fill-primary/10" size={20} />
							Votre abonnement
						</h2>
						<p className="text-sm text-slate-500">
							Vous utilisez actuellement le plan{" "}
							<span className="font-black text-primary uppercase">
								{currentPlan.title}
							</span>
						</p>
					</div>
					{isPro && (
						<div className="bg-primary text-primary-foreground text-[10px] font-black px-3 py-1 rounded-full shadow-lg shadow-primary/20 uppercase tracking-widest">
							Membre Pro
						</div>
					)}
				</div>

				<div className="space-y-6">
					<div className="space-y-3">
						<div className="flex justify-between items-end">
							<div className="flex items-baseline gap-2">
								<span className="text-4xl font-black text-slate-900">
									{isUnlimited ? (
										<InfinityIcon className="h-8 w-8 inline-block" />
									) : (
										currentProjectsCount
									)}
								</span>
								<span className="text-slate-400 font-bold text-xs uppercase tracking-wider">
									{isUnlimited
										? "Projets créés (Illimité)"
										: `/ ${maxProjects} projets utilisés`}
								</span>
							</div>
							{!isUnlimited && (
								<span
									className={cn(
										"text-xs font-bold",
										percentage > 80 ? "text-amber-500" : "text-slate-400",
									)}
								>
									{Math.round(percentage)}%
								</span>
							)}
						</div>

						{!isUnlimited && (
							<Progress
								value={percentage}
								className="h-2.5 bg-slate-100 rounded-full overflow-hidden"
								// Note: Assure-toi que ton composant Progress utilise l'arrondi global
							/>
						)}

						<p className="text-[11px] text-slate-500 flex items-center gap-1.5 font-medium italic">
							{isPro ? (
								<>
									🚀 Vous profitez de toutes les fonctionnalités sans limites.
								</>
							) : (
								<>💡 Passez au plan Pro pour créer des projets en illimité.</>
							)}
						</p>
					</div>
				</div>
			</div>

			{/* 2. PLANS DISPONIBLES (Affiché uniquement si pas Pro) */}
			{!isPro && (
				<div className="space-y-6">
					<h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-4">
						Améliorer votre compte
					</h3>
					<div className="grid grid-cols-1 gap-6">
						{SUBSCRIPTION_PLANS.map((plan) => (
							<SubscriptionPlanCard
								key={plan.id}
								{...plan}
								buttonText={`Passer à l'offre ${plan.title}`}
								isLoading={loadingId === plan.stripePriceId}
								onAction={() => handleCheckout(plan.stripePriceId)}
							/>
						))}
					</div>
				</div>
			)}

			{/* 3. SECTION GESTION STRIPE */}
			{profile?.stripeCustomerId && (
				<div className="flex flex-col sm:flex-row items-center justify-between p-6 border-2 border-dashed border-slate-200 rounded-[var(--radius)] bg-slate-50/50 gap-4">
					<div className="flex items-center gap-4">
						<div className="p-3 bg-white rounded-[var(--radius)] border border-slate-200 text-slate-400 shadow-sm">
							<CreditCard size={24} />
						</div>
						<div>
							<p className="text-sm font-black text-slate-900 uppercase tracking-tight">
								Facturation & Portail
							</p>
							<p className="text-xs text-slate-500">
								Téléchargez vos factures et modifiez votre moyen de paiement.
							</p>
						</div>
					</div>
					<Button
						onClick={handleOpenPortal}
						variant="outline"
						disabled={!!loadingId}
						className="font-bold bg-white border-slate-200 rounded-[var(--radius)] hover:bg-slate-50"
					>
						{loadingId === "portal" ? (
							<Loader2 className="animate-spin" />
						) : (
							"Gérer sur Stripe"
						)}
					</Button>
				</div>
			)}
		</div>
	);
}
