"use client";

import { CreditCard, Loader2, Sparkles, Zap } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { CreditPackCard } from "@/components/pricing/CreditPackCard";
import { SubscriptionPlanCard } from "@/components/pricing/SubscriptionPlanCard";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/Progress";
import { CREDIT_PACKS, SUBSCRIPTION_PLANS } from "@/constants/pricing";
import { useUser } from "@/context/UserContext";
import { apiClient } from "@/lib/api-client";

export default function PricingSettings() {
	const hasShownToast = useRef(false);
	const { profile } = useUser();
	const [loadingId, setLoadingId] = useState<string | null>(null);

	const QUOTAS = { free: 50, pro: 500, enterprise: 5000 };
	const maxCredits = profile?.planType
		? QUOTAS[profile.planType as keyof typeof QUOTAS]
		: 50;
	const currentCredits = profile?.creditsBalance ?? 0;

	const percentage = (currentCredits / maxCredits) * 100;
	const isPro = profile?.planType === "pro";

	const searchParams = useSearchParams();

	const handleCheckout = async (
		priceId: string,
		isSubscription: boolean,
		creditsAmount?: number,
	) => {
		setLoadingId(priceId);
		try {
			const { data } = await apiClient.post("/billing/create-checkout", {
				priceId,
				isSubscription,
				creditsAmount,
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
		const success = searchParams.get("success");
		if (success) {
			toast.success("Compte mis à jour !");
		}
		hasShownToast.current = true;
	}, [searchParams]);

	return (
		<div className="space-y-10">
			{/* 1. RÉCAPITULATIF DES CRÉDITS */}
			<div className="bg-white border border-slate-200 rounded-md p-8 shadow-sm">
				<div className="flex justify-between items-start mb-6">
					<div>
						<h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
							<Sparkles className="text-primary" size={20} />
							Crédits d'analyse
						</h2>
						<p className="text-sm text-slate-500">
							Plan actuel :{" "}
							<span className="font-bold text-primary uppercase">
								{profile?.planType || "gratuit"}
							</span>
						</p>
					</div>
					{isPro && (
						<div className="bg-primary/10 text-primary text-[10px] font-bold px-3 py-1 rounded-full border border-primary/20">
							PRO
						</div>
					)}
				</div>

				<div className="space-y-4">
					<div className="flex justify-between items-end">
						<div className="flex items-baseline gap-2">
							<span className="text-4xl font-black text-slate-900">
								{currentCredits}
							</span>
							<span className="text-slate-400 font-bold text-xs uppercase tracking-wider">
								disponibles
							</span>
						</div>
						<span className="text-slate-400 text-xs font-medium italic">
							Quota max : {maxCredits}
						</span>
					</div>

					<Progress
						value={percentage}
						className="h-2.5 bg-slate-100 [&>div]:bg-primary rounded-full"
					/>

					<p className="text-[11px] text-slate-500 flex items-center gap-1.5 font-medium italic">
						<Zap size={12} className="text-primary fill-primary/10" />
						{isPro
							? "Réinitialisation automatique le 1er du mois."
							: "Passez au plan Pro pour 500 crédits/mois."}
					</p>
				</div>
			</div>

			{/* 2. GRILLE TARIF ET PACKS */}
			{/* Ajout de items-start pour éviter que les blocs ne s'étirent */}
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start pt-4">
				{/* ABONNEMENT */}
				<div className="space-y-6">
					<h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">
						Abonnement
					</h3>
					{SUBSCRIPTION_PLANS.map((plan) => (
						<SubscriptionPlanCard
							key={plan.id}
							{...plan}
							// Style : On surligne si l'utilisateur n'est pas encore Pro
							highlighted={!isPro}
							// Texte dynamique du bouton
							buttonText={isPro ? "Plan Actuel" : `Passer à ${plan.title}`}
							// Variant dynamique : Outline si déjà possédé, Default pour inciter à l'achat
							buttonVariant={isPro ? "outline" : "default"}
							// On passe l'état de chargement au composant
							isLoading={loadingId === plan.stripePriceId}
							// On désactive si c'est déjà le plan actuel
							onAction={() =>
								!isPro && handleCheckout(plan.stripePriceId, true, 500)
							}
						/>
					))}
				</div>

				{/* PACKS DE RECHARGES */}
				<div className="space-y-6">
					<h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">
						Recharges
					</h3>
					<div className="bg-white border border-slate-200 rounded-md p-8 space-y-4 shadow-sm">
						<div className="space-y-4">
							{CREDIT_PACKS.map((pack) => (
								<CreditPackCard
									key={pack.id}
									{...pack}
									variant="dashboard"
									isLoading={loadingId === pack.stripePriceId}
									onAction={() =>
										handleCheckout(pack.stripePriceId, false, pack.credits)
									}
								/>
							))}
						</div>
						<p className="text-[10px] text-center text-slate-400 italic pt-2">
							Les recharges ponctuelles n'expirent jamais.
						</p>
					</div>
				</div>
			</div>

			{/* 3. SECTION STRIPE (PORTAL) */}
			{profile?.stripeCustomerId && (
				<div className="flex flex-col sm:flex-row items-center justify-between p-6 border-2 border-dashed border-slate-200 rounded-md bg-white gap-4 mt-8">
					<div className="flex items-center gap-4">
						<div className="p-3 bg-slate-50 rounded-md border border-slate-100 text-slate-600">
							<CreditCard size={24} />
						</div>
						<div>
							<p className="text-sm font-bold text-slate-900">
								Factures & Paiement
							</p>
							<p className="text-xs text-slate-500">
								Gérez vos coordonnées bancaires et vos reçus.
							</p>
						</div>
					</div>
					<Button
						onClick={handleOpenPortal}
						variant="outline"
						disabled={!!loadingId}
						className="font-bold border-slate-200 rounded-md"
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
