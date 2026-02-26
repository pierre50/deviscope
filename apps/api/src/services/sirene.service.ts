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

			const companyName =
				ul.denominationUniteLegale ||
				`${ul.prenom1UniteLegale || ""} ${ul.nomUniteLegale || ""}`.trim();

			const adresse = etablissement.adresseEtablissement;

			return {
				siret: etablissement.siret,
				name: companyName,
				activityCode: ul.activitePrincipaleUniteLegale,
				isClosed: ul.etatAdministratifUniteLegale === "C",
				creationDate: ul.dateCreationUniteLegale,
				fullAddress: buildAddress(adresse),
			};
		} catch (error) {
			this.fastify.log.error(
				error,
				`Erreur lors de l'appel Sirene pour le SIRET ${siret}`,
			);
			throw error;
		}
	}

	/**
	 * Récupère les détails d'une entreprise via son SIREN
	 * Effectue un second appel pour récupérer l'établissement siège et son adresse complète
	 */
	async getCompanyBySiren(siren: string): Promise<SireneCompany | null> {
		const cleanSiren = siren.replace(/\s/g, "");

		try {
			const apikey = this.fastify.config.INSEE_API_KEY;

			const response = await fetch(`${this.apiUrl}/siren/${cleanSiren}`, {
				method: "GET",
				headers: {
					"X-INSEE-Api-Key-Integration": apikey,
					Accept: "application/json",
				},
			});

			if (response.status === 404) {
				this.fastify.log.warn(
					`SIREN ${cleanSiren} non trouvé sur l'API Sirene`,
				);
				return null;
			}

			if (!response.ok) {
				throw new Error(`Erreur API Sirene: ${response.statusText}`);
			}

			const data = await response.json();
			const ul = data.uniteLegale;
			const periode = ul.periodesUniteLegale?.[0];

			const companyName =
				periode?.denominationUniteLegale ||
				`${ul.prenom1UniteLegale || ""} ${ul.nomUniteLegale || ""}`.trim();

			// Second appel pour récupérer le siège social avec adresse complète
			const siegeResponse = await fetch(
				`${this.apiUrl}/siret?q=siren:${cleanSiren} AND etablissementSiege:true`,
				{
					method: "GET",
					headers: {
						"X-INSEE-Api-Key-Integration": apikey,
						Accept: "application/json",
					},
				},
			);

			if (!siegeResponse.ok) {
				throw new Error(`Erreur API Sirene siège: ${siegeResponse.statusText}`);
			}

			const siegeData = await siegeResponse.json();
			const etablissement = siegeData.etablissements?.[0];
			const adresse = etablissement?.adresseEtablissement;

			return {
				siret: etablissement?.siret ?? `${cleanSiren}00000`,
				name: companyName,
				activityCode: periode?.activitePrincipaleUniteLegale ?? "",
				isClosed: periode?.etatAdministratifUniteLegale === "C",
				creationDate: ul.dateCreationUniteLegale ?? "",
				fullAddress: adresse ? buildAddress(adresse) : "",
			};
		} catch (error) {
			this.fastify.log.error(
				error,
				`Erreur lors de l'appel Sirene pour le SIREN ${siren}`,
			);
			throw error;
		}
	}
}

/**
 * Construit une adresse complète depuis un objet adresseEtablissement Sirene
 */
function buildAddress(adresse: any): string {
	const parts = [
		adresse.numeroVoieEtablissement || adresse.numeroVoie || "",
		adresse.indiceRepetitionEtablissement || "",
		adresse.typeVoieEtablissement || adresse.typeVoie || "",
		adresse.libelleVoieEtablissement || adresse.libelleVoie || "",
		adresse.complementAdresseEtablissement || "",
	]
		.map((s) => s.trim())
		.filter(Boolean)
		.join(" ");

	const codePostal =
		adresse.codePostalEtablissement || adresse.codePostalEtablissement || "";
	const commune =
		adresse.libelleCommuneEtablissement ||
		adresse.libelleCommuneEtablissement ||
		"";

	return [parts, `${codePostal} ${commune}`.trim()].filter(Boolean).join(", ");
}
