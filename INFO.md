# 🏗️ DEVISCOPE - Fiche Identité Projet

## 💎 PRODUIT
Deviscope est une **plateforme IA de vérification et d'estimation de devis travaux** destinée aux propriétaires en France. L'outil est strictement spécialisé dans le secteur du **Bâtiment**.

### 1. Analyse de Devis (Audit)
* **Upload** : PDF ou Image de devis existants.
* **Intelligence** : Extraction OCR + Analyse technique par IA.
* **Vérification Légale (APIs)** :
    * SIRET (Existence légale).
    * BODACC (Santé financière / Procédures).
    * RGE (Certifications énergétiques via API ADEME à la volée — `https://data.ademe.fr/data-fair/api/v1/datasets/liste-des-entreprises-rge-2/lines?qs=siret%3A{siret}&size=10`).
    * Assurance décennale & TVA.
    * Sous-traitance : détection depuis le contenu du devis (extraction GPT).
    * TVA intracommunautaire : extraction si présente, affichée dans la fiche entreprise.
* **Comparaison** : Multi-devis automatique (jusqu'à 3), automatiquement générée après chaque nouvelle analyse de devis. Non décomptée du quota séparément — elle suit les analyses de devis.

### 2. Estimation de Projet (Simulation)
* **Input** : Réponses utilisateur au chat conversationnel + Photos du chantier (analyse visuelle par IA).
* **Détection de workType** : Basée uniquement sur les **réponses utilisateur** (les questions du bot sont exclues pour éviter les faux positifs).
* **Moteur de calcul hybride** :
    * L'IA fournit les postes techniques avec `tempsEstime`, `tauxHoraire`, `fournitures` et met `totalHt = 0`.
    * Le code (`normalizeSimulationResult`) recalcule chaque ligne : `totalHt = tempsEstime × tauxHoraire × coefGamme + fournitures × coefGamme`.
    * Les totaux HT, TVA et TTC sont entièrement recalculés côté code — zéro confiance aux totaux IA.
* **Précision Métier (workTypePricing)** :
    * **27 types de travaux** couverts : extension, salle_de_bain, cuisine, toiture, facade, isolation, menuiserie, amenagement_interieur, gros_oeuvre, plomberie, electricite, renovation_interieure, amenagement_exterieur, peinture, cheminee, reparation, chauffage, climatisation, revetement_sol, serrurerie, assainissement, demolition, charpente, platerie_cloisons, domotique_securite, vitrerie, amenagement_combles.
    * **Plancher de prix** : Correction automatique si total < plancher. Désactivé si `intent === "REPARATION"`.
    * **TVA intelligente** : 5.5% / 10% / 20% pondérée par répartition des workTypes.
    * **Coefficients régionaux** : Taux horaires ajustés dynamiquement selon le code postal. Base nationale médiane (Centre/Pays de Loire). Paris ×1.49 effectif.

---

## 🛠️ STACK TECHNIQUE
* **Frontend** : React / Next.js (TypeScript).
* **UI** : Tailwind CSS + Composants Custom.
* **Backend** : Fastify + Supabase (DB & Auth).
* **Queue** : Bull (Redis) pour les jobs d'analyse asynchrones.
* **Email** : Resend.
* **Paiement** : Stripe (portail facturation accessible depuis page Abonnement).
* **Analytics** : Vercel Analytics (`<Analytics />` dans `RootLayout`) — RGPD-friendly, zéro cookie tiers.
* **IA** :
    * `analyzeProjectContext` → **GPT-4o** si images, **GPT-4o-mini** si texte seul (~2s)
    * `generateSimulation` → **GPT-4o** pour PROJET, **GPT-4o-mini** pour REPARATION
    * `extractAndAnalyzeQuote` → **GPT-4o, vision**, `max_tokens: 4000`
    * `generateFinalAnalysisAndReport` → **GPT-4o-mini**, `max_tokens: 1500`
    * `max_tokens` adaptatif simulation : 1500 (REPARATION) / 3000 (PROJET)
    * `temperature: 0.1`, `response_format: json_object`
    * Retry automatique (3 tentatives, 1-2s backoff) sur refus OpenAI content moderation
* **Calculs** : Logique métier entièrement côté code (`normalizeSimulationResult`) — zéro hallucination de calcul par l'IA.

---

## 📊 LOGIQUE MÉTIER & PRIX

### WorkTypes et Pricing
* **27 workTypes** définis dans `workTypePricing.ts` avec : TVA, budgetTypique, tauxHoraire, postesObligatoires, postesOptionnels, prixUnitaires, verification, permis (si applicable).
* **Taux horaires** : base nationale médiane, multipliés par `coefficientTarif` régional dans le prompt.
* **Aides financières** (`aidesParWorkType`) : injectées côté code selon les workTypes actifs. Whitelist prioritaire pour menuiserie, isolation, facade.
* **`reglesSpecifiques`** : champ optionnel par workType, injecté dans le prompt comme règles métier explicites pour les cas particuliers (ex: grande dimension menuiserie, petit bois laiton).
* **`getQuoteMarketRange()`** : fonction dédiée à l'analyse de devis — applique le `coefficientTarif` régional sur les `prixUnitaires` avant injection dans le prompt GPT.

### Classification Projet (`analyzeProjectContext`)
* **Retourne** : `ProjectClassification` avec `intent`, `activeWorkTypes[]`, `standing`, `isEmergency`, `estimatedSize`, `confidence`.
* **`intent`** : `"REPARATION"` | `"PROJET"` — détermine le modèle GPT et les règles de calcul.
* **`standing`** : `"BAS"` | `"STANDARD"` | `"LUXE"` — oriente GPT sur la gamme des postes.

### Gamme par Poste
* `"gamme": "bas" | "moyen" | "haut"` choisi par GPT ligne par ligne.
* Coefficients : `bas = ×0.9`, `moyen = ×1.0`, `haut = ×1.35`.

### Niveau de Risque & Fourchette
* `niveauRisque` : `STABLE` (±10%) | `INCERTAIN` (-15%/+20%) | `RISQUÉ` (-20%/+40%).
* Majorée si `isEmergency` (+15%) ou `estimatedSize === "GROS"` (max ×1.1).
* `facteursLimitants` affichés sous "Limites de précision" dans le dashboard.

---

## 🏗️ ARCHITECTURE CHAT CONVERSATIONNEL

### Flow de navigation
* `PROJECT_TREE` : dictionnaire de steps (`StepConfig`) — source de vérité de la navigation.
* `currentStep` persisté en DB sur le projet — permet de reprendre là où on en était au refresh.
* Steps disponibles : `START`, `INFO_COLLECT`, `LOCATION_CHECK`, `LOCATION_UPDATE`, `ANALYZE_CONFIRM`, `ANALYZE_DONE`, `ANALYZE_ERROR`, `AFTER_ANALYSIS_HUB`.
* `QUOTE_COLLECT` supprimé — l'analyse de devis passe exclusivement par l'onglet **Devis** (BulkUploader), plus par le chat.
* `START` est un step input complet (`inputMode: "mixed"`, `allowedFileTypes: "all"`) qui va directement à `LOCATION_CHECK` — plus de select option unique.
* `AFTER_ANALYSIS_HUB` : une seule option "Refaire l'estimation" → `INFO_COLLECT`. L'archivage a été supprimé ; un message invite l'utilisateur à consulter l'onglet Devis.

### Gestion des messages
* **Pattern ref + state** : `messagesRef` (sync immédiat) + `setMessages` (rendu React). Le setter unifié met à jour les deux simultanément pour éviter les closures stales dans les callbacks async.
* `useChatLogic` : `handleNext`, `addMessage`, `askStep` utilisent `messagesRef` pour lire l'état courant sans dépendre des closures.

### Queue de streaming (`useMessageQueue`)
* FIFO, un message streamé à la fois mot par mot (vitesse ~30ms/mot).
* `markJobCompleted()` : quand le job est COMPLETED, les messages restants en queue s'affichent sans animation (instantané).
* `onQueueDrained` : reset propre (`jobCompletedRef`) quand la queue se vide.
* `waitForQueue()` : Promise qui resolve quand la queue est vide — utilisée pour enchaîner `handleNext` après le streaming.
* **Déduplication via `enqueuedIdsRef`** — initialisé au mount avec les IDs des messages déjà en DB (via `initialMessages` passé en paramètre) pour éviter les doublons au refresh.
* Reset de `enqueuedIdsRef` uniquement dans `resetQueue()` au démarrage d'une nouvelle analyse — jamais entre les polls.

### Gestion des jobs d'analyse (`useProjectJobs` + `analyzeWorker`)
* Polling toutes les secondes tant que le job n'est pas terminal (`COMPLETED` | `ERROR`).
* À la complétion, le **worker back** persiste `current_step` sur le projet :
    * Succès → `ANALYZE_DONE`
    * userError → `INFO_COLLECT`
    * Crash → `ANALYZE_ERROR`
* Le **résultat du job** contient `nextStepId` — le front l'utilise directement dans `handleCompleteAnalysis` sans dupliquer la logique de navigation.
* Cas ERROR : `setCompletedResult({ nextStepId: "ANALYZE_ERROR" })` — unifie le chemin avec succès/userError dans `useExpertise`.
* `setJobs([])` appelé après `waitForQueue().then()` — jamais avant la fin du streaming.
* **Discrimination bulk vs chat** : les jobs bulk (devis via BulkUploader / MarketingHero) portent un `analysisId`. Les jobs chat (simulation) n'en ont pas. `useProjectJobs` sépare les deux handlers : `handleBulkJobComplete` (ne touche que l'état des analyses) et `handleChatJobComplete` (pilote le flow du chat). Un job bulk ne doit **jamais** appeler `setCompletedResult` ni avancer le chat.
* `isAnalyzing` ne vaut `true` que pour les jobs chat (`!job.analysisId`).
* `autoComparison: false` systématiquement pour les simulations — seuls les jobs `quote_analysis` du BulkUploader déclenchent la comparaison.
* `resolveFromMessages` (history AI) filtre les steps `["INFO_COLLECT", "START"]` — `START` inclus pour que les messages tapés au premier écran soient bien passés à l'IA.

