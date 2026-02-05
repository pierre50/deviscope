"use client";

import { FREE_PLAN, SUBSCRIPTION_PLANS } from "@deviscope/shared";
import { Check, Rocket, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogTitle,
} from "@/components/ui/Dialog";
import { apiClient } from "@/lib/api-client";

interface UpgradeModalProps {
	isOpen: boolean;
	onClose: () => void;
	reason?: "limit_reached" | "feature_locked";
	limitType?: "projects" | "analyses" | "files";
}

export function UpgradeModal({
	isOpen,
	onClose,
	reason,
	limitType,
}: UpgradeModalProps) {
	const [isLoading, setIsLoading] = useState(false);
	const proPlan = SUBSCRIPTION_PLANS.find((p) => p.id === "pro")!;

	const getLimitMessage = () => {
		switch (limitType) {
			case "projects":
				return `Vous avez atteint vos ${FREE_PLAN.limits.maxProjects} projets gratuits`;
			case "analyses":
				return `Vous avez atteint vos ${FREE_PLAN.limits.maxAnalysesPerProject} analyses par projet`;
			case "files":
				return `Vous avez atteint vos ${FREE_PLAN.limits.maxFilesPerAnalysis} fichiers par analyse`;
			default:
				return "Vous avez atteint une limite";
		}
	};

	const handleUpgrade = async () => {
		setIsLoading(true);
		try {
			const { data } = await apiClient.post("/billing/create-checkout", {
				priceId: proPlan.stripePriceId,
				isSubscription: true,
			});
			if (data.url) window.location.href = data.url;
		} catch (error) {
			toast.error("Erreur lors du lancement du paiement");
			setIsLoading(false);
		}
	};

	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent className="max-w-2xl p-0 overflow-hidden border-none rounded-[var(--radius)]">
				<div className="sr-only">
					<DialogTitle>Passer au plan Pro Deviscope</DialogTitle>
					<DialogDescription>
						Débloquez l'accès illimité à tous les projets et analyses.
					</DialogDescription>
				</div>
				<div className="grid grid-cols-1 md:grid-cols-5 h-full">
					{/* Section Gauche : Argumentaire */}
					<div className="md:col-span-2 bg-slate-900 p-8 text-white flex flex-col justify-between">
						<div>
							<div className="w-12 h-12 bg-primary/20 rounded-[var(--radius)] flex items-center justify-center mb-6">
								<Rocket className="text-primary w-6 h-6" />
							</div>
							<h3 className="text-2xl font-black leading-tight mb-6">
								Analysez sans limites.
							</h3>
							<ul className="space-y-3">
								<li className="flex items-start gap-3 text-sm text-slate-300">
									<div className="mt-1 bg-primary/20 p-0.5 rounded">
										<Check className="w-3 h-3 text-primary" />
									</div>
									Projets illimités
								</li>
								<li className="flex items-start gap-3 text-sm text-slate-300">
									<div className="mt-1 bg-primary/20 p-0.5 rounded">
										<Check className="w-3 h-3 text-primary" />
									</div>
									Analyses illimitées par projet
								</li>
								<li className="flex items-start gap-3 text-sm text-slate-300">
									<div className="mt-1 bg-primary/20 p-0.5 rounded">
										<Check className="w-3 h-3 text-primary" />
									</div>
									Fichiers illimités
								</li>
								<li className="flex items-start gap-3 text-sm text-slate-300">
									<div className="mt-1 bg-primary/20 p-0.5 rounded">
										<Check className="w-3 h-3 text-primary" />
									</div>
									Annulez à tout moment
								</li>
							</ul>
						</div>
					</div>

					{/* Section Droite : Action */}
					<div className="md:col-span-3 bg-white p-8 flex flex-col justify-center">
						<div className="mb-6">
							{reason === "limit_reached" && (
								<span className="bg-amber-100 text-amber-700 text-[10px] font-black px-2 py-1 rounded uppercase mb-2 inline-block">
									{getLimitMessage()}
								</span>
							)}
							<h2 className="text-2xl font-black text-slate-900">
								Passez au Pro
							</h2>
							<p className="text-slate-500 text-sm mt-1">
								Débloquez tous les projets et analyses en un clic.
							</p>
						</div>

						<div className="bg-slate-50 p-6 rounded-[var(--radius)] border border-slate-100 mb-8">
							<div className="flex justify-between items-center mb-2">
								<span className="font-bold text-slate-900">
									{proPlan.title}
								</span>
								<div className="text-right">
									<span className="text-3xl font-black text-primary">
										{proPlan.price}€
									</span>
									<span className="text-slate-400 text-xs font-bold">
										{proPlan.unit}
									</span>
								</div>
							</div>
							<p className="text-xs text-slate-500">{proPlan.subtitle}</p>
						</div>

						<div className="space-y-3">
							<Button
								onClick={handleUpgrade}
								disabled={isLoading}
								className="w-full h-14 rounded-[var(--radius)] text-base font-black uppercase tracking-tight gap-2 shadow-xl shadow-primary/20"
							>
								{isLoading ? "Redirection..." : "Devenir Pro maintenant"}
								<Sparkles className="w-4 h-4 fill-current" />
							</Button>
							<Button
								variant="ghost"
								onClick={onClose}
								className="w-full text-xs text-slate-400 font-bold hover:text-slate-600 hover:bg-transparent transition-colors"
							>
								Continuer en gratuit
							</Button>
						</div>

						<p className="text-[10px] text-center text-slate-400 mt-6 leading-relaxed">
							Paiement sécurisé via Stripe. <br />
							Annulez sans frais supplémentaires en un clic.
						</p>
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
}
