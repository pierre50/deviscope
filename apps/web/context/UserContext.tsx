"use client";

import { usePathname, useRouter } from "next/navigation";
import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useEffect,
	useState,
} from "react";
import { apiClient } from "@/lib/api-client";
import type { UserProfile } from "@/types/profile";

interface UserContextType {
	profile: UserProfile | null;
	loading: boolean;
	refreshProfile: () => Promise<void>;
	logout: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
	const [profile, setProfile] = useState<UserProfile | null>(null);
	const [loading, setLoading] = useState(true);
	const router = useRouter();
	const pathname = usePathname();

	const logout = useCallback(() => {
		localStorage.removeItem("supabase.access_token");
		localStorage.removeItem("supabase.refresh_token");
		setProfile(null);
		router.push("/login");
	}, [router]);

	const refreshProfile = useCallback(async () => {
		const token =
			typeof window !== "undefined"
				? localStorage.getItem("supabase.access_token")
				: null;

		if (!token) {
			setProfile(null);
			setLoading(false);
			if (
				pathname.startsWith("/dashboard") ||
				pathname.startsWith("/projects")
			) {
				router.push("/login");
			}
			return;
		}

		try {
			const res = await apiClient.get("/profiles/me");

			if (res?.data) {
				setProfile(res.data);
			} else {
				throw new Error("Profil vide");
			}
		} catch (err) {
			console.error("Session invalide ou erreur API", err);
			logout();
		} finally {
			setLoading(false);
		}
	}, [pathname, router, logout]);

	useEffect(() => {
		refreshProfile();
	}, [refreshProfile]);

	useEffect(() => {
		const handleStorageChange = (e: StorageEvent) => {
			if (e.key === "supabase.access_token") {
				refreshProfile();
			}
		};
		window.addEventListener("storage", handleStorageChange);
		return () => window.removeEventListener("storage", handleStorageChange);
	}, [refreshProfile]);

	return (
		<UserContext.Provider value={{ profile, loading, refreshProfile, logout }}>
			{children}
		</UserContext.Provider>
	);
}

export function useUser() {
	const context = useContext(UserContext);
	if (!context) {
		throw new Error("useUser doit être utilisé à l'intérieur de UserProvider");
	}
	return context;
}
