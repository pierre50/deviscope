// Structure basée sur ton utilisation dans le code
export const MOCK_COMPANY_DATA = {
    siret: "12345678901234",
    name: "ENTREPRISE DE TEST DURAND",
    fullAddress: "123 Rue de la Réussite, 75001 Paris",
    activityCode: "43.21A",
    creationDate: "2015-05-12",
    isClosed: false,
};

/**
 * Mock pour SireneService.getCompanyBySiret
 */
export async function mockGetCompanyBySiret(siret: string) {
    console.log(`[MOCK] Appel Sirene pour le SIRET: ${siret}`);
    
    // Simule un petit délai réseau
    await new Promise((resolve) => setTimeout(resolve, 800));

    // Simulation d'une entreprise introuvable pour certains SIRET de test
    if (siret === "00000000000000") return null;

    return {
        ...MOCK_COMPANY_DATA,
        siret: siret // On renvoie le SIRET passé en paramètre
    };
}