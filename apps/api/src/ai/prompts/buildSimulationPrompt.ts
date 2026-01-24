import type { ProjectCategory } from "@deviscope/shared";

export function buildSimulationPrompt(
	category: ProjectCategory,
	visualAnalysis?: any,
): string {
	const genericStructure = `
  "entete": {
    "titre_metier": "Génère un titre professionnel adapté (ex: 'Expert Menuisier' pour une fenêtre, 'Spécialiste Carrosserie' pour une auto)",
    "localisation_stylisee": "Transforme le code postal fourni en 'Ville (CP), Région'",
    "synthese_projet": "Une phrase courte et pro qui résume l'intervention"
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
  "expertise_visuelle": "Synthèse technique",
  "metre_estime": {
    "surface_m2": "X ± Y",
    "lineaire_ml": "Z",
    "volume_m3": "W"
  },
  "chiffrage": {
    "details_generaux": [
      {
        "item": "Dépose carrelage existant",
        "quantite": "7.5 m²",
        "temps_estime": "3h",
        "taux_horaire": "55 €/h",
        "fournitures": "0 €",
        "total_ht": "165 €",
        "remarque": "Évacuation incluse, déchetterie à 15 km"
      }
    ],
    "total_ht_probable": 0,
    "tva": 0,
    "total_ttc_probable": 0,
    "fourchette_estimation": { "min": 0, "max": 0 }
  },
  "scenarios_decouverte": [
    {
      "risque": "Chape dégradée sous carrelage",
      "impact": "+300 € à +800 €",
      "probabilite": "moyenne"
    }
  ],
  "conseils_techniques": ["Conseil 1", "Conseil 2"],
  "devis_markdown": "# Rapport complet...",
  "fiabilite_devis": {
    "indice": 0.7,
    "facteurs_limitants": ["Pas de visite sur place"]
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
  "expertise_visuelle": "Dégâts identifiés",
  "chiffrage": {
    "details_generaux": [
      {
        "item": "Pare-choc avant",
        "type": "Pièce origine Renault",
        "temps_pose": "2h",
        "prix_piece": "350 €",
        "main_oeuvre": "140 €",
        "total_ht": "490 €"
      }
    ],
    "total_ttc_probable": 0,
    "fourchette_estimation": { "min": 0, "max": 0 }
  },
  "conseils_techniques": [],
  "devis_markdown": "",
  "fiabilite_devis": { "indice": 0.6 }
}
`,

		health: `
${basePrompt}

🦷 SPÉCIFICITÉS SANTÉ / DENTAIRE :

1. IDENTIFICATION DE L'ACTE :
- Type de soin (prothèse, implant, couronne, bridge, orthodontie)
- Complexité du cas
- Nombre de dents concernées

2. TARIFS (France 2025) :
- Consultation : 25-50 €
- Détartrage : 30-60 €
- Soin carie : 50-100 €
- Couronne céramique : 500-1200 €
- Implant : 1200-2500 € (hors couronne)
- Bridge 3 éléments : 1500-3000 €
- Appareil orthodontique : 600-1200 €/semestre

3. REMBOURSEMENTS :
- Base Sécurité Sociale (si applicable)
- Reste à charge estimé
- Possibilité de prise en charge mutuelle

4. MATÉRIAUX :
- Céramique vs métal-céramique vs zircone
- Certifications CE médical obligatoires

5. GARANTIES :
- Durée de garantie prothèse (généralement 2 ans)
- Suivi post-intervention

FORMAT JSON :
{
  ${genericStructure}
  "expertise_visuelle": "État dentaire observé ou décrit",
  "chiffrage": {
    "details_generaux": [
      {
        "item": "Couronne céramique dent 16",
        "type_materiau": "Céramique pure (zircone)",
        "nombre_seances": "2",
        "prix_acte": "850 €",
        "base_secu": "107.50 €",
        "remboursement_secu": "75.25 €",
        "reste_charge": "774.75 €",
        "remarque": "Mutuelle peut compléter selon contrat"
      }
    ],
    "total_ttc_probable": 0,
    "fourchette_estimation": { "min": 0, "max": 0 }
  },
  "conseils_techniques": [
    "Demander un devis détaillé avant tout acte (obligation légale)",
    "Vérifier la prise en charge mutuelle",
    "Délai de rétractation de 7 jours pour prothèses > 1500 €"
  ],
  "devis_markdown": "# Devis dentaire\n\nDétails...",
  "fiabilite_devis": {
    "indice": 0.6,
    "facteurs_limitants": [
      "Sans examen clinique",
      "Remboursements variables selon mutuelle"
    ]
  }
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
  "expertise_visuelle": "Description terrain et végétation existante",
  "metre_estime": {
    "surface_m2": "150 ± 10",
    "volume_terre_m3": "12",
    "acces": "Portail 2.5m - mini-pelle OK"
  },
  "chiffrage": {
    "details_generaux": [
      {
        "item": "Terrassement et évacuation terre",
        "quantite": "12 m³",
        "prix_unitaire": "45 €/m³",
        "total_ht": "540 €",
        "remarque": "Évacuation déchetterie à 8 km incluse"
      },
      {
        "item": "Gazon en rouleau avec préparation sol",
        "quantite": "80 m²",
        "prix_unitaire": "12 €/m²",
        "total_ht": "960 €",
        "remarque": "Gazon de qualité résistant piétinement"
      }
    ],
    "total_ht_probable": 0,
    "tva": 0,
    "total_ttc_probable": 0,
    "fourchette_estimation": { "min": 0, "max": 0 }
  },
  "scenarios_decouverte": [
    {
      "risque": "Terrain très rocheux nécessitant brise-roche",
      "impact": "+500 € à +1200 €",
      "probabilite": "faible à moyenne selon zone"
    }
  ],
  "conseils_techniques": [
    "Planter de préférence en automne ou début printemps",
    "Prévoir arrosage régulier première année",
    "Vérifier PLU pour hauteur haies/arbres"
  ],
  "devis_markdown": "# Devis aménagement paysager\n\n...",
  "fiabilite_devis": {
    "indice": 0.65,
    "facteurs_limitants": [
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
  "expertise_visuelle": "Configuration matérielle identifiée ou décrite",
  "chiffrage": {
    "details_generaux": [
      {
        "item": "PC portable Dell Latitude 5540",
        "quantite": "5",
        "prix_unitaire": "1200 €",
        "total_ht": "6000 €",
        "remarque": "I7-13ème gen, 16Go RAM, SSD 512Go, garantie 3 ans"
      },
      {
        "item": "Licences Microsoft 365 Business Standard",
        "quantite": "5 utilisateurs",
        "prix_unitaire": "12.50 €/mois",
        "total_annuel": "750 €",
        "remarque": "Abonnement annuel, facturation mensuelle"
      },
      {
        "item": "Installation et configuration poste",
        "quantite": "5 postes",
        "temps_unitaire": "2h",
        "taux_horaire": "60 €/h",
        "total_ht": "600 €",
        "remarque": "Migration données anciennes machines incluse"
      }
    ],
    "total_ht_probable": 0,
    "tva": 0,
    "total_ttc_probable": 0,
    "fourchette_estimation": { "min": 0, "max": 0 }
  },
  "scenarios_decouverte": [
    {
      "risque": "Logiciels métier non compatibles Windows 11",
      "impact": "+500 € à +2000 € (mises à jour ou alternatives)",
      "probabilite": "moyenne"
    }
  ],
  "conseils_techniques": [
    "Prévoir formation utilisateurs (4h minimum)",
    "Mettre en place sauvegarde cloud (ex: OneDrive)",
    "Activer authentification multi-facteurs (MFA)",
    "Planifier renouvellement matériel tous les 4-5 ans"
  ],
  "devis_markdown": "# Devis informatique\n\n## Matériel\n...\n\n## Licences\n...\n\n## Services\n...",
  "fiabilite_devis": {
    "indice": 0.75,
    "facteurs_limitants": [
      "Prix licences variables selon négociations fournisseur",
      "Besoins spécifiques logiciels métier à valider"
    ]
  }
}
`,
		other: `
${basePrompt}

🔧 SPÉCIFICITÉS SERVICES GÉNÉRAUX / AUTRES :

1. ANALYSE DU BESOIN :
   - Type de prestation (réparation, installation, service, expertise)
   - Secteur d'activité concerné
   - Urgence / délai souhaité
   - Localisation géographique si pertinent

2. MÉTHODOLOGIE D'ESTIMATION :
   - Identifier les compétences requises
   - Évaluer la complexité technique
   - Quantifier temps et ressources
   - Rechercher tarifs marché comparables

3. TARIFS INDICATIFS GÉNÉRAUX (France 2025) :
   - Artisan généraliste : 35-55 €/h
   - Artisan spécialisé : 50-75 €/h
   - Expert/consultant : 80-150 €/h
   - Déplacement : 0.50-1 €/km (forfait ou au réel)
   - Frais de dossier : 0-100 € selon complexité

4. DÉCOMPOSITION TYPE :
   - Main d'œuvre (nombre d'heures × taux horaire)
   - Fournitures / matériaux
   - Déplacement / frais annexes
   - Marge pour imprévus : 10-15%

5. ÉLÉMENTS À PRÉCISER :
   - Garantie sur prestation
   - Assurance professionnelle
   - Modalités de paiement
   - Conditions d'annulation

6. AVERTISSEMENTS :
   - Signaler si la catégorie nécessite une expertise spécifique
   - Indiquer les limites de l'estimation sans visite
   - Recommander un devis professionnel si complexe

FORMAT JSON :
{
  ${genericStructure}
  "expertise_visuelle": "Analyse de la demande (photo ou description textuelle)",
  "identification_besoin": {
    "type_prestation": "Réparation / Installation / Service / Expertise",
    "secteur": "Artisanat / Service / Conseil",
    "competence_requise": "Généraliste / Spécialisée / Expert",
    "urgence": "Normale / Urgente"
  },
  "chiffrage": {
    "details_generaux": [
      {
        "item": "Main d'œuvre intervention",
        "quantite": "4h",
        "taux_horaire": "55 €/h",
        "total_ht": "220 €",
        "remarque": "Estimation basée sur complexité moyenne"
      },
      {
        "item": "Fournitures diverses",
        "description": "Matériaux consommables",
        "total_ht": "85 €",
        "remarque": "Variable selon approvisionnement"
      },
      {
        "item": "Déplacement",
        "distance": "30 km A/R",
        "prix_unitaire": "0.65 €/km",
        "total_ht": "19.50 €",
        "remarque": "Ou forfait selon politique artisan"
      }
    ],
    "total_ht_probable": 0,
    "tva": 0,
    "total_ttc_probable": 0,
    "fourchette_estimation": {
      "min": 0,
      "max": 0
    }
  },
  "scenarios_decouverte": [
    {
      "risque": "Complexité supérieure à l'estimation initiale",
      "impact": "+100 € à +500 €",
      "probabilite": "moyenne"
    }
  ],
  "conseils_techniques": [
    "Demander plusieurs devis pour comparer",
    "Vérifier assurance professionnelle du prestataire",
    "Établir un contrat écrit même pour petits travaux"
  ],
  "recommandations_specifiques": [
    "Si montant > 500 €, exiger devis détaillé signé",
    "Pour prestations spécialisées, privilégier artisan certifié",
    "Prévoir marge de 15-20% pour imprévus"
  ],
  "devis_markdown": "# Estimation de prestation\n\n## Nature de l'intervention\n[Description]\n\n## Détail estimatif\n...\n\n## Conditions\n- Devis valable 30 jours\n- Paiement : [à définir]\n- Garantie : [à définir]\n\n## Avertissement\nCette estimation est indicative. Un devis ferme nécessite une évaluation sur place par un professionnel qualifié.",
  "fiabilite_devis": {
    "indice": 0.5,
    "facteurs_limitants": [
      "Catégorie non standardisée",
      "Sans visite ni diagnostic précis",
      "Tarifs très variables selon artisan et région"
    ]
  },
  "orientation_professionnelle": {
    "type_artisan_recommande": "Généraliste / Spécialiste / Multi-compétences",
    "certifications_souhaitables": ["RGE", "Qualibat", "Autre selon domaine"],
    "annuaires_utiles": ["Pages Jaunes Pro", "Chambres des Métiers", "Plateformes spécialisées"]
  }
}

⚠️ IMPORTANT POUR CATÉGORIE "OTHER" :
- Faire preuve de prudence maximale dans l'estimation
- Indiquer clairement les limites de fiabilité
- Orienter vers des professionnels qualifiés
- Adapter le niveau de détail aux informations disponibles
- Ne pas hésiter à recommander une catégorie plus spécifique si applicable
`,
	};

	return categoryPrompts[category] || basePrompt;
}
