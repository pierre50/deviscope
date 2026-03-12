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
			<MarketingSection
				variant="slate"
				id="pricing"
				className="bg-slate-50 border-none py-32"
			>
				<div className="max-w-6xl mx-auto">
					<div className="text-center mb-20 space-y-6">
						<h2 className="text-4xl md:text-6xl font-black tracking-tighter text-slate-900">
							Prêt à lancer vos travaux ?
						</h2>
						<Typography
							variant="p"
							className="max-w-2xl text-xl mx-auto text-slate-600 font-medium"
						>
							Analysez vos premiers devis gratuitement. Passez au niveau
							supérieur pour une expertise illimitée.
						</Typography>
					</div>

					<div className="max-w-4xl mx-auto">
						<div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
							{/* PLAN FREE : Plus sobre */}
							<div className="order-2 md:order-1">
								<SubscriptionPlanCard
									title={FREE_PLAN.title}
									subtitle={FREE_PLAN.subtitle}
									price={FREE_PLAN.price}
									unit={FREE_PLAN.unit}
									features={FREE_PLAN.features}
									buttonText="Commencer"
									buttonVariant="ghost"
									className="bg-white/50 border-slate-200 rounded-[2rem] hover:bg-white transition-all shadow-sm"
									onAction={() =>
										window.scrollTo({ top: 0, behavior: "smooth" })
									}
								/>
							</div>

							{/* PLAN PRO : Le "Hero" du pricing */}
							{SUBSCRIPTION_PLANS.length > 0 &&
								SUBSCRIPTION_PLANS.map((plan) => (
									<div
										key={plan.id}
										className="relative order-1 md:order-2 group"
									>
										<div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10 bg-primary text-white text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full shadow-lg shadow-primary/30">
											Recommandé
										</div>

										<SubscriptionPlanCard
											{...plan}
											buttonText={`Passer à ${plan.title}`}
											buttonVariant="primary"
											className="border-2 border-primary bg-white rounded-[2.5rem] shadow-[0_32px_64px_-16px_rgba(59,130,246,0.2)] scale-105"
											onAction={() => setIsAuthModalOpen(true)}
										/>
									</div>
								))}
						</div>
					</div>

					<div className="mt-16 text-center">
						<p className="text-slate-400 text-sm font-medium">
							Pas de carte bancaire requise pour le plan gratuit.{" "}
							<br className="md:hidden" />
							Annulable à tout moment.
						</p>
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
