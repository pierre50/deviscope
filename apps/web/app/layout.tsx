import type { Metadata } from "next";
import localFont from "next/font/local";
import { Toaster } from "@/components/ui/Sonnerd";
import "./globals.css";
import { AuthGuard } from "@/components/auth/AuthGuard";
import ComingSoon from "@/components/public/ComingSoon";
import { UserProvider } from "@/context/UserContext";

const geistSans = localFont({
	src: "./fonts/GeistVF.woff",
	variable: "--font-geist-sans",
});
const geistMono = localFont({
	src: "./fonts/GeistMonoVF.woff",
	variable: "--font-geist-mono",
});

export const metadata: Metadata = {
	title: "Deviscope | Expertise et Comparaison de Devis Travaux",
	description:
		"Analysez, comparez et estimez vos devis de travaux grâce à l'IA. Obtenez un chiffrage précis et évitez les mauvaises surprises pour vos projets de rénovation.",
	icons: {
		icon: "/favicon.svg",
	},
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	const isMaintenance = process.env.NEXT_PUBLIC_MAINTENANCE_MODE === "true";

	return (
		<html lang="fr" suppressHydrationWarning>
			<body
				className={`${geistSans.variable} ${geistMono.variable}`}
				suppressHydrationWarning
			>
				{isMaintenance ? (
					<ComingSoon />
				) : (
					<UserProvider>
						<AuthGuard>{children}</AuthGuard>
					</UserProvider>
				)}
				<Toaster position="top-right" richColors />
			</body>
		</html>
	);
}
