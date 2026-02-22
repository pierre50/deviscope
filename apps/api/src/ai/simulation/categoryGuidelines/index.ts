import type { ProjectCategory } from "@deviscope/shared";

export const categoryGuidelines: Record<ProjectCategory, string> = {
	building: `
🏗️ ANALYSE VISUELLE BÂTIMENT :

PRIORITÉ 0 - TYPE DE TRAVAUX (DÉTECTION EN PREMIER) :
Identifie le type avant tout :
- "renovation_interieure" : rénovation complète, peinture, carrelage, parquet
- "salle_de_bain" : création ou rénovation salle de bain, douche, WC
- "cuisine" : création ou rénovation cuisine
- "extension" : véranda, sas, pergola, agrandissement, construction accolée
- "toiture" : toiture, charpente, zinguerie, couverture
- "facade" : ravalement, enduit, traitement fissures
- "isolation" : combles, murs intérieurs/extérieurs (ITE), plancher bas
- "menuiserie" : fenêtres, portes, baies vitrées, volets
- "gros_oeuvre" : démolition, terrassement, fondations, dalle, murs porteurs
- "amenagement_interieur" : cloisons, placo, faux plafond, redistribution pièces
- "plomberie" : chauffage, chaudière, plancher chauffant, tuyauteries
- "electricite" : tableau électrique, mise aux normes, domotique

PRIORITÉ 1 - DIMENSIONS ET SURFACES :
- Mesure approximative (utilise des indices visuels : carrelage, interrupteurs, portes)
- Surface totale en m² (±marge d'erreur)
- Hauteur sous plafond
- Linéaires (longueur de murs, plinthes, etc.)

PRIORITÉ 2 - MATÉRIAUX ET ÉTAT :
- Matériaux dominants (béton, brique, plâtre, bois, carrelage, faïence)
- État de conservation (fissures, humidité, déformation, vétusté)
- Type de pose visible (scellé, collé, vissé, clipsé)

PRIORITÉ 3 - CONTRAINTES TECHNIQUES :
- Accès (échafaudage, échelle, étage)
- Protection nécessaire (bâche, dépose meubles)
- Évacuation déchets (volume estimé en m³)
- Réseaux visibles (plomberie, électricité, gaz)

PRIORITÉ 4 - COMPLEXITÉ :
- Simple : remplacement direct, accès facile
- Moyenne : travaux préparatoires nécessaires
- Complexe : structure à modifier, accès difficile, réseaux à déplacer

⚠️ INDICES VISUELS POUR ESTIMATION :
- Carrelage standard = 20×20cm ou 30×30cm → compte les carreaux
- Porte standard = 2m de haut
- Prise électrique = ~12cm du sol
- Interrupteur = ~1m20 du sol
`,

	auto: `
🚗 ANALYSE VISUELLE AUTO/MOTO :

PRIORITÉ 1 - IDENTIFICATION :
- Marque/modèle si visible (logo, forme distinctive)
- Année approximative (style carrosserie, phares)
- Type de véhicule (berline, SUV, utilitaire, moto)

PRIORITÉ 2 - DÉGÂTS VISIBLES :
- Nature (rayure, bosse, fissure, déformation)
- Localisation précise (pare-choc avant/arrière, aile, portière, capot)
- Gravité (superficiel = peinture / structurel = tôle déformée)
- Nombre d'éléments touchés

PRIORITÉ 3 - PIÈCES À REMPLACER :
- Optiques (phare, feu, clignotant)
- Éléments de carrosserie
- Rétroviseurs, pare-chocs
- Vitres, pare-brise

PRIORITÉ 4 - COMPLEXITÉ :
- Simple : pièce externe amovible
- Moyenne : démontage partiel nécessaire
- Complexe : déformation structure, peinture nécessaire
`,

	garden: `
🌳 ANALYSE VISUELLE JARDIN :

PRIORITÉ 1 - TERRAIN :
- Surface totale estimée (compte les éléments connus : terrasse, allée)
- Topographie (plat, pente légère <10%, pente forte >10%)
- Nature du sol (terre, pelouse, rocailleux, bétonné)
- Drainage apparent (zones humides, stagnation)

PRIORITÉ 2 - VÉGÉTATION EXISTANTE :
- Arbres (nombre, essence si visible, hauteur)
- Arbustes et haies
- Pelouse (état, surface)
- Zones plantées vs zones nues

PRIORITÉ 3 - AMÉNAGEMENTS :
- Clôture existante (type, état, linéaire)
- Allées et terrasses (matériau, surface)
- Portail, portillon
- Système d'arrosage visible

PRIORITÉ 4 - ACCÈS ET CONTRAINTES :
- Accès véhicule (largeur portail, pente)
- Distance dépôt matériaux ↔ zone travaux
- Mitoyenneté (contraintes voisinage)
- Réseaux enterrés potentiels
`,

	it: `
💻 ANALYSE VISUELLE IT :

PRIORITÉ 1 - MATÉRIEL :
- Type d'équipement (PC, serveur, switch, NAS, écran)
- Marque et modèle si lisible
- Nombre d'unités
- État apparent (neuf, récent, ancien, obsolète)

PRIORITÉ 2 - CONFIGURATION :
- Connectique visible (USB, HDMI, Ethernet, fibre)
- Nombre de ports réseau
- Périphériques connectés
- Câblage (structuré, en vrac)

PRIORITÉ 3 - ENVIRONNEMENT :
- Rack, baie informatique, bureau
- Ventilation, climatisation
- Sécurité physique (armoire fermée)
- Organisation générale

PRIORITÉ 4 - COMPLEXITÉ :
- Simple : poste seul, configuration standard
- Moyenne : réseau local, plusieurs postes
- Complexe : serveur, infrastructure, migration
`,
};
