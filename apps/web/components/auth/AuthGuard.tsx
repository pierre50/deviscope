"use client";

import { Loader2 } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useUser } from "@/context/UserContext";

export function AuthGuard({ children }: { children: React.ReactNode }) {
	const { profile, loading } = useUser();
	const router = useRouter();
	const pathname = usePathname();

	const [mounted, setMounted] = useState(false);

	const publicPages = [
		"/",
		"/login",
		"/auth/reset-password",
		"/contact",
		"/terms",
		"/privacy",
		"/mentions",
	];

	useEffect(() => {
		setMounted(true);

		if (!loading) {
			const isPublicPage = publicPages.includes(pathname);

			if (profile && isPublicPage) {
				router.replace("/dashboard");
			} else if (!profile && !isPublicPage) {
				router.replace("/");
			}
		}
	}, [profile, loading, pathname, router]);

	if (!mounted || loading) {
		return (
			<div className="flex h-screen w-full items-center justify-center bg-white">
				{mounted && <Loader2 className="h-8 w-8 animate-spin text-primary" />}
			</div>
		);
	}

	const isPublicPage = publicPages.includes(pathname);
	if (profile && isPublicPage) return null;
	if (!profile && !isPublicPage) return null;

	return <>{children}</>;
}
