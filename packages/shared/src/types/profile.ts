export interface UserProfile {
	id: string;
	email: string;
	firstName?: string;
	lastName?: string;
	avatarUrl?: string;
	role: "admin" | "user" | "enterprise" | "guest";
	zipCode?: string;
	region?: string;
	country?: string;
	creditsBalance: number;
	planType: "free" | "pro" | "enterprise";
	subscriptionStatus:
		| "active"
		| "past_due"
		| "canceled"
		| "unpaid"
		| "inactive";
	stripeCustomerId?: string;
	nextResetDate?: string;
	analysesRemaining: number;
}

export type InitialSignupValues = {
	zipCode?: string;
};

export interface UserStats {
	totalAnalysesDone: number;
	totalSimulations: number;
	totalQuoteAnalyses: number;
	totalProjects: number;
	lastActivityAt: string | null;
}
