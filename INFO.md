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
    * **27 types de travaux** couverts.
    * **Plancher de prix** : Correction automatique si total < plancher. Désactivé si `intent === "REPARATION"`.
    * **TVA intelligente** : 5.5% / 10% / 20% pondérée par répartition des workTypes.
    * **Coefficients régionaux** : Taux horaires ajustés dynamiquement selon le code postal.

---

## 🛠️ STACK TECHNIQUE
* **Frontend** : React / Next.js (TypeScript).
* **UI** : Tailwind CSS + Composants Custom.
* **Backend** : Fastify + Supabase (DB & Auth).
* **Queue** : Bull (Redis) pour les jobs d'analyse asynchrones.
* **IA** :
    * `analyzeProjectContext` → **GPT-4o** si images, **GPT-4o-mini** si texte seul (~2s)
    * `generateSimulation` → **GPT-4o** pour PROJET, **GPT-4o-mini** pour REPARATION
    * `max_tokens` adaptatif : 1500 (REPARATION) / 3000 (PROJET)
    * `temperature: 0.1`, `response_format: json_object`
    * Retry automatique (3 tentatives, 1-2s backoff) sur refus OpenAI content moderation
* **Calculs** : Logique métier entièrement côté code (`normalizeSimulationResult`) — zéro hallucination de calcul par l'IA.

---

## 📊 LOGIQUE MÉTIER & PRIX

### WorkTypes et Pricing
* **27 workTypes** définis dans `workTypePricing.ts`.
* **Aides financières** (`aidesParWorkType`) : injectées côté code selon les workTypes actifs.

### Classification Projet (`analyzeProjectContext`)
* **Retourne** : `ProjectClassification` avec `intent`, `activeWorkTypes[]`, `standing`, `isEmergency`, `estimatedSize`, `confidence`.

### Gamme par Poste
* `"gamme": "bas" | "moyen" | "haut"` choisi par GPT ligne par ligne.
* Coefficients : `bas = ×0.9`, `moyen = ×1.0`, `haut = ×1.35`.

### Niveau de Risque & Fourchette
* `niveauRisque` : `STABLE` (±10%) | `INCERTAIN` (-15%/+20%) | `RISQUÉ` (-20%/+40%).
* Majorée si `isEmergency` (+15%) ou `estimatedSize === "GROS"` (max ×1.1).

---

## 🏗️ ARCHITECTURE CHAT CONVERSATIONNEL

### Flow de navigation
* `PROJECT_TREE` : dictionnaire de steps (`StepConfig`) — source de vérité de la navigation.
* `currentStep` persisté en DB sur le projet — permet de reprendre là où on en était au refresh.
* Steps disponibles : `START`, `INFO_COLLECT`, `QUOTE_COLLECT`, `LOCATION_CHECK`, `LOCATION_UPDATE`, `ANALYZE_CONFIRM`, `ANALYZE_DONE`, `ANALYZE_ERROR`, `AFTER_ANALYSIS_HUB`.

### Gestion des messages
* **Pattern ref + state** : `messagesRef` (sync immédiat) + `setMessages` (rendu React). Le setter unifié met à jour les deux simultanément pour éviter les closures stales dans les callbacks async.
* `useChatLogic` : `handleNext`, `addMessage`, `askStep` utilisent `messagesRef` pour lire l'état courant sans dépendre des closures.

### Queue de streaming
* `useMessageQueue` : FIFO, un message streamé à la fois mot par mot.
* `markJobCompleted()` : quand le job est COMPLETED, les messages restants en queue s'affichent sans animation (instantané).
* `onQueueDrained` : reset propre (`jobCompletedRef`, `enqueuedIdsRef`) quand la queue se vide — permet une nouvelle analyse propre.
* `waitForQueue()` : Promise qui resolve quand la queue est vide — utilisée pour enchaîner `handleNext` après le streaming.
* Déduplication via `enqueuedIdsRef` — les mêmes messages renvoyés par le polling ne sont pas re-enqueués.

### Gestion des jobs d'analyse (`useProjectJobs` + `analyzeWorker`)
* Polling toutes les secondes tant que le job n'est pas terminal (`COMPLETED` | `ERROR`).
* À la complétion, le **worker back** persiste `current_step` sur le projet :
    * Succès → `ANALYZE_DONE`
    * userError → `INFO_COLLECT` ou `QUOTE_COLLECT` selon le type
    * Crash → `ANALYZE_ERROR`
* Le **résultat du job** contient `nextStepId` — le front l'utilise directement dans `handleCompleteAnalysis` sans dupliquer la logique de navigation.
* Cas ERROR : `setCompletedResult({ nextStepId: "ANALYZE_ERROR" })` — unifie le chemin avec succès/userError dans `useExpertise`.
* `setJobs([])` appelé après `waitForQueue().then()` — jamais avant la fin du streaming.

### États de l'AnalyzeButton
* **Loading** : `isAnalyzing || isQueueBusy` → loader avec label du step en cours.
* **Error** : `currentStep === "ANALYZE_ERROR"` → bouton outline "Réessayer l'analyse".
* **Start** : état normal → bouton "Lancer l'expertise".
* Le retry (`onRetryClick`) : `resetJobs()` + `updateProject({ currentStep: "ANALYZE_CONFIRM" })` + `setCurrentStep` + relance l'analyse.

---

## 🏗️ ARCHITECTURE SIMULATION & ANALYZE
*(inchangées — voir version précédente)*

---

## ⚡ PERFORMANCE
| Cas | Modèle | Temps total estimé |
| :--- | :--- | :--- |
| Réparation simple | mini + mini (1500 tokens) | ~10-14s |
| Projet moyen | mini + 4o (3000 tokens) | ~18-22s |
| Gros projet multi-corps | mini + 4o (3000 tokens) | ~20-25s |
| Analyze devis | 4o vision + 4o-mini | ~15-20s |
| Comparaison 3 devis | 4o-mini | ~8-12s |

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
4. **Loader** : Étapes progressives avec labels métier (Analyse projet → Génération → Finalisation).
5. **Streaming** : Messages du bot streamés mot par mot pendant l'analyse (~30s).
6. **Dashboard** : Décomposition technique par poste, niveau de risque, scénarios d'aléas, conseils d'expert, aides financières, métrés estimatifs.
7. **Export** : Génération de rapport PDF professionnel.

---

## ⚠️ POINTS DE VIGILANCE TECHNIQUES

* **Double majoration régionale** : coefficient régional sur taux horaires uniquement.
* **`tempsEstime`, `tauxHoraire`, `fournitures` = entiers** — pas de strings.
* **`totalHt = 0` obligatoire** dans le JSON GPT — recalcul entièrement côté code.
* **Forfait déplacement REPARATION** : `tempsEstime: 0, tauxHoraire: 0, fournitures: X`.
* **Indice fiabilité supprimé** — seuls `niveauRisque` et `facteursLimitants` utilisés.
* **Closures stales** : toujours utiliser `messagesRef.current` dans les callbacks async, jamais `messages` du state.
* **`setJobs([])` tardif** : ne jamais vider les jobs avant `waitForQueue()` — les messages du job doivent être streamés avant.
* **`enqueuedIdsRef` non resetté entre polls** : reset uniquement dans `resetQueue()` au démarrage d'une nouvelle analyse.