### États de l'AnalyzeButton
* **Loading** : `isAnalyzing || isQueueBusy || !!completedResult` → loader avec label du step en cours.
* **Error** : `currentStep === "ANALYZE_ERROR"` → bouton outline "Réessayer l'analyse".
* **Start** : état normal → bouton "Lancer l'expertise".
* Le retry (`onRetryClick`) : `resetJobs()` + `updateProject({ currentStep: "ANALYZE_CONFIRM" })` + `setCurrentStep` + relance l'analyse.

---

## 🏗️ ARCHITECTURE SIMULATION

```
Chat (réponses utilisateur)
        ↓
analyzeProjectContext(texte + images)   [GPT-4o si images / GPT-4o-mini si texte seul]
  ├─ Classification : intent, standing, activeWorkTypes[], isEmergency, estimatedSize
  └─ Observations techniques : matériaux, dimensions, contraintes
        ↓
buildSimulationPrompt(classification, région, surface, standing)
  ├─ REPARATION → getRepairTypeInstructions() : taux horaires + prix unitaires uniquement
  ├─ PROJET     → getWorkTypeInstructions()   : tarifs, postes, STANDING_PRICE, budget cible
  ├─ buildProjectContext()      → standing, urgence, taille
  ├─ buildCalculationRules()    → règles métreur (courte REPARATION / complète PROJET)
  └─ buildBuildingPrompt()      → format JSON + contrainte langue FR
        ↓
GPT-4o (PROJET) / GPT-4o-mini (REPARATION)
  ├─ tempsEstime, tauxHoraire, fournitures = entiers
  ├─ totalHt = 0 (calculé par le code)
  ├─ gamme = "bas" | "moyen" | "haut" par poste
  └─ fiabiliteEstimation.niveauRisque, facteursLimitants
        ↓
normalizeSimulationResult()
  ├─ Recalcul totalHt : temps × taux × coefGamme + fournitures × coefGamme
  ├─ TVA pondérée par répartition des workTypes
  ├─ Plancher de prix (désactivé si REPARATION)
  ├─ Fourchette selon niveauRisque + isEmergency + estimatedSize
  └─ Aides financières depuis aidesParWorkType
        ↓
Résultat normalisé → Supabase → Dashboard
```

