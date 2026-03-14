import type { FastifyInstance } from "fastify";

export interface SireneCompany {
	siret: string;
	name: string;
	activityCode: string;
	fullAddress: string;
	isClosed: boolean;
	creationDate: string;
}

export interface BtIndex {
	value: number;
	period: string;
	variationAnnuelle: number | null;
}

export class SireneService {
	private readonly apiUrl = "https://api.insee.fr/api-sirene/3.11";
	private readonly bdmUrl =
		"https://api.insee.fr/series/BDM/V1/data/SERIES_BDM";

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
				const body = await response.json().catch(() => response.text());
				this.fastify.log.error(`Erreur API Sirene ${response.status}:`, body);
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

	/**
	 * Récupère le dernier indice BT01 (coût de la construction)
	 * Utile pour contextualiser les prix d'un devis par rapport au marché actuel
	 */
	async getBtIndex(): Promise<BtIndex | null> {
		try {
			const response = await fetch(
				`${this.bdmUrl}/001565530?lastNObservations=2`,
				{
					headers: {
						Accept: "application/json",
						"X-INSEE-Api-Key-Integration": this.fastify.config.INSEE_API_KEY,
					},
				},
			);

			if (!response.ok) {
				this.fastify.log.warn(`BT01 API error: ${response.status}`);
				return null;
			}

			const data = await response.json();
			const obs = data?.seriesObservations?.Observation?.ObsValue ?? [];

			if (obs.length < 1) return null;

			const latest = obs[obs.length - 1];
			const previous = obs.length >= 2 ? obs[obs.length - 2] : null;

			const value = parseFloat(latest["@value"]);
			const period = latest["@TIME_PERIOD"];
			const variationAnnuelle = previous
				? parseFloat(
						(
							((value - parseFloat(previous["@value"])) /
								parseFloat(previous["@value"])) *
							100
						).toFixed(2),
					)
				: null;

			return { value, period, variationAnnuelle };
		} catch (error) {
			this.fastify.log.error(error, "Erreur BT01");
			return null;
		}
	}
}

/**
 * Construit une adresse complète depuis un objet adresseEtablissement Sirene
 */
type InseeAdresse = {
	numeroVoieEtablissement?: string;
	numeroVoie?: string;
	indiceRepetitionEtablissement?: string;
	typeVoieEtablissement?: string;
	typeVoie?: string;
	libelleVoieEtablissement?: string;
	libelleVoie?: string;
	complementAdresseEtablissement?: string;
	codePostalEtablissement?: string;
	libelleCommuneEtablissement?: string;
};

function buildAddress(adresse: InseeAdresse): string {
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

	const codePostal = adresse.codePostalEtablissement || "";
	const commune = adresse.libelleCommuneEtablissement || "";

	return [parts, `${codePostal} ${commune}`.trim()].filter(Boolean).join(", ");
}
