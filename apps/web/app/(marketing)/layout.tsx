// app/layout.tsx

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<html lang="fr">
			<body>
				<div className="flex flex-col min-h-screen">
					{/* Header commun à toutes les pages publiques */}
					<header className="p-4 flex justify-between items-center border-b bg-white/80 backdrop-blur-md sticky top-0 z-50">
						<Link href="/" className="text-2xl font-bold">
							Deviscope
						</Link>
						<Link href="/login">
							<Button variant="outline" className="rounded-xl">
								Espace Expert
							</Button>
						</Link>
					</header>

					{/* Le contenu des pages (Landing, Login, etc.) s'injecte ici */}
					<main className="flex-1">{children}</main>

					{/* Tu peux ajouter un Footer commun ici aussi */}
				</div>
			</body>
		</html>
	);
}
