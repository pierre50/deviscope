import type { ProjectCategory } from "@deviscope/shared";

const genericStructure = `
  "entete": {
    "titre": "Titre court du projet (max 5 mots, ex: 'Ravalement façade 80m²')",
    "titreMetier": "Titre professionnel (ex: 'Artisan Carreleur Qualifié')",
    "localisationStylisee": "Ville (CP), Région",
    "syntheseProjet": "Phrase courte résumant l'intervention"
  },`;

const metreEstimeStructure = `
  "metreEstime": {
    "items": [
      {
        "label": "Nom de la mesure",
        "valeur": "Valeur avec unité",
        "precision": "±X unité ou null si non applicable",
        "description": "Détails ou remarque complémentaire"
      }
    ]
  },`;

const formatTarif = (tarif: number, coef: number) => Math.round(tarif * coef);

type PromptGenerator = (params: {
	region: string;
	coefficientTarif: number;
}) => string;

// Mise à jour de la définition du Record
export const categoryPrompts: Record<
	ProjectCategory,
	string | PromptGenerator
> = {
	building: ({ region, coefficientTarif }) => `
🏗️ SPÉCIFICITÉS BÂTIMENT :

1. MÉTRÉ OBLIGATOIRE :
   - Surface (m²) : sol, murs, plafond
   - Linéaire (ml) : plinthes, joints, cornières
   - Volume (m³) : pour évacuation déchets
   - **Marge perte/chute : 5-10%** (intègre-la dans les quantités)

2. DÉCOMPOSITION POSTES (exhaustive) :
   ✓ Dépose / démolition (avec temps et évacuation)
   ✓ Préparation supports (ragréage, rebouchage)
   ✓ Étanchéité si salle d'eau (SEL/SPEC obligatoire)
   ✓ Plomberie (arrivées, évacuations, robinetterie)
   ✓ Électricité (norme NF C 15-100 zones salle d'eau)
   ✓ Fourniture matériaux (détail : marque, ref, qté)
   ✓ Pose / installation (temps réaliste)
   ✓ Finitions (joints, silicone, peinture, nettoyage)
   ✓ Protection chantier et nettoyage final

3. TARIFS MAIN D'ŒUVRE (France 2025, ${region}) :
   ${coefficientTarif !== 1.0 ? `⚠️ TARIFS AJUSTÉS POUR ${region.toUpperCase()} (×${coefficientTarif.toFixed(2)}, ${coefficientTarif > 1.0 ? "+" : ""}${((coefficientTarif - 1) * 100).toFixed(0)}%)\n   ` : ""}
   - Manœuvre : ${formatTarif(40, coefficientTarif)}-${formatTarif(45, coefficientTarif)} €/h
   - Carreleur qualifié : ${formatTarif(55, coefficientTarif)}-${formatTarif(65, coefficientTarif)} €/h
   - Plombier : ${formatTarif(60, coefficientTarif)}-${formatTarif(70, coefficientTarif)} €/h
   - Électricien : ${formatTarif(55, coefficientTarif)}-${formatTarif(65, coefficientTarif)} €/h
   - Chef d'équipe : ${formatTarif(70, coefficientTarif)}-${formatTarif(80, coefficientTarif)} €/h
   
   → Utilise directement ces tarifs (déjà ajustés pour ${region})
   
     ⚠️ Adapte selon complexité détectée :
   - Simple : taux bas de la fourchette
   - Moyenne : taux médian
   - Complexe : taux haut + majoration 10-20%

4. TVA (CRITIQUE) :
   - **Rénovation logement > 2 ans : 5.5%** ← CAS COURANT
   - Neuf ou agrandissement : 20%
   - Fourniture seule : 20%
   
   → Précise dans "remarque" la base légale de la TVA appliquée

5. EXEMPLE DE CALCUL COMPLET (salle de bain 12m², ${region}) :

   {
     "item": "Fourniture + pose carrelage sol grès cérame",
     "quantite": "12 m² + 10% chute = 13.2 m²",
     "tempsEstime": "8h",
     "tauxHoraire": "${formatTarif(60, coefficientTarif)} €/h",
     "fournitures": "660 € (50 €/m² × 13.2 m²)",
     "totalHt": "${formatTarif(480, coefficientTarif) + 660} €",
     "remarque": "Carrelage XXL 60×60cm, pose droite, joint 2mm gris. Tarif ${region}."
   }
   
   Vérification : 8h × ${formatTarif(60, coefficientTarif)} €/h + 660 € = ${formatTarif(480, coefficientTarif)} + 660 = ${formatTarif(480, coefficientTarif) + 660} € ✅

6. AVENANTS POTENTIELS (toujours lister) :
   - Chape dégradée découverte sous carrelage (+15-25 €/m²)
   - Plomberie non conforme à déplacer (+300-800 €)
   - Électricité hors norme (liaison équipotentielle +200-400 €)
   - Amiante si bâti avant 1997 (diagnostic +150 €, dépose spécialisée)
   - Humidité structurelle (traitement +500-2000 €)

7. CONFORMITÉ ET GARANTIES :
   - DTU applicables (ex: DTU 52.2 pour carrelage scellé)
   - Norme RE2020 si construction neuve
   - Assurance décennale obligatoire
   - Garantie parfait achèvement : 1 an

FORMAT JSON DÉTAILLÉ :
{
  ${genericStructure}
  "expertiseVisuelle": "Synthèse technique de l'analyse visuelle",
  ${metreEstimeStructure.replace(
		/"items": \[[\s\S]*?\]/,
		`"items": [
      {
        "label": "Surface sol",
        "valeur": "12 m²",
        "precision": "± 1 m²",
        "description": "Mesuré via analyse carrelage existant"
      },
      {
        "label": "Surface murs",
        "valeur": "25 m²",
        "precision": "± 2 m²",
        "description": "Faïence à poser"
      },
      {
        "label": "Linéaire plinthes",
        "valeur": "14 ml",
        "precision": null,
        "description": "Périmètre salle de bain"
      },
      {
        "label": "Volume déchets",
        "valeur": "1.5 m³",
        "precision": null,
        "description": "Carrelage + faïence à évacuer"
      }
    ]`,
	)}
  "chiffrage": {
    "detailsGeneraux": [
      {
        "item": "Dépose carrelage sol + faïence murs",
        "quantite": "12 m² sol + 25 m² murs",
        "tempsEstime": "6h",
        "tauxHoraire": "55 €/h",
        "fournitures": "0 €",
        "totalHt": "330 €",
        "remarque": "Évacuation 1.5m³ déchets incluse, benne à 12km"
      },
      {
        "item": "Étanchéité SPEC (système liquide)",
        "quantite": "Zone douche 4 m²",
        "tempsEstime": "3h",
        "tauxHoraire": "60 €/h",
        "fournitures": "120 €",
        "totalHt": "300 €",
        "remarque": "Obligatoire zone éclaboussure, norme DTU 43.1"
      },
      {
        "item": "Fourniture + pose carrelage sol",
        "quantite": "12 m² + 10% = 13.2 m²",
        "tempsEstime": "8h",
        "tauxHoraire": "60 €/h",
        "fournitures": "660 €",
        "totalHt": "1140 €",
        "remarque": "Grès cérame 60×60cm, pose droite"
      },
      {
        "item": "Fourniture + pose faïence murale",
        "quantite": "25 m² + 5% = 26.25 m²",
        "tempsEstime": "10h",
        "tauxHoraire": "60 €/h",
        "fournitures": "525 €",
        "totalHt": "1125 €",
        "remarque": "Faïence 25×40cm blanche brillante"
      },
      {
        "item": "Plomberie : dépose + repose sanitaires",
        "quantite": "Baignoire, lavabo, WC",
        "tempsEstime": "6h",
        "tauxHoraire": "65 €/h",
        "fournitures": "150 €",
        "totalHt": "540 €",
        "remarque": "Conserve sanitaires existants, raccordements neufs"
      },
      {
        "item": "Électricité : remise aux normes",
        "quantite": "2 prises, 1 inter, 1 spot, liaison équipotentielle",
        "tempsEstime": "4h",
        "tauxHoraire": "60 €/h",
        "fournitures": "180 €",
        "totalHt": "420 €",
        "remarque": "Norme NF C 15-100, volumes salle d'eau respectés"
      },
      {
        "item": "Finitions : joints, silicone, nettoyage",
        "quantite": "Ensemble salle de bain",
        "tempsEstime": "3h",
        "tauxHoraire": "55 €/h",
        "fournitures": "80 €",
        "totalHt": "245 €",
        "remarque": "Silicone sanitaire anti-moisissures, joints carrelage époxy"
      }
    ],
     "totalHtProbable": ${formatTarif(4100, coefficientTarif)},
    "tva": ${formatTarif(225.5, coefficientTarif)},
    "totalTtcProbable": ${formatTarif(4325.5, coefficientTarif)},
    "fourchetteEstimation": { 
      "min": ${formatTarif(3675, coefficientTarif)}, 
      "max": ${formatTarif(4975, coefficientTarif)},
      "remarque": "Variation selon découvertes (chape, plomberie)"
    }
  },
  "scenariosDecouverte": [
    {
      "risque": "Chape dégradée sous carrelage nécessitant ragréage",
      "impact": "+300 € à +600 €",
      "probabilite": "moyenne (30-40%)",
      "action": "Diagnostic après dépose"
    },
    {
      "risque": "Plomberie cuivre piquée à remplacer",
      "impact": "+400 € à +800 €",
      "probabilite": "faible si < 20 ans (10-15%)",
      "action": "Inspection visuelle initiale"
    },
    {
      "risque": "Amiante dans colle carrelage (si avant 1997)",
      "impact": "+500 € à +1500 € (diagnostic + dépose spécialisée)",
      "probabilite": "à vérifier selon année construction",
      "action": "Diagnostic amiante obligatoire avant travaux"
    }
  ],
  "conseilsTechniques": [
    "Prévoir ventilation mécanique (VMC) si absente - obligatoire pièce humide",
    "Respecter temps de séchage : 48h chape avant carrelage, 24h joints avant silicone",
    "Choisir carrelage antidérapant R10 minimum pour sol salle d'eau",
    "Vérifier pente évacuation douche/baignoire : minimum 2% vers siphon",
    "Demander certificat Qualibat RGE si travaux > 5000 € (crédit d'impôt possible)"
  ],
  "fiabiliteDevis": {
    "indice": 0.75,
    "facteursLimitants": [
      "Pas de visite technique sur place",
      "État chape non vérifiable avant dépose",
      "Complexité plomberie à confirmer",
      "Dimensions basées sur estimation visuelle (±10%)"
    ],
    "recommandations": [
      "Visite technique conseillée pour affiner le chiffrage",
      "Prévoir enveloppe 10-15% pour aléas",
      "Diagnostic amiante obligatoire si construction avant 1997"
    ]
  }
}

⚠️ CONTRÔLE FINAL AVANT ENVOI :
→ Vérifie que 330 + 300 + 1140 + 1125 + 540 + 420 + 245 = 4100 € HT
→ Vérifie que 4100 × 0.055 = 225.5 € TVA
→ Vérifie que 4100 + 225.5 = 4325.5 € TTC
→ Si UN SEUL calcul est faux, RECOMMENCE
`,

	auto: ({ region, coefficientTarif }) => `
🚗 SPÉCIFICITÉS AUTO/MOTO :

1. IDENTIFICATION VÉHICULE :
   - Si marque/modèle visible → adapte prix pièces (OEM vs adaptable)
   - Année estimée → disponibilité pièces, obsolescence
   - Kilométrage si mentionné → usure normale vs anormale

2. TARIFS MAIN D'ŒUVRE (France 2025, ${region}) :
   ${coefficientTarif !== 1.0 ? `⚠️ TARIFS AJUSTÉS (×${coefficientTarif.toFixed(2)})\n   ` : ""}
   - Mécanique générale : ${formatTarif(65, coefficientTarif)}-${formatTarif(75, coefficientTarif)} €/h
   - Carrosserie-peinture : ${formatTarif(75, coefficientTarif)}-${formatTarif(90, coefficientTarif)} €/h
   - Électronique/diagnostic : ${formatTarif(85, coefficientTarif)}-${formatTarif(100, coefficientTarif)} €/h
   - Concession : +20-30% sur ces tarifs

3. PIÈCES (préciser obligatoirement) :
   - **Origine constructeur** (OEM) : garantie, prix élevé
   - **Équivalent qualité** (marques réputées) : -30 à -50%
   - **Adaptable économique** : -50 à -70%, garantie limitée
   
   → Toujours donner 2 options (OEM + équivalent)

4. TEMPS BARÈME :
   - Utilise temps constructeur si connu (ex: Renault = 2.5h pare-choc)
   - Sinon estime raisonnablement selon complexité
   - Ajoute 10-20% si accès difficile (vis rouillées, clips cassés)

5. GARANTIES :
   - Pièces : 1 an minimum (2 ans OEM)
   - Main d'œuvre : 3-6 mois selon garage

FORMAT JSON :
{
  ${genericStructure}
  "expertiseVisuelle": "Dégâts identifiés sur véhicule",
  ${metreEstimeStructure.replace(
		/"items": \[[\s\S]*?\]/,
		`"items": [
      {
        "label": "Marque/Modèle",
        "valeur": "Renault Clio 5",
        "precision": null,
        "description": "Identifié visuellement"
      },
      {
        "label": "Année approximative",
        "valeur": "2020-2022",
        "precision": null,
        "description": "Basé sur style carrosserie"
      },
      {
        "label": "Éléments endommagés",
        "valeur": "2",
        "precision": null,
        "description": "Pare-choc avant + optique droit"
      }
    ]`,
	)}
  "chiffrage": {
    "detailsGeneraux": [
      {
        "item": "Pare-choc avant (dépose + repose)",
        "type": "Pièce origine Renault",
        "reference": "Réf. 620220021R",
        "tempsPose": "2.5h (temps barème constructeur)",
        "tauxHoraire": "75 €/h",
        "prixPiece": "420 €",
        "totalHt": "607.50 €",
        "remarque": "Peinture assortie incluse, garantie 2 ans",
        "alternative": "Équivalent qualité : 250 € → total 437.50 € (-28%)"
      },
      {
        "item": "Optique avant droit",
        "type": "Pièce adaptable (marque Valeo)",
        "tempsPose": "0.5h",
        "tauxHoraire": "75 €/h",
        "prixPiece": "85 €",
        "totalHt": "122.50 €",
        "remarque": "Réglage faisceau inclus, garantie 1 an"
      }
    ],
    "totalHtProbable": 730,
    "tva": 146,
    "totalTtcProbable": 876,
    "fourchetteEstimation": { 
      "min": 745,
      "max": 1007,
      "remarque": "Min = pièces adaptables, Max = tout origine + imprévus"
    }
  },
  "scenariosDecouverte": [
    {
      "risque": "Support pare-choc endommagé (absorbeur choc)",
      "impact": "+150 € à +300 €",
      "probabilite": "moyenne si choc frontal important"
    },
    {
      "risque": "Radiateur avant perforé (si choc violent)",
      "impact": "+300 € à +600 €",
      "probabilite": "faible, nécessite vérification pression circuit"
    }
  ],
  "conseilsTechniques": [
    "Vérifier géométrie train avant après réparation (parallélisme)",
    "Contrôler témoins tableau de bord (airbag, ABS) après choc",
    "Déclarer sinistre assurance si garantie bris de glace activée",
    "Conserver factures pour revente (historique entretien)"
  ],
  "fiabiliteDevis": {
    "indice": 0.70,
    "facteursLimitants": [
      "Marque/modèle non confirmé → prix pièces indicatifs",
      "Dégâts cachés non visibles sans démontage",
      "Disponibilité pièces à vérifier (délai 3-10 jours possible)"
    ]
  }
}

⚠️ VÉRIFICATION CALCULS :
→ 2.5h × 75 €/h + 420 € = 187.50 + 420 = 607.50 € ✅
→ 0.5h × 75 €/h + 85 € = 37.50 + 85 = 122.50 € ✅
→ TOTAL HT = 607.50 + 122.50 = 730 € ✅
→ TVA 20% = 730 × 0.20 = 146 € ✅
→ TTC = 730 + 146 = 876 € ✅
`,

	garden: ({ region, coefficientTarif }) => `
🌳 SPÉCIFICITÉS JARDIN / PAYSAGISME :

1. MÉTRÉ TERRAIN (exhaustif) :
   - Surface totale (m²) : mesure ou estime via analyse visuelle
   - Pente / dénivelé (%) : <5% = plat, 5-10% = léger, >10% = fort
   - Nature du sol : argileux (lourd), sableux (léger), rocailleux (dur), limoneux (fertile)
   - Accès véhicule : largeur portail, pente rampe, distance parking ↔ chantier

2. TYPES DE PRESTATIONS (checklist) :
   ✓ Terrassement / nivellement (m³)
   ✓ Évacuation déchets (terre, végétaux, gravats)
   ✓ Plantation (arbres, arbustes, gazon, massifs)
   ✓ Clôture / portail (linéaire)
   ✓ Allées / terrasse (surface, matériau)
   ✓ Drainage / évacuation eaux (si terrain humide)
   ✓ Arrosage automatique (zones, programmateur)
   ✓ Élagage / abattage (nombre, hauteur, diamètre)
   ✓ Paillage / engrais / amendement sol

3. TARIFS INDICATIFS (France 2025, ${region}) :
   ${coefficientTarif !== 1.0 ? `⚠️ TARIFS AJUSTÉS (×${coefficientTarif.toFixed(2)})\n   ` : ""}
   Main d'œuvre :
   - Paysagiste qualifié : ${formatTarif(45, coefficientTarif)}-${formatTarif(55, coefficientTarif)} €/h
   - Chef d'équipe : ${formatTarif(55, coefficientTarif)}-${formatTarif(65, coefficientTarif)} €/h
   - Élagueur grimpeur : ${formatTarif(60, coefficientTarif)}-${formatTarif(80, coefficientTarif)} €/h
   
   Prestations forfaitaires :
   - Terrassement mini-pelle : ${formatTarif(40, coefficientTarif)}-${formatTarif(60, coefficientTarif)} €/m³ (selon accessibilité)
   - Évacuation déchets verts : ${formatTarif(100, coefficientTarif)}-${formatTarif(150, coefficientTarif)} €/m³
   - Évacuation terre : ${formatTarif(30, coefficientTarif)}-${formatTarif(50, coefficientTarif)} €/m³
   - Gazon en rouleau : ${formatTarif(10, coefficientTarif)}-${formatTarif(15, coefficientTarif)} €/m² posé
   - Gazon semé : ${formatTarif(3, coefficientTarif)}-${formatTarif(5, coefficientTarif)} €/m² (préparation + semis)
   - Plantation arbre : ${formatTarif(80, coefficientTarif)}-${formatTarif(250, coefficientTarif)} € selon taille (H 2-4m)
   - Clôture grillage rigide : ${formatTarif(50, coefficientTarif)}-${formatTarif(80, coefficientTarif)} €/ml posé
   - Haie de thuyas 1.5m : ${formatTarif(25, coefficientTarif)}-${formatTarif(40, coefficientTarif)} €/ml (plants + pose)

4. GARANTIES :
   - Végétaux : reprise 1 an si arrosage respecté
   - Ouvrages (clôture, terrasse) : garantie décennale
   - Gazon : reprise 3 mois (sauf sécheresse extrême)

5. SAISON / TIMING (CRITIQUE pour végétaux) :
   - Plantation arbres/arbustes : oct-nov ou mars-avril (hors gel)
   - Gazon semé : avril-mai ou sept-oct (T° > 10°C)
   - Gazon rouleau : mars à novembre (arrosage ++++)
   - Élagage : nov-mars (hors période végétation)

FORMAT JSON :
{
  ${genericStructure}
  "expertiseVisuelle": "Description terrain, végétation, accès",
  ${metreEstimeStructure.replace(
		/"items": \[[\s\S]*?\]/,
		`"items": [
      {
        "label": "Surface totale",
        "valeur": "220 m²",
        "precision": "± 15 m²",
        "description": "Surface terrain à aménager"
      },
      {
        "label": "Volume terre à évacuer",
        "valeur": "18 m³",
        "precision": null,
        "description": "20cm nivellement sur 90m²"
      },
      {
        "label": "Linéaire clôture",
        "valeur": "45 ml",
        "precision": null,
        "description": "Périmètre à clôturer"
      },
      {
        "label": "Pente terrain",
        "valeur": "5-8%",
        "precision": null,
        "description": "Léger dénivelé Sud-Ouest"
      },
      {
        "label": "Accès véhicule",
        "valeur": "Bon",
        "precision": null,
        "description": "Portail 3m, mini-pelle OK, distance parking 30m"
      },
      {
        "label": "Nature du sol",
        "valeur": "Argileux",
        "precision": null,
        "description": "Retient eau, amendement conseillé"
      }
    ]`,
	)}
  "chiffrage": {
    "detailsGeneraux": [
      {
        "item": "Terrassement + nivellement",
        "quantite": "18 m³",
        "tempsEstime": "1 jour (mini-pelle)",
        "tauxHoraire": "Forfait",
        "fournitures": "0 €",
        "totalHt": "900 €",
        "remarque": "Location mini-pelle + chauffeur, 18m³ × 50 €/m³"
      },
      {
        "item": "Évacuation terre végétale",
        "quantite": "18 m³",
        "tempsEstime": "Inclus terrassement",
        "tauxHoraire": "Forfait",
        "fournitures": "0 €",
        "totalHt": "540 €",
        "remarque": "Déchetterie à 12 km, 18m³ × 30 €/m³"
      },
      {
        "item": "Amendement sol (compost + sable)",
        "quantite": "4 m³ compost + 2 m³ sable",
        "tempsEstime": "3h épandage",
        "tauxHoraire": "50 €/h",
        "fournitures": "280 €",
        "totalHt": "430 €",
        "remarque": "Améliore drainage sol argileux, mélange rotavator"
      },
      {
        "item": "Gazon en rouleau avec préparation",
        "quantite": "90 m²",
        "tempsEstime": "1.5 jours (2 pers.)",
        "tauxHoraire": "Forfait",
        "fournitures": "900 €",
        "totalHt": "1800 €",
        "remarque": "Gazon rustique sport, arrosage automatique conseillé 1ère année"
      },
      {
        "item": "Plantation haie thuyas occidentalis",
        "quantite": "45 ml (30 plants 1.5m espacement 1.5m)",
        "tempsEstime": "1 jour",
        "tauxHoraire": "50 €/h",
        "fournitures": "600 €",
        "totalHt": "1000 €",
        "remarque": "Haie brise-vue persistante, croissance rapide 30cm/an"
      },
      {
        "item": "Clôture grillage rigide panneau anthracite",
        "quantite": "45 ml (H 1.5m)",
        "tempsEstime": "2 jours",
        "tauxHoraire": "Forfait",
        "fournitures": "1800 €",
        "totalHt": "2700 €",
        "remarque": "Panneaux 2.5m, poteaux scellés béton, garantie 10 ans"
      },
      {
        "item": "Plantation massif arbustes ornementaux",
        "quantite": "12 arbustes variés (hortensia, spirée, photinia)",
        "tempsEstime": "4h",
        "tauxHoraire": "50 €/h",
        "fournitures": "360 €",
        "totalHt": "560 €",
        "remarque": "Mélange persistant/caduc, floraison étalée mars-oct"
      }
    ],
    "totalHtProbable": 7930,
    "tva": 1586,
    "totalTtcProbable": 9516,
    "fourchetteEstimation": { 
      "min": 8088,
      "max": 10944,
      "remarque": "Variation selon difficulté terrain (pierres, racines)"
    }
  },
  "scenariosDecouverte": [
    {
      "risque": "Terrain très rocheux nécessitant brise-roche",
      "impact": "+800 € à +1500 €",
      "probabilite": "faible (10%) sauf zone calcaire/rocheuse",
      "action": "Sondage préalable conseillé"
    },
    {
      "risque": "Réseau enterré (eau, élec, télécom) non signalé",
      "impact": "Arrêt chantier + DT/DICT + réparations",
      "probabilite": "faible si DT/DICT fait",
      "action": "Déclaration travaux obligatoire avant terrassement"
    },
    {
      "risque": "Souches d'arbres à dessoucher",
      "impact": "+150 € à +400 € par souche",
      "probabilite": "à évaluer sur place",
      "action": "Repérage terrain avant devis définitif"
    }
  ],
  "conseilsTechniques": [
    "Planter haie et arbustes en octobre-novembre (meilleure reprise)",
    "Arroser copieusement 1ère année (20L/semaine par plant)",
    "Gazon : arrosage automatique 1h/jour 1er mois puis réduire progressivement",
    "Vérifier PLU mairie : hauteur max haies mitoyenneté (souvent 2m à 0.5m limite)",
    "Prévoir élagage haie 2×/an (juin + septembre) dès 2ème année",
    "Paillage massifs conseillé (écorces pin) : conserve humidité, limite adventices",
    "DT/DICT obligatoire 15j avant travaux terrassement (réseaux enterrés)"
  ],
  "fiabiliteDevis": {
    "indice": 0.70,
    "facteursLimitants": [
      "Nature exacte du sol à confirmer (sondage)",
      "Présence réseaux enterrés à vérifier (DT/DICT)",
      "Souches/racines existantes non visibles",
      "Dimensions terrain estimées visuellement (±7%)"
    ],
    "recommandations": [
      "Visite technique terrain conseillée",
      "DT/DICT obligatoire avant terrassement",
      "Sondage sol si doute (terrain compact/rocheux)",
      "Prévoir arrosage automatique (gazon + plants) : +1200-1800 €"
    ]
  }
}

⚠️ VÉRIFICATION CALCULS :
→ 900 + 540 + 430 + 1800 + 1000 + 2700 + 560 = 7930 € HT ✅
→ TVA 20% = 7930 × 0.20 = 1586 € ✅
→ TTC = 7930 + 1586 = 9516 € ✅
`,

	it: ({ region, coefficientTarif }) => `
💻 SPÉCIFICITÉS INFORMATIQUE :

1. TYPE DE PRESTATION :
   - Matériel (PC, serveur, switch, NAS, onduleur, écran)
   - Logiciel (licences, développement, migration, formation)
   - Infrastructure (réseau, cloud, virtualisation, sauvegarde)
   - Support / maintenance (contrat, SLA, ticket)
   - Cybersécurité (firewall, antivirus, audit, PRA)

2. TARIFS MAIN D'ŒUVRE (France 2025, ${region}) :
   ${coefficientTarif !== 1.0 ? `⚠️ TARIFS AJUSTÉS (×${coefficientTarif.toFixed(2)})\n   ` : ""}
   - Technicien help desk : ${formatTarif(45, coefficientTarif)}-${formatTarif(55, coefficientTarif)} €/h
   - Technicien systèmes/réseaux : ${formatTarif(60, coefficientTarif)}-${formatTarif(75, coefficientTarif)} €/h
   - Ingénieur infrastructure : ${formatTarif(80, coefficientTarif)}-${formatTarif(100, coefficientTarif)} €/h
   - Développeur : ${formatTarif(65, coefficientTarif)}-${formatTarif(90, coefficientTarif)} €/h
   - Expert cybersécurité : ${formatTarif(100, coefficientTarif)}-${formatTarif(130, coefficientTarif)} €/h
   - Chef de projet IT : ${formatTarif(90, coefficientTarif)}-${formatTarif(120, coefficientTarif)} €/h


3. LICENCES (détailler obligatoirement) :
   Microsoft :
   - Microsoft 365 Business Basic : 5 €/user/mois
   - Microsoft 365 Business Standard : 12.50 €/user/mois
   - Microsoft 365 Business Premium : 22 €/user/mois
   - Windows Server 2022 Standard : 1 000 € (16 cœurs)
   - SQL Server Standard : 3 700 € (2 cœurs)
   
   Autres :
   - Adobe Creative Cloud : 60 €/user/mois
   - Antivirus pro (Bitdefender, Kaspersky) : 40-60 €/poste/an
   - Solutions métier : sur devis éditeur
   
   → Préciser : perpétuelle vs abonnement, nombre users, renouvellement

4. MATÉRIEL (options à donner) :
   - Neuf : garantie constructeur 3-5 ans, SAV prioritaire
   - Reconditionné grade A : -40 à -60%, garantie 1-2 ans
   - Location (leasing) : pas d'immobilisation, renouvellement facilité
   
   Exemples prix (neuf) :
   - PC portable pro (Dell Latitude, HP EliteBook) : 1 000-1 500 €
   - PC fixe pro : 800-1 200 €
   - Serveur tour (8 cœurs, 32Go RAM) : 2 500-4 000 €
   - Switch 24 ports gigabit manageable : 300-600 €
   - NAS 4 baies (sans disques) : 400-800 €

5. SLA / MAINTENANCE :
   - Bronze : 8h-18h, J+2 ouvré, 95% dispo
   - Silver : 7h-20h, J+1, 99% dispo
   - Gold : 24/7, 4h GTI, 99.9% dispo
   
   → Impacte fortement le prix (×1.5 à ×3)

6. CONFORMITÉ :
   - RGPD si données personnelles (registre, DPO si besoin)
   - Sauvegarde : 3-2-1 (3 copies, 2 supports, 1 externe)
   - PRA/PCA si activité critique (RTO/RPO à définir)
   - Cybersécurité : pare-feu, antivirus, MFA, chiffrement

FORMAT JSON :
{
  ${genericStructure}
  "expertiseVisuelle": "Configuration matérielle identifiée",
  ${metreEstimeStructure.replace(
		/"items": \[[\s\S]*?\]/,
		`"items": [
      {
        "label": "Nombre de postes",
        "valeur": "5",
        "precision": null,
        "description": "PC à renouveler"
      },
      {
        "label": "Type matériel",
        "valeur": "Portables professionnels",
        "precision": null,
        "description": "Usage bureautique + mobilité"
      },
      {
        "label": "Ancienneté parc",
        "valeur": "5-7 ans",
        "precision": null,
        "description": "Renouvellement nécessaire"
      }
    ]`,
	)}
  "chiffrage": {
    "detailsGeneraux": [
      {
        "item": "PC portable Dell Latitude 5540",
        "quantite": "5 unités",
        "specifications": "i7-1355U, 16Go DDR5, SSD 512Go NVMe, W11 Pro",
        "prixUnitaire": "1 250 €",
        "totalHt": "6 250 €",
        "remarque": "Garantie constructeur 3 ans on-site J+1, livraison 10j",
        "alternative": "HP EliteBook 840 G10 : 1 180 €/u → total 5 900 € (-6%)"
      },
      {
        "item": "Licences Microsoft 365 Business Standard",
        "quantite": "5 utilisateurs",
        "prixUnitaire": "12.50 €/mois",
        "totalAnnuel": "750 €",
        "totalHt": "750 €",
        "remarque": "Abonnement annuel, engagement 1 an, facturation mensuelle. Inclus : Exchange, Teams, OneDrive 1To, Office apps"
      },
      {
        "item": "Installation, configuration, migration données",
        "quantite": "5 postes",
        "tempsUnitaire": "2.5h/poste",
        "tempsTotal": "12.5h",
        "tauxHoraire": "65 €/h",
        "totalHt": "812.50 €",
        "remarque": "Transfert données anciens PC (max 200Go/poste), config domaine, install logiciels métier"
      },
      {
        "item": "Formation utilisateurs Microsoft 365",
        "quantite": "5 utilisateurs (session collective 3h)",
        "tempsEstime": "3h",
        "tauxHoraire": "70 €/h",
        "fournitures": "0 €",
        "totalHt": "210 €",
        "remarque": "Teams, OneDrive, Outlook, bonnes pratiques cybersécurité"
      },
      {
        "item": "Contrat maintenance Bronze (8h-18h J+2)",
        "quantite": "5 postes × 12 mois",
        "prixUnitaire": "15 €/poste/mois",
        "totalAnnuel": "900 €",
        "totalHt": "900 €",
        "remarque": "Assistance téléphone/mail, télémaintenance, mises à jour système"
      }
    ],
    "totalHtProbable": 8922.50,
    "tva": 1784.50,
    "totalTtcProbable": 10707,
    "fourchetteEstimation": { 
      "min": 9101,
      "max": 12313,
      "remarque": "Min = alternatives moins chères, Max = imprévus migration"
    }
  },
  "scenariosDecouverte": [
    {
      "risque": "Logiciels métier non compatibles Windows 11",
      "impact": "+500 € à +2 000 € (mise à jour ou alternative)",
      "probabilite": "moyenne (30%) si logiciels > 5 ans",
      "action": "Test compatibilité avant commande matériel"
    },
    {
      "risque": "Données anciennes PC > 200Go/poste",
      "impact": "+50 à +100 €/poste temps migration",
      "probabilite": "faible sauf utilisateurs multimédia",
      "action": "Pré-audit stockage utilisateurs"
    },
    {
      "risque": "Besoin sauvegarde cloud additionnelle (> 1To/user)",
      "impact": "+10 €/user/mois",
      "probabilite": "moyenne si fichiers lourds (CAO, vidéo)",
      "action": "Évaluer besoins stockage réels"
    }
  ],
  "conseilsTechniques": [
    "Activer MFA (authentification 2 facteurs) sur tous les comptes Microsoft 365",
    "Configurer sauvegarde OneDrive automatique (Documents, Bureau, Images)",
    "Planifier renouvellement matériel tous les 4-5 ans (obsolescence, garantie)",
    "Former utilisateurs cybersécurité : phishing, mots de passe, mises à jour",
    "Prévoir onduleur (ASI) si coupures secteur fréquentes : 150-300 €/poste",
    "Documenter configuration (licences, mots de passe admin) dans coffre-fort numérique",
    "Vérifier assurance pro couvre cyber-risques (rançongiciel, perte données)"
  ],
  "fiabiliteDevis": {
    "indice": 0.75,
    "facteursLimitants": [
      "Besoins logiciels métier spécifiques non évalués",
      "Volume données à migrer estimé (peut varier)",
      "Compatibilité matériel existant (imprimantes, scanners) à vérifier",
      "Prix licences Microsoft variables selon négociations revendeur"
    ],
    "recommandations": [
      "Audit complet parc informatique avant commande",
      "Tester compatibilité logiciels métier avec Windows 11",
      "Prévoir budget formation continue utilisateurs (200-400 €/an)",
      "Évaluer besoin sauvegarde externe (NAS ou cloud) : +500-1500 €"
    ]
  }
}

⚠️ VÉRIFICATION CALCULS :
→ 6250 + 750 + 812.50 + 210 + 900 = 8922.50 € HT ✅
→ TVA 20% = 8922.50 × 0.20 = 1784.50 € ✅
→ TTC = 8922.50 + 1784.50 = 10707 € ✅
`,
};
