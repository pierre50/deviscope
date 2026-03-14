const MOCK_COMPANIES: Record<
	string,
	{
		siret: string;
		name: string;
		fullAddress: string;
		activityCode: string;
		creationDate: string;
		isClosed: boolean;
	}
> = {
	// Cas 1 : Plomberie Martin & Fils (Lyon)
	"48291037500023": {
		siret: "48291037500023",
		name: "PLOMBERIE MARTIN ET FILS",
		fullAddress: "12 rue des Artisans, 69003 Lyon",
		activityCode: "43.22A",
		creationDate: "2008-03-15",
		isClosed: false,
	},
	// Cas 3 : IsoRénov Expert (Toulouse)
	"73829104500041": {
		siret: "73829104500041",
		name: "ISORENOV EXPERT",
		fullAddress: "8 allée des Mousquetaires, 31000 Toulouse",
		activityCode: "43.29A",
		creationDate: "2012-07-22",
		isClosed: false,
	},
	// Cas 4 : Dépannage Plomberie Express (Paris 11e)
	"52109384700018": {
		siret: "52109384700018",
		name: "DEPANNAGE PLOMBERIE EXPRESS",
		fullAddress: "45 rue de la Roquette, 75011 Paris",
		activityCode: "43.22A",
		creationDate: "2018-01-10",
		isClosed: false,
	},
};

/**
 * Mock pour SireneService.getCompanyBySiret
 */
export async function mockGetCompanyBySiret(siret: string) {
	await new Promise((resolve) => setTimeout(resolve, 800));

	return (
		MOCK_COMPANIES[siret] ?? {
			siret,
			name: "ENTREPRISE INCONNUE",
			fullAddress: "Adresse non renseignée",
			activityCode: "43.99Z",
			creationDate: "2015-01-01",
			isClosed: false,
		}
	);
}
