import type { FastifyInstance } from "fastify";

export interface RgeStatus {
	isRge: boolean;
	certifications: any[];
	message: string;
}

export class RgeService {
	constructor(private fastify: FastifyInstance) {}

	async checkStatus(siret: string): Promise<RgeStatus> {
		const cleanSiret = siret.replace(/\s/g, "");
		const now = new Date().toISOString();

		try {
			// On utilise l'instance Supabase déjà présente sur Fastify
			const { data, error } = await this.fastify.supabase
				.from("pros_rge")
				.select("nom_qualification, organisme, lien_date_debut, lien_date_fin")
				.eq("siret", cleanSiret)
				.gt("lien_date_fin", now);

			if (error) {
				this.fastify.log.error(error);
				return {
					isRge: false,
					certifications: [],
					message: "Erreur lors de la requête base de données",
				};
			}

			if (!data || data.length === 0) {
				return {
					isRge: false,
					certifications: [],
					message: "Aucune certification RGE valide trouvée",
				};
			}

			return {
				isRge: true,
				certifications: data.map((c: any) => ({
					qualification: c.nom_qualification,
					organisme: c.organisme,
					dateDebut: c.lien_date_debut,
					dateFin: c.lien_date_fin,
				})),
				message: `${data.length} certification(s) RGE valide(s)`,
			};
		} catch (error) {
			this.fastify.log.error(error);
			return {
				isRge: false,
				certifications: [],
				message: "Erreur interne de vérification RGE",
			};
		}
	}
}
