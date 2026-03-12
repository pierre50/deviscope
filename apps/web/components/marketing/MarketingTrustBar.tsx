import Image from "next/image";
import { MarketingSection } from "@/components/marketing/MarketingSection";

const TRUST_LOGOS = [
	{
		src: "/logos/ademe.png",
		alt: "ADEME - Agence de la Transition Écologique",
		label: "Certifications RGE",
		width: 60,
		height: 60,
	},
	{
		src: "/logos/bodacc.png",
		alt: "BODACC - Bulletin officiel des annonces civiles et commerciales",
		label: "Santé financière",
		width: 160,
		height: 40,
	},
	{
		src: "/logos/insee.png",
		alt: "INSEE - Institut national de la statistique",
		label: "Registre SIRET",
		width: 120,
		height: 40,
	},
];

export function MarketingTrustBar() {
	return (
		<MarketingSection variant="slate" className="py-14">
			<div className="flex flex-col items-center gap-8">
				<p className="text-xs font-bold uppercase tracking-widest text-slate-400">
					Données officielles en temps réel
				</p>

				<div className="flex flex-wrap justify-center items-center gap-10 md:gap-16">
					{TRUST_LOGOS.map((logo, i) => (
						<div key={i} className="flex flex-col items-center gap-3 group">
							<div className="h-14 flex items-center justify-center opacity-50 grayscale group-hover:opacity-80 group-hover:grayscale-0 transition-all duration-300">
								<Image
									src={logo.src}
									alt={logo.alt}
									width={logo.width}
									height={logo.height}
									className="object-contain max-h-14"
								/>
							</div>
							<span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
								{logo.label}
							</span>
						</div>
					))}
				</div>
			</div>
		</MarketingSection>
	);
}
