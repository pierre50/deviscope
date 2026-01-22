import type { FastifyInstance } from "fastify";

export interface SireneCompany {
	siret: string;
	name: string;
	activityCode: string;
	fullAddress: string;
	isClosed: boolean;
	creationDate: string;
}

export class SireneService {
	private readonly apiUrl = "https://api.insee.fr/api-sirene/3.11";

	constructor(private fastify: FastifyInstance) {}

	/**
	 * Récupère les détails d'un artisan via son SIRET
	 */
	async getCompanyBySiret(siret: string): Promise<SireneCompany | null> {
		const cleanSiret = siret.replace(/\s/g, "");

		try {
			// Note: Tu peux gérer ici la récupération du token ou utiliser un token fixe
			// si tu as pris le jeton "personnel" longue durée.
			const apikey = this.fastify.config.INSEE_API_KEY;

			const response = await fetch(`${this.apiUrl}/siret/${cleanSiret}`, {
				method: "GET",
				headers: {
					"X-INSEE-Api-Key-Integration": apikey,
					Accept: "application/json",
				},
			});

			if (response.status === 404) {
				this.fastify.log.warn(
					`SIRET ${cleanSiret} non trouvé sur l'API Sirene`,
				);
				return null;
			}

			if (!response.ok) {
				throw new Error(`Erreur API Sirene: ${response.statusText}`);
			}

			const data = await response.json();
			const etablissement = data.etablissement;
			const ul = etablissement.uniteLegale;

			// Construction du nom (Gère les entreprises individuelles et les sociétés)
			const companyName =
				ul.denominationUniteLegale ||
				`${ul.prenom1UniteLegale || ""} ${ul.nomUniteLegale || ""}`.trim();

			const adresse = etablissement.adresseEtablissement;

			return {
				siret: etablissement.siret,
				name: companyName,
				activityCode: ul.activitePrincipaleUniteLegale, // ex: 43.21A
				isClosed: ul.etatAdministratifUniteLegale === "C", // 'A' actif, 'C' cessée
				creationDate: ul.dateCreationUniteLegale,
				fullAddress:
					`${adresse.numeroVoie || ""} ${adresse.typeVoie || ""} ${adresse.libelleVoie || ""} ${adresse.codePostalEtablissement || ""} ${adresse.libelleCommuneEtablissement || ""}`.trim(),
			};
		} catch (error) {
			this.fastify.log.error(
				error,
				`Erreur lors de l'appel Sirene pour le SIRET ${siret}`,
			);
			throw error;
		}
	}
}
