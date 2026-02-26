# 🏗️ DEVISCOPE - Fiche Identité Projet

## 💎 PRODUIT
Deviscope est une **plateforme IA de vérification et d'estimation de devis travaux** destinée aux propriétaires en France. L'outil est strictement spécialisé dans le secteur du **Bâtiment**.

### 1. Analyse de Devis (Audit)
* **Upload** : PDF ou Image de devis existants.
* **Intelligence** : Extraction OCR + Analyse technique par IA.
* **Vérification Légale (APIs)** :
    * SIRET (Existence légale).
    * BODACC (Santé financière / Procédures).
    * RGE (Certifications énergétiques via DataGouv).
    * Assurance décennale & TVA.
* **Comparaison** : Multi-devis automatique (jusqu'à 3) gratuite et non décomptée du quota.

### 2. Estimation de Projet (Simulation)
* **Input** : Réponses utilisateur au chat conversationnel + Photos du chantier (analyse visuelle par IA).
* **Détection de workType** : Basée uniquement sur les **réponses utilisateur** (les questions du bot sont exclues pour éviter les faux positifs).
* **Moteur de calcul hybride** :
    * L'IA fournit les postes techniques avec `tempsEstime`, `tauxHoraire`, `fournitures` et met `totalHt = 0`.
    * Le code (`normalizeSimulationResult`) recalcule chaque ligne : `totalHt = tempsEstime × tauxHoraire × coefGamme + fournitures × coefGamme`.
    * Les totaux HT, TVA et TTC sont entièrement recalculés côté code — zéro confiance aux totaux IA.
* **Précision Métier (workTypePricing)** :
    * **24 types de travaux** couverts : extension, salle_de_bain, cuisine, toiture, facade, isolation, menuiserie, amenagement_interieur, gros_oeuvre, plomberie, electricite, renovation_interieure, amenagement_exterieur, peinture, cheminee, reparation, chauffage, climatisation, revetement_sol, serrurerie, assainissement, demolition, charpente, platerie_cloisons, domotique_securite, vitrerie, amenagement_combles.
    * **Plancher de prix** : Chaque workType a un `budgetTypique.min` et un `prixM2.min`. Si le total calculé est inférieur au plancher, correction automatique appliquée (uniquement sur les workTypes actifs selon la répartition IA). **Désactivé si `intent === "REPARATION"`**.
    * **TVA intelligente** : 5.5% (isolation, menuiseries énergétiques, chauffage), 10% (rénovation standard), 20% (neuf/extension). La TVA finale est **pondérée par la répartition des workTypes**.
    * **Coefficients régionaux** : Taux horaires ajustés dynamiquement selon le code postal.

---

## 🛠️ STACK TECHNIQUE
* **Frontend** : React / Next.js (TypeScript).
* **UI** : Tailwind CSS + Composants Custom.
* **Backend** : Fastify + Supabase (DB & Auth).
* **IA** :
    * `analyzeProjectContext` → **GPT-4o-mini** (classification pure, ~2s)
    * `generateSimulation` → **GPT-4o** pour PROJET, **GPT-4o-mini** pour REPARATION
    * `max_tokens` adaptatif : 1500 (REPARATION) / 3000 (PROJET)
    * `temperature: 0.1`, `response_format: json_object`
* **Calculs** : Logique métier entièrement côté code (`normalizeSimulationResult`) — zéro hallucination de calcul par l'IA.

---

## 📊 LOGIQUE MÉTIER & PRIX

### WorkTypes et Pricing
* **24 workTypes** définis dans `workTypePricing.ts` avec pour chacun :
    * TVA applicable
    * Prix au m² (min/max) quand applicable
    * Budget typique (min/max + description courte)
    * Taux horaires par métier
    * Postes obligatoires et optionnels (format compressé)
    * Prix unitaires de référence
    * Règle de vérification (1-2 phrases max)
* **Note** : `tvaRaison` supprimé du fichier pour réduire les tokens injectés dans le prompt.
* **Aides financières** (`aidesParWorkType`) : injectées côté code selon les workTypes actifs. Whitelist prioritaire pour menuiserie, isolation, facade (affichées même si pourcentage < 20%). Autres workTypes : seuil > 20%.

### Classification Projet (`analyzeProjectContext`)
* **Modèle** : GPT-4o-mini (~2s)
* **Fichier** : `analyzeProjectContext.ts` — premier appel IA, avant la génération du chiffrage.
* **Retourne** : `ProjectClassification` avec :
    * `intent` : `"REPARATION"` | `"PROJET"`
    * `activeWorkTypes[]` : `{ workType, confidence, pourcentage }` — la somme des pourcentages = 100
    * `standing` : `"BAS"` | `"STANDARD"` | `"LUXE"`
    * `isEmergency` : booléen
    * `estimatedSize` : `"PETIT"` | `"MOYEN"` | `"GROS"`
    * `confidence` : score global de la classification
* **Détection LUXE** : déclenchée si ≥ 2 indices parmi : Haussmannien, moulures, parquet point de Hongrie, carreaux de ciment artisanaux, staff, marbre, hauteur > 2m70, fenêtres bois ancienne, bâti-support Geberit, pierre de taille.
* **`pourcentage` remplace l'ancienne `repartition[]`** : plus de tableau séparé, tout est dans `activeWorkTypes`.

### Gamme par Poste
* Chaque poste du chiffrage a un champ `"gamme": "bas" | "moyen" | "haut"` choisi par GPT **ligne par ligne** selon la nature du travail.
* Un même projet peut mélanger les gammes (ex: parquet point de Hongrie → `"haut"`, évacuation déchets → `"moyen"`).
* Le code applique un coefficient multiplicateur : `bas = ×0.9`, `moyen = ×1.0`, `haut = ×1.35`.
* La logistique (évacuation, protection chantier) est toujours `"moyen"`.
* Le `standing` global oriente GPT dans le prompt mais ne force pas mécaniquement la gamme — c'est GPT qui décide poste par poste.

### Niveau de Risque & Fourchette
* L'IA retourne `niveauRisque` : `STABLE` | `INCERTAIN` | `RISQUÉ` et `facteursLimitants[]`.
* Le code calcule la fourchette selon `niveauRisque` :
    * `STABLE` : ±10%
    * `INCERTAIN` : -15% / +20%
    * `RISQUÉ` : -20% / +40%
* Majorée si `isEmergency` (+15% sur le min).
* Élargie si `estimatedSize === "GROS"` (max ×1.1 supplémentaire).
* `facteursLimitants` affichés sous "Limites de précision" dans le dashboard.
* **L'indice de fiabilité chiffré (0-1 / 90/100) a été supprimé** — trop théâtral sur une estimation sans visite.

### Coefficients Régionaux (`regionHelper.ts`)
* Basés sur le code postal (dept ou 3 premiers chiffres pour DOM-TOM).
* **Paris 75** : ×1.35 (base) × 1.1 (bonus urbain rang 1) = **×1.49** effectif.
* Règle : le coefficient représente uniquement la différence de coût MO régionale. La logistique et la rareté sont gérées par les règles du prompt (règle 4️⃣), pas par le coefficient — évite la double majoration.
* Taux horaires injectés dans le prompt déjà ajustés à la région.

---

## 🏗️ ARCHITECTURE SIMULATION

```
Chat (réponses utilisateur)
        ↓
analyzeProjectContext(texte + images)   [GPT-4o-mini ~2s]
  ├─ Classification : intent, standing, activeWorkTypes[], isEmergency, estimatedSize
  └─ Observations techniques : matériaux, dimensions, contraintes
        ↓
buildSimulationPrompt(classification, région, surface)
  ├─ REPARATION → getRepairTypeInstructions() : taux horaires + prix unitaires uniquement
  ├─ PROJET     → getWorkTypeInstructions()   : tarifs, postes, vérification, budget typique
  ├─ buildProjectContext()      → standing, urgence, taille → instructions gamme GPT
  ├─ buildCalculationRules()    → règles métreur (version courte REPARATION / complète PROJET)
  └─ buildBuildingPrompt()      → format JSON (minimal REPARATION / complet PROJET)
        ↓
GPT-4o (PROJET) / GPT-4o-mini (REPARATION)   [~10-22s selon cas]
  ├─ tempsEstime, tauxHoraire, fournitures = nombres entiers
  ├─ totalHt = 0 partout (calculé par le code)
  ├─ gamme = "bas" | "moyen" | "haut" par poste
  └─ fiabiliteDevis.niveauRisque, facteursLimitants
        ↓
normalizeSimulationResult()
  ├─ Dérive workTypes depuis classification.activeWorkTypes (confidence ≥ 0.35)
  ├─ Recalcul totalHt par ligne (temps × taux × coefGamme + fournitures × coefGamme)
  ├─ TVA pondérée par répartition des workTypes
  ├─ Correction plancher de prix (désactivée si REPARATION)
  ├─ Fourchette selon niveauRisque + isEmergency + estimatedSize
  └─ Aides financières depuis aidesParWorkType
        ↓
Résultat normalisé → Supabase → Dashboard
```

---

## ⚡ PERFORMANCE
| Cas | Modèle | Temps total estimé |
| :--- | :--- | :--- |
| Réparation simple | mini + mini (1500 tokens) | ~10-14s |
| Projet moyen | mini + 4o (3000 tokens) | ~18-22s |
| Gros projet multi-corps | mini + 4o (3000 tokens) | ~20-25s |

* Streaming front en cours d'implémentation → réduction du temps **perçu**.
* Prompt REPARATION allégé : ~800-1000 tokens en entrée vs ~2200 pour un PROJET.

---

## 💰 MODÈLE ÉCONOMIQUE (PRICING)
| Plan | Prix | Services |
| :--- | :--- | :--- |
| **FREE** | 0 € | 3 analyses offertes (Analyse ou Estimation) |
| **PRO** | 29 € / mois | Analyses & Estimations illimitées + Support prioritaire |

* **Compteur** : `analyses_remaining` stocké dans la table `profiles` (Supabase). Décrémenté à chaque nouvelle simulation.

---

## 🎨 UX & FLOW UTILISATEUR
1. **Landing** : Chat conversationnel "Par où on commence ?".
2. **Collecte** : Code postal + Réponses aux questions du bot + Photos/Devis optionnels.
3. **Signup Wall** : Inscription obligatoire (`AuthModal`) pour générer le résultat.
4. **Loader** : Étapes progressives (Analyse projet → Génération devis → Finalisation).
5. **Dashboard** : Décomposition technique par poste, niveau de risque, scénarios d'aléas, conseils d'expert, aides financières, métrés estimatifs.
6. **Export** : Génération de rapport PDF professionnel.

---

## ⚠️ POINTS DE VIGILANCE TECHNIQUES

* **Double majoration régionale** : le coefficient régional s'applique aux taux horaires dans le prompt. GPT ne doit PAS re-majorer par-dessus en mode LUXE — les règles gamme et standing orientent les fourchettes, pas les taux de base.
* **`repartition[]` supprimé** : remplacé par `activeWorkTypes[].pourcentage`. Tout code qui référençait `result.repartition` doit être mis à jour.
* **`tempsEstime`, `tauxHoraire`, `fournitures` = nombres entiers** dans le JSON GPT — pas de strings comme `"12h"` ou `"65€/h"`.
* **`totalHt = 0` obligatoire** dans le JSON GPT — le code recalcule tout, on ne fait jamais confiance aux totaux IA.
* **`intent REPARATION`** :
    * Modèle → GPT-4o-mini
    * `max_tokens` → 1500
    * Prompt allégé : `getRepairTypeInstructions()` au lieu de `getWorkTypeInstructions()`
    * `buildCalculationRules()` version courte (5 lignes)
    * `buildBuildingPrompt()` format JSON minimal
    * Plancher de prix désactivé dans `normalizeSimulationResult`
    * Pas de postes logistiques (installation chantier, évacuation)
* **`workTypePricing.ts` optimisé** : `tvaRaison` supprimé, labels compressés, `verification` 1-2 phrases — réduit les tokens en entrée de ~30%.
* **Indice fiabilité supprimé** côté front — seuls `niveauRisque` et `facteursLimitants` sont utilisés.