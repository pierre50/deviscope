"use client";

import { CreditCard, Zap } from "lucide-react";
import { toast } from "sonner";
import { BillingCard } from "@/components/settings/BillingCard";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/Progress";
import { CREDIT_PACKS, SUBSCRIPTION_PLANS } from "@/constants/pricing";
import { useUser } from "@/context/UserContext";
import { apiClient } from "@/lib/api-client";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

export default function PricingSettings() {
	const hasShownToast = useRef(false);
	const { profile } = useUser();

	const QUOTAS = { free: 50, pro: 500, enterprise: 5000 };
	const maxCredits = profile?.planType ? QUOTAS[profile.planType] : 50;
	const currentCredits = profile?.creditsBalance ?? 0;
	const percentage = ((maxCredits - currentCredits) / maxCredits) * 100;
	const isPro = profile?.planType === "pro";

	const searchParams = useSearchParams();

	const handleCheckout = async (
		priceId: string,
		isSubscription: boolean,
		creditsAmount?: number,
	) => {
		try {
			const { data } = await apiClient.post("/billing/create-checkout", {
				priceId,
				isSubscription,
				creditsAmount,
			});

			if (data.url) {
				window.location.href = data.url;
			}
		} catch (error) {
			console.error(error);
			toast.error("Erreur lors de l'initialisation du paiement");
		}
	};

	const handleOpenPortal = async () => {
		try {
			const { data } = await apiClient.post("/billing/create-portal");
			if (data.url) {
				window.location.href = data.url;
			}
		} catch (error) {
			toast.error("Impossible d'ouvrir le portail de facturation");
		}
	};

	useEffect(() => {
		if (hasShownToast.current) return;
        const success = searchParams.get("success");
        const canceled = searchParams.get("canceled");

        if (success) {
            toast.success("Paiement réussi !", {
                description: "Votre compte a été mis à jour. Merci de votre confiance."
            });
        }

        if (canceled) {
            toast.error("Paiement annulé", {
                description: "La transaction n'a pas été finalisée. Vous n'avez pas été débité."
            });
        }
		hasShownToast.current = true;
    }, [searchParams]);

	return (
		<div className="space-y-8">
			<Card className="border-slate-200 shadow-none bg-slate-50/50">
				<CardHeader className="pb-4">
					<div className="flex justify-between items-start">
						<div>
							<CardTitle className="text-lg font-bold">
								Crédits d'analyse
							</CardTitle>
							<CardDescription>
								Plan :{" "}
								<span className="font-bold text-slate-900 uppercase">
									{profile?.planType || "gratuit"}
								</span>
							</CardDescription>
						</div>
						{isPro && (
							<div className="bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded">
								PRO
							</div>
						)}
					</div>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="flex justify-between text-sm">
						<span className="font-bold">{currentCredits} crédits restants</span>
						<span className="text-slate-500 text-xs">
							Quota max : {maxCredits}
						</span>
					</div>
					<Progress
						value={percentage}
						className={`h-2.5 ${currentCredits < 10 ? "[&>div]:bg-red-500" : ""}`}
					/>
					<p className="text-[11px] text-slate-500 flex items-center gap-1.5 font-medium italic">
						<Zap size={12} className="text-blue-500" />
						{isPro
							? "Réinitialisation automatique le 1er du mois."
							: "Passez au plan Pro pour 500 crédits/mois."}
					</p>
				</CardContent>
			</Card>

			<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
				<div className="space-y-4">
					<h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">
						Abonnement
					</h3>
					{SUBSCRIPTION_PLANS.map((plan) => (
						<BillingCard
							key={plan.id}
							title={plan.title}
							price={plan.price}
							unit={plan.unit}
							features={plan.features}
							buttonText={isPro ? "Plan Actuel" : "Devenir Pro"}
							buttonVariant={isPro ? "outline" : "default"}
							highlight={!isPro}
							disabled={isPro}
							onAction={() => handleCheckout(plan.stripePriceId, true, 500)}
						/>
					))}
				</div>

				{/* 3. Packs de crédits */}
				<div className="space-y-4">
					<h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">
						Recharges
					</h3>
					<Card className="border-slate-200 shadow-none p-4 space-y-3">
						{CREDIT_PACKS.map((pack) => (
							<BillingCard
								key={pack.id}
								isPack
								title={pack.title}
								description={pack.description}
								price={pack.price}
								buttonText="Acheter"
								// Ici on passe isSubscription: false et le montant de crédits du pack
								onAction={() =>
									handleCheckout(pack.stripePriceId, false, pack.credits)
								}
							/>
						))}
						<p className="text-[10px] text-center text-slate-400 mt-2 italic">
							Les recharges ponctuelles n'expirent jamais.
						</p>
					</Card>
				</div>
			</div>

			{profile?.stripeCustomerId && (
				<div className="flex flex-col sm:flex-row items-center justify-between p-5 border border-dashed border-slate-300 rounded-2xl bg-white gap-4">
					<div className="flex items-center gap-4">
						<div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
							<CreditCard className="text-slate-600" size={24} />
						</div>
						<div>
							<p className="text-sm font-bold text-slate-900">
								Factures & Paiement
							</p>
							<p className="text-xs text-slate-500">
								Gérez votre carte bancaire et téléchargez vos factures PDF.
							</p>
						</div>
					</div>
					<Button
						onClick={handleOpenPortal}
						variant="outline"
						className="font-bold border-slate-200"
					>
						Gérer sur Stripe
					</Button>
				</div>
			)}
		</div>
	);
}
