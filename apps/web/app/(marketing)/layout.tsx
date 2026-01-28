import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<div className="flex flex-col min-h-screen">
			{/* HEADER - Sticky & Glassmorphism */}
			<header className="p-4 flex justify-between items-center border-b bg-white/80 backdrop-blur-md sticky top-0 z-50">
				<div className="flex items-center gap-8">
					<Link
						href="/"
						className="text-2xl font-black tracking-tighter text-slate-900"
					>
						DEVISCOPE<span className="text-primary">.</span>
					</Link>
					<nav className="hidden md:flex gap-6 text-sm font-semibold text-slate-600">
						<Link
							href="/#features"
							className="hover:text-primary transition-colors"
						>
							Fonctionnalités
						</Link>
						<Link
							href="/#pricing"
							className="hover:text-primary transition-colors"
						>
							Tarifs
						</Link>
						<Link
							href="/contact"
							className="hover:text-primary transition-colors"
						>
							Contact
						</Link>
					</nav>
				</div>

				<div className="flex items-center gap-3">
					<Link href="/login">
						<Button variant="ghost" className="hidden sm:flex font-bold">
							Connexion
						</Button>
					</Link>
					<Link href="/login?mode=signup">
						<Button className="rounded-xl font-bold px-6 shadow-lg shadow-primary/20">
							Essai gratuit
						</Button>
					</Link>
				</div>
			</header>

			<main className="flex-1">{children}</main>

			{/* FOOTER - Plus structuré */}
			<footer className="border-t py-16 bg-slate-50">
				<div className="max-w-6xl mx-auto px-6">
					<div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
						{/* Logo & Pitch */}
						<div className="col-span-1 md:col-span-2 space-y-4">
							<span className="text-xl font-black tracking-tighter">
								DEVISCOPE.
							</span>
							<p className="text-sm text-slate-500 max-w-xs leading-relaxed">
								L'intelligence artificielle au service de vos devis. Ne signez
								plus jamais un contrat sans l'avoir analysé.
							</p>
						</div>

						{/* Liens Rapides */}
						<div className="flex flex-col gap-4">
							<span className="font-bold text-sm uppercase tracking-widest text-slate-900">
								Produit
							</span>
							<Link
								href="/#features"
								className="text-sm text-slate-500 hover:text-primary transition-colors"
							>
								Fonctionnalités
							</Link>
							<Link
								href="/#pricing"
								className="text-sm text-slate-500 hover:text-primary transition-colors"
							>
								Tarifs
							</Link>
							<Link
								href="/contact"
								className="text-sm text-slate-500 hover:text-primary transition-colors"
							>
								Contact
							</Link>
						</div>

						{/* Légal */}
						<div className="flex flex-col gap-4">
							<span className="font-bold text-sm uppercase tracking-widest text-slate-900">
								Légal
							</span>
							<Link
								href="/privacy"
								className="text-sm text-slate-500 hover:text-primary transition-colors"
							>
								Confidentialité
							</Link>
							<Link
								href="/terms"
								className="text-sm text-slate-500 hover:text-primary transition-colors"
							>
								CGU / CGV
							</Link>
							<Link
								href="/mentions"
								className="text-sm text-slate-500 hover:text-primary transition-colors"
							>
								Mentions Légales
							</Link>
						</div>
					</div>

					<div className="pt-8 border-t flex flex-col md:flex-row justify-between items-center gap-4">
						<div className="text-xs text-slate-400 font-medium">
							© 2026 Deviscope. Fait avec ❤️ à Paris.
						</div>
						<div className="flex gap-4">
							{/* Tu pourras ajouter tes réseaux ici plus tard */}
						</div>
					</div>
				</div>
			</footer>
		</div>
	);
}
