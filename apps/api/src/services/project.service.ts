import { supabase } from "../lib/supabase";

export const ProjectService = {
	async getAll() {
		const { data, error } = await supabase.client
			.from("projects")
			.select("*")
			.order("created_at", { ascending: false });

		if (error) throw error;
		return data;
	},

	async getById(id: string) {
		const { data, error } = await supabase.client
			.from("projects")
			.select("*")
			.eq("id", id)
			.single();

		if (error) throw error;
		return data;
	},

	async create(payload: {
		category: string;
		chat_state: any;
		user_id?: string;
	}) {
		const { data, error } = await supabase.client
			.from("projects")
			.insert([payload])
			.select()
			.single();

		if (error) throw error;
		return data;
	},

	async update(id: string, updates: any) {
		if (Object.keys(updates).length === 0) return null;

		const { data, error } = await supabase.client
			.from("projects")
			.update(updates)
			.eq("id", id)
			.select()
			.single();

		if (error) throw error;
		return data;
	},

	async delete(id: string) {
		const { error } = await supabase.client
			.from("projects")
			.delete()
			.eq("id", id);
		if (error) throw error;
		return true;
	},

	// Dans ton ProjectService
	async analyze(id: string, payload: any) {
		console.log(`🤖 Simulation IA pour le projet ${id}`, payload);

		// 1. Simulation d'un délai réseau/réflexion
		await new Promise((resolve) => setTimeout(resolve, 2500));

		// 2. Construction de la réponse "IA" multi-messages
		const aiResponse = {
			messages: [
				{
					role: "bot",
					type: "text",
					content: "Analyse terminée ! J'ai passé au crible vos documents.",
				},
				{
					role: "bot",
					type: "file",
					content: "Voici votre rapport d'expertise détaillé au format PDF.",
					fileData: {
						name: "Expertise_Technique.pdf",
						type: "application/pdf",
						size: 102400,
						url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", // URL de test
					},
				},
				{
					role: "bot",
					type: "text",
					content:
						"En résumé : Le devis est conforme, mais j'ai noté une incohérence sur les prix des matériaux au m².",
				},
			],
		};

		return aiResponse;
	},
};
