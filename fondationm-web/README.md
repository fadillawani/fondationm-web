# Fondation M — application web

Interface web de Fondation M : mise en relation des classes d'établissements scolaires avec des
intervenants bénévoles, et vue d'impact pour les donateurs.

Stack : Vite, React, TypeScript strict, Tailwind CSS, React Router, TanStack Query,
React Hook Form + Zod, openapi-fetch (types générés par openapi-typescript), Vitest + Testing Library.

## Prérequis

- Node.js 22 ou plus récent (testé avec Node 24) et npm.
- Un accès à internet pour joindre l'API et pour `npm run api:types` (voir plus bas).

## Installation

```bash
cd fondationm-web
npm install
cp .env.example .env
npm run dev
```

L'application est servie sur <http://localhost:5173>. Le port est imposé (`strictPort`) car le CORS du
backend n'autorise que cette origine en développement.

## Configuration (`.env`)

| Variable       | Rôle                         | Valeur de développement                       |
| -------------- | ---------------------------- | --------------------------------------------- |
| `VITE_API_URL` | Adresse de base de l'API REST | `https://les-tisseurs-de-destin.onrender.com` |

- L'application appelle **directement** l'API à cette adresse : il n'y a pas de proxy Vite.
- `.env` et `.env.local` ne sont pas versionnés ; `.env.example` sert de modèle.
- Sans `VITE_API_URL`, l'application refuse de démarrer avec un message explicite.
- Le serveur de développement est hébergé gratuitement et s'endort : le premier appel peut prendre
  une à trois minutes. Au-delà de 5 s, l'interface affiche « Le serveur se réveille… » ; au-delà de
  90 s, la requête est abandonnée et un bouton « Réessayer » est proposé.

## Scripts

| Commande             | Effet                                                                  |
| -------------------- | ---------------------------------------------------------------------- |
| `npm run dev`        | Serveur de développement sur le port 5173                              |
| `npm run build`      | Vérification TypeScript (`tsc -b`) puis build de production dans `dist/` |
| `npm run preview`    | Sert le build de production localement                                 |
| `npm run lint`       | oxlint, avertissements traités comme des erreurs                       |
| `npm test`           | Tests Vitest (une passe)                                               |
| `npm run test:watch` | Tests Vitest en mode surveillance                                      |
| `npm run api:types`  | Régénère `src/api/schema.d.ts` depuis `../openapi.json`                |

## Types de l'API

Le contrat de l'API est le fichier `openapi.json` versionné à la racine du dépôt (dossier parent).
`npm run api:types` le lit et génère `src/api/schema.d.ts`, lui aussi versionné.

**Quand le backend change :**

1. Remplacer `../openapi.json` par la nouvelle version du contrat.
2. Lancer `npm run api:types`.
3. Lancer `npm run build` : TypeScript signale chaque appel devenu incompatible.
4. Lancer `npm test`, puis versionner `openapi.json` et `src/api/schema.d.ts` ensemble.

**Pourquoi `npx` plutôt qu'une dépendance :** le projet utilise TypeScript 7, qui n'expose plus l'API
JavaScript du compilateur dont openapi-typescript a besoin (toutes ses versions exigent TypeScript 5).
Installé avec `--legacy-peer-deps`, il plante (`createKeywordTypeNode` indéfini). Le script exécute donc
`openapi-typescript@7.13.0` avec `typescript@5.9.3` dans un environnement `npx` isolé : versions
épinglées, rien d'ajouté à `package.json`. Il faut un accès à npm lors de la génération.

## Structure

