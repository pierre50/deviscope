import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AuthLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<div className="min-h-screen bg-slate-50 flex flex-col">
			{/* Header minimaliste pour l'auth */}
			<header className="p-6">
				<Link href="/">
					<Button
						variant="ghost"
						size="sm"
						className="gap-2 text-slate-500 hover:text-slate-900"
					>
						<ArrowLeft size={16} />
						Retour au site
					</Button>
				</Link>
			</header>

			<main className="flex-1 flex items-center justify-center px-4 pb-20">
				{children}
			</main>

			{/* Footer minimaliste optionnel */}
			<footer className="p-6 text-center">
				<p className="text-xs text-slate-400 font-medium">
					© 2026 Deviscope — Sécurisez vos projets.
				</p>
			</footer>
		</div>
	);
}
