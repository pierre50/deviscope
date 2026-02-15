"use client";

import { SUBSCRIPTION_PLANS } from "@deviscope/shared";
import { CreditCard, InfinityIcon, Loader2, Zap } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { SubscriptionPlanCard } from "@/components/pricing/SubscriptionPlanCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/Card";
import { Progress } from "@/components/ui/Progress";
import { Typography } from "@/components/ui/Typography";
import { useProjects } from "@/context/ProjectsContext";
import { useUser } from "@/context/UserContext";
import { apiClient } from "@/lib/api-client";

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
			<Card>
				<CardHeader>
					<div className="flex justify-between items-start">
						<div className="flex items-center gap-2">
							<Zap className="text-primary fill-primary/10" size={20} />
							<CardTitle>Votre abonnement</CardTitle>
						</div>

						{isPro && <Badge variant="primaryGlass">Membre Pro</Badge>}
					</div>
					<CardDescription>
						Vous utilisez actuellement le plan{" "}
						<Typography variant="xs" bold color="primary" className="uppercase">
							{currentPlan.title}
						</Typography>
					</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="space-y-6">
						<div className="space-y-3">
							<div className="flex justify-between items-end">
								<div className="flex items-baseline gap-2">
									<Typography variant="h1" color="default">
										{isUnlimited ? (
											<InfinityIcon className="h-8 w-8 inline-block" />
										) : (
											currentProjectsCount
										)}
									</Typography>
									<Typography
										variant="xs"
										color="muted"
										bold
										className="uppercase tracking-wider"
									>
										{isUnlimited
											? "Projets créés (Illimité)"
											: `/ ${maxProjects} projets utilisés`}
									</Typography>
								</div>
								{!isUnlimited && (
									<Typography
										variant="xs"
										bold
										color={percentage > 80 ? "warning" : "muted"}
									>
										{Math.round(percentage)}%
									</Typography>
								)}
							</div>

							{!isUnlimited && (
								<Progress value={percentage} className="h-2.5 bg-muted/50" />
							)}
						</div>
					</div>
				</CardContent>

				<CardFooter>
					<Typography variant="xs" color="muted" italic>
						{isPro ? (
							<>🚀 Vous profitez de toutes les fonctionnalités sans limites.</>
						) : (
							<>💡 Passez au plan Pro pour créer des projets en illimité.</>
						)}
					</Typography>
				</CardFooter>
			</Card>

			{!isPro && (
				<div className="space-y-6">
					<Typography variant="h3">Améliorer votre compte</Typography>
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

			{profile?.stripeCustomerId && (
				<Card variant="dashed">
					<CardContent className="pt-6">
						<div className="flex flex-col sm:flex-row items-center justify-between gap-4">
							<div className="flex items-center gap-4">
								<div className="p-3 bg-white rounded-[var(--radius)] border border-slate-200 text-muted-foreground shadow-sm">
									<CreditCard size={24} />
								</div>
								<div>
									<Typography
										variant="p"
										bold
										className="uppercase tracking-tight"
									>
										Facturation & Portail
									</Typography>
									<Typography variant="xs" color="muted">
										Téléchargez vos factures et modifiez votre moyen de
										paiement.
									</Typography>
								</div>
							</div>
							<Button
								onClick={handleOpenPortal}
								variant="outline"
								loading={loadingId === "portal"}
								disabled={!!loadingId && loadingId !== "portal"}
							>
								Gérer sur Stripe
							</Button>
						</div>
					</CardContent>
				</Card>
			)}
		</div>
	);
}
