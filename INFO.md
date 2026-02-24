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
    * Le code (`normalizeSimulationResult`) recalcule chaque ligne : `totalHt = tempsEstime × tauxHoraire + fournitures`.
    * Les totaux HT, TVA et TTC sont entièrement recalculés côté code — zéro confiance aux totaux IA.
* **Précision Métier (workTypePricing)** :
    * **16 types de travaux** couverts : extension, salle_de_bain, cuisine, toiture, facade, isolation, menuiserie, amenagement_interieur, gros_oeuvre, plomberie, electricite, renovation_interieure, amenagement_exterieur, peinture, cheminee, reparation.
    * **Plancher de prix** : Chaque workType a un `budgetTypique.min` et un `prixM2.min`. Si le total calculé est inférieur au plancher, correction automatique appliquée (uniquement sur les workTypes actifs selon la répartition IA).
    * **TVA intelligente** : 5.5% (isolation, menuiseries énergétiques), 10% (rénovation standard), 20% (neuf/extension). La TVA finale est **pondérée par la répartition des workTypes** (ex: projet mixte menuiserie + peinture → taux interpolé).
    * **Coefficients régionaux** : Taux horaires ajustés dynamiquement selon le code postal.

---

## 🛠️ STACK TECHNIQUE
* **Frontend** : React / Next.js (TypeScript).
* **UI** : Tailwind CSS + Composants Custom.
* **Backend** : Fastify + Supabase (DB & Auth).
* **IA** : GPT-4o avec prompts structurés pour extraction JSON (`response_format: json_object`, `temperature: 0.05`, `max_tokens: 3000`).
* **Calculs** : Logique métier entièrement côté code (`normalizeSimulationResult`) — zéro hallucination de calcul par l'IA.

---

## 📊 LOGIQUE MÉTIER & PRIX

### WorkTypes et Pricing
* **16 workTypes** définis dans `workTypePricing.ts` avec pour chacun :
    * TVA applicable + justification légale
    * Prix au m² (min/max) quand applicable
    * Budget typique (min/max + description)
    * Taux horaires par métier (5-8 métiers par workType)
    * Postes obligatoires et optionnels
    * Prix unitaires de référence (6-12 par workType)
    * Règle de vérification avec seuils minimum
* **Aides financières** (`aidesParWorkType`) : injectées côté code selon les workTypes actifs (répartition > 20%), jamais via l'IA. Couvrent : isolation, menuiserie, plomberie (PAC/biomasse), facade (ITE), amenagement_interieur (combles), toiture (sarking).

### Classification Projet (`analyzeProjectContext`)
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

### Indice de Fiabilité (Hybride)
* **L'IA évalue** la qualité contextuelle (description, complexité, risques) → `fiabiliteDevis.indice` (0 à 1).
* **Le code applique des malus objectifs** :
    * `-0.2` si aucune fourniture chiffrée
    * `-0.1` si prix corrigé par le plancher de marché
    * `-0.05` si aucun scénario de découverte
    * `-0.1` si `classification.confidence < 0.5`
    * `+0.05` bonus si analyse visuelle disponible
* **Grille IA recalibrée** : description correcte = minimum 0.75, jamais sous 0.65 si projet clairement décrit.

### Fourchette d'Estimation
* Calculée côté code selon `niveauRisque` retourné par l'IA :
    * `STABLE` : ±10%
    * `INCERTAIN` : -15% / +20%
    * `RISQUÉ` : -20% / +40%
* Majorée si `isEmergency` (+15% sur le min).
* Élargie si `estimatedSize === "GROS"` (max ×1.1 supplémentaire).

### Coefficients Régionaux (`regionHelper.ts`)
* Basés sur le code postal (dept ou 3 premiers chiffres pour DOM-TOM).
* **Paris 75** : ×1.35 (base) × 1.1 (bonus urbain rang 1) = **×1.49** effectif.
* Règle : le coefficient représente uniquement la différence de coût MO régionale. La logistique et la rareté sont gérées par les règles du prompt (règle 4️⃣), pas par le coefficient — évite la double majoration.
* Taux horaires injectés dans le prompt déjà ajustés à la région.

---

## 🏗️ ARCHITECTURE SIMULATION (mise à jour)

```
Chat (réponses utilisateur)
        ↓
analyzeProjectContext(texte + images)
  ├─ Classification : intent, standing, activeWorkTypes[], isEmergency, estimatedSize
  └─ Observations techniques : matériaux, dimensions, contraintes
        ↓
buildSimulationPrompt(classification, région, surface)
  ├─ getWorkTypeInstructions() → tarifs, postes obligatoires, vérification
  ├─ buildProjectContext() → standing, urgence, taille → instructions gamme GPT
  ├─ buildCalculationRules() → règles métreur, gamme par poste, bâti ancien
  └─ buildConsistencyCheck() → rappel cohérence avant génération JSON
        ↓
GPT-4o → JSON brut
  ├─ tempsEstime, tauxHoraire, fournitures = nombres entiers
  ├─ totalHt = 0 partout (calculé par le code)
  ├─ gamme = "bas" | "moyen" | "haut" par poste
  └─ fiabiliteDevis.niveauRisque, indice, facteursLimitants
        ↓
normalizeSimulationResult()
  ├─ Dérive workTypes depuis classification.activeWorkTypes (confidence ≥ 0.35)
  ├─ Recalcul totalHt par ligne (temps × taux × coefGamme + fournitures × coefGamme)
  ├─ TVA pondérée par répartition des workTypes
  ├─ Correction plancher de prix (workTypes avec pourcentage > 10%, pondéré par standing)
  ├─ Fourchette selon niveauRisque + isEmergency + estimatedSize
  ├─ Aides financières depuis aidesParWorkType (pourcentage > 20%)
  └─ Indice fiabilité (base IA + malus/bonus code)
        ↓
Résultat normalisé → Supabase → Dashboard
```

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
4. **Dashboard** : Décomposition technique par poste, indice de fiabilité, scénarios d'aléas, conseils d'expert, aides financières, métrés estimatifs.
5. **Export** : Génération de rapport PDF professionnel.

---

## 📈 ÉTAT & STRATÉGIE
* **Phase** : Validation / Test utilisateurs (MVP 100% fonctionnel).
* **Cible** : Propriétaires particuliers (B2C) en phase de signature de devis ou de chiffrage.
* **Acquisition** : Démarchage organique sur les groupes communautaires (rénovation, immobilier).
* **KPI Prioritaire** : Rétention utilisateur et passage au plan PRO.

---

## ⚠️ POINTS DE VIGILANCE TECHNIQUES

* **Double majoration régionale** : le coefficient régional s'applique aux taux horaires dans le prompt. GPT ne doit PAS re-majorer par-dessus en mode LUXE — les règles gamme et standing orientent les fourchettes, pas les taux de base.
* **`repartition[]` supprimé** : remplacé par `activeWorkTypes[].pourcentage`. Tout code qui référençait `result.repartition` doit être mis à jour.
* **`tempsEstime`, `tauxHoraire`, `fournitures` = nombres entiers** dans le JSON GPT — pas de strings comme `"12h"` ou `"65€/h"`.
* **`totalHt = 0` obligatoire** dans le JSON GPT — le code recalcule tout, on ne fait jamais confiance aux totaux IA.
* **Worktype `reparation`** : intent `REPARATION` → postes strictement nécessaires, budget < 1500€ TTC sauf corps de métier complet.