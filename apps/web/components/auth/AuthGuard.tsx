"use client";

import { Loader2 } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useUser } from "@/context/UserContext";
import { Typography } from "../ui/Typography";

export function AuthGuard({ children }: { children: React.ReactNode }) {
	const { profile, loading } = useUser();
	const router = useRouter();
	const pathname = usePathname();
	const [mounted, setMounted] = useState(false);

	// Pages dashboard (protégées)
	const isDashboardPage =
		pathname.startsWith("/dashboard") ||
		pathname.startsWith("/projects") ||
		pathname.startsWith("/settings") ||
		pathname.startsWith("/support");

	// Pages marketing/contact qui redirigent vers dashboard si connecté
	const marketingAndContactPages = [
		"/", // Home
		"/contact", // Contact
	];

	// Pages d'authentification
	const authPages = [
		"/login",
		"/auth/reset-password",
		"/auth/verify-email",
		"/auth/request-verification-email",
	];

	// Pages légales (accessibles même connecté)
	const legalPages = [
		"/terms",
		"/privacy",
		"/mentions",
		"/cookies",
		"/legal",
		"/faq",
	];

	const isMarketingOrContactPage = marketingAndContactPages.includes(pathname);
	const isAuthPage =
		authPages.includes(pathname) || pathname.startsWith("/auth/");
	const isLegalPage = legalPages.includes(pathname);

	useEffect(() => {
		setMounted(true);

		if (!loading && mounted) {
			if (profile) {
				if (isMarketingOrContactPage || isAuthPage) {
					router.replace("/dashboard");
				}
			} else {
				if (isDashboardPage) {
					router.replace("/login");
				}
			}
		}
	}, [profile, loading, pathname, router, mounted]);

	if (!mounted || loading) {
		return (
			<div className="flex h-screen w-full flex-col items-center justify-center bg-white">
				<Loader2 className="h-8 w-8 animate-spin text-primary" />
				<Typography>Vérification de l'accès...</Typography>
			</div>
		);
	}

	if (profile) {
		if (isMarketingOrContactPage || isAuthPage) {
			return null;
		}
		if (isLegalPage) {
			return <>{children}</>;
		}
		if (isDashboardPage) {
			return <>{children}</>;
		}
		return <>{children}</>;
	} else {
		if (isDashboardPage) {
			return null;
		}
		if (isMarketingOrContactPage || isAuthPage || isLegalPage) {
			return <>{children}</>;
		}
		return <>{children}</>;
	}
}