## 🏗️ ARCHITECTURE ANALYZE (DEVIS)

```
Upload PDF/Image
        ↓
pdf2pic (300dpi, 2480×3508px, preserveAspectRatio)
  └─ Images base64 des pages
        ↓
extractAndAnalyzeQuote()   [GPT-4o, vision, max_tokens: 4000]
  ├─ extraction : entreprise, siret, siren, tvaIntracom, postes, TVA, conditions...
  ├─ extraction : soustraitance (boolean), acompte, remise, incoherences[]
  ├─ legalAudit : insuranceMention, assurances[], missingLegalFields
  ├─ technicalAnalysis : materialQuality
  └─ classification : intent, standing, activeWorkTypes[]
        ↓
generateQuoteAnalysis()
  ├─ API Sirene : SIRET → companyName, address, activityCode, isClosed
  │   └─ Fallback SIREN si SIRET invalide
  ├─ API BODACC : historique procédures, healthStatus
  └─ API RGE ADEME (à la volée) : certifications[], isRge, rgeMessage
        ↓
generateFinalAnalysisAndReport()   [GPT-4o-mini, max_tokens: 1500]
  ├─ marketRange via getQuoteMarketRange() — prixUnitaires ajustés par coefficientTarif régional
  ├─ visualSummary exclu du payload — l'IA ne peut pas l'utiliser pour inférer la gamme
  ├─ globalScore (0-100), expertVerdict
  ├─ priceFeeling : croisement postes du devis vs prixUnitaires de référence régionalisés
  ├─ materialQuality : inféré par l'IA depuis labels + prix unitaires des postes uniquement
  ├─ strengths[], redFlags[], missingItems[]
  └─ titre
        ↓
normalizeQuoteResult() v3.2 → Supabase → Dashboard
        ↓
Auto-comparaison si ≥ 2 quote_analyses sur le projet [GPT-4o-mini ~8-12s]
```

