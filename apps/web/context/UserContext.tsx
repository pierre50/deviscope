"use client";

import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useEffect,
	useState,
} from "react";
import { apiClient } from "@/lib/api-client";
import { createClient } from "@/utils/supabase/client";

interface UserProfile {
	id: string;
	email: string;
	first_name: string | null;
	last_name: string | null;
	role: "admin" | "user" | "enterprise" | "guest";
	onboarding_completed: boolean;
}

interface UserContextType {
	profile: UserProfile | null;
	loading: boolean;
	refreshProfile: () => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
	const supabase = createClient();

	const [profile, setProfile] = useState<UserProfile | null>(null);
	const [loading, setLoading] = useState(true);

	const refreshProfile = useCallback(
		async (currentSession?: any) => {
			setLoading(true);
			try {
				let session = currentSession;
				if (!session) {
					const { data } = await supabase.auth.getSession();
					session = data.session;
				}

				if (!session) {
					setProfile(null);
					return;
				}

				const res = await apiClient.get("/profiles/me");

				setProfile({
					...res.data,
					email: session.user?.email,
				});
			} catch (err) {
				console.error("Erreur lors du fetch du profil", err);
				setProfile(null);
			} finally {
				setLoading(false);
			}
		},
		[supabase],
	);

	useEffect(() => {
		const {
			data: { subscription },
		} = supabase.auth.onAuthStateChange(async (event, session) => {
			if (session) {
				await refreshProfile(session);
			} else {
				setProfile(null);
				setLoading(false);
			}
		});

		return () => subscription.unsubscribe();
	}, [refreshProfile, supabase]);

	return (
		<UserContext.Provider
			value={{ profile, loading, refreshProfile: () => refreshProfile() }}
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
