"use client";

import type { UserProfile } from "@deviscope/shared";
import { FREE_PLAN, STORAGE_KEYS, SUBSCRIPTION_PLANS } from "@deviscope/shared";
import { useRouter } from "next/navigation";
import {
	createContext,
	type Dispatch,
	type ReactNode,
	type SetStateAction,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { toast } from "sonner";
import { apiClient } from "@/lib/api-client";

interface UserContextType {
	profile: UserProfile | null;
	plan: typeof FREE_PLAN;
	isPro: boolean;
	loading: boolean;
	setProfile: Dispatch<SetStateAction<UserProfile | null>>;
	refreshProfile: () => Promise<void>;
	login: (accessToken: string, refreshToken: string) => Promise<void>;
	logout: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
	const [profile, setProfile] = useState<UserProfile | null>(null);
	const [loading, setLoading] = useState(true);
	const isRefreshing = useRef(false);
	const router = useRouter();

	const plan = useMemo(() => {
		if (!profile || profile.planType === "free") {
			return FREE_PLAN;
		}
		const proPlan = SUBSCRIPTION_PLANS.find((p) => p.id === "pro");
		return proPlan || FREE_PLAN;
	}, [profile]);

	const isPro = useMemo(() => profile?.planType === "pro", [profile]);

	const logout = useCallback(() => {
		localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
		localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
		setProfile(null);
		router.push("/");
	}, [router]);

	const refreshProfile = useCallback(async () => {
		const token =
			typeof window !== "undefined"
				? localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN)
				: null;

		if (!token) {
			setProfile(null);
			setLoading(false);
			return;
		}

		try {
			const res = await apiClient.get("/profiles/me");
			if (res?.data) {
				setProfile(res.data);
			} else {
				logout();
			}
		} catch (err) {
			console.error("Session invalide", err);
			logout();
		} finally {
			setLoading(false);
		}
	}, [logout]);

	const login = useCallback(
		async (accessToken: string, refreshToken: string) => {
			try {
				localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
				localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);

				const res = await apiClient.get("/profiles/me");
				if (res?.data) {
					setProfile(res.data);
				} else {
					logout();
					return;
				}

				const projectId = localStorage.getItem(STORAGE_KEYS.TEMP_PROJECT_ID);
				if (projectId) {
					try {
						const result = await apiClient.post(
							"/projects/migrate-from-session",
							{
								projectId,
							},
						);
						if (result.data.id) {
							toast.success("Vos projets ont été synchronisés");
							const suffix =
								localStorage.getItem(STORAGE_KEYS.TEMP_REDIRECT_SUFFIX) ?? "";
							localStorage.removeItem(STORAGE_KEYS.TEMP_REDIRECT_SUFFIX);
							router.push(`/projects/${result.data.id}${suffix}`);
						} else {
							router.push("/dashboard");
						}
					} catch (err) {
						console.warn("Migration failed:", err);
					}

					localStorage.removeItem(STORAGE_KEYS.TEMP_PROJECT_ID);
				} else {
					router.push("/dashboard");
				}
			} catch (error: unknown) {
				console.error("Login error:", error);
				logout();
				throw error;
			}
		},
		[router, logout],
	);

	const safeRefresh = async () => {
		if (isRefreshing.current) return;
		isRefreshing.current = true;
		try {
			await refreshProfile();
		} finally {
			isRefreshing.current = false;
		}
	};

	// biome-ignore lint/correctness/useExhaustiveDependencies: scroll needs to trigger whenever messages array updates
	useEffect(() => {
		if (!profile) safeRefresh();

		const handleStorageChange = (e: StorageEvent) => {
			if (e.key === STORAGE_KEYS.ACCESS_TOKEN) {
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
			value={{
				profile,
				plan,
				isPro,
				loading,
				setProfile,
				refreshProfile,
				login,
				logout,
			}}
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
