import { Calculator, Microscope, Search } from "lucide-react";

export default function ComingSoon() {
	return (
		<div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
			<div className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-8">
				<span className="relative flex h-2 w-2">
					<span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
					<span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
				</span>
				Deviscope.fr en préparation
			</div>

			<h1 className="text-5xl md:text-7xl font-bold text-white mb-6 tracking-tight">
				Ne signez plus <br />
				<span className="text-primary">à l'aveugle.</span>
			</h1>

			<p className="text-slate-400 text-lg md:text-xl max-w-2xl mb-12 leading-relaxed">
				L'outil intelligent pour{" "}
				<span className="text-white font-medium text-primary/10">comparer</span>{" "}
				vos offres,
				<span className="text-white font-medium text-primary/10">
					{" "}
					analyser
				</span>{" "}
				les coûts cachés et
				<span className="text-white font-medium text-primary/10"> simuler</span>{" "}
				vos budgets projets en quelques clics.
			</p>

			<div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-4xl mb-16">
				<div className="p-6 rounded-[var(--radius)] bg-slate-900/40 border border-slate-800 backdrop-blur-sm">
					<Search className="text-primary mb-4 mx-auto" size={28} />
					<h3 className="text-white font-semibold mb-2 text-sm uppercase tracking-wider">
						Comparer
					</h3>
					<p className="text-slate-500 text-xs">
						Mise en parallèle automatique des lignes de devis.
					</p>
				</div>

				<div className="p-6 rounded-[var(--radius)] bg-slate-900/40 border border-slate-800 backdrop-blur-sm">
					<Microscope className="text-primary mb-4 mx-auto" size={28} />
					<h3 className="text-white font-semibold mb-2 text-sm uppercase tracking-wider">
						Analyser
					</h3>
					<p className="text-slate-500 text-xs">
						Détection des anomalies et des écarts de prix.
					</p>
				</div>

				<div className="p-6 rounded-[var(--radius)] bg-slate-900/40 border border-slate-800 backdrop-blur-sm">
					<Calculator className="text-primary mb-4 mx-auto" size={28} />
					<h3 className="text-white font-semibold mb-2 text-sm uppercase tracking-wider">
						Simuler
					</h3>
					<p className="text-slate-500 text-xs">
						Projection des coûts finaux selon vos scénarios.
					</p>
				</div>
			</div>

			<footer className="text-slate-600 text-sm">
				<p>
					Expertise en analyse de devis — Arrivée imminente sur{" "}
					<span className="text-blue-900">deviscope.fr</span>
				</p>
			</footer>
		</div>
	);
}
