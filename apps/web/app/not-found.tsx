// app/not-found.tsx

import Link from "next/link";
import { Typography } from "@/components/ui/Typography";

export default function NotFound() {
	return (
		<div className="min-h-screen flex flex-col items-center justify-center bg-white px-6">
			<div className="text-center max-w-md">
				<Typography variant="h1">404</Typography>
				<Typography variant="h2">Page non trouvée</Typography>
				<Typography variant="p">
					La page que vous recherchez n'existe pas ou a été déplacée.
				</Typography>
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