---

## 🗂️ PAGES & NAVIGATION

### Structure des routes
* `/dashboard` : Vue résumée — stats (projets actifs, analyses réalisées, analyses restantes), 5 projets récents + lien "Voir tous les projets", OnboardingCTA si aucun projet.
* `/projects` : Liste complète avec onglets "En cours" / "Archives", recherche, actions (archiver, restaurer, supprimer avec confirmation).
* `/projects/[id]` : Page projet individuelle. Onglets : **Estimation | Devis | Documents | Réglages**.
    * `Estimation` (ex "Chat AI") : chat conversationnel + panneau droit synthèse simulation (photos chantier uniquement — pas les PDFs devis).
    * `Devis` : BulkUploader + cards d'analyses `quote_analysis` avec PDF preview.
    * `Documents` : liste de tous les fichiers uploadés.
    * `Réglages` : renommage, danger zone.
* `/projects/[id]/expertise` : redirige vers `/projects/[id]` — onglet supprimé.
* `/settings/*` : Paramètres compte, abonnement, danger zone.
* `/maintenance` : Page de maintenance statique — redirige vers `/` si `NEXT_PUBLIC_MAINTENANCE_MODE !== "true"`.

### Maintenance
* `middleware.ts` à la racine de `apps/web/` — redirige tout le trafic vers `/maintenance` si `NEXT_PUBLIC_MAINTENANCE_MODE=true`.
* Activation : variable d'env sur Vercel + redeploy. Pas d'infrastructure supplémentaire.

