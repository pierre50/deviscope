# DEVISCOPE - Résumé Complet du Projet

## PRODUIT
Deviscope est une **plateforme IA de vérification et estimation de devis travaux** pour les propriétaires en France. Spécialisée **Bâtiment uniquement** en phase de validation.

### Deux modes principaux :

**1. ANALYSE DE DEVIS**
- L'utilisateur upload un devis (PDF/image)
- OCR + extraction automatique des données
- Vérification légale via APIs officielles :
  - SIREN/SIRET validation
  - BODACC (procédures judiciaires)
  - RGE certification (via datagouv)
  - TVA validation
  - Assurance décennale
- Analyse technique du devis
- Comparaison multi-devis (jusqu'à 3, gratuite et automatique)
- Export PDF

**2. ESTIMATION DE PROJET**
- L'utilisateur upload photo(s) + description textuelle
- OCR intelligent sur les images
- IA génère estimation complète :
  - Prix TTC probable (avec fourchettes min/max)
  - Décomposition des postes
  - Scénarios de risque (aléas)
  - Métrés estimatifs
  - Score de fiabilité
- Basée sur zipcode (coefficients régionaux dynamiques)

### Données de vérification
- Coefficients régionaux par département (75, 77... 974)
- APIs SIREN/BODACC/RGE en temps réel
- Catégorie active : **Bâtiment uniquement** (Auto, Jardin, IT supprimés du scope)

## STACK TECHNIQUE
- Frontend : React/Next.js (TypeScript)
- UI : Tailwind CSS + composants custom
- Prompts IA : 2 gros prompts pour génération (analyse + estimation)
- Authentification : AuthModal (signup obligatoire pour voir résultats)
- Exportation : PDF
- Backend : Fastify + Supabase

## PRICING
**FREE PLAN :**
- 3 analyses offertes (analyse ou estimation, comparaison gratuite et non comptée)
- Toutes fonctionnalités incluses
- Export PDF

**PRO PLAN :**
- 29€/mois
- Analyses illimitées
- Support prioritaire

### Logique du compteur
- `analyses_remaining` stocké sur la table `profiles` (Supabase)
- Décrémenté à chaque analyse/estimation lancée (hors comparaison)
- Plan Pro = colonne ignorée, illimité
- Pas de concept de "limite par projet", limite globale par utilisateur

## UX/FLOW
1. Utilisateur arrive sur landing
2. Voit hero + chat conversationnel
3. Chat affiche "Par où on commence ?" avec 2 options :
   - "Analyser des devis" → vérifier les prix, repérer les oublis et comparer les offres
   - "Faire une estimation" → obtenir une estimation IA à partir de photos ou d'une description
4. Remplit ses infos via chat (location via zipcode)
5. Upload devis/photos
6. Appuie sur "Analyser" → Modal signup obligatoire
7. Après signup → Redirect dashboard avec son projet
8. Voit analyse/estimation complète
9. Peut exporter en PDF
10. Peut supprimer un projet définitivement ou l'archiver

## LANDING
- **Hero** : "Analysez vos devis / ou estimez vos travaux" + Chat conversationnel
- **Chat header** : Logo Deviscope à gauche + bouton "Recommencer" à droite
- **Paragraph hero** : exemples bâtiment explicites (rénovation, toiture, isolation)
- **Features** : 3 cartes (Audit de fiabilité, Estimation, Comparaison)
- **How it works** : 3 sections 50/50
- **Pricing** : Gratuit vs Pro côte à côte
- **CTA final** : "Prêt à tester ?"

## ÉTAT DU PROJET
- ✅ Produit terminé et fonctionnel
- ✅ Landing en ligne
- ❌ 0 clients pour l'instant
- ❌ 0 pub lancée
- 🎯 Cible : Propriétaires en France (B2C)
- 🧪 Phase : Validation/test utilisateurs
- 🎯 Acquisition prévue : démarchage groupes communautaires (travaux, rénovation)

## NOTES IMPORTANTES
- Seul le Bâtiment est actif, les autres catégories sont retirées du wording
- La comparaison est automatique si > 1 devis uploadé, gratuite et non comptée
- `analyses_remaining` est la source de vérité pour les limites (pas de COUNT dynamique)
- La suppression de projet est disponible (définitive, depuis l'onglet Archivés)
- La landing utilise les vrais composants de l'app (pas des screenshots)