import type { FastifyInstance } from "fastify";

export interface BodaccStatus {
	hasProcedure: boolean;
	lastProcedureType?: string;
	lastProcedureDate?: string;
	message: string;
	historique?: Array<{
		type: string;
		date: string;
		daysAgo: number;
	}>;
}

interface BodaccAnnonce {
	dateparution: string;
	familleavis_lib?: string;
	jugement?: string | { nature?: string };
}

export class BodaccService {
	private readonly apiUrl =
		"https://www.bodacc.fr/api/explore/v2.1/catalog/datasets/annonces-commerciales/records";

	constructor(private fastify: FastifyInstance) {}

	async checkHealth(siret: string): Promise<BodaccStatus> {
		const siren = siret.replace(/\s/g, "").substring(0, 9);

		try {
			const params = new URLSearchParams({
				where: `registre="${siren}" AND familleavis="collective"`,
				limit: "10", // ← Retourne les 10 dernières (était 1)
				order_by: "dateparution DESC",
			});

			const response = await fetch(`${this.apiUrl}?${params.toString()}`, {
				headers: {
					Accept: "application/json",
					"User-Agent": "Deviscope-App/1.0",
				},
			});

			if (!response.ok) {
				const errorText = await response.text();
				this.fastify.log.error(
					`${response.status} error from BODACC API: ${errorText}`,
				);
				return {
					hasProcedure: false,
					message: "⚠️ Vérification BODACC indisponible",
				};
			}

			const data = await response.json();

			if (!data.results?.length) {
				return {
					hasProcedure: false,
					message: "Aucune procédure collective détectée au BODACC",
				};
			}

			// Construit l'historique
			const historique = data.results.map((annonce: BodaccAnnonce) => {
				let type = "Procédure collective";
				if (annonce.jugement) {
					try {
						const jugement =
							typeof annonce.jugement === "string"
								? JSON.parse(annonce.jugement)
								: annonce.jugement;
						type = jugement.nature || "Jugement d'ouverture";
					} catch {
						type = "Procédure collective";
					}
				} else {
					type = annonce.familleavis_lib || "Procédure collective";
				}

				const procedureDate = new Date(annonce.dateparution);
				const daysAgo = Math.floor(
					(Date.now() - procedureDate.getTime()) / (1000 * 60 * 60 * 24),
				);

				return {
					type,
					date: annonce.dateparution,
					daysAgo,
				};
			});

			const latest = historique[0];

			// ⚠️ Alerte si récidive
			let messageAlerte = `🔴 Alerte Santé : ${latest.type} (${latest.date})`;
			if (historique.length > 1) {
				messageAlerte += ` - ⚠️ RÉCIDIVE (${historique.length} procédures)`;
			}

			return {
				hasProcedure: true,
				lastProcedureType: latest.type,
				lastProcedureDate: latest.date,
				historique,
				message: messageAlerte,
			};
		} catch (error) {
			this.fastify.log.error(error);
			return {
				hasProcedure: false,
				message: "Vérification BODACC impossible",
			};
		}
	}
}