### Pages légales
* `/terms` : CGU — plans, limites, facturation, données, responsabilité.
* `/privacy` : Politique de confidentialité RGPD — collecte, sous-traitants (Supabase, OpenAI, Stripe, Resend), droits utilisateur, durée conservation.
* `/mentions` : Éditeur (Pierre Nicolas, particulier), hébergeurs, propriété intellectuelle, droit applicable.

### Sidebar
* Affiche les 5 derniers `activeProjects` — lien "Voir tous les projets (N)" si > 5.
* Lien `/projects` conditionnel — visible uniquement si `activeProjects.length > 0`.
* `AppSidebar` est un composant enfant de `ProjectsProvider` — ne jamais appeler `useProjects()` depuis le layout parent avant le Provider.
* Icon `FolderOpen` pour le lien Projets.

### ProjectItem
* Badge de statut dérivé de `currentStep` : "Estimation en cours" (primaryGlass), "Devis en cours" (primaryGlass), "Analysé" (successGlass), "Erreur" (destructiveGlass). Aucun badge si `START` ou step inconnu.
* `showActions={false}` par défaut — activé uniquement sur `/projects`.
* Menu `...` (DropdownMenu) avec : Archiver/Restaurer + Supprimer (AlertDialog de confirmation sans saisie).
* `showArrow={false}` sur le Callout — la flèche est redondante avec le menu.
* `onSelect={(e) => e.preventDefault()}` sur le trigger Supprimer — empêche la fermeture du dropdown avant l'ouverture de l'AlertDialog.

---

## 💾 BASE DE DONNÉES (Supabase)

### Tables principales
* **`profiles`** : `id`, `plan_type` (free/pro/enterprise), `subscription_status` (active/inactive/past_due/canceled), `stripe_customer_id`, `analyses_remaining`, `first_name`, `last_name`, `zip_code`, `region`, `avatar_url`.
* **`projects`** : `id`, `user_id`, `category`, `status` (active/archived), `name`, `current_step`, `zip_code`, `active_group_id`.
* **`project_analyses`** : `id`, `project_id`, `user_id`, `type` (simulation/quote_analysis/comparison), `data`, `metadata`, `raw_analysis`, `group_id`, `file_id` (FK vers `project_files` — lien direct pour les quote_analyses), `feedback_rating` (SMALLINT 0/1 — soumis une seule fois, null = pas encore soumis).
* **`project_messages`** : `id`, `project_id`, `group_id`, `role`, `type`, `content`, `step_id`, `job_id`, `is_streaming`.
* **`project_files`** : `id`, `project_id`, `user_id`, `name`, `url`, `type`, `storage_path`, `group_id`.

### Stats utilisateur
* Route `GET /profiles/me/stats` — retourne `totalAnalysesDone`, `totalSimulations`, `totalQuoteAnalyses`, `totalProjects`, `lastActivityAt` via `Promise.all` de counts sur `project_analyses`.
* Chargé une seule fois au mount du dashboard, silently fail si erreur.

### Storage
* Bucket `project-files` — privé, policies `service_role` full access configurées via Dashboard Supabase.
* RLS désactivé sur toutes les tables — tout passe par le backend Fastify avec `SERVICE_ROLE_KEY`.

---

## 💳 BILLING (Stripe)

* `BillingService` — instance Stripe unique dans le service, pas dans les routes.
* `getBillingProfile(userId)` : récupère `plan_type`, `subscription_status`, `stripe_customer_id`.
* `getOrCreateCustomer(userId, email)` : vérifie que le `stripe_customer_id` en DB existe réellement côté Stripe via `customers.retrieve()`. Si introuvable ou supprimé → recrée automatiquement et met à jour la DB.
* `createCheckoutSession(customerId, priceId, userId)` : retourne l'URL de la session checkout.
* `createPortalSession(customerId)` : retourne l'URL du portail facturation Stripe.
* `cancelActiveSubscriptions(customerId)` : utilise `cancel_at_period_end: true` — l'accès reste actif jusqu'à fin de période payée, pas de remboursement au prorata.
* `deleteUserFull` : annule les abonnements Stripe actifs (`subscription_status === "active"`) AVANT de supprimer le compte Supabase.

### Webhook Stripe (`/stripe`)
* Events écoutés : `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_failed`.
* `subscription.updated` : sync `plan_type` + `subscription_status`. `cancel_at_period_end` ne downgrade pas immédiatement — downgrade uniquement sur `status === "canceled"`.
* `invoice.payment_failed` → `subscription_status: "past_due"` sans changer `plan_type`.
* `subscription.deleted` → `plan_type: "free"` + `subscription_status: "canceled"`.

---

## 🔐 AUTH

* **Email/Password** : signup + signin via Supabase Auth.
* **Google OAuth** : flow géré côté frontend (Google SDK popup) → code envoyé au backend → échange direct avec Google API → création/récupération user via Supabase Admin → session via `signInWithPassword` avec mot de passe temporaire.
* **Supabase client backend** : initialisé avec `SERVICE_ROLE_KEY` comme clé principale, `flowType: "implicit"`, sans `autoRefreshToken` ni `persistSession`.
* **Tokens** : `accessToken` + `refreshToken` stockés en `localStorage` côté front via `STORAGE_KEYS`.

---

## 📧 EMAILS (Resend)

* Tous les emails produit sont gérés via `MailService` (Resend) — pas Supabase.
* Supabase gère uniquement le reset password (template HTML personnalisé dans le dashboard Supabase).
* Template commun via `buildEmail(content, title?)` + helper `cta(label, href)` — zéro répétition.
* Tous les emails sont **fire and forget** avec `.catch()` — une erreur Resend ne fait jamais planter le flux principal.

### Emails implémentés
* `sendContactEmail` — formulaire de contact → `APP_CONFIG.SUPPORT_EMAIL`.
* `sendAlreadyRegisteredEmail(email)` — envoyé uniquement si email existant + **mauvais password** au signup. Message neutre sans confirmer l'existence du compte.
* `sendWelcomeEmail(email, firstName)` — envoyé après upsert profil réussi dans `AuthService.signUp()`.
* `sendAnalysisReadyEmail({ email, firstName, projectName, projectId })` — envoyé dans `analyzeQueue.on("completed")` uniquement si `!userError`. Fetch profil + projet + auth user via `Promise.all`.

### Règles
* Alias email avec `+` bloqués — back (`.refine` Zod) + front (`isEmailValid`).
* Email déjà existant au signup → tentative de `signIn` silencieux avec le même password. Si succès → session retournée normalement. Si échec → erreur neutre 401.
* Les emails ne sont jamais envoyés en cas de `userError` (input insuffisant) — uniquement sur vraie analyse réussie.

---

## 🗂️ CONTEXTS

### `ProjectsContext` (liste globale)
* Fournit : `projects`, `activeProjects`, `archivedProjects`, `loading`, `refreshProjects`, `deleteProject`, `archiveProject`, `restoreProject`.
* Optimistic update via `setProjects` directement — pas de `refreshProjects` après chaque action.
* `deleteProject` / `archiveProject` / `restoreProject` prennent un `projectId: string`.
* Chargé au mount via `profile?.id` — se recharge si l'user change.

### `ProjectContext` (projet individuel)
* Fournit tout le détail d'un projet ouvert : `project`, `analyses`, `files`, `backMessages`, `jobs`, etc.
* `deleteProject` existe aussi ici pour la suppression depuis la page projet — redirige vers `/dashboard` après.
* `updateProject(payload)` : PATCH optimistic sur le projet courant.

---

## ⚡ PERFORMANCE
| Cas | Modèle | Temps total estimé |
| :--- | :--- | :--- |
| Réparation simple | mini + mini (1500 tokens) | ~10-14s |
| Projet moyen | mini + 4o (3000 tokens) | ~18-22s |
| Gros projet multi-corps | mini + 4o (3000 tokens) | ~20-25s |
| Analyze devis | 4o vision (4000t) + 4o-mini (1500t) | ~15-20s |
| Comparaison 3 devis | 4o-mini | ~8-12s |

---

## 💰 MODÈLE ÉCONOMIQUE (PRICING)
| Plan | Prix | Services |
| :--- | :--- | :--- |
| **FREE** | 0 € | 3 analyses offertes (Analyse ou Estimation) |
| **PRO** | 29 € / mois | Analyses & Estimations illimitées + Support prioritaire |

* **Compteur** : `analyses_remaining` dans `profiles`. Décrémenté à chaque nouvelle simulation ou quote_analysis.
* **Comparaison** : non décomptée séparément — générée automatiquement après chaque quote_analysis.
* **Portail facturation** : Stripe, accessible depuis la page Abonnement du dashboard.

---

## 🎨 UX & FLOW UTILISATEUR
1. **Landing** (`MarketingHero`) : Deux gros boutons — **"Estimer un projet"** affiche le chat conversationnel, **"Analyser des devis"** affiche une dropzone PDF. Les deux déclenchent le signup via leur bouton "Analyser" / "Lancer l'estimation".
    * **Flow Estimation** : `preventStartAnalyze` → crée le projet en session + stocke `TEMP_PROJECT_ID` → ouvre `AuthModal` → après signup/migration → redirige vers `/projects/${id}`.
    * **Flow Devis** : upload PDFs en FormData → crée le projet + fichiers en session → stocke `TEMP_PROJECT_ID`, `TEMP_REDIRECT_SUFFIX=/devis`, `TEMP_DEVIS_FILE_IDS` → ouvre `AuthModal` → après signup/migration → redirige vers `/projects/${id}/devis` → `useEffect` lance automatiquement `POST bulk-analyze-from-files` avec les fileIds.
2. **Collecte** : Code postal + Réponses aux questions du bot + Photos du chantier (images uniquement dans le panneau droit Estimation).
3. **Signup Wall** : Inscription obligatoire (`AuthModal`) pour générer le résultat.
4. **Loader** : Étapes progressives avec labels métier (Analyse projet → Génération → Finalisation).
5. **Streaming** : Messages du bot streamés mot par mot pendant l'analyse (~30s).
6. **Dashboard** : Décomposition technique par poste, fourchette basse/haute, scénarios d'aléas, conseils d'expert, aides financières, métrés estimatifs.
7. **Feedback** : Bloc 👍/👎 en bas de chaque analyse — "Cette estimation vous a-t-elle semblé réaliste ?" Optimistic update, confettis si 👍, soumis une seule fois (disparaît après).
8. **Export** : Génération de rapport PDF professionnel.

---

## ⚠️ POINTS DE VIGILANCE TECHNIQUES

* **Double majoration régionale** : coefficient régional sur taux horaires uniquement. GPT ne re-majore pas.
* **Coefficient régional devis** : `getQuoteMarketRange()` applique le `coefficientTarif` sur les `prixUnitaires` avant injection dans le prompt — GPT ne re-majore pas.
* **`tempsEstime`, `tauxHoraire`, `fournitures` = entiers** — pas de strings.
* **`totalHt = 0` obligatoire** dans le JSON GPT — recalcul entièrement côté code.
* **Forfait déplacement REPARATION** : `tempsEstime: 0, tauxHoraire: 0, fournitures: X`.
* **Indice fiabilité supprimé** — seuls `niveauRisque` et `facteursLimitants` utilisés.
* **`soustraitance`** : extrait par GPT depuis le devis, affiché en badge dans la fiche entreprise + redFlag dans `normalizeQuoteResult`.
* **`tvaIntracom`** : extrait si présent, affiché informatif uniquement — pas de redFlag car indétectable si AE en franchise de TVA.
* **`estPhantom`** : simplifié — true si `prixUnitaireHt = 0` ET `totalHt = 0`, sans condition multi-pages.
* **`normalizeQuoteResult` v3.2** : `totalTtc`, `totalHt`, `tva` passés de `|| 0` à `?? null` — un devis à 0€ ne masque plus un champ manquant.
* **Jobs bulk vs chat** : ne jamais laisser un job bulk (avec `analysisId`) appeler `setCompletedResult` ou avancer le currentStep du chat. Discriminer systématiquement via `job.analysisId`.
* **`autoComparison`** : toujours `false` pour les simulations — `true` uniquement pour les `quote_analysis` passant par `bulk-analyze`.
* **`TEMP_DEVIS_FILE_IDS`** : clé localStorage stockant les fileIds uploadés depuis la landing avant signup. Lue au mount de la page Devis pour auto-lancer `bulk-analyze-from-files`. Effacée dès le lancement (ou dans le fallback de `session/page.tsx`).
* **`bulk-analyze-from-files`** : route `POST /:id/bulk-analyze-from-files` — prend `{ fileIds }`, télécharge les fichiers depuis le storage, crée les analyses `pending`, enqueue les jobs. Même logique de quota que `bulk-analyze`.
* **PDF preview glitch** : le container du PDF sur les cards devis doit avoir `aspect-[1/1.414]` pour éviter que le canvas s'affiche en pleine taille avant que pdfjs calcule les dimensions.
* **Closures stales** : toujours utiliser `messagesRef.current` dans les callbacks async, jamais `messages` du state.
* **`setJobs([])` tardif** : ne jamais vider les jobs avant `waitForQueue()`.
* **`enqueuedIdsRef`** : initialisé avec les messages DB au mount, reset uniquement dans `resetQueue()`.
* **`feedback_rating`** : contrainte DB `CHECK (feedback_rating IN (0, 1))` + `.is("feedback_rating", null)` dans le PATCH pour empêcher la réécriture.
* **Stripe `cancel_at_period_end: true`** : ne jamais utiliser `.cancel()` direct — coupe immédiatement et rembourse au prorata.
* **`getOrCreateCustomer`** : toujours vérifier l'existence du customer Stripe avant usage — le `stripe_customer_id` en DB peut être périmé (env test → prod).
* **RGE sans DB** : plus de table `pros_rge` ni PostGIS — appel API ADEME à la volée uniquement.
* **`materialQuality` et `priceFeeling`** : basés sur `marketRange` (prixUnitaires + verification depuis workTypePricing) — jamais inférés depuis `visualSummary` ou description textuelle.
* **`AppSidebar`** : composant enfant de `ProjectsProvider` — ne jamais appeler `useProjects()` depuis le layout parent avant le Provider.
* **Underline sur les liens** : désactivé dans l'UI dashboard — changement de couleur au hover uniquement.
* **`showActions={false}`** par défaut sur `ProjectItem` — actions destructives uniquement sur `/projects`, jamais sur le dashboard.
* **Pas de pagination** sur `/projects` pour l'instant — à implémenter si le volume le justifie.
* **Maintenance** : `NEXT_PUBLIC_MAINTENANCE_MODE=true` + redeploy Vercel. Page `/maintenance` redirige vers `/` si mode inactif.
* **Renommer un projet** : uniquement depuis l'onglet settings de la page projet — pas inline depuis la liste.
* **Webhook Stripe** : toujours vérifier la signature via `stripe.webhooks.constructEvent` avant tout traitement.
* **Alias email `+`** : bloqués à la validation Zod (back) et dans `isEmailValid` (front) — message `VALIDATION_MESSAGES.email.alias`.
* **`sendAlreadyRegisteredEmail`** : envoyé uniquement si le `signIn` de fallback échoue — jamais si le login réussit.
* **`sendAnalysisReadyEmail`** : fire and forget dans `analyzeQueue.on("completed")` — jamais si `userError`.
* **Google OAuth** : `redirect_uri: "postmessage"` obligatoire pour le flow popup SDK — à ajouter dans les URI autorisés Google Cloud Console.
* **Supabase `SERVICE_ROLE_KEY`** : passé comme 2ème argument de `createClient` — bypass RLS automatique sur tables et storage. Ne jamais utiliser comme header Authorization en parallèle.
* **Avatar Google** : `referrerPolicy="no-referrer"` obligatoire sur `AvatarImage` — sans ça Google bloque la requête (429).