"use client";

import { FREE_PLAN, SUBSCRIPTION_PLANS } from "@deviscope/shared";
import { useState } from "react";
import { AuthModal } from "@/components/auth/AuthModal";
import { MarketingSection } from "@/components/marketing/MarketingSection";
import { SubscriptionPlanCard } from "@/components/pricing/SubscriptionPlanCard";
import { Typography } from "@/components/ui/Typography";

export function MarketingPricing() {
	const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

	return (
		<>
			<MarketingSection variant="slate" id="pricing">
				<div className="max-w-6xl mx-auto">
					<div className="text-center mb-16 space-y-4">
						<h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
							Plans de tarification
						</h2>
						<Typography variant="p" className="max-w-2xl text-lg mx-auto">
							Commencez gratuitement. Passez à Pro si vous en avez besoin.
						</Typography>
					</div>

					<div className="max-w-5xl mx-auto">
						<div className="grid grid-cols-1 md:grid-cols-2 gap-8">
							<SubscriptionPlanCard
								title={FREE_PLAN.title}
								subtitle={FREE_PLAN.subtitle}
								price={FREE_PLAN.price}
								unit={FREE_PLAN.unit}
								features={FREE_PLAN.features}
								buttonText="Commencer gratuitement"
								buttonVariant="primary"
								onAction={() => window.scrollTo({ top: 0, behavior: "smooth" })}
							/>
							{SUBSCRIPTION_PLANS.length > 0 &&
								SUBSCRIPTION_PLANS.map((plan) => (
									<SubscriptionPlanCard
										key={plan.id}
										{...plan}
										buttonText={`Passer à ${plan.title}`}
										buttonVariant="outline"
										onAction={() => setIsAuthModalOpen(true)}
									/>
								))}
						</div>
					</div>
				</div>
			</MarketingSection>

			<AuthModal
				open={isAuthModalOpen}
				defaultMode="signup"
				onOpenChange={setIsAuthModalOpen}
			/>
		</>
	);
}
