"use client";

import { MarketingSection } from "@/components/marketing/MarketingSection";
import { Button } from "@/components/ui/Button";
import { Typography } from "@/components/ui/Typography";

export function MarketingCTA() {
	return (
		<MarketingSection variant="white" className="py-24">
			<div className="max-w-6xl mx-auto relative">
				{/* La Card CTA Magnétique */}
				<div className="relative overflow-hidden rounded-[3rem] bg-secondary px-8 py-16 md:py-24 shadow-[0_40px_80px_-15px_rgba(0,0,0,0.3)]">
					{/* Effets de lumière internes (Gradients comme ton Hero) */}
					<div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 w-[500px] h-[500px] bg-primary/20 blur-[120px] rounded-full" />
					<div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/4 w-[400px] h-[400px] bg-blue-600/10 blur-[100px] rounded-full" />

					{/* Contenu */}
					<div className="max-w-3xl mx-auto text-center space-y-10 relative z-10">
						<div className="space-y-4">
							<h2 className="text-4xl md:text-6xl font-black tracking-tighter text-white leading-[1.1]">
								Reprenez le contrôle <br />
								<span className="text-primary">de vos chantiers.</span>
							</h2>
							<Typography
								variant="p"
								className="text-xl text-slate-400 max-w-xl mx-auto leading-relaxed"
							>
								Rejoignez les propriétaires qui ne laissent plus rien au hasard.
								Analysez, comparez et économisez dès aujourd'hui.
							</Typography>
						</div>

						<div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
							<Button
								size="lg"
								className="h-16 px-12 text-xl font-black bg-white text-slate-950 hover:bg-slate-100 shadow-[0_20px_40px_-10px_rgba(255,255,255,0.2)] transition-all hover:scale-105 active:scale-95"
								onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
							>
								Démarrer gratuitement
							</Button>
						</div>

						<div className="flex items-center justify-center gap-8 pt-4">
							<div className="flex flex-col items-center gap-1">
								<span className="text-white font-bold text-xl tracking-tighter">
									100%
								</span>
								<span className="text-slate-500 text-[10px] uppercase font-bold tracking-widest">
									Gratuit
								</span>
							</div>
							<div className="w-px h-8 bg-slate-800" />
							<div className="flex flex-col items-center gap-1">
								<span className="text-white font-bold text-xl tracking-tighter">
									IA
								</span>
								<span className="text-slate-500 text-[10px] uppercase font-bold tracking-widest">
									Temps Réel
								</span>
							</div>
							<div className="w-px h-8 bg-slate-800" />
							<div className="flex flex-col items-center gap-1">
								<span className="text-white font-bold text-xl tracking-tighter">
									SECURE
								</span>
								<span className="text-slate-500 text-[10px] uppercase font-bold tracking-widest">
									Sans CB
								</span>
							</div>
						</div>
					</div>
				</div>
			</div>
		</MarketingSection>
	);
}
