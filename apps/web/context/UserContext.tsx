"use client";

import type { UserProfile } from "@deviscope/shared";
import { usePathname, useRouter } from "next/navigation";
import {
	createContext,
	type Dispatch,
	type ReactNode,
	type SetStateAction,
	useCallback,
	useContext,
	useEffect,
	useRef,
	useState,
} from "react";
import { apiClient } from "@/lib/api-client";

interface UserContextType {
	profile: UserProfile | null;
	loading: boolean;
	setProfile: Dispatch<SetStateAction<UserProfile | null>>;
	refreshProfile: () => Promise<void>;
	logout: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
	const [profile, setProfile] = useState<UserProfile | null>(null);
	const [loading, setLoading] = useState(true);
	const isRefreshing = useRef(false);
	const router = useRouter();
	const pathname = usePathname();

	const logout = useCallback(() => {
		localStorage.removeItem("supabase.access_token");
		localStorage.removeItem("supabase.refresh_token");
		setProfile(null);
		router.push("/");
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

	const safeRefresh = async () => {
		if (isRefreshing.current) return;
		isRefreshing.current = true;
		try {
			await refreshProfile();
		} finally {
			isRefreshing.current = false;
		}
	};

	// biome-ignore lint/correctness/useExhaustiveDependencies:oninit profile fetch
	useEffect(() => {
		if (!profile) {
			safeRefresh();
		}

		const handleStorageChange = (e: StorageEvent) => {
			if (e.key === "supabase.access_token") {
				if (e.newValue) {
					safeRefresh();
				} else {
					setProfile(null);
				}
			}
		};

		window.addEventListener("storage", handleStorageChange);
		return () => window.removeEventListener("storage", handleStorageChange);
	}, []);

	return (
		<UserContext.Provider
			value={{ profile, loading, setProfile, refreshProfile, logout }}
		>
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
