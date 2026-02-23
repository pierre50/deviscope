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
* **Input** : Description textuelle + Photos du chantier (OCR intelligent sur images).
* **Moteur de calcul hybride** : 
    * L'IA identifie les postes techniques et définit la **Gamme** (`bas`, `moyen`, `haut`).
    * Le code (`normalize`) applique les coefficients régionaux et les multiplicateurs de gamme.
* **Précision Métier (Hardcoded Rules)** :
    * **Loi des parois** : Surface peinture calculée sur `Surface Sol × 3`.
    * **Logique de Gamme** : Coeffs dynamiques (0.9 à 1.35) appliqués sur la Main d'œuvre et les Fournitures.
    * **Garde-fou Paris** : Seuil de sécurité à 1 300 € HT / m² pour le standing Haussmannien.

---

## 🛠️ STACK TECHNIQUE
* **Frontend** : React / Next.js (TypeScript).
* **UI** : Tailwind CSS + Composants Custom.
* **Backend** : Fastify + Supabase (DB & Auth).
* **IA** : Modèles génératifs avec prompts structurés pour extraction JSON.
* **Calculs** : Logique métier exécutée côté client pour garantir des totaux mathématiques exacts (Zéro hallucination de calcul par l'IA).

---

## 📊 LOGIQUE MÉTIER & PRIX
### Coefficients Régionaux
* Basés sur le Code Postal (ex: Paris 75 = ×1.76).
* Taux horaires ajustés dynamiquement selon la zone géographique (DataHelper).

### Crédibilité "Expert"
* **Arrondis intelligents** : Les taux horaires sont arrondis à la tranche de **5 €** la plus proche (ex: 130 €, 135 €) via `Math.round(valeur / 5) * 5`.
* **TVA Intelligente** : 5.5% (énergétique), 10% (rénovation standard), 20% (neuf/agrandissement).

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
2. **Collecte** : Code postal + Type de travaux + Photos/Devis.
3. **Signup Wall** : Inscription obligatoire (`AuthModal`) pour générer le résultat.
4. **Dashboard** : Visualisation du projet, des risques (scénarios d'aléas) et conseils d'expert.
5. **Export** : Génération de rapport PDF professionnel.

---

## 📈 ÉTAT & STRATÉGIE
* **Phase** : Validation / Test utilisateurs (MVP 100% fonctionnel).
* **Cible** : Propriétaires particuliers (B2C) en phase de signature de devis ou de chiffrage.
* **Acquisition** : Démarchage organique sur les groupes communautaires (rénovation, immobilier).
* **KPI Prioritaire** : Rétention utilisateur et passage au plan PRO.