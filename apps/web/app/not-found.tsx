// app/not-found.tsx
import Link from "next/link";

export default function NotFound() {
	return (
		<div className="min-h-screen flex flex-col items-center justify-center bg-white px-6">
			<div className="text-center max-w-md">
				<h1 className="text-6xl font-black text-slate-900 mb-4">404</h1>
				<h2 className="text-2xl font-bold text-slate-800 mb-4">
					Page non trouvée
				</h2>
				<p className="text-slate-600 mb-8">
					La page que vous recherchez n'existe pas ou a été déplacée.
				</p>
				<Link
					href="/"
					className="px-6 py-3 bg-primary text-white font-medium rounded-[var(--radius)] hover:bg-primary/90 transition-colors inline-block"
				>
					Retour à l'accueil
				</Link>
			</div>
		</div>
	);
}