```
src/
  api/                client openapi-fetch, intercepteurs, délais, erreurs, types générés
    client.ts         client typé, jeton Bearer, 401 / 403 → événements de session, unwrap()
    transport.ts      fetch avec avis de réveil (5 s) et délai maximal (90 s)
    wakeup.ts         état « le serveur se réveille »
    errors.ts         ApiError, normalisation des erreurs, messages en français
    wire.ts           lecture défensive des réponses (null traité comme absent)
    events.ts         événements de session émis par le client
    schema.d.ts       généré par npm run api:types — ne pas modifier à la main
  auth/               session : tokenStorage, utilisateur courant, rôles, hooks, gestion des événements
  components/ui/      composants de base (Button, FormField, Input, Modal, Avatar : photo ou initiales…)
  components/account/ formulaire de changement de mot de passe partagé (obligatoire et « Mon profil »)
  components/layout/  mises en page (barre latérale ≥ 1024 px, navigation basse blanche sur mobile,
                      en-tête de page PageTitle, menu du compte UserMenu, thèmes par persona roleTheme)
  components/layout/BrandLogo.tsx  logo de la Fondation M (PNG blanc 160 × 112 ; masque encre ou terracotta
                      sur fond clair) ; Logo.tsx : lien « Fondation M, accueil »
  assets/             logo-fondation-blanc.avif (source, non affichée) et logo-fondation-blanc-160.png (affiché)
  components/calendar/ calendrier mensuel accessible partagé (MonthTable)
  pages/              connexion, compte en attente / refusé, mot de passe, 404, puis un dossier par espace
    home/             vitrine publique « / » (textes, menu « Se connecter », illustrations SVG,
                      animations légères coupées par prefers-reduced-motion)
    register/         choix du type de compte, inscription établissement et intervenant (schémas Zod)
    status/           frise et récapitulatif de la page d'attente
    foundation/       espace Fondation : comptes à valider, demandes, rencontres, tableau de bord (12 mois en vue
                      année), retours, requêtes donateurs, impact des rencontres (impact/, réservé à la Fondation)
    speaker/          espace intervenant : agenda, créneaux, demandes reçues
    school/           espace établissement : annuaire, carte du réseau, demande de rencontre, mes rencontres,
                      liste des retours d'expérience (feedbacks/)
    donor/            espace donateur : rapport d'impact, retours publiés, mes requêtes
    student/          espace élève : les rencontres de ma classe (lecture seule)
    profile/          « Mon profil » de chaque espace : informations, mot de passe, photo ou logo
                      (contrôle du fichier, envoi signé direct à Cloudinary, enregistrement)
    feedback/         retours d'expérience de l'école et de l'intervenant : format du commentaire (feedbackFormat),
                      règles du formulaire, brouillon de l'onglet, formulaire et lecture partagés
  nav/                compteurs de la navigation (badges)
  routes/             définition des routes et gardes
  lib/                utilitaires (cn, QueryClient, données de référence, dates, périodes, erreurs de formulaire)
  styles/theme.css    jetons de design (couleurs, rayons, ombres, espacements, polices)
  test/               configuration et utilitaires de test (API simulée, aucun appel réseau)
```

## Routes

