"use client";

import { FREE_PLAN, SUBSCRIPTION_PLANS } from "@deviscope/shared";
import { Check, Rocket, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogTitle,
} from "@/components/ui/Dialog";
import { apiClient } from "@/lib/api-client";
import { Callout } from "../ui/Callout";
import { IconBox } from "../ui/IconBox";
import { List } from "../ui/List";
import { SectionDark } from "../ui/SectionDark";
import { Typography } from "../ui/Typography";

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
			<DialogContent className="max-w-2xl p-0 overflow-hidden border-none">
				<div className="sr-only">
					<DialogTitle>Passer au plan Pro Deviscope</DialogTitle>
					<DialogDescription>
						Débloquez l'accès illimité à tous les projets et analyses.
					</DialogDescription>
				</div>
				<div className="grid grid-cols-1 md:grid-cols-5 h-full">
					<div className="bg-secondary p-8 md:col-span-2 flex flex-col justify-between">
						<div>
							<IconBox
								icon={Rocket}
								variant="primary"
								size="xl"
								className="mb-6"
							/>
							<div className="mb-6">
								<Typography variant="h1" color="white">
									Analysez sans limites.
								</Typography>
							</div>
							<List
								items={[
									"Projets illimités",
									"Analyses illimitées par projet",
									"Fichiers illimités",
									"Annulez à tout moment",
								]}
								variant="check"
								color="primary"
								textColor="slate"
								iconClassName="bg-primary/20 p-0.5 rounded mt-1"
							/>
						</div>
					</div>

					<div className="md:col-span-3 bg-white p-8 flex flex-col justify-center">
						<div className="mb-6">
							<Typography variant="h2">Passez au Pro</Typography>
							<Typography variant="p">
								Débloquez tous les projets et analyses en un clic.
							</Typography>
						</div>

						<Callout variant="muted" className="mb-8">
							<div className="flex justify-between items-center mb-2">
								<Typography bold>{proPlan.title}</Typography>
								<div className="text-right flex items-end">
									<Typography variant="h1" color="primary">
										{proPlan.price}€
									</Typography>
									<Typography>{proPlan.unit}</Typography>
								</div>
							</div>
							<Typography variant="xs">{proPlan.subtitle}</Typography>
						</Callout>

						<div className="space-y-3">
							<Button
								variant="default"
								loading={isLoading}
								fullWidth
								rightIcon={Sparkles}
								onClick={handleUpgrade}
							>
								Devenir Pro maintenant
							</Button>

							<Button variant="ghost" onClick={onClose} fullWidth>
								Continuer en gratuit
							</Button>
						</div>

						<Typography variant="xs" color="muted" className="text-center mt-6">
							Paiement sécurisé via Stripe. <br />
							Annulez sans frais supplémentaires en un clic.
						</Typography>
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
}
