export interface UserProfile {
	id: string;
	email: string;
	firstName?: string;
	lastName?: string;
	avatarUrl?: string;
	role: "admin" | "user" | "enterprise" | "guest";
}
