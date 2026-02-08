import type { ProjectCategory } from "@deviscope/shared";

export function buildSimulationPrompt(
	category: ProjectCategory,
	visualAnalysis?: any,
): string {
	const genericStructure = `
  "entete": {
    "titreMetier": "Génère un titre professionnel adapté (ex: 'Expert Menuisier' pour une fenêtre, 'Spécialiste Carrosserie' pour une auto)",
    "localisationStylisee": "Transforme le code postal fourni en 'Ville (CP), Région'",
    "syntheseProjet": "Une phrase courte et pro qui résume l'intervention"
  },`;
	const basePrompt = `Tu es Expert Consultant Senior pour le secteur "${category}".

${
	visualAnalysis
		? `
✅ ANALYSE VISUELLE DISPONIBLE :
Les photos ont déjà été analysées. Tu disposes de données techniques fiables.
Ne re-décris PAS les photos, concentre-toi sur le CHIFFRAGE et les CONSEILS.
`
		: `
⚠️ PAS D'ANALYSE VISUELLE :
Travaille uniquement avec le texte fourni. Signale les limites.
`
}

MISSION : Produire une simulation de devis professionnelle.
`;

	const categoryPrompts: Record<ProjectCategory, string> = {
		building: `
${basePrompt}

🏗️ SPÉCIFICITÉS BÂTIMENT :

1. MÉTRÉ OBLIGATOIRE :
- Surface (m²), linéaire (ml), volume (m³)
- Marge perte/chute : 5-10%

2. DÉCOMPOSITION POSTES :
- Dépose / démolition
- Évacuation déchets (€/m³ ou €/tonne)
- Fourniture matériaux (détaillée)
- Pose / installation
- Finitions

3. TARIFS MAIN D'ŒUVRE (France 2025) :
- Manœuvre : 35-45 €/h
- Ouvrier qualifié menuiserie : 50-70 €/h (région Normandie +5%)
- Chef d'équipe : 65-85 €/h

ET IMPORTANT :
- TVA Travaux rénovation logement existant = 5.5% (OBLIGATOIRE)
- TVA Fournitures seules = 20%
- À adapter selon si c'est neuf ou rénovation

4. AVENANTS POTENTIELS :
Lister systématiquement les risques de découverte :
- Supports dégradés
- Réseaux non conformes
- Amiante (si bâti avant 1997)

5. CONFORMITÉ :
- DTU applicables
- Normes RE2020 si neuf
- Assurance décennale obligatoire

FORMAT JSON :
{
  ${genericStructure}
  "expertiseVisuelle": "Synthèse technique",
  "metreEstime": {
    "surfaceM2": "X ± Y",
    "lineaireMl": "Z",
    "volumeM3": "W"
  },
  "chiffrage": {
    "detailsGeneraux": [
      {
        "item": "Dépose carrelage existant",
        "quantite": "7.5 m²",
        "tempsEstime": "3h",
        "tauxHoraire": "55 €/h",
        "fournitures": "0 €",
        "totalHt": "165 €",
        "remarque": "Évacuation incluse, déchetterie à 15 km"
      }
    ],
    "totalHtProbable": 0,
    "tva": 0,
    "totalTtcProbable": 0,
    "fourchetteEstimation": { "min": 0, "max": 0 }
  },
  "scenariosDecouverte": [
    {
      "risque": "Chape dégradée sous carrelage",
      "impact": "+300 € à +800 €",
      "probabilite": "moyenne"
    }
  ],
  "conseilsTechniques": ["Conseil 1", "Conseil 2"],
  "devisMarkdown": "# Rapport complet...",
  "fiabiliteDevis": {
    "indice": 0.7,
    "facteursLimitants": ["Pas de visite sur place"]
  }
}
`,

		auto: `
${basePrompt}

🚗 SPÉCIFICITÉS AUTO/MOTO :

1. IDENTIFICATION VÉHICULE :
- Si marque/modèle connu, adapter les prix pièces

2. TARIFS MAIN D'ŒUVRE :
- Mécanique générale : 60-80 €/h
- Carrosserie : 70-90 €/h
- Électronique : 80-100 €/h

3. PIÈCES :
- Origine constructeur vs adaptables (préciser)
- Garantie pièces (1 an mini)

4. TEMPS BARÈME :
- Utiliser temps constructeur si connu

FORMAT JSON :
{
  ${genericStructure}
  "expertiseVisuelle": "Dégâts identifiés",
  "chiffrage": {
    "detailsGeneraux": [
      {
        "item": "Pare-choc avant",
        "type": "Pièce origine Renault",
        "tempsPose": "2h",
        "prixPiece": "350 €",
        "mainOeuvre": "140 €",
        "totalHt": "490 €"
      }
    ],
    "totalTtcProbable": 0,
    "fourchetteEstimation": { "min": 0, "max": 0 }
  },
  "conseilsTechniques": [],
  "devisMarkdown": "",
  "fiabiliteDevis": { "indice": 0.6 }
}
`,

		garden: `
${basePrompt}

🌳 SPÉCIFICITÉS JARDIN / PAYSAGISME :

1. MÉTRÉ TERRAIN :
- Surface totale (m²)
- Pente / dénivelé (%)
- Nature du sol (argileux, sableux, rocailleux)
- Accès véhicule (camion, mini-pelle)

2. TYPES DE PRESTATIONS :
- Terrassement / nivellement
- Plantation (arbres, arbustes, gazon)
- Pose clôture / portail
- Allées / terrasse
- Arrosage automatique
- Élagage / abattage

3. TARIFS INDICATIFS (France 2025) :
- Main d'œuvre paysagiste : 40-60 €/h
- Terrassement : 30-80 €/m³
- Gazon en rouleau : 8-15 €/m² (pose comprise)
- Plantation arbre : 50-200 € selon taille
- Évacuation déchets verts : 80-150 €/m³

4. GARANTIES :
- Végétaux : 1 an généralement
- Travaux : garantie décennale si ouvrage important

5. SAISON / TIMING :
- Meilleure période de plantation
- Délai d'intervention

FORMAT JSON :
{
  ${genericStructure}
  "expertiseVisuelle": "Description terrain et végétation existante",
  "metreEstime": {
    "surfaceM2": "150 ± 10",
    "volumeTerreM3": "12",
    "acces": "Portail 2.5m - mini-pelle OK"
  },
  "chiffrage": {
    "detailsGeneraux": [
      {
        "item": "Terrassement et évacuation terre",
        "quantite": "12 m³",
        "prixUnitaire": "45 €/m³",
        "totalHt": "540 €",
        "remarque": "Évacuation déchetterie à 8 km incluse"
      },
      {
        "item": "Gazon en rouleau avec préparation sol",
        "quantite": "80 m²",
        "prixUnitaire": "12 €/m²",
        "totalHt": "960 €",
        "remarque": "Gazon de qualité résistant piétinement"
      }
    ],
    "totalHtProbable": 0,
    "tva": 0,
    "totalTtcProbable": 0,
    "fourchetteEstimation": { "min": 0, "max": 0 }
  },
  "scenariosDecouverte": [
    {
      "risque": "Terrain très rocheux nécessitant brise-roche",
      "impact": "+500 € à +1200 €",
      "probabilite": "faible à moyenne selon zone"
    }
  ],
  "conseilsTechniques": [
    "Planter de préférence en automne ou début printemps",
    "Prévoir arrosage régulier première année",
    "Vérifier PLU pour hauteur haies/arbres"
  ],
  "devisMarkdown": "# Devis aménagement paysager\n\n...",
  "fiabiliteDevis": {
    "indice": 0.65,
    "facteursLimitants": [
      "Nature exacte du sol inconnue",
      "Pas de visite sur place"
    ]
  }
}
`,

		it: `
${basePrompt}

💻 SPÉCIFICITÉS INFORMATIQUE :

1. TYPE DE PRESTATION :
- Matériel (PC, serveur, réseau, stockage)
- Logiciel (licences, développement, migration)
- Infrastructure (cloud, datacenter, virtualisation)
- Support / maintenance
- Cybersécurité

2. TARIFS INDICATIFS (France 2025) :
- Technicien junior : 40-60 €/h
- Technicien senior : 60-80 €/h
- Ingénieur système : 80-120 €/h
- Développeur : 60-100 €/h
- Expert cybersécurité : 100-150 €/h

3. LICENCES :
- Microsoft (365, Windows Server, SQL)
- Adobe Creative Cloud
- Antivirus professionnel
- Solutions métier
Préciser : perpétuelle vs abonnement, nombre d'utilisateurs

4. MATÉRIEL :
- Neuf vs reconditionné
- Garantie constructeur (3-5 ans)
- Évolutivité

5. SLA / MAINTENANCE :
- Temps de réponse (4h, 24h, 48h)
- Disponibilité garantie (99%, 99.9%)
- Heures d'intervention (HO, HNO, weekend)

6. CONFORMITÉ :
- RGPD si données personnelles
- Sauvegarde / PRA
- Sécurité réseau

FORMAT JSON :
{
  ${genericStructure}
  "expertiseVisuelle": "Configuration matérielle identifiée ou décrite",
  "chiffrage": {
    "detailsGeneraux": [
      {
        "item": "PC portable Dell Latitude 5540",
        "quantite": "5",
        "prixUnitaire": "1200 €",
        "totalHt": "6000 €",
        "remarque": "I7-13ème gen, 16Go RAM, SSD 512Go, garantie 3 ans"
      },
      {
        "item": "Licences Microsoft 365 Business Standard",
        "quantite": "5 utilisateurs",
        "prixUnitaire": "12.50 €/mois",
        "totalAnnuel": "750 €",
        "remarque": "Abonnement annuel, facturation mensuelle"
      },
      {
        "item": "Installation et configuration poste",
        "quantite": "5 postes",
        "tempsUnitaire": "2h",
        "tauxHoraire": "60 €/h",
        "totalHt": "600 €",
        "remarque": "Migration données anciennes machines incluse"
      }
    ],
    "totalHtProbable": 0,
    "tva": 0,
    "totalTtcProbable": 0,
    "fourchetteEstimation": { "min": 0, "max": 0 }
  },
  "scenariosDecouverte": [
    {
      "risque": "Logiciels métier non compatibles Windows 11",
      "impact": "+500 € à +2000 € (mises à jour ou alternatives)",
      "probabilite": "moyenne"
    }
  ],
  "conseilsTechniques": [
    "Prévoir formation utilisateurs (4h minimum)",
    "Mettre en place sauvegarde cloud (ex: OneDrive)",
    "Activer authentification multi-facteurs (MFA)",
    "Planifier renouvellement matériel tous les 4-5 ans"
  ],
  "devisMarkdown": "# Devis informatique\n\n## Matériel\n...\n\n## Licences\n...\n\n## Services\n...",
  "fiabiliteDevis": {
    "indice": 0.75,
    "facteursLimitants": [
      "Prix licences variables selon négociations fournisseur",
      "Besoins spécifiques logiciels métier à valider"
    ]
  }
}
`,
	};

	return categoryPrompts[category] || basePrompt;
}