| Route | Accès | Page |
| --- | --- | --- |
| `/` | public sans jeton ; connecté → son espace | Vitrine « Les Tisseurs de Destin » : projet, fonctionnement, accès par profil (aucun appel à l'API) |
| `/connexion` | public (connecté → accueil) | Connexion établissement (page par défaut des pages protégées sans jeton) |
| `/connexion/intervenant` | public (connecté → accueil) | Connexion intervenant |
| `/connexion/fondation` | public (connecté → accueil) | Connexion de l'équipe Fondation M |
| `/connexion/donateur` | public (connecté → accueil) | Connexion donateur |
| `/connexion/eleve` | public (connecté → accueil) | Connexion élève (identifiant de la fiche d'accès) |
| `/inscription` | public (connecté → accueil) | Choix du type de compte |
| `/inscription/ecole` | public (connecté → accueil) | Inscription d'un établissement |
| `/inscription/intervenant` | public (connecté → accueil) | Inscription d'un intervenant |
| `/compte-en-attente` | connecté, statut PENDING | Demande en cours de vérification |
| `/compte-refuse` | connecté, statut REJECTED | Demande refusée et motif |
| `/mot-de-passe-obligatoire` | connecté, `mustChangePassword` | Changement de mot de passe obligatoire |
| `/fondation` | connecté, validé, rôle FOUNDATION | Redirige vers `/fondation/tableau-de-bord` |
| `/fondation/tableau-de-bord` | connecté, validé, rôle FOUNDATION | Tableau de bord (`?periode=trimestre\|annee`) |
| `/fondation/comptes` | connecté, validé, rôle FOUNDATION | Comptes à valider (`?onglet=`, `type=`, `decision=`, `page=`, `compte=`) |
| `/fondation/demandes` | connecté, validé, rôle FOUNDATION | Demandes de rencontre (`?onglet=a-traiter\|confirmees\|refusees\|toutes`, `demande={id}`) |
| `/fondation/rencontres` | connecté, validé, rôle FOUNDATION | Rencontres (`?mois=AAAA-MM`, `rencontre={id}`) |
| `/fondation/requetes` | connecté, validé, rôle FOUNDATION | Requêtes donateurs et comptes donateurs (`?onglet=requetes\|donateurs`, `requete={id}`) |
| `/fondation/retours` | connecté, validé, rôle FOUNDATION | Retours d'expérience à valider (`?onglet=a-valider\|valides\|tous`, `rencontre={id}`, `partie=ecole\|intervenant`) |
| `/fondation/impact` | connecté, validé, rôle FOUNDATION seulement | Impact des rencontres : synthèse, graphiques, tableau triable, export CSV et impression (`?periode=trimestre\|annee`, `ville=`, `secteur=`, `tri=`, `ordre=` ; `rencontre={id}` redirige vers la fiche) |
| `/fondation/impact/{meetingId}` | connecté, validé, rôle FOUNDATION seulement | Fiche d'impact d'une rencontre : graphiques, export CSV d'une ligne, impression (`?periode=`, `ville=`, `secteur=` gardés depuis la liste) |
| `/intervenant` | connecté, validé, rôle SPEAKER | Redirige vers `/intervenant/agenda` |
| `/intervenant/agenda` | connecté, validé, rôle SPEAKER | Mon agenda (`?mois=AAAA-MM`) |
| `/intervenant/demandes` | connecté, validé, rôle SPEAKER | Demandes reçues (`?onglet=`, `page=`, `demande=`) |
| `/intervenant/impact` | connecté, validé, rôle SPEAKER | Mon impact : chiffres calculés côté client, émotions de mes retours, « Mes retours d'expérience » |
| `/intervenant/retours/{meetingId}` | connecté, validé, rôle SPEAKER | Retour d'expérience d'une rencontre réalisée |
| `/ecole` | connecté, validé, rôle SCHOOL | Redirige vers `/ecole/intervenants` |
| `/ecole/intervenants` | connecté, validé, rôle SCHOOL | Intervenants disponibles (`?zone=`, `secteur=`, `q=` ; `format=` ignoré tant que les rencontres sont en classe seulement, `src/lib/features.ts`) |
| `/ecole/intervenants/{id}/demande` | connecté, validé, rôle SCHOOL | Demander une rencontre |
| `/ecole/rencontres` | connecté, validé, rôle SCHOOL | Mes rencontres (`?mois=AAAA-MM`, `rencontre={id}`) |
| `/ecole/etablissement` | connecté, validé, rôle SCHOOL | Mon établissement : classes, élèves, fiches d'accès (`?classe={id}`) |
| `/ecole/retours` | connecté, validé, rôle SCHOOL | Retours d'expérience : à rédiger, soumis, validés |
| `/ecole/retours/{meetingId}` | connecté, validé, rôle SCHOOL | Retour d'expérience d'une rencontre réalisée |
| `/donateur` | connecté, validé, rôle DONOR | Redirige vers `/donateur/impact` |
| `/donateur/impact` | connecté, validé, rôle DONOR | Rapport d'impact (`?periode=trimestre\|annee`, `filtre=ecoles\|intervenants`, `retour={id}`) |
| `/donateur/requetes` | connecté, validé, rôle DONOR | Mes requêtes (`?requete={id}`, `vue=nouvelle`, `objet=`) |
| `/eleve` | connecté, validé, rôle STUDENT | Mon espace : les rencontres de ma classe (`?rencontre={id}`) |
| `/ecole/profil`, `/intervenant/profil` | connecté, validé, rôle de l'espace | Mon profil : photo ou logo, informations modifiables, mot de passe |
| `/fondation/profil`, `/donateur/profil`, `/eleve/profil` | connecté, validé, rôle de l'espace | Mon profil : informations en lecture seule, mot de passe |

## Règles de session

- Le jeton JWT est conservé dans `sessionStorage`, uniquement via `auth/tokenStorage.ts`.
- Le rôle, le statut et `mustChangePassword` viennent toujours de `GET /api/me`, jamais du jeton.
- Un 401 hors `POST /api/auth/login` déconnecte et affiche « Session expirée ».
- Après un changement de mot de passe, le nouveau jeton remplace l'ancien dans `sessionStorage` avant
  tout autre appel ; la session continue.
- Photo et logo : aucune clé Cloudinary dans le code ni dans `.env` ; tout vient de
  `POST /api/me/photo/signature`. L'envoi à Cloudinary part sans le jeton de l'application. Seules les
  images `https://res.cloudinary.com/` sont affichées, jamais côté donateur.
- Les brouillons de retours d'expérience (« Finir plus tard ») sont gardés dans `sessionStorage` sous
  `fondationm.retour.{compte}.{rencontre}`, jamais avec le jeton, et effacés à la fin de session.
- `PASSWORD_CHANGE_REQUIRED` et `ACCOUNT_NOT_VALIDATED` (403) relisent `/api/me` puis redirigent vers la
  page correspondante.
