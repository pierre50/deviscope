"use client";

import { MarketingSection } from "@/components/marketing/MarketingSection";
import { Button } from "@/components/ui/Button";
import { Typography } from "@/components/ui/Typography";

export function MarketingCTA() {
	return (
		<MarketingSection variant="dark">
			<div className="max-w-4xl mx-auto text-center px-6 space-y-8 relative z-10">
				<h2 className="text-4xl md:text-5xl font-bold">Prêt à tester ?</h2>
				<Typography variant="p" color="mutedDark" className="text-lg">
					Créez un compte gratuit. Analysez vos premiers devis ou estimations.
					Aucune limite de temps.
				</Typography>
				<Button
					className="h-14 px-10 text-lg font-bold transition-all hover:scale-105"
					onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
				>
					Commencer maintenant
				</Button>
			</div>
		</MarketingSection>
	);
}
