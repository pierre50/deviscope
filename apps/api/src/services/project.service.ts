import { supabase } from "../lib/supabase";

export const ProjectService = {
	// 1. GET ALL - Filtré par utilisateur
	async getAll(userId: string) {
		const { data, error } = await supabase.client
			.from("projects")
			.select("*")
			.eq("user_id", userId)
			.order("created_at", { ascending: false });

		if (error) throw error;
		return data;
	},

	// 2. GET BY ID - Double vérification ID projet + ID user
	async getById(id: string, userId: string) {
		const { data, error } = await supabase.client
			.from("projects")
			.select("*")
			.eq("id", id)
			.eq("user_id", userId)
			.single();

		if (error) throw error;
		return data;
	},

	// 3. CREATE - Le user_id est maintenant requis
	async create(payload: {
		category: string;
		chat_state: any;
		user_id: string; // 🛡️ Requis pour l'intégrité
	}) {
		const { data, error } = await supabase.client
			.from("projects")
			.insert([payload])
			.select()
			.single();

		if (error) throw error;
		return data;
	},

	// 4. UPDATE - Sécurisé par userId
	async update(id: string, userId: string, updates: any) {
		if (Object.keys(updates).length === 0) return null;

		const { data, error } = await supabase.client
			.from("projects")
			.update(updates)
			.eq("id", id)
			.eq("user_id", userId)
			.select()
			.single();

		if (error) throw error;
		return data;
	},

	// 5. DELETE - Sécurisé par userId
	async delete(id: string, userId: string) {
		const { error } = await supabase.client
			.from("projects")
			.delete()
			.eq("id", id)
			.eq("user_id", userId);

		if (error) throw error;
		return true;
	},

	// 6. ANALYZE - Sécurisé pour éviter de lancer une IA sur un projet tiers
	async analyze(id: string, userId: string, payload: any) {
		const project = await this.getById(id, userId);
		if (!project) throw new Error("Projet non trouvé ou accès refusé");

		console.log(
			`🤖 Simulation IA pour le projet ${id} de l'utilisateur ${userId}`,
			payload,
		);

		await new Promise((resolve) => setTimeout(resolve, 2500));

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
						url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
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
