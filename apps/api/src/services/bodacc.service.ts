import type { FastifyInstance } from "fastify";

export interface BodaccStatus {
	hasProcedure: boolean;
	lastProcedureType?: string;
	lastProcedureDate?: string;
	message: string;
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
				limit: "1",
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

			const annonce = data.results[0];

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

			return {
				hasProcedure: true,
				lastProcedureType: type,
				lastProcedureDate: annonce.dateparution,
				message: `🔴 Alerte Santé : ${type} (BODACC du ${annonce.dateparution})`,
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
