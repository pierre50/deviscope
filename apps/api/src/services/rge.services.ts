import type { FastifyInstance } from "fastify";

export interface RgeStatus {
	isRge: boolean;
	certifications: RgeCertification[];
	message: string;
}

export interface RgeCertification {
	qualification: string;
	organisme: string;
	dateDebut: string | null;
	dateFin: string | null;
}

interface RgeApiResult {
	nom_qualification?: string;
	organisme?: string;
	lien_date_debut?: string;
	lien_date_fin?: string;
}

const RGE_API_URL =
	"https://data.ademe.fr/data-fair/api/v1/datasets/liste-des-entreprises-rge-2/lines";

export class RgeService {
	constructor(private fastify: FastifyInstance) {}

	async checkStatus(siret: string): Promise<RgeStatus> {
		const cleanSiret = siret.replace(/\s/g, "");

		try {
			const url = `${RGE_API_URL}?qs=siret%3A${cleanSiret}&size=10`;
			const response = await fetch(url, {
				headers: { Accept: "application/json" },
			});

			if (!response.ok) {
				this.fastify.log.error(
					`RGE API error: ${response.status} ${response.statusText}`,
				);
				return {
					isRge: false,
					certifications: [],
					message: "Erreur lors de la requête API RGE",
				};
			}

			const data = await response.json();
			const results = data.results ?? [];

			if (results.length === 0) {
				return {
					isRge: false,
					certifications: [],
					message: "Aucune certification RGE valide trouvée",
				};
			}

			const now = new Date();
			const valid = results.filter((c: RgeApiResult) => {
				if (!c.lien_date_fin) return true;
				return new Date(c.lien_date_fin) > now;
			});

			if (valid.length === 0) {
				return {
					isRge: false,
					certifications: [],
					message: "Certifications RGE expirées",
				};
			}

			return {
				isRge: true,
				certifications: valid.map((c: RgeApiResult) => ({
					qualification: c.nom_qualification ?? null,
					organisme: c.organisme ?? null,
					dateDebut: c.lien_date_debut ?? null,
					dateFin: c.lien_date_fin ?? null,
				})),
				message: `${valid.length} certification(s) RGE valide(s)`,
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
