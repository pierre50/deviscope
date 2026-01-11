import { supabase } from "../lib/supabase";

export const ProfileService = {
	async getByUserId(userId: string) {
		const { data, error } = await supabase.client
			.from("profiles")
			.select("*")
			.eq("id", userId)
			.single();

		if (error) throw error;
		return data;
	},

	async update(userId: string, updates: any) {
		if (Object.keys(updates).length === 0) return null;

		const { data, error } = await supabase.client
			.from("profiles")
			.update({
				...updates,
				updated_at: new Date().toISOString(),
			})
			.eq("id", userId)
			.select()
			.single();

		if (error) throw error;
		return data;
	},
};
