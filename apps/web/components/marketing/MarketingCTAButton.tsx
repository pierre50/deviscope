"use client";

import { Button } from "@/components/ui/Button";

export function MarketingCTAButton() {
	return (
		<Button
			size="lg"
			className="h-16 px-12 text-xl font-black bg-white text-slate-950 hover:bg-slate-100 shadow-[0_20px_40px_-10px_rgba(255,255,255,0.2)] transition-all hover:scale-105 active:scale-95"
			onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
		>
			Démarrer gratuitement
		</Button>
	);
}
