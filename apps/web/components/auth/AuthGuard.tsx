"use client";

import { Loader2 } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useUser } from "@/context/UserContext";

export function AuthGuard({ children }: { children: React.ReactNode }) {
	const { profile, loading } = useUser();
	const router = useRouter();
	const pathname = usePathname();

	const publicPages = ["/login", "/register", "/auth/reset-password", "/"];

	useEffect(() => {
		if (!loading) {
			const isPublicPage = publicPages.includes(pathname);

			if (profile && isPublicPage) {
				router.replace("/dashboard");
			} else if (!profile && !isPublicPage) {
				router.replace("/login");
			}
		}
	}, [profile, loading, pathname, router]);

	if (loading) {
		return (
			<div className="flex h-screen w-full items-center justify-center bg-white">
				<Loader2 className="h-8 w-8 animate-spin text-blue-600" />
			</div>
		);
	}

	const isPublicPage = publicPages.includes(pathname);
	if (profile && isPublicPage) return null;
	if (!profile && !isPublicPage) return null;

	return <>{children}</>;
}
