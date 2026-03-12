import { MarketingContact } from "@/components/marketing/MarketingContact";
import { MarketingSection } from "@/components/marketing/MarketingSection";
import { Typography } from "@/components/ui/Typography";

export default function ContactPage() {
	return (
		<MarketingSection variant="hero" id="pricing">
			<div className="text-center mb-20 space-y-6">
				<h1 className="text-4xl md:text-6xl font-black tracking-tighter text-slate-900 leading-[1.1]">
					Une question sur <br />
					<span className="text-primary">vos futurs travaux ?</span>
				</h1>
				<Typography
					variant="p"
					className="max-w-2xl mx-auto text-lg md:text-xl text-slate-600 font-medium leading-relaxed"
				>
					Rénovation, toiture ou isolation : je vous aide à y voir clair dans
					vos devis et à sécuriser vos chantiers.
				</Typography>
			</div>

			<MarketingContact />
		</MarketingSection>
	);
}
