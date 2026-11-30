# État du frontend — Fondation M
Dernière mise à jour : 30 novembre 2026 — retouche F14.2 (titre du hero de la vitrine plus sobre).

**Source de vérité du design : `docs/maquette/` (fichiers `.dc.html`, voir `docs/maquette/LISEZ-MOI.md`).** Elle prime sur toute consigne écrite, sauf contrainte du backend ou règle d'accessibilité (contraste ≥ 4,5:1), signalées dans ce document.
## Avancement
| Lot | Contenu                                                                 | État     |
| --- | --------------------------------------------------------------------------- | -------- |
| F0  | Configuration, jetons de design, composants de base, client d'API, session, gardes, erreurs, connexion, accueils provisoires | Terminé |
| F0.1 | Design de la maquette « Marché » appliqué (thème, composants, connexion, mise en page) | Terminé |
| F1  | Inscription établissement et intervenant, pages « en attente » et « refusé », changement de mot de passe obligatoire | Terminé |
| F2  | Espace Fondation : navigation, « Comptes à valider » (liste, détail, validation, refus motivé) | Terminé |
| F3  | Espace intervenant : navigation, « Mon agenda » (calendrier, créneaux), « Demandes reçues » (accepter, refuser) | Terminé |
| F4  | Espace établissement : « Intervenants disponibles » (annuaire, carte du réseau), « Demander une rencontre » ; thèmes de barre latérale par persona | Terminé |
| F5  | « Mes rencontres » de l'école (calendrier, détail, listes) ; socle commun aligné sur la maquette (barres latérales, navigation basse blanche, en-têtes de page, carte utilisateur) ; corrections D1, E2, E5, B2, C2, F2 | Terminé |
| F5.1 | Conformité à la maquette de F1 à F5 (valeur par valeur), agenda mobile en calendrier compact | Terminé |
| F5.2 | Une page de connexion par persona (W3, W4, W5 ; école et intervenant), Pays et Zone (ville) en listes fermées | Terminé |
| F6-bis | Carte du réseau interactive (W1-E3) : villes cliquables au clavier, état unique `?zone=`, chiffres sous filtres | Terminé |
| F6  | « Mon établissement » (W5-E2) : classes, élèves, fiches d'accès, ajout en série | Terminé |
| F6.1 | Rencontres uniquement en classe : drapeau `ONLINE_MEETINGS_ENABLED`, aucun choix ni envoi « en ligne » | Terminé |
| F7  | Fondation : « Demandes de rencontre » (avis en parallèle de l'intervenant) et « Rencontres » (calendrier, Réalisée, Annulée) | Terminé |
| F8  | Fondation : « Tableau de bord » (À faire, indicateurs, rencontres par mois et statut) et « Requêtes donateurs » (réponses, comptes donateurs) | Terminé |
| F9  | Retours d'expérience : formulaires école (W1-E6) et intervenant (W2-E10), « Mon impact » réduit, validation par la Fondation (W3-retours) | Terminé |
| F10 | Espace donateur : « Rapport d'impact » (W4-impact), « Mes requêtes » (W4-requetes), connexion alignée (W4-connexion) | Terminé |
| F11 | Espace élève : « Mon espace » (W5-E19, mobile déduit), connexion élève vérifiée (W5-E1) ; accueil provisoire retiré | Terminé |
| F12 | « Mon impact » de l'intervenant (W2-impact) : chiffres calculés côté client, émotions de ses retours | Terminé |
| F13 | « Mon profil » de chaque espace (sans maquette) : informations, mot de passe, photo de l'intervenant et logo de l'école (Cloudinary) ; avatars partagés ; codes d'erreur du contrat traduits | Terminé |
| F14 | Vitrine publique « Les Tisseurs de Destin » à « / » (sans maquette) : projet, fonctionnement, un accès par profil ; titre et balises Open Graph | Terminé |
| F16 | Fondation : « Impact des rencontres » (chiffres des retours par rencontre, synthèse, filtres) ; tableau de bord « Cette année » sur 12 mois | Terminé |
| F16.1 | Impact interactif : fiche d'une rencontre avec graphiques, graphiques d'ensemble, tableau triable, export CSV et impression ; barre latérale réespacée | Terminé |
| F17 | Logo de la Fondation M partout où la marque s'écrivait (barres latérales, connexions, inscription, pages centrées, statut, fiche d'accès, vitrine, impressions) ; favicon et icône Apple | Terminé |
| F14.2 | Vitrine : titre du hero plus sobre (taille fluide plafonnée, 22 ch au plus), titres de section harmonisés | Terminé |
| F18+ | Écrans restants à définir | À faire  |

Vérifications au moment de la livraison de F14.2 : `npm run build` (dont `tsc -b`), `npm run lint` et `npm test`
(509 tests, 55 fichiers, deux passages ; 509 tests avant F14.2, aucun test ajouté) passent sans erreur ni avertissement.

Les sections « Ce que Fn livre » décrivent chaque lot à sa livraison. Les entrées et boutons « Bientôt » qu'elles citent
sont tous devenus des liens depuis (F5 à F10) : il n'en reste aucun dans l'application (décision 106). Les accueils
provisoires de F0 ont tous été remplacés (le dernier, celui de l'élève, en F11).

## Corrections

- **24/11/2026 — connexion bloquée sur `/connexion` avec « Impossible de joindre le serveur ».**
  `GET /api/me` renvoie des `null` explicites (`profile: null` pour FOUNDATION, `rejectionReason: null`
  hors refus) alors que le contrat les déclare seulement facultatifs. La lecture du profil testait
  `profile !== undefined`, puis `'schoolName' in null` levait une `TypeError`, convertie à tort en
  `NETWORK_ERROR`.
  - `auth/currentUser.ts` lit la réponse de `/api/me` comme une donnée non fiable : tout champ `null`,
    absent ou d'un type inattendu est traité comme absent (profil et ses champs compris) ; `role`,
    `status`, `schoolType` et `sector` sont vérifiés contre les valeurs connues. Seuls `id`, `role` et
    `status` restent indispensables (`INVALID_RESPONSE` sinon).
  - `api/errors.ts` : `NETWORK_ERROR` uniquement pour un vrai échec de `fetch` (aucune réponse), signalé par
    `NetworkFailureError` dans `api/transport.ts`. Toute autre exception inattendue devient
    `UNEXPECTED_ERROR` : « Une erreur inattendue s'est produite. Réessayez. » (bouton « Réessayer » proposé).
  - Tests ajoutés : `/api/me` avec `profile: null` (FOUNDATION → `/fondation`), avec
    `rejectionReason: null` (SCHOOL PENDING → `/compte-en-attente`), réponse illisible affichée comme
    `UNEXPECTED_ERROR` et non comme panne réseau ; tests unitaires de `errors.ts` mis à jour. 74 tests.

- **24/11/2026 — déconnexion : requêtes relancées sans jeton.** `endSession` vidait le cache TanStack
  Query avant que les pages connectées soient démontées : leurs requêtes se reconstruisaient et partaient
  sans jeton (avec le vrai serveur : 401, puis « Session expirée » au lieu d'une déconnexion simple).
  Décelé par le test « efface le jeton et le cache à la déconnexion » une fois `/ecole` devenue une vraie
  page. Correctif : `endSession` efface le jeton et annule les requêtes ; `RequireAuth` vide le cache
  quand l'espace connecté se démonte (décision 46). Test ajouté : aucune requête sans jeton après la
  déconnexion depuis l'annuaire.

## Ce que F14.2 livre — titre du hero de la vitrine plus sobre

- **Titre du hero** (`pages/home/HomePage.tsx`) : `clamp(32px, 26px + 1,8vw, 54px)` au lieu de 40 / 54 / 66 px par
  paliers (640 et 1024 px) ; interligne 1,12 au lieu de 1,05 ; largeur limitée à 22 ch. Mesuré dans Edge :

  | Largeur | Avant | Après |
  | --- | --- | --- |
  | 360 × 640 | 40 px, 7 lignes, bas du 1er bouton à 478 px | 32,5 px, 5 lignes, bouton à 366 px |
  | 768 × 1024 | 54 px, 4 lignes, bouton à 407 px | 39,8 px, 4 lignes, bouton à 358 px |
  | 1280 × 720 | 66 px, 7 lignes, bouton à 689 px (de justesse) | 49 px, 5 lignes, bouton à 479 px |
  | 1920 × 1080 | 66 px, 7 lignes | 54 px (plafond), 5 lignes, bouton à 506 px |

- **Lignes** : le texte validé fait 103 caractères ; à 22 ch par ligne il occupe au moins 5 lignes, quelle que soit la
  taille. Les cibles « 3 lignes sur mobile, 2 à 3 sur ordinateur » ne sont pas atteignables sans changer le texte ou
  la largeur du titre (voir point ouvert 79).
- **Sous-titre** : le hero n'en a pas (seule l'accroche validée) ; rien à proportionner.
- **Échelle** : titres de section 26 px sur mobile (30 px avant, trop proches du titre), 36 px à partir de 1024 px,
  interligne 1,2 ; titres de cartes 24 px et d'étapes 20 px inchangés : hero > sections > cartes à toutes les largeurs.
- **Vérifié à l'écran** (application construite) : premier bouton visible sans défilement à 1280 × 720 et à 360 × 640,
  aucun défilement horizontal à 360, 768, 1280 et 1920 px, pas de chevauchement avec l'illustration ; couleurs
  inchangées (encre 14,52 sur `#F7F3EA`, 14,18 sur `#FFF0C4`, « Destin » terracotta 4,71).
- **Fichier modifié** : `src/pages/home/HomePage.tsx` ; `docs/etat-frontend.md`.

## Ce que F17 livre — logo de la Fondation M

- **Fichiers** : `src/assets/logo-fondation-blanc.avif` (source, renommée depuis `logo-fondation-blanc.avif.avif`,
  795 × 554, non affichée) ; `src/assets/logo-fondation-blanc-160.png` (160 × 112, 4,5 ko, blanc sur fond
  transparent, seul fichier affiché) ; `public/favicon-32.png` (32 × 32, 1 ko) et `public/apple-touch-icon.png`
  (180 × 180, 6,6 ko) : logo blanc sur carré terracotta `#B8492A` arrondi, marge intérieure de 18 % ;
  `public/favicon.svg` retiré, `index.html` déclare les deux PNG.
- **Production sans dépendance** : rendu dans Edge sans interface (`--headless=new --default-background-color=00000000`,
  fond de page transparent), capture PNG, puis vérification pixel par pixel par un décodeur PNG en Node (zlib intégré) :
  PNG RGBA 8 bits, 8 243 pixels à alpha 0 hors du dessin, tous les pixels visibles blancs (RGB minimal 255) ; les
  alphas faibles des bords appartiennent au dessin, qui touche le cadre (colonne de gauche, jambes du « m »).
- **Composant `BrandLogo`** (`components/layout/BrandLogo.tsx`) : `<img>` du PNG blanc sur fond foncé ; masque CSS
  (`mask-image` et `-webkit-mask-image`) du même PNG, rempli d'encre ou de terracotta, sur fond clair ou vif ; hauteur
  par classe, ratio 160 : 112 ; `brand-logo` garde le masque à l'impression (`print-color-adjust: exact`).
- **Emplacements** :
  - barres latérales (44 px) : Établissement, Fondation et Mécène en blanc, Intervenant et Élève en masque encre ;
    lien « Fondation M, accueil » vers l'accueil du rôle, contour de focus du thème ;
  - connexions et inscription (48 px sur PC, 36 px sur mobile) : blanc sur terracotta et vert, encre sur jaune et
    orange ; lien « Fondation M, accueil » vers la vitrine ;
  - pages centrées (56 px, terracotta) : 404 et choix du compte avec lien vers la vitrine ; mot de passe obligatoire,
    chargement et erreur de l'espace sans lien ;
  - en-tête des comptes en attente et refusés (36 à 40 px, terracotta), sans lien ;
  - fiche d'accès imprimée (36 px, encre) et pied de la vitrine (48 px, blanc) : logo décoratif à côté de
    « Fondation M » écrit ;
  - impressions de l'impact (32 px, encre) : logo décoratif à côté de « Document interne de la Fondation M… ».
- **Inchangés** : en-tête de la vitrine (« Les Tisseurs de Destin »), titre de l'onglet, mentions « Fondation M » dans
  les phrases, cases et bulles, nom du compte Fondation dans la carte utilisateur ; pas d'`og:image`.
- **Vérifié à l'écran** (Edge sans interface, application construite, API simulée) : barres latérales des 5 rôles à
  1280 px, connexions des 5 personas à 360 px, 404 à 360 et 1280 px, pied de la vitrine, fiche d'accès en aperçu
  d'impression en couleur et en niveaux de gris ; icônes servies en `image/png` (200). L'onglet lui-même n'existe pas
  en mode sans interface : le favicon est vérifié par son fichier et ses balises.

### Fichiers de F17

- **Nouveaux** : `src/components/layout/BrandLogo.tsx`, test `BrandLogo.test.tsx`, `src/assets/logo-fondation-blanc-160.png`,
  `src/assets/logo-fondation-blanc.avif` (renommé), `public/favicon-32.png`, `public/apple-touch-icon.png`.
- **Supprimé** : `public/favicon.svg`.
- **Modifiés** : `src/components/layout/Logo.tsx` (lien « Fondation M, accueil »), `AppLayout.tsx`, `roleTheme.ts`
  (`brand` remplace `logo`), `LoginSplitLayout.tsx`, `AuthSplitLayout.tsx`, `CenteredLayout.tsx` (`homeLink`),
  `AccountStatusLayout.tsx`, `src/components/access/AccessSheet.tsx`, `src/routes/guards.tsx`,
  `src/pages/MustChangePasswordPage.tsx`, `src/pages/home/HomePage.tsx`, `src/pages/foundation/impact/ImpactPage.tsx`,
  `ImpactDetailPage.tsx`, test `ImpactPage.test.tsx`, `src/styles/theme.css`, `index.html`, `docs/etat-frontend.md`,
  `fondationm-web/README.md`.
- **Tests précisés** (garde-fous gardés, pas affaiblis) : `src/pages/donor/DonorNoPhoto.test.tsx` (F13) et
  `src/pages/home/HomePage.test.tsx` (F14) n'acceptaient aucun `<img>` ; le logo local en est un. Ils vérifient
  désormais qu'aucune autre image n'apparaît, qu'aucune adresse Cloudinary n'est affichée côté mécène et que le seul
  `<img>` est le PNG du logo (décoratif sur la vitrine).

## Ce que F16.1 livre — impact interactif, export et barre latérale

- **Barre latérale (tous les rôles)** : icône dans une case fixe de 24 px (libellés alignés), 14 px entre icône et texte,
  entrées de 44 px au moins (8 px de marge verticale et interligne 1,2 pour un libellé sur deux lignes), pastille à
  droite à 8 px du texte, 6 px entre les entrées ; navigation basse : 4 px entre icône et libellé. La maquette n'a pas
  d'icône dans la barre latérale : la hauteur (44 px), la marge (14 px), le rayon (12 px) et la pastille à droite sont
  les siens ; seul l'écart entre entrées passe de 4 à 6 px. Contour de focus inchangé.
- **Fiche d'impact `/fondation/impact/:meetingId`** (remplace la ligne dépliable ; `?rencontre=` y redirige) : retour à
  la liste avec sa période et ses filtres, faits (ville, secteur, classe, intervenant), statuts des retours, « Lire les
  retours de cette rencontre », « Exporter cette rencontre », « Imprimer la fiche ». Graphiques : présence (présents
  pleins, absents hachurés, taux), filles et garçons (plein / croisillons, âge moyen), temps passé (durée,
  heures-élèves comparées à la moyenne de la période), notes (école, intervenant, sur 5), émotions citées (toutes,
  par un ou deux retours), « Les élèves étaient » (pastilles). Chacun a un libellé ARIA et un volet « Voir les
  valeurs ». Sans ligne « Classe » : « Chiffres non renseignés… » puis notes, émotions et ambiance ; présents >
  effectif : « Incohérent », sans barre ; sans « sur N » : « effectif non déclaré » ; sans durée : durée du créneau à
  part, non comptée. Identifiant inconnu ou rencontre non réalisée : « Rencontre introuvable ».
- **Liste** : graphiques d'ensemble « Où et quand » (présences, heures-élèves et taux de présence par mois ; par
  ville ; par secteur de l'intervenant), qui suivent la période et les filtres ; tableau triable (`?tri=`, `?ordre=`,
  `aria-sort`), en-tête collant dans une région de défilement focalisable (« Tableau des rencontres réalisées »), un
  seul lien par ligne (l'établissement) étendu à toute la ligne, pastilles de statut avec forme (coche, cercle,
  tiret), mini-barre de présence ; cartes mobiles avec le même lien unique.
- **Export CSV** (« Exporter (CSV) ») de la liste filtrée et triée, 26 colonnes (voir décision 162), et **impression**
  (« Imprimer ») : la même fenêtre d'avertissement avant chacun, focus sur « Annuler ». Impression : barre latérale,
  navigation, filtres et boutons masqués ; en tête « Document interne de la Fondation M. Données sensibles : ne pas
  diffuser. » et les filtres en clair ; graphiques et hachures imprimés (`print-color-adjust: exact`).
- **Vérifié à l'écran** (Edge sans interface, application construite, API simulée par interception) : barre latérale
  des 5 rôles à 1280 px et navigation basse à 360 px ; liste, fiche et fiche sans chiffres à 360 et 1280 px sans
  défilement horizontal de la page ; aperçu d'impression de la fiche et de la liste, en couleur et en niveaux de gris
  (plein, hachures et croisillons distincts).

### Fichiers de F16.1

- **Nouveaux** : `src/pages/foundation/impact/` `ImpactDetailPage.tsx`, `ImpactOverview.tsx`, `impactCharts.tsx`,
  `impactCsv.ts`, `ExportDialog.tsx` ; tests `ImpactDetailPage.test.tsx`, `impactCsv.test.ts` ; `src/lib/download.ts`.
- **Modifiés** : `src/components/layout/AppLayout.tsx` (espacement, impression), `src/auth/roles.ts`
  (`foundationImpactPath`), `src/routes/routes.tsx`, `src/styles/theme.css` (`impact-print`, en-tête répété),
  `src/pages/foundation/impact/ImpactPage.tsx`, `ImpactViews.tsx`, `impactModel.ts`, tests `ImpactPage.test.tsx`,
  `impactModel.test.ts`, `docs/etat-frontend.md`, `fondationm-web/README.md`.

## Ce que F16 livre — « Impact des rencontres » de la Fondation et tableau de bord sur 12 mois

- **`/fondation/impact`** (rôle FOUNDATION seulement, sans maquette) : chiffres de la ligne « Classe » des retours de
  l'école, rencontre par rencontre. Backend inchangé ; trois listes, toutes les pages (`size=100`) :
  `GET /api/foundation/meetings` (cache de F7, rencontres COMPLETED), `GET /api/foundation/feedbacks` (cache de F9,
  Soumis et Validés) et `GET /api/foundation/accounts?role=SPEAKER&status=VALIDATED` (secteur des intervenants).
  - **En-tête** : « Impact des rencontres », sélecteur « Ce trimestre / Cette année » (`?periode=`), filtres « Ville »
    (ville de l'établissement) et « Secteur de l'intervenant » (dont « Secteur inconnu »), dans l'URL (`?ville=`,
    `?secteur=`), sans nouvel appel.
  - **Synthèse** (6 cartes, chacune avec sa base « sur n rencontres ») : rencontres avec chiffres « N_c / N »,
    présences cumulées, heures-élèves, taux de présence, part de filles, note moyenne ; ligne « Ces totaux comptent
    {n} retours encore « Soumis », pas encore validés par la Fondation M. » ; volet « Comment ces chiffres sont
    calculés ».
  - **Par rencontre** : PC = tableau (Date, Établissement · classe, Intervenant, Présents / effectif, Présence,
    Filles, Heures-élèves, Note, Retours), trié du plus récent au plus ancien, ligne de détail dépliable
    (`aria-expanded`, `?rencontre=`) ; mobile = une carte par rencontre et « Voir le détail ». Détail : ville, secteur,
    présents, effectif déclaré, absents, taux de présence, filles, garçons, part de filles, âge moyen, durée,
    heures-élèves, note moyenne (nombre de notes), émotions les plus citées, « Les élèves étaient », statut des deux
    retours en texte (« École : Validé / Soumis / Absent »), « Lire les retours de cette rencontre ».
  - Sans ligne « Classe » lisible : « Chiffres non renseignés » (comptée dans N, pas dans N_c). Sans « sur N » :
    effectif, absents et présence « — ». Présents > effectif : « Incohérent », exclu du taux. Sans durée dans la
    ligne : exclue des heures-élèves ; la durée du créneau n'apparaît que dans le détail (« durée du créneau : …, non
    comptée »).
  - Comptes intervenants en erreur : la page reste lisible, secteurs « Secteur inconnu », alerte avec « Réessayer ».
- **Accès** : entrée « Impact des rencontres » dans la barre latérale de la Fondation seulement (navigation basse
  inchangée, 5 entrées) ; lien « Voir l'impact par rencontre » sur le tableau de bord, sur mobile. Mécène, école et
  autres rôles redirigés vers leur espace, sans aucun appel `/api/foundation` (testé). Aucun export, aucun « Copier ».
- **Tableau de bord** : « Cette année » = les 12 mois de l'année civile ; « Rencontres par mois » dans les deux vues ;
  libellé ARIA et tableau de repli (colonne « Mois ») sur 12 lignes ; sur mobile, barres resserrées (≈ 21 px à
  360 px) et initiales des mois (J F M A M J J A S O N D) ; sur PC, « Janv. »… `lib/period.ts` inchangé : la vue du
  mécène (F10) ne bouge pas.
- **Vérifié à l'écran** (Edge sans interface, application construite, API simulée par interception, environ
  70 rencontres de janvier à décembre, 8 villes, août vide) : `/fondation/impact?periode=annee` et
  `/fondation/tableau-de-bord?periode=annee` à 360 px et 1280 px sans défilement horizontal de la page (le tableau
  défile dans son cadre s'il est trop large).

### Fichiers de F16

- **Nouveaux** : `src/pages/foundation/impact/` (`ImpactPage.tsx`, `ImpactViews.tsx`, `impactModel.ts`, `impactData.ts` ;
  tests `impactModel.test.ts`, `ImpactPage.test.tsx`), `src/test/impactFixtures.ts`.
- **Modifiés** : `src/auth/roles.ts` (chemin, entrée de navigation), `src/components/layout/icons.tsx` (`ImpactIcon`),
  `AppLayout.tsx`, `src/routes/routes.tsx`, `src/pages/foundation/meetings/foundationMeetingsData.ts` (`speakerId`),
  `src/pages/foundation/dashboard/dashboardModel.ts`, `DashboardBlocks.tsx`, `DashboardPage.tsx` (12 mois, lien
  mobile), tests `dashboardModel.test.ts`, `DashboardPage.test.tsx`, `docs/etat-frontend.md`, `fondationm-web/README.md`.

## Ce que F14 livre — vitrine publique « Les Tisseurs de Destin »

- **« / » sans jeton** affiche la vitrine (décision 137) ; avec un jeton, la redirection vers l'espace reste celle
  d'avant. **Aucun appel à l'API** : la page s'affiche même si le serveur dort (seules les polices Google sont chargées).
- **Aucune maquette** : composants, jetons et polices du design « Marché ».
- **Structure** (un seul h1, puis h2 et h3) :
  - lien d'évitement « Aller au contenu » (visible au focus) ;
  - en-tête : « Les Tisseurs de Destin » et le menu « Se connecter » (Établissement, Intervenant, Élève, Mécène,
    Équipe Fondation M) ;
  - hero : accroche validée (h1, « Destin » en terracotta), « Inscrire mon établissement », « Partager mon expérience »,
    illustration, grandes formes douces aux couleurs du thème derrière l'illustration (jamais sous le texte) ;
  - « Le projet » : texte validé, sans « en classe ou en ligne » (l'application ne propose que des rencontres en
    classe) ;
  - « Comment ça marche » : Inscription, Demande, Rencontre, Retour ;
  - « Pour qui ? » : cinq cartes aux couleurs des espaces (Établissement scolaire, Intervenant, Élève, Mécène, Équipe
    Fondation M) ; inscription seulement pour l'établissement et l'intervenant ; « Ton accès t'est remis par ton
    établissement. », « Votre accès vous est remis par la Fondation M. », « Réservé à l'équipe de la Fondation M. » ;
  - pied de page : « Un projet de Monsieur Amadou Diaw, fondateur du groupe ISM. » et « Fondation M ».
- **Illustrations** : SVG en ligne, géométriques, sans visage (une grande figure tend un fil qui se tisse autour de
  trois jeunes ; bande « fil tissé » entre les sections et en haut du pied de page ; pictogrammes au trait dans des
  pastilles) ; toutes `aria-hidden`.
- **Animations légères** (décision 147) : le fil se dessine une fois, les jeunes se balancent lentement, la bande « fil
  tissé » glisse, sections et cartes apparaissent au défilement, cartes et boutons montent au survol et au focus. Toutes
  coupées par `prefers-reduced-motion: reduce` ; sans JavaScript, tout est visible.
- **`index.html`** : titre « Les Tisseurs de Destin — Fondation M » pour toute l'application, description, `og:title`,
  `og:description`, `og:type=website`, `og:locale=fr_FR`, sans image.
- **Vérifié à l'écran** (Edge sans interface, application construite) : 360 px et 1280 px sans défilement horizontal
  (`scrollWidth` = largeur visible), menu ouvert dans l'écran, un seul h1, aucune requête hors du site sauf les polices ;
  animations actives : les 12 éléments `[data-reveal]` apparaissent au défilement ; animations réduites
  (`prefers-reduced-motion` émulé) : aucun élément caché, aucune animation en cours.

### Fichiers de F14

- **Nouveaux** : `src/pages/home/` (`HomePage.tsx`, `HomeIllustrations.tsx`, `LoginMenu.tsx`, `homeContent.ts`,
  `useReveal.ts`) ; test `HomePage.test.tsx`.
- **Modifiés** : `src/routes/guards.tsx` (vitrine sans jeton sur « / »), `index.html`, `src/styles/theme.css`
  (animations de la vitrine), `docs/etat-frontend.md`, `fondationm-web/README.md`.

## Ce que F13 livre — « Mon profil », mot de passe, photo et logo

- **Routes** : `/ecole/profil`, `/intervenant/profil`, `/fondation/profil`, `/donateur/profil`, `/eleve/profil`
  (`profilePath(role)`), sous les mêmes gardes que l'espace. **Aucune maquette** : composants et jetons existants.
- **Accès** : lien « Mon profil » au-dessus de « Se déconnecter » dans la barre latérale (PC) et dans le menu de l'avatar
  (mobile).
- **Contenu par rôle** (décision 132) :
  - intervenant : « Ma photo », « Mes informations » (nom, ville, e-mail, secteur en lecture ; métier, structure,
    secteur, motivation, téléphone, compétences modifiables), « Mot de passe » ;
  - école : « Logo de l'établissement », « Mon établissement » (nom, ville, e-mail, type en lecture ; type, fonction,
    téléphone modifiables), « Mot de passe » ;
  - élève (nom, classe, identifiant), donateur (nom, e-mail), Fondation (e-mail) : lecture seule, puis « Mot de passe ».
- **Enregistrement du profil** : PATCH des seuls champs modifiés, compétences de l'intervenant par leur propre PUT
  (seulement si elles ont changé) ; bouton inactif tant que rien n'a changé ; « Profil enregistré. » (`aria-live`) ;
  erreurs du serveur sous chaque champ, les autres dans l'alerte.
- **Mot de passe** : formulaire extrait de F1 (`components/account/PasswordChangeForm.tsx`), même validation et mêmes
  textes ; sur « Mon profil », la page reste ouverte : « Votre mot de passe est modifié. » (« Ton … » pour l'élève).
  Le nouveau jeton remplace l'ancien avant tout autre appel (décision 128).
- **Photo / logo** (décisions 129 à 131) :
  - « Choisir une image » (JPG, PNG ou WebP, 5 Mo au plus) ; aperçu dans le cadre final (photo en `object-cover`,
    logo en `object-contain` sur fond blanc), sans recadrage ;
  - texte de visibilité : « Votre photo sera visible des établissements avec lesquels vous êtes en relation, et des
    élèves de la classe concernée. » ; « Votre logo sera visible des intervenants et de la Fondation M avec qui vous
    préparez des rencontres. » (vrai : le logo apparaît dans les demandes et l'agenda de l'intervenant, et chez la
    Fondation) ;
  - « Enregistrer la photo » / « Enregistrer le logo » : signature (`POST /api/me/photo/signature`), envoi direct à
    Cloudinary avec barre « Envoi : n % » et « Annuler l'envoi », puis `PUT /api/me/photo` ;
  - erreurs : « Choisissez une image JPG, PNG ou WebP. », « L'image dépasse 5 Mo. », « Le délai est dépassé,
    recommencez. » (signature expirée), échec d'envoi (réseau ou refus) ;
  - si l'image est chez Cloudinary mais le PUT échoue : « Réessayer l'enregistrement » (PUT seul) ou « Ne pas garder
    cette image » ;
  - « Retirer la photo » / « Retirer le logo » : confirmation (focus sur « Annuler »), `DELETE /api/me/photo` ;
  - annonces « Photo enregistrée. », « Photo retirée. », « Envoi annulé. » (`aria-live`) ;
  - quitter la page pendant un envoi ou avec un formulaire modifié : garde de sortie unique (« Quitter pendant
    l'envoi ? » / « Quitter sans enregistrer ? »).
- **Avatars** (décision 130) : photo ou logo à la place des initiales, à taille égale, partout où l'autre partie est
  montrée : carte utilisateur et menu, annuaire et « Vous invitez », bandeaux et détail des rencontres de l'école,
  demandes et agenda de l'intervenant, demandes, rencontres, retours et comptes de la Fondation, formulaire de retour,
  « Mon espace » de l'élève. **Jamais côté donateur.**
- **Codes d'erreur** : voir la section « Codes d'erreur du contrat (F13) » ci-dessous.

### Fichiers de F13

- **Nouveaux** : `src/lib/photo.ts`, `src/components/ui/Avatar.tsx`, `src/components/account/PasswordChangeForm.tsx`,
  `src/pages/profile/` (`ProfilePage.tsx`, `ProfileForms.tsx`, `PhotoField.tsx`, `photoUpload.ts`, `profileData.ts`) ;
  tests `src/components/ui/Avatar.test.tsx`, `src/pages/profile/photoUpload.test.ts`, `ProfilePage.test.tsx`,
  `src/pages/donor/DonorNoPhoto.test.tsx` ; aide de test `src/test/fakeXhr.ts`.
- **Contrat** : `openapi.json` (remplacé par la version du backend) et `src/api/schema.d.ts` (régénéré).
- **Modifiés** :
  - erreurs : `src/api/errors.ts`, `errors.test.ts` ;
  - session : `src/auth/hooks.ts` (`useChangePassword({ redirect })`), `src/auth/roles.ts` (`profilePath`, photo de la
    carte), `src/pages/MustChangePasswordPage.tsx` (formulaire partagé, tests de F1 inchangés) ;
  - mise en page : `src/components/layout/AppLayout.tsx`, `UserMenu.tsx`, `src/components/ui/Initials.tsx`,
    `src/routes/routes.tsx` ;
  - lecteurs de `photoUrl` : `src/lib/profiles.ts`, `src/pages/school/schoolData.ts`, `meetingsData.ts`,
    `src/pages/speaker/speakerData.ts`, `src/pages/foundation/meetings/foundationMeetingsData.ts`,
    `src/pages/foundation/feedbacks/foundationFeedbacksData.ts`, `src/pages/student/studentData.ts` ;
  - avatars : `src/pages/school/SpeakerCard.tsx`, `MeetingRequestPage.tsx`, `MeetingBanners.tsx`, `MeetingDetail.tsx`,
    `src/pages/speaker/RequestDetail.tsx`, `AgendaItemDetail.tsx`, `src/pages/foundation/AccountList.tsx`,
    `AccountDetail.tsx`, `meetings/RequestDetail.tsx`, `meetings/MeetingPanel.tsx`,
    `feedbacks/FeedbackPairViews.tsx`, `src/pages/feedback/FeedbackEditor.tsx`, `FeedbackFormPage.tsx`,
    `src/pages/student/StudentHomePage.tsx` ;
  - F9 : `src/pages/feedback/feedbackData.ts`, tests `SchoolFeedbackPage.test.tsx`, `src/test/feedbackFixtures.ts` ;
    `src/pages/school/schoolData.test.ts` (champ `photoUrl: null` dans la donnée de test) ;
  - `docs/etat-frontend.md`, `fondationm-web/README.md`.

## Codes d'erreur du contrat (F13)

Le contrat documente désormais le schéma `ApiError` et ses codes. Tous sont dans `ERROR_CODES` (`src/api/errors.ts`)
et lus dans le corps de la réponse ; le statut HTTP ne sert qu'à défaut de corps lisible.

- **Messages techniques fixes** (toujours les nôtres, même si le serveur en envoie un). **Nouveaux en F13** :
  `INTERNAL_ERROR` (« Le serveur a rencontré un problème. Réessayez dans un instant. », avec « Réessayer »),
  `METHOD_NOT_ALLOWED`, `NOT_ACCEPTABLE`, `UNSUPPORTED_MEDIA_TYPE`, `PAYLOAD_TOO_LARGE`. Déjà traduits avant F13 :
  `INVALID_CREDENTIALS`, `UNAUTHENTICATED`, `ACCOUNT_NOT_VALIDATED`, `FORBIDDEN`, `NOT_FOUND`,
  `PASSWORD_CHANGE_REQUIRED`, `VALIDATION_ERROR`, `RATE_LIMITED`.
- **Codes métier sans message français avant F13** (texte de repli si le serveur n'envoie pas de message ; le message
  du serveur, plus précis, reste prioritaire) : `EMAIL_ALREADY_USED`, `INVALID_STATUS_TRANSITION`, `CLASS_NOT_EMPTY`,
  `CLASS_FULL`, `STUDENT_COUNT_TOO_LOW`, `SLOT_OVERLAP`, `SLOT_NOT_AVAILABLE`, `CLASS_SLOT_OVERLAP`, `SLOT_PASSED`,
  `CLASS_HAS_MEETINGS`, `SLOT_HAS_PENDING_MEETINGS`, `MEETING_NOT_STARTED`, `MEETING_NOT_COMPLETED`,
  `FEEDBACK_ALREADY_EXISTS`, `FEEDBACK_PUBLISHED`. Textes dans `FALLBACK_MESSAGES` ; un test par code (avec et sans
  message du serveur).
- **`SERVER_ERROR`** : ancien nom, gardé comme synonyme d'`INTERNAL_ERROR` ; un 5xx sans corps lisible donne
  désormais `INTERNAL_ERROR`.
- **F9** : le doublon de retour garde le comportement validé (relecture de la liste, puis un seul PATCH si le retour
  est Soumis) ; un retour déjà Validé lève `FEEDBACK_PUBLISHED` (« Ce retour a déjà été validé par la Fondation M : il
  ne peut plus être modifié. ») sans aucun PATCH (décision 127).

## Ce que F12 livre — « Mon impact » de l'intervenant (W2-impact)

- **Aucune API d'impact pour l'intervenant** : tout est calculé côté client (`pages/speaker/speakerImpact.ts`, fonctions
  pures testées) à partir de `GET /api/speaker/meetings` (requête de l'agenda) et de `GET /api/speaker/feedbacks`
  (requête de F9), toutes deux déjà en cache : **aucun appel nouveau**. Seules les rencontres COMPLETED comptent.
- **En-tête** : sur-ligne « Depuis {mois année} » (début de la première rencontre réalisée, fuseau du navigateur ; absente
  sans rencontre réalisée), « Mon impact », « Ce que vous avez transmis, et ce que ces rencontres vous ont laissé. ».
- **3 cartes** (`ImpactSummary.tsx`) :
  - « {n} élèves rencontrés » (terracotta) : somme des effectifs déclarés des classes distinctes, « Effectif déclaré des
    classes, pas un comptage des présents. » ;
  - « {n} rencontres réalisées » (indigo), « dans {n} établissements » ;
  - « {durée} de transmission » (vert, somme des créneaux), « {durée} en moyenne » (« — » sans durée).
  - Notes sous les cartes : « Effectif inconnu pour {n} classes. », « Durée inconnue pour {n} rencontres. », « {n}
    rencontre(s) passée(s) en attente de confirmation par la Fondation M, pas encore comptée(s). » (CONFIRMED au créneau
    passé) ; « Vos chiffres apparaîtront après votre première rencontre réalisée. » sans rencontre ; « Chiffres partiels »
    au-delà de 25 pages.
- **« Ce que vous avez ressenti »** : « Les émotions qui reviennent dans vos retours. », pastilles « Fierté · 5 » (tous mes
  retours rédigés, Soumis et Validés ; une fois par retour ; fréquence décroissante puis ordre alphabétique), « D'après
  {n} retours sur {m} rencontres réalisées. » ; sans émotion : « — Aucune émotion notée dans vos retours pour
  l'instant. ».
- **« Mes retours d'expérience »** (F9) : inchangé, sous les deux blocs.
- **Erreurs par bloc** : rencontres et retours ont chacun leur chargement, leur erreur et « Réessayer ».
- **Retirés** : « dont 112 filles », « 5 thèmes abordés », « Les thèmes que vous avez abordés », « Le mot du Lycée de
  Pikine, transmis par la Fondation M ».
- **Mobile** : les 3 cartes en colonne, les pastilles d'émotions, puis les retours ; navigation basse inchangée.

### Fichiers de F12

- **Nouveaux** : `src/pages/speaker/speakerImpact.ts`, `ImpactSummary.tsx` ; tests `speakerImpact.test.ts`,
  `ImpactPage.test.tsx`.
- **Modifiés** : `src/pages/speaker/ImpactPage.tsx` (en-tête, blocs ; « Mes retours d'expérience » de F9 déplacé dans
  `MyStories`, rendu inchangé), `docs/etat-frontend.md`, `fondationm-web/README.md`.

## Ce que F11 livre — espace élève (W5-E19, W5-E1)

- **Navigation élève** : barre latérale « Espace élève » avec une seule entrée, « Les rencontres de ma classe » (`/eleve`) ;
  **pas de navigation basse sur mobile** (une seule entrée), l'avatar de l'en-tête ouvre le menu « Se déconnecter » ;
  carte utilisateur « {Prénom Nom} » + « {classe} » (« Élève » sans classe), sans établissement ni e-mail.
  L'accueil provisoire (`pages/HomePage.tsx`) est supprimé.
- **`/eleve`** (« Mon espace ») : sur-ligne « Mon espace », « Salut {prénom} ! » (« Salut ! » sans prénom) et phrase
  d'accroche : « {Aujourd'hui / Demain / Dans n jours / Le mardi 8 décembre}, ta classe rencontre {Nom}, {métier}. Une
  belle occasion de découvrir son métier. » (sans métier : « … {Nom}. Une belle occasion de découvrir un métier. ») ;
  « Pas de nouvelle rencontre prévue pour l'instant. Retrouve ici celles que ta classe a déjà vécues. » ; « Les rencontres
  de ta classe apparaîtront ici dès qu'elles seront confirmées. ».
  - **« À venir »** : rencontres CONFIRMED futures (la plus proche d'abord), puis celles dont le créneau est passé
    (« Hier », « Il y a n jours ») ; **« Déjà vécues »** : COMPLETED, la plus récente d'abord. Lignes : pavé « 17 NOV. »,
    nom, « {métier} · 10h00 », libellé relatif (« Aujourd'hui », « Demain », « Dans n jours » de 2 à 13, date seule ensuite,
    « Vécue avec ta classe »). Vide : « Les prochaines rencontres apparaîtront ici dès qu'elles seront confirmées. ».
  - **Détail** (`?rencontre={id}`) : pastille « Confirmée » / « Réalisée », « Demain · Mercredi 25 novembre »,
    « 10h00 – 11h30 · En classe · Salle 4 » (« En ligne » tel quel si le serveur le renvoie, lieu omis s'il est `null`),
    initiales, nom, « {métier} · {ville}, {pays} », structure si présente, « Ses compétences », encart (« Pour te
    préparer », « En attente de confirmation » pour une rencontre confirmée au créneau passé, « Ce que tu as vécu »), « Pas
    de contact direct avec l'intervenant : tout passe par ton établissement et la Fondation M. ».
  - **« Bon à savoir »** (dans la page) : « Ici, tu consultes seulement. Une question pour un intervenant ? Pose-la pendant
    la rencontre ou passe par ton référent orientation. » + « Si une rencontre est annulée, elle n'apparaît plus ici. ».
  - Élève sans classe et liste vide : « Ton compte n'est rattaché à aucune classe pour l'instant. Parles-en à ton
    référent orientation. ». Erreur : « Réessayer ». Mobile (sans maquette) : liste, puis détail plein écran (« Retour à la
    liste »).
- **Connexion `/connexion/eleve`** (F5.2) vérifiée, conforme à W5-E1 PC et mobile ; l'aide « Première connexion ? Tu
  choisiras ton mot de passe juste après. » est gardée en attendant la vérification de `mustChangePassword` (point 24).

### Fichiers de F11

- **Nouveaux** : `src/pages/student/` (`StudentHomePage.tsx`, `studentData.ts`, `studentModel.ts` ; tests
  `StudentHomePage.test.tsx`, `studentModel.test.ts`), `src/test/studentFixtures.ts`.
- **Supprimé** : `src/pages/HomePage.tsx` (accueil provisoire).
- **Modifiés** : `src/auth/roles.ts` (navigation élève, « Espace élève », carte utilisateur), `src/auth/currentUser.ts` et
  `src/lib/profiles.ts` (profil élève `StudentDetails`, type `UserDetails` ; `ProfileDetails` des comptes inchangé),
  `src/components/layout/AppLayout.tsx` (pas de navigation basse sans entrée mobile), `src/routes/routes.tsx`,
  `src/test/helpers.tsx` (réponse élève par défaut), `src/pages/login/LoginPages.test.tsx` (profil élève, « Salut Khadija ! »),
  `docs/etat-frontend.md`, `fondationm-web/README.md`.

## Ce que F10 livre — espace donateur (W4-impact, W4-requetes, W4-connexion)

- **Navigation donateur** (sous-titre « Espace donateur », comme la maquette) : « Rapport d'impact » et « Mes requêtes »
  (pastille = requêtes OPEN) ; navigation basse à 2 entrées ; carte utilisateur = nom du donateur (`profile.name`) et
  e-mail (« Mécène depuis » retiré) ; « Se déconnecter » conservé. `/donateur` redirige vers `/donateur/impact` ;
  l'accueil provisoire ne reste que pour l'élève.
- **`/donateur/impact`** (« Rapport d'impact ») : sur-ligne « Rapport d'impact », « Bonjour {nom} », « Voici ce que votre
  soutien a fait naître dans les classes accompagnées par la Fondation M. », sélecteur « Ce trimestre / Cette année »
  (`?periode=`, mêmes bornes que F8).
  - **Indicateurs** (`GET /api/donor/impact`) : Jeunes touchés (« ce trimestre » / « depuis janvier », « Effectif déclaré
    par les écoles, pas un comptage des présents. »), Rencontres réalisées (« en classe, avec un professionnel »), Écoles
    engagées (« dans {n} classes »), Intervenants engagés (« bénévoles »), Note moyenne (« 4,6 / 5 » ou « — », « moyenne des
    notes publiées », puis « écoles {x} · intervenants {y} » pour les seules parts présentes). Les compteurs à zéro
    s'affichent « 0 », avec « Aucune rencontre réalisée sur cette période. ».
  - **« Retours d'expérience validés »** (`GET /api/donor/feedbacks`, période choisie) : encart « Ce que vous voyez »,
    filtre « Tous · n / Écoles / Intervenants » (côté client), cartes (date de la rencontre, « Avis de l'école / de
    l'intervenant », ville et pays, début du moment marquant, « Ressenti : {libellé} ») triées par date de rencontre ;
    détail relu par le parseur de F9 (chiffres de classe, pastilles, récits « Le moment fort », « Un échange marquant »,
    « Ce que cette rencontre a changé » ; texte brut en repli), « Validé par la Fondation M · le {date} », « Une question
    sur cette rencontre ? Écrire à la Fondation » (formulaire prérempli « Retour du {date} à {ville} »). `?retour={id}`.
  - Chaque bloc a son chargement, son erreur et « Réessayer » ; mobile : liste puis détail plein écran (« Rapport
    d'impact »).
- **`/donateur/requetes`** (« Mes requêtes ») : « Une question ? On vous répond ici », « + Nouvelle requête », encart
  « La Fondation M lit et répond à chaque requête ici. ».
  - Liste (plus récente d'abord) : « 12 nov », pastille « Envoyée » (encre sur orange) ou « Traitée » (blanc sur vert),
    objet, « En attente de réponse » / « Réponse reçue ».
  - Détail : « Envoyée le … », objet, suivi à 2 étapes, bulle « Vous · {date} », bulle « Fondation M · {date} » ou « La
    Fondation M n'a pas encore répondu. Sa réponse s'affichera ici. », « Besoin d'un complément ? » → « Envoyer une
    nouvelle requête » (« Complément : {objet} », 150 caractères au plus).
  - Formulaire (`?vue=nouvelle`, `?objet=`) : Objet (« n / 150 »), Message (« n / 2000 »), « Ajoutez un objet et un
    message pour envoyer votre requête. », « Envoyer à la Fondation » désactivé pendant l'envoi, « Annuler » ; garde de
    sortie « Quitter sans envoyer ? ». Après l'envoi : requête sélectionnée (`?requete={id}`) et « Votre requête est partie.
    La Fondation M vous répondra ici. » (`aria-live`).
- **Connexion** (`/connexion/donateur`, F5.2) : sous-titre « Utilisez l'accès remis par la Fondation M. » (PC et mobile),
  cohérent avec la fiche d'accès de F8 (« Aucun e-mail n'est envoyé : remettez-le vous-même au donateur. ») ; le reste de
  F5.2 est conforme (encadré « 1 240 jeunes », « Rester connecté » et « Mot de passe oublié » retirés ; « Accès perdu ?
  Écrivez à donateurs@fondationm.sn. », adresse de la maquette non confirmée).

### Fichiers de F10

- **Nouveaux** : `src/pages/donor/` (`ImpactPage.tsx`, `RequestsPage.tsx`, `donorData.ts`, `donorModel.ts` ; tests
  `ImpactPage.test.tsx`, `RequestsPage.test.tsx`, `donorModel.test.ts`), `src/lib/period.ts`,
  `src/components/ui/PeriodTabs.tsx`, `src/test/donorFixtures.ts`.
- **Modifiés** :
  - Socle : `src/auth/roles.ts` (chemins, navigation donateur, pastille `myOpenRequests`, « Espace donateur »),
    `src/nav/badges.ts`, `src/routes/routes.tsx`, `src/test/helpers.tsx` (réponses donateur par défaut).
  - F8 : `src/pages/foundation/dashboard/dashboardModel.ts` (réexporte les périodes de `lib/period.ts`),
    `DashboardPage.tsx` (sélecteur extrait dans `PeriodTabs`) ; tests de F8 inchangés.
  - F9 : `src/pages/feedback/FeedbackContent.tsx` (intertitres et préfixe de note configurables, valeurs par défaut
    inchangées).
  - F5.2 : `src/pages/login/DonorLoginPage.tsx` (sous-titre), `src/pages/login/LoginPages.test.tsx`.
  - Documentation : `docs/etat-frontend.md`, `fondationm-web/README.md`.

## Ce que F9 livre — « Retours d'expérience » (W1-E6, W2-E10, W2-impact, W3-retours)

- **Format du commentaire** (`pages/feedback/feedbackFormat.ts`, décision 87) : le contrat n'a qu'un `comment` libre de
  2000 caractères, lu tel quel par les donateurs. Les champs des maquettes y sont rangés en blocs étiquetés lisibles
  (`[Classe] 35 présents sur 38 · 19 filles · 16 garçons · âge moyen 17 ans · durée 1 h 30`, `[Les élèves étaient] …`,
  `[Émotions] …`, `[Moment marquant] …`, `[Un échange] …`, `[Ce que j'en retiens] …`), séparés par une ligne vide.
  Parseur défensif : tout commentaire hors format est lu en texte brut, rien n'est perdu.
- **École, `/ecole/retours/{meetingId}`** (W1-E6) : fil d'Ariane, « Comment s'est passée la rencontre avec {prénom} ? »,
  étapes « À rédiger / Soumis / Validé », « La classe que vous avez réunie » (présents, filles, garçons, âge moyen, durée
  préremplie avec la durée du créneau) et ligne de synthèse calculée, émotions (9 pastilles), trois récits, encart « La
  rencontre », « Pourquoi votre récit compte », « Mes autres retours ». **Aucune note envoyée.**
- **Intervenant, `/intervenant/retours/{meetingId}`** (W2-E10) : « Qu'avez-vous vécu avec les {classe} de {lieu} ? »,
  « Dans l'ensemble, cette rencontre… » (5 boutons radio natifs, Difficile → 1 … Inoubliable → 5, aucun choisi par
  défaut), « Les élèves étaient… » (6 pastilles), émotions (10 pastilles), trois récits, « Que devient votre récit ? ».
- **Commun aux deux formulaires** : compteurs « n / 500 » par récit et « N / 2000 caractères au total » ; sous les
  récits, la ligne « Ce texte sera lu par les donateurs après validation de la Fondation. Évitez les noms et prénoms des
  élèves. » ; aucun exemple ni texte indicatif ne contient de prénom. Résumé des erreurs (`role="alert"`, focus) ;
  « Partager mon retour » (POST) puis « Mettre à jour mon retour » (PATCH) tant que le retour est « Soumis » ; retour
  validé en lecture seule ; « Finir plus tard » ; garde de sortie « Quitter sans partager ? ». « Un mot pour {prénom} /
  pour la classe » et « Une remarque pour la Fondation M » sont **retirés** (décision 92).
- **Cas sans formulaire** : rencontre inconnue (« Rencontre introuvable ») ou pas encore réalisée (« Pas encore de retour
  possible ») ; un lien ramène à la liste.
- **`/ecole/retours`** (sans maquette) : « À rédiger » d'abord, puis « Soumis » et « Validé », avec « Partager mon retour »,
  « Modifier mon retour » ou « Lire mon retour ». La navigation « Retours d'expérience » de l'école est active.
- **`/intervenant/impact`** (W2-impact réduit) : seulement « Mes retours d'expérience · Une rencontre, une histoire »
  (rencontres « À rédiger » avec « Raconter cette rencontre », récits repliés « Lire tout mon récit » / « Replier mon
  récit », `aria-expanded`). La navigation « Mon impact » est active. Les chiffres, thèmes et émotions viendront dans un lot
  ultérieur (point ouvert 46).
- **Fondation, `/fondation/retours`** (W3-retours) : onglets « À valider · N » / « Validés » / « Tous » (flèches du
  clavier), liste des rencontres (« École · {état} », « Intervenant · {état} »), détail avec « Retour de l'école » et
  « Retour de l'intervenant » relus par le parseur (chiffres, note par son libellé, pastilles, récits) ou en texte brut,
  « Ce retour n'a pas encore été écrit. » pour un côté absent. « Valider et partager aux donateurs » ouvre « Publier ce
  retour ? Il sera visible des donateurs et ne pourra plus être retiré. » (« Annuler » focalisé, « Publier »), puis
  « Validé ! Ce retour apparaît maintenant dans le rapport d'impact des donateurs. » (`aria-live`). Mobile : liste puis
  détail plein écran, choix « Retour de l'école / de l'intervenant » (`?partie=`). Pastille de navigation = nombre de
  retours SUBMITTED.
- **Liens activés** (anciens « Bientôt ») : bandeau, cellule du calendrier et détail de « Mes rencontres » (F5), plus
  « Voir ou modifier mon retour » / « Lire mon retour » ; « Voir les retours d'expérience » du panneau des rencontres (F7) ;
  carte « retours à valider » et « Lire les retours » du tableau de bord (F8), dont la citation est désormais le moment
  marquant relu par le parseur ; « Mon retour d'expérience » sur une rencontre réalisée de l'agenda de l'intervenant.

### Fichiers de F9

- **Nouveaux** :
  - `src/pages/feedback/` : `feedbackFormat.ts`, `feedbackForm.ts`, `feedbackDraft.ts`, `feedbackData.ts`,
    `feedbackText.ts`, `FeedbackParts.tsx`, `FeedbackContent.tsx`, `FeedbackEditor.tsx`, `FeedbackFormPage.tsx` ;
    tests `feedbackFormat.test.ts`, `feedbackForm.test.ts`, `feedbackDraft.test.ts`, `SchoolFeedbackPage.test.tsx`,
    `SpeakerFeedbackPage.test.tsx`.
  - `src/pages/foundation/feedbacks/` : `FeedbacksPage.tsx`, `FeedbackPairViews.tsx`, `foundationFeedbacksData.ts`,
    `foundationFeedbackModel.ts` ; tests `FeedbacksPage.test.tsx`, `foundationFeedbackModel.test.ts`.
  - `src/pages/school/feedbacks/SchoolFeedbacksPage.tsx`, `src/pages/speaker/ImpactPage.tsx`,
    `src/test/feedbackFixtures.ts`.
- **Modifiés** :
  - Socle : `src/auth/roles.ts` (chemins, entrées de navigation, pastille `feedbacksToValidate`), `src/auth/hooks.ts`
    (brouillons effacés en fin de session), `src/nav/badges.ts`, `src/routes/routes.tsx`, `src/components/ui/Modal.tsx`
    (`initialFocus`), `src/components/access/LeaveGuardModal.tsx` (titre et bouton configurables, textes de F6/F8
    inchangés par défaut).
  - École (F5) : `src/pages/school/meetingsData.ts` (`useFeedbackStates` sur les requêtes partagées),
    `meetingText.ts`, `MeetingBanners.tsx`, `MeetingsCalendar.tsx`, `MeetingDetail.tsx`.
  - Intervenant : `src/pages/speaker/AgendaItemDetail.tsx`.
  - Fondation : `src/pages/foundation/meetings/MeetingPanel.tsx` (F7), `src/pages/foundation/dashboard/dashboardData.ts`,
    `DashboardBlocks.tsx`, `DashboardPage.tsx` (F8).
  - Tests mis à jour (anciens « Bientôt ») : `AccountsPage.test.tsx`, `SpeakersPage.test.tsx`, `AgendaPage.test.tsx`,
    `school/MeetingsPage.test.tsx`, `foundation/meetings/MeetingsPage.test.tsx`, `DashboardPage.test.tsx`.
  - Documentation : `docs/etat-frontend.md`, `fondationm-web/README.md`.

## Ce que F8 livre — « Tableau de bord » et « Requêtes donateurs » de la Fondation (W3-pilotage, W3-requetes)

- **`/fondation/tableau-de-bord`** (`/fondation` y redirige désormais) : sur-ligne = date du jour (« Mardi 24 novembre
  2026 », mobile sans l'année), titre « Bonjour l'équipe » (le compte Fondation n'a pas de profil), phrase « 1 action vous
  attend. » / « {n} actions vous attendent. » + « Chaque validation rapproche une classe d'un métier. », ou à 0 « Tout est
  à jour. Chaque validation a déjà rapproché des classes d'un métier. ». Sélecteur « Ce trimestre / Cette année »
  (`role="tablist"`, flèches, `?periode=trimestre|annee`, aussi sur mobile).
  - **Deux appels** `GET /api/foundation/indicators` : sans période (« À faire » : instantanés) et avec la période (bornes
    du trimestre civil ou de l'année civile, calculées dans le fuseau du navigateur avec décalage, `to` exclu).
  - **« À faire »** (5 cartes, 0 → « Rien à traiter ») : comptes à valider (« 2 écoles · 3 intervenants »), demandes de
    rencontre (`awaitingFoundation` ; « dont {n} en attente depuis 2 jours ou plus » sur les rencontres chargées),
    rencontres à marquer (règle F7), retours à valider (`submittedCount` sans période ; non cliquable, « Bientôt »),
    requête(s) donateur(s) (`openCount` ; « {nom}, depuis le {date} » ou « {n} requêtes, la plus ancienne depuis le
    {date} »). Mobile : « À faire · {n} » et lignes à chevron.
  - **Indicateurs** : « Jeunes touchés » (`studentsReached`, « ce trimestre / depuis janvier · {n} établissements » et
    « Effectif déclaré par les écoles, pas un comptage des présents. »), « Taux de réalisation » (réalisées / (réalisées +
    confirmées passées) sur les rencontres dont le début est dans la période, « — » sans base), « Retours d'expérience »
    (validés, barre, « {n} à valider »), « Notes moyennes » (globale, écoles, intervenants ; « — » si null) à la place
    de « Délais de validation ».
  - **« Rencontres par mois »** (3 mois du trimestre, ou 4 trimestres) : réalisées `#2B337A`, prévues (PENDING ou
    CONFIRMED à venir) `#9DAA3C` avec contour 1 px `#4A4A57` ; total en texte ; `role="img"` avec libellé complet et
    tableau équivalent masqué visuellement ; « Aucune rencontre sur cette période. ». Sans bibliothèque.
  - **« Rencontres par statut »** (`byStatus`, PC seulement comme la maquette) : 5 lignes-liens de 44 px vers les
    rencontres (« Réalisées : 38 ») ; « Annulées » `#C9BFA8` avec contour 1 px `#4A4A57`.
  - **« Le moment de la semaine »** (publié il y a moins de 7 jours) ou « Un moment marquant » : retour PUBLIÉ le plus
    récent avec un commentaire, dans la première page de 100 (`status=PUBLISHED`, tri du serveur non documenté, choix
    par `publishedAt` côté client) ; « {intervenant}, après sa rencontre au {école} » ou « {école}, après sa rencontre
    avec {intervenant} » ; masqué sans retour ; « Lire les retours » « Bientôt ».
  - Chaque bloc a son chargement et son erreur avec « Réessayer », sans casser les autres.
- **`/fondation/requetes`** (« Requêtes donateurs ») : sur-ligne « Donateurs », onglets « Requêtes · n » / « Donateurs · n »
  (`?onglet=requetes|donateurs`, `?requete={id}`).
  - Liste : nouvelles d'abord puis date décroissante, « {donateur} · 12 nov », pastille « Nouvelle » (OPEN, `#B81C1F`/blanc)
    ou « Traitée » (ANSWERED, `#4E6A2C`/blanc), objet en Lilita.
  - Détail : objet, donateur, bulle du donateur (`#F7F3EA`), bulle « Fondation M · {date} » (`#2B337A`/blanc) si répondue ;
    sinon « Votre réponse » (2000 caractères, compteur), refus d'une réponse vide (« Écrivez votre réponse avant de
    l'envoyer. »), « Envoyer la réponse », « Votre réponse sera visible dans l'espace de {nom}. Vous ne pourrez plus la
    modifier. » ; après l'envoi, « Requête traitée. La réponse est visible dans l'espace de {nom}. ».
  - Mobile : liste puis détail plein écran avec « Retour à la liste ».
- **Onglet « Donateurs »** (sans maquette) : `GET /api/foundation/donor-consultations` (liste principale, ordre du
  serveur) complété de l'e-mail de `GET /api/foundation/donors` quand l'identifiant correspond (omis sinon) ;
  « Dernière consultation le {date} » ou « Jamais consulté », nombre de consultations ; filtre « Tous / Jamais consultés ».
  - « Créer un compte donateur » (nom 1–200, e-mail ; « Aucun e-mail n'est envoyé : remettez-le vous-même au donateur. ») →
    `POST /api/foundation/donors` avec un code de `lib/accessCode.ts` ; `EMAIL_ALREADY_USED` : « Cette adresse e-mail est
    déjà utilisée par un compte. ».
  - « Nouveau code » (sur chaque donateur dont le code n'est plus affiché) : confirmation « L'ancien code ne fonctionnera
    plus. », puis `POST /api/foundation/accounts/{id}/password`.
  - Fiche d'accès à remettre (composants extraits de F6) : nom, identifiant (e-mail), code affiché une seule fois, note
    `DONOR_ACCESS_NOTE`, « Imprimer la fiche » ; bandeau, `beforeunload` et « Quitter sans imprimer ? ». Les codes vivent
    dans l'état de l'onglet (gardé monté quand on change d'onglet) : jamais dans l'URL, un stockage ni le cache. Si la
    liste ne se recharge pas après la création, la fiche reste affichée.
- **Navigation Fondation** : « Tableau de bord » (« Accueil » sur mobile) et « Requêtes donateurs » (pastille = requêtes
  OPEN de la requête partagée) deviennent des liens ; « Retours d'expérience » reste « Bientôt ».

**Fichiers — tableau de bord** : `src/pages/foundation/dashboard/` (`DashboardPage.tsx`, `DashboardBlocks.tsx`,
`dashboardData.ts`, `dashboardModel.ts`, `dashboardModel.test.ts`, `DashboardPage.test.tsx`).
**Fichiers — requêtes et donateurs** : `src/pages/foundation/donors/` (`DonorRequestsPage.tsx`, `DonorRequestViews.tsx`,
`DonorsTab.tsx`, `donorsData.ts`, `donorsText.ts`, `donorRequestCount.ts`, `DonorRequestsPage.test.tsx`).
**Fichiers — extraits de F6** : nouveaux `src/components/access/` (`AccessSheet.tsx`, `sheetTypes.ts`, `usePrintQueue.ts`,
`useLeaveGuard.ts`, `LeaveGuardModal.tsx`) ; F6 touchés : `src/pages/school/establishment/AccessPanel.tsx`
(`StudentPrintSheets`, `SheetBody` partagé) et `src/pages/school/establishment/EstablishmentPage.tsx` (`usePrintQueue`,
`useLeaveGuard`, `LeaveGuardModal`) ; rendu et tests de F6 inchangés.
**Fichiers — communs** : `src/auth/roles.ts`, `src/nav/badges.ts`, `src/routes/routes.tsx`, `src/test/helpers.tsx`
(réponses par défaut), `src/test/foundationMeetingsFixtures.ts` (type `Handler` exporté),
`src/pages/foundation/AccountsPage.test.tsx`, `src/pages/login/LoginPage.test.tsx`, `src/pages/login/LoginPages.test.tsx`
(redirection de `/fondation`), `README.md`, `docs/etat-frontend.md`.

## Ce que F7 livre — « Demandes de rencontre » et « Rencontres » de la Fondation (W3-demandes, W3-rencontres)

**Données** : `GET /api/foundation/meetings` sans filtre, toutes les pages (`size=100`, 25 pages au plus, avertissement
au-delà), une seule requête partagée par les deux pages, les deux pastilles de navigation et le bandeau ; rechargée
après chaque action (préfixe `['foundation','meetings']`). Lecture défensive (`null` = absent ; une rencontre sans `id`,
`status` ou début de créneau est ignorée). `awaitingFoundation` n'est pas utilisé : les états sont calculés côté client
(`pages/foundation/meetings/foundationMeetingState.ts`, fonctions pures testées).

- **`/fondation/demandes`** (« Demandes de rencontre ») : sur-ligne « Avis en parallèle de l'intervenant » (PC et mobile),
  texte de la maquette.
  - Onglets (42 px, comptés) : « À traiter » (PENDING + `foundationDecision` PENDING), « Confirmées » (CONFIRMED,
    COMPLETED), « Refusées ou annulées » (REFUSED dont « Créneau pris », CANCELLED), « Toutes » ;
    `?onglet=a-traiter|confirmees|refusees|toutes`, `?demande={id}` ; demandes triées par date du créneau.
  - Liste : créneau court terracotta, pastille (En attente, Confirmée, Réalisée, Refusée, Créneau pris, Annulée),
    « {École} → {Intervenant} », « classe · ville », « Intervenant : À traiter / Validé / Refusé », « En attente depuis
    {n} jours » en rouge dès 2 jours (jours de calendrier depuis `createdAt`).
  - Détail : « Envoyée le {date} », cases École et Intervenant (ville · 2 premières compétences), créneau, classe et
    élèves, « Le mot de l'école », « Avis de l'intervenant » / « Votre avis », conflit de créneau (autres demandes
    PENDING du même `slot.id`, écoles nommées, pluriels accordés).
  - « Valider la demande » (54 px, vert, sans confirmation) ; « Refuser » avec motif facultatif (500 caractères au plus,
    `{ "reason": "" }` sans motif). Après l'action : bloc « Demande traitée » et demande à traiter suivante.
  - Blocs de résultat sans promesse d'e-mail : « Rencontre confirmée » (« La rencontre apparaît maintenant dans l'espace
    de l'école et de l'intervenant… ») avec « Voir dans le calendrier des rencontres », « Votre validation est enregistrée »
    (« Il manque l'avis de l'intervenant… »), « Refusée par la Fondation M / par l'intervenant » (motif ou « Aucun motif
    transmis. »), « Refusée automatiquement · créneau pris », « Annulée par la Fondation M », « Rencontre réalisée ».
  - Mobile : liste, puis détail plein écran avec « Retour à la liste ».
- **`/fondation/rencontres`** (« Rencontres ») : sur-ligne « Suivi » (PC) / « Suivi du programme » (mobile).
  - Bandeau jaune : « 1 rencontre passée est encore « confirmée ». » / « {n} rencontres passées sont encore
    « confirmées ». » + un bouton 44 px par rencontre (« 17 nov · Kaffrine × Awa »). « À marquer » = CONFIRMED dont
    `slot.endAt` est passé.
  - Calendrier PC (`MonthTable`, `MonthNav`, `?mois=AAAA-MM`, `?rencontre={id}`) : pastilles « 10h00 · {école courte} ×
    {premier mot du nom} » aux couleurs des statuts, contour rouge « À marquer », barrées pour annulée / refusée,
    contour encre de sélection ; les demandes PENDING d'un même créneau forment une pastille « 2 demandes × … » ;
    nom complet et statut dans l'`aria-label` ; légende. Mobile : calendrier compact (`components/calendar/CompactMonth.tsx`,
    partagé avec « Mes rencontres » de l'école, rendu inchangé).
  - Panneau (`aria-live`, bordure de l'état) : date, pastille, école (ville), « avec {intervenant} », heure, classe, lieu
    (`placeLabel` : « En classe · {lieu} », « En ligne » pour une donnée ancienne), notes de la maquette.
  - « Marquer « Réalisée » » (54 px, indigo / crème) dès la fin du créneau ; « Marquer « Annulée » » (même avant la date)
    avec motif facultatif ; note « C'est noté ! … » après « Réalisée ».
  - Rencontre réalisée : « Retour école » / « Retour intervenant » via `GET /api/foundation/feedbacks?meetingId={id}`
    (aucun retour = « À rédiger », SUBMITTED = « Soumis », PUBLISHED = « Validé ») ; en cas d'erreur, « Retours
    indisponibles » et « Réessayer » sans bloquer le panneau ; « Voir les retours d'expérience » « Bientôt ».
  - Demande PENDING : « Donner mon avis sur la demande » → `/fondation/demandes?demande={id}`.
- **Navigation Fondation** : « Demandes de rencontre » (pastille « à traiter ») et « Rencontres » (pastille « à marquer »)
  deviennent des liens ; Tableau de bord, Retours d'expérience et Requêtes donateurs restent « Bientôt » ; navigation
  basse à 5 entrées inchangée.

**Fichiers** : `src/pages/foundation/meetings/` (`foundationMeetingsData.ts`, `foundationMeetingState.ts`,
`foundationMeetingState.test.ts`, `foundationMeetingCounts.ts`, `RequestsPage.tsx`, `RequestList.tsx`, `RequestDetail.tsx`,
`RequestsPage.test.tsx`, `MeetingsPage.tsx`, `MeetingPanel.tsx`, `MeetingsPage.test.tsx`), `src/components/calendar/CompactMonth.tsx`,
`src/test/foundationMeetingsFixtures.ts` ; modifiés : `src/auth/roles.ts`, `src/nav/badges.ts`, `src/routes/routes.tsx`,
`src/components/ui/ReasonForm.tsx` (motif facultatif, `cancelLabel`), `src/pages/school/MeetingsCalendar.tsx`
(passe à `CompactMonth`), `src/pages/school/meetingText.ts` (`placeLabel` accepte `{ format, place }`),
`src/test/helpers.tsx` (réponse par défaut de `GET /api/foundation/meetings`), `src/pages/foundation/AccountsPage.test.tsx`
(navigation), `README.md`, `docs/etat-frontend.md`.

## Ce que F6.1 livre — rencontres uniquement en classe

Drapeau unique `ONLINE_MEETINGS_ENABLED = false` (`src/lib/features.ts`) : le frontend ne propose et n'envoie jamais
ONLINE ; le backend garde IN_PERSON / ONLINE / BOTH. Une donnée ONLINE déjà en base reste affichée « En ligne ».

- **Agenda** : plus de champ « Format » dans « Publier un créneau » ; créneau envoyé avec `formats: "IN_PERSON"`
  (nom du champ du contrat, `CreateSlotRequest.formats`). Un créneau IN_PERSON ou BOTH affiche « En classe » ;
  un créneau ONLINE hérité, « En ligne ».
- **Demandes reçues** : « Format souhaité » retiré (toujours en classe), sauf pour une demande ONLINE ancienne
  (« En ligne ») ; « Lieu » inchangé.
- **Annuaire** : filtre « Format » retiré (select PC, bouton-filtre et feuille mobile) ; `?format=` ignoré ; aucune
  requête n'envoie `format` (point ouvert 13). Section « Autres zones · disponibles en ligne » supprimée : « ma zone »
  = « À {ville} · {n} intervenants » et le lien « Voir les intervenants des autres zones » (`?zone=toutes`), aussi
  sous « Aucun intervenant à {ville} pour ces critères. ». Carte : le filtre actif = secteur ou recherche ; panneau
  « Votre zone » / « Autre zone » (plus de « en ligne possible »).
- **Demander une rencontre** : seuls les créneaux IN_PERSON ou BOTH sont proposés ; sans créneau en classe :
  « Cet intervenant n'a pas de créneau en classe disponible pour le moment. » + « Changer d'intervenant ». Plus de
  choix « En classe / En ligne » : `format: "IN_PERSON"` toujours envoyé, « Lieu » obligatoire (1–150).
- **Mes rencontres** : « En classe · {lieu} » (ou « En classe ») ; une rencontre ONLINE ancienne : « En ligne · {lieu} ».
- **Textes d'accueil** : « … dans vos classes, ou en ligne, … » (colonne école) et « en classe ou en ligne » (choix du
  type de compte) deviennent « … dans vos classes … » et « en classe ».

**Fichiers** : `src/lib/features.ts` (nouveau), `src/pages/speaker/SlotForm.tsx`, `speakerText.ts`, `RequestDetail.tsx`,
`AgendaPage.test.tsx`, `RequestsPage.test.tsx`, `src/pages/school/SpeakersPage.tsx`, `NetworkSection.tsx`,
`MeetingRequestPage.tsx`, `meetingText.ts`, `SpeakersPage.test.tsx`, `MeetingRequestPage.test.tsx`,
`MeetingsPage.test.tsx`, `src/pages/register/authColumns.ts`, `RegisterChoicePage.tsx`, `README.md`,
`docs/etat-frontend.md`.

## Ce que F6-bis livre — carte du réseau interactive (W1-E3)

**Un seul état : `?zone=`.** Carte, pastilles « Choisir une ville », select « Zone », feuille mobile, panneau de ville,
listes « À {ville} » / « Autres zones » et bouton-filtre mobile se déduisent de l'URL (l'ancien état local du panneau,
qui ne changeait pas les listes, est supprimé). La ville de l'école donne « ma zone » ; une autre ville,
`?zone={ville}` ; re-cliquer la ville choisie revient à « ma zone » (ou « Toutes les zones » sans ville d'école) ;
re-cliquer la ville de l'école en « ma zone » ne fait rien. Une ville choisie sur la carte sans intervenant dans les
statistiques est ajoutée aux options du select, qui reste synchronisé.

- **Villes = boutons** : `<g role="button" tabIndex=0>`, `aria-label` « Saint-Louis, 4 intervenants » (« 0 intervenant »,
  « …, votre ville »), `aria-pressed`, Entrée / Espace, ordre de tabulation du nord au sud, curseur main ; survol =
  anneau indigo 2 px, focus clavier = anneau encre 3 px, ville choisie = terracotta + anneau (inchangé).
  Le SVG est un groupe étiqueté (`role="group"`, libellé « Carte du Sénégal : … ») ; les textes décoratifs sont
  `aria-hidden`.
- **Zones de clic** (`mapCities.ts`, `hitArea`) : disque invisible de 24 unités découpé à la médiatrice entre villes
  voisines (zones disjointes) ; au moins 24 px de diamètre sur mobile (≈ 0,8 px par unité), plus de 44 px sur PC.
  Le filtre « Zone » reste l'alternative à 44 px.
- **Les 8 villes sont toujours dessinées** ; une ville à 0 : cercle blanc, bord pointillé `#2B337A`, « 0 » en encre
  (16,08:1), sans opacité, cliquable. Ville de l'école : losange terracotta au-dessus du cercle et « · vous »
  après l'étiquette (`#B8492A` sur `#F7F3EA`, 4,72:1).
- **Chiffres fidèles aux filtres** : sans filtre, `GET /api/school/speakers/stats` ; avec un secteur ou une recherche
  (le format ne compte plus depuis F6.1), `GET /api/school/speakers` sans ville (toutes les pages), compté par ville sans casse ni accents
  (`countByCity`) — c'est la requête de la liste « Toutes les zones » (cache partagé). Les villes des statistiques
  gardent leur pastille (0 si personne ne correspond). Titre : « {n} intervenants correspondent à vos critères » au
  lieu de « {n} bénévoles au Sénégal ». Limite de 25 pages atteinte : « Chiffres partiels : affinez la recherche pour
  tout compter. »
- **Panneau de ville** : même requête que la liste « À {ville} » (filtres compris), 4 personnes puis « et {n} autres
  personnes », lien vers la liste (`#liste-ville`, focus déplacé sur son titre) ; « Aucun bénévole pour ces
  critères. » ; en « Toutes les zones », « Choisissez une ville sur la carte ou ci-dessous. ».
- **Mobile** : même interaction ; « {n} bénévoles près de vous, à {ville} » (ville de l'école) ou « {n} bénévoles à
  {ville} ».

**Fichiers (commit « carte »)** : `src/pages/school/NetworkMap.tsx`, `NetworkSection.tsx`, `SpeakersPage.tsx`,
`mapCities.ts`, `mapCities.test.ts`, `schoolData.ts` (`countByCity` ; `useCityPeople` supprimé),
`schoolData.test.ts` (nouveau), `SpeakersPage.test.tsx`.

## Ce que F6 livre — « Mon établissement » (W5-E2)

`/ecole/etablissement` (rôle SCHOOL), entrée « Mon établissement » active (icône « établissement » de la maquette) ;
« Retours d'expérience » reste « Bientôt ».

- **Classes** : onglets « Terminale S2 · 10 » (élèves rattachés, `accountsCount`), flèches / Début / Fin, `?classe={id}` ;
  « + Nouvelle classe » ; « Modifier la classe » (PATCH des seuls champs modifiés) ; « Supprimer la classe » avec
  confirmation. Aucune classe : « Vous n'avez pas encore de classe. Créez la première. » et le formulaire ouvert.
  `ClassForm` (`pages/school/classes/`) remplace `NewClassForm` et sert aussi « Demander une rencontre » (F4).
- **Élèves** : résumé « {n} élèves rattachés · effectif déclaré {studentCount} » (classe vide : « Aucun élève rattaché
  pour l'instant. Ajoutez le premier ci-dessous. ») ; ajout prénom + nom (« Indiquez le prénom et le nom de
  l'élève. ») ; « Changer de classe » et « Retirer l'élève » (confirmation « Son accès sera supprimé. ») dans le
  panneau de l'élève choisi.
- **Accès** : l'ajout crée le compte. Adresse `{prénom}.{nom}.{suffixe}@eleve.fondationm.sn` ; suffixe = premier mot
  distinctif du nom de l'établissement (mots génériques retirés), sinon 6 premiers caractères de l'identifiant de
  l'école ; sur `EMAIL_ALREADY_USED` lu dans le corps de la réponse (jamais le statut seul) : `.sor2`, `.sor3`… (20 essais).
  Code d'accès : 8 caractères de l'alphabet de la maquette, `crypto.getRandomValues` avec tirage par rejet
  (`lib/accessCode.ts`), envoyé comme mot de passe temporaire.
- **Fiche d'accès à remettre** (jaune `#E5A60A`, encre 7,50:1) : nom, identifiant sans le domaine, code, note
  `ACCESS_NOTE` (une seule constante, `establishmentText.ts`) : « Remettez cette fiche en main propre. Ce code ne sera
  plus affiché après votre départ de cette page. » ; « Imprimer la fiche » (PC et mobile). Les codes vivent dans
  l'état de la page (pas d'un onglet) : jamais dans l'URL, un stockage, la console ni le cache des requêtes (création
  et nouvelle fiche hors TanStack Query) ; test : rien dans `localStorage` / `sessionStorage`.
- **Statuts** : « Fiche à remettre » (`#FDE7A6`/encre, 13,14:1) pour un code produit pendant la visite ; « Accès créé »
  (`#EDE6D6`/`#4A4A57`) sinon. Bouton de ligne : « Voir la fiche » (mobile « Fiche ») ou « Nouvelle fiche »
  (terracotta/blanc 5,22:1).
- **Nouvelle fiche** : confirmation « L'ancien code ne fonctionnera plus et l'élève sera déconnecté. », puis
  `POST /api/school/students/{id}/password`.
- **« Imprimer les fiches ({n}) »** remplace « Donner l'accès à tous » : toutes les fiches de la classe produites pendant
  la visite, une par page (classe `impression-fiches` sur `<body>`, `@media print` dans `styles/theme.css`).
  Bandeau « Imprimez les fiches avant de quitter cette page : les codes ne seront plus affichés. », `beforeunload`
  et confirmation « Quitter sans imprimer ? » (navigation dans l'application, `useBlocker`) tant qu'une fiche n'est pas
  imprimée ; pas de blocage en fin de session.
- **« Ajouter plusieurs élèves »** : une personne par ligne (point-virgule, tabulation, sinon premier espace) ;
  aperçu « Prénom | Nom » modifiable ; « {r} places restantes » ; envoi refusé au-delà, avec « Modifier la classe » ;
  création une par une ; à la première erreur : « {k} élèves créés. Échec à la ligne {i} ({nom}) : {message}. {m}
  lignes restantes. » et « Reprendre » ; 429 : « Trop de demandes, réessayez dans un instant. »
- **Erreurs** (codes lus dans le corps) : `CLASS_NOT_EMPTY`, `CLASS_HAS_MEETINGS`, `STUDENT_COUNT_TOO_LOW` (« … ({n}) »),
  `CLASS_FULL` (« Cette classe est complète (effectif déclaré {n}). Augmentez l'effectif pour ajouter un élève. » +
  « Modifier la classe ») ; sinon message du serveur ou message générique.
- **« Ce que vos élèves verront »** : 4 puces (PC), paragraphe court (mobile), textes de la maquette.

**Fichiers (commit « établissement »)** : `src/pages/school/establishment/` (`EstablishmentPage.tsx`,
`EstablishmentPage.test.tsx`, `ClassTabs.tsx`, `AddStudentForm.tsx`, `BulkAddForm.tsx`, `bulkParse.ts`,
`bulkParse.test.ts`, `StudentTable.tsx`, `AccessPanel.tsx`, `sheets.ts`, `WhatStudentsSee.tsx`, `establishmentData.ts`,
`establishmentText.ts`), `src/pages/school/classes/` (`ClassForm.tsx`, `classData.ts`), `src/pages/school/NewClassForm.tsx`
(supprimé), `src/pages/school/MeetingRequestPage.tsx`, `src/lib/accessCode.ts`, `src/lib/accessCode.test.ts`,
`src/lib/studentLogin.ts`, `src/lib/studentLogin.test.ts`, `src/lib/useMediaQuery.ts`, `src/auth/roles.ts`,
`src/routes/routes.tsx`, `src/components/layout/AppLayout.tsx`, `icons.tsx`, `PageTitle.tsx` (`mobileSubtitle`,
`kickerTone`), `src/styles/theme.css`. **Fichier partagé avec le commit « carte »** : `src/pages/school/SpeakersPage.test.tsx`
(test de navigation : « Mon établissement » devient un lien).

## Ce que F5.2 livre

**Une page de connexion par persona.** Toutes envoient le même `POST /api/auth/login`, puis lisent `/api/me`.
La redirection suit le rôle réel du compte : un compte qui se connecte sur la page d'une autre persona
arrive quand même dans son espace. Les messages d'erreur ne changent pas. Toutes ces pages sont publiques ;
un utilisateur connecté est renvoyé vers son accueil.

| Route | Maquette | Colonne | Formulaire |
| --- | --- | --- | --- |
| `/connexion` (établissement) | Colonne W1-E1 ; formulaire aux valeurs de W3 | terracotta, « Espace établissement », étapes 1 à 3, contact | onglets « Se connecter » (actif indigo / crème) / « Créer un compte » → `/inscription/ecole` |
| `/connexion/intervenant` | Colonne W2-E1 | orange, « Espace intervenant » | onglets « Se connecter » (actif encre / crème) / « Devenir intervenant » → `/inscription/intervenant` |
| `/connexion/fondation` | W3-connexion | terracotta | « Bon retour parmi nous », « Connectez-vous avec votre adresse de la Fondation. », bouton terracotta |
| `/connexion/donateur` | W4-connexion | vert `#4E6A2C` | « Utilisez l'accès reçu par e-mail de la Fondation M. », bouton vert, « Accès perdu ? Écrivez à donateurs@fondationm.sn. » |
| `/connexion/eleve` | W5-E1-connexion | jaune `#E5A60A`, pastilles des secteurs | « Content de te voir ! », « Identifiant », « Code d'accès ou mot de passe », bouton « Entrer » encre / crème |

- **Fichiers** : `pages/login/LoginForm.tsx` (formulaire commun, mode e-mail ou élève), une page par persona
  (`SchoolLoginPage`, `SpeakerLoginPage`, `FoundationLoginPage`, `DonorLoginPage`, `StudentLoginPage`),
  `PersonaLinks.tsx` ; `components/layout/LoginSplitLayout.tsx` (colonnes W3, W4, W5 ; en-tête mobile à
  bas arrondi 32) ; `pages/register/authColumns.ts` (colonne commune à l'inscription et à la connexion
  école / intervenant). `pages/LoginPage.tsx` est remplacé par `pages/login/SchoolLoginPage.tsx`.
- **Identifiant élève** (`lib/studentLogin.ts`) : sans « @ », le client envoie `{identifiant}@eleve.fondationm.sn` ;
  avec « @ », la saisie part telle quelle. Aucun contrôle de format ; champ vide : « Indique ton identifiant. »
  (tutoiement, comme toute la page).
- **Liens entre les pages** : au bas de `/connexion`, « Vous êtes : Intervenant · Équipe Fondation M · Mécène · Élève » ;
  au bas de `/connexion/intervenant`, même ligne avec « Établissement » au lieu d'« Intervenant » ; sur les pages
  Fondation, donateur et élève, « Vous êtes une école ou un intervenant ? Se connecter ».
- **Retour vers la bonne page** (`auth/lastRole.ts`) : le dernier rôle lu dans `/api/me` est gardé en mémoire vive
  (aucun stockage). Déconnexion, session expirée et accès protégé sans jeton mènent à la connexion de cette
  persona ; sans rôle connu (rechargement complet), à `/connexion`. Après une inscription dont la connexion
  automatique échoue : `/connexion` (école) ou `/connexion/intervenant`.
- **Pays et Zone (ville) en listes fermées** dans les deux inscriptions (`pages/register/PlaceFields.tsx`,
  `lib/places.ts`) : les 9 pays de W1-E1 PC, Sénégal choisi par défaut ; pour le Sénégal, « Zone (ville) » est
  une liste de 16 villes (Dakar, Saint-Louis, Thiès, Kaolack, Ziguinchor, Touba, Louga, Tambacounda, Mbour,
  Diourbel, Fatick, Kaffrine, Kédougou, Kolda, Matam, Sédhiou) ; pour un autre pays, un champ libre. Changer de
  pays vide la ville. Pas d'option « Autre ». Le backend ne change pas ; un ancien compte avec une ville hors liste
  s'affiche tel quel. La carte du réseau garde ses 8 villes positionnées (test : leurs noms sont ceux de
  `SENEGAL_CITIES`) ; les autres villes n'apparaissent que dans les pastilles « Choisir une ville ».
- **Contrastes** : crème sur terracotta en `#FFF0C4` (4,60:1, décision 10) ; « Artisanat » de W5 en encre sur
  orange (5,71:1 ; blanc : 2,82:1). Vert : crème 5,01:1, blanc 6,14:1 ; jaune : encre 7,50:1 ; bouton encre /
  crème 13,14:1. Aucun échec.

## Ce que F5.1 livre

Passe de conformité valeur par valeur (couleurs, tailles, poids, rayons, paddings, hauteurs, textes, ordre,
états) entre `docs/maquette/` et le code, écran par écran.

- **F1 — inscription, attente, connexion** (W1-E1, W2-E1, W2-E7 ; valeurs communes de W3/W4/W5-connexion) :
  1. accroche mobile de l'école « Des professionnels bénévoles rencontrent vos classes. La Fondation M accompagne chaque rencontre. » ;
  2. onglets d'accès en contrôle segmenté (`#F7F3EA`, rayon 16, padding 6 ; onglets rayon 12, 15 px) ;
  3. onglet actif école `#2B337A`/`#FDE7A6` (au lieu de terracotta) ;
  4. onglet intervenant « Devenir intervenant » ;
  5. titre du formulaire Lilita 30 (26 sur mobile) ;
  6. libellé « Type » (au lieu de « Type d'établissement ») ;
  7. libellé « Fonction » (au lieu de « Votre fonction »), placeholder retiré ;
  8. « Zone (ville) » bordure 2 px `#B8492A`, poids 700 ;
  9. case à cocher 20 px, libellé 14 px / 600 `#4A4A57` ;
  10. lien « Lire la charte » retiré des formulaires (absent de la maquette) ;
  11. phrases de bas de formulaire en 13 px / 700 ;
  12. étapes de la colonne en poids 800 ;
  13. ligne « Une question ? contact@fondationm.sn · +221 33 800 00 00 » (13 px / 700, téléphone de la maquette) ;
  14. carte du formulaire rayon 24 sur mobile ;
  15. « Votre métier », « Votre secteur » + aide « Le secteur principal de votre métier. Il aide les écoles à vous trouver. » (12 px / 700 gris) ;
  16. « Structure » et « Pourquoi voulez-vous transmettre ? » avec mention « (facultatif…) » en poids 600 gris ;
  17. aide du mot de passe intervenant en `#3B5221` ;
  18. légendes de groupe interlettrage 0,1em ;
  19. attente : en-tête blanc (logo Lilita 28 terracotta, « {établissement} » / « {nom} · intervenant » 14 px / 700, « Se déconnecter ») ;
  20. pastille « Compte en attente » (intervenant « Compte en attente de validation »), 13 px / 900 ;
  21. titre intervenant « Merci {Prénom}, les jeunes vont avoir de la chance » ;
  22. textes d'introduction PC et mobile de la maquette (sans promesse d'e-mail) ;
  23. frise : ronds 32 px (28 mobile), terminé vert coché, en cours crème bordure 4 px jaune point terracotta, à venir bordure 3 px `#C9BFA8`, traits 4 px ; horizontale PC, verticale mobile ; `aria-current="step"` ;
  24. détails « Terminé · 12 nov, 16h42 » (`#3B5221`), « En cours par la Fondation M » (`#8A5F00`), « À venir · choisissez un intervenant » / « À venir · publiez vos disponibilités » ;
  25. étape 4 intervenant « Vos créneaux » ;
  26. bloc « Votre demande » / « Votre profil » (rayon 24, padding 28, titre Lilita 22 majuscules ; « Établissement (lycée) », « Pays · zone », « Référent », « Contact » ; profil intervenant avec compétences en pastilles) ;
  27. bloc « En attendant » `#2B337A` (école) / `#1B1F3B` (intervenant), textes PC et mobile de la maquette, « Lire la charte des rencontres » (inactif) ;
  28. page « refusé » dans la même carte (rayon 28, pastille rouge) ;
  29. connexion : phrase de bas 13 px / 700.
  Le champ « Votre secteur » était déjà une liste déroulante obligatoire (valeurs exactes de l'énumération,
  libellés français centralisés dans `lib/referenceData.ts`, réutilisés par l'annuaire) : vérifié, inchangé.
- **F2 — comptes à valider** (W3-comptes) :
  1. texte d'aide sur `#DCE3EF` rayon 14, version mobile « Ce n'est pas une sélection : vérifiez l'identité, sans critère de qualité. » ;
  2. ligne de liste « ville · type » / « zone · 2 compétences » ;
  3. pastille de liste 11 px ;
  4. onglets 44 px, 14 px / 900 ;
  5. carte de détail rayon 24, padding 24 (22 / 18 mobile), sans ombre ;
  6. en-tête « {type} · demande envoyée le … » 13 px / 700 ; mobile « Envoyée le … » ;
  7. avatar 64 px rayon 20 (54 / 16 mobile) ;
  8. nom Lilita 28 (23 mobile) ;
  9. sous-titre « Lycée · Ville, Pays » / « Métier · Structure » 15 px / 800 ;
  10. faits dans des cases `#F7F3EA` rayon 14 (libellé 11 px / 900, valeur 15 px / 900) ;
  11. libellés « Type », « Fonction », « Zone » ;
  12. « Validé le / Refusé le » et « Délai » pour les comptes traités (calculés depuis `createdAt` et `decidedAt`) ;
  13. compétences `#1B1F3B`/`#FDE7A6` ;
  14. citation sur `#FDE7A6` entre « », puis « Pourquoi il ou elle veut transmettre » 12 px / 900 ;
  15. « Valider le compte » 54 px Lilita 19 ; « Refuser » bordure 2 px encre ;
  16. formulaire de refus dans un bloc `#F7F3EA` rayon 14, « Motif du refus » + « (transmis à la personne) », boutons 48 px ;
  17. résultat validé `#E8EEDF`/`#3B5221` : école « L'établissement accède maintenant à son tableau de bord et peut demander des rencontres. », intervenant « {Prénom} peut maintenant publier ses créneaux. » ;
  18. résultat refusé `#FBE3E3`/`#8E1518`, « Aucun motif transmis. » ;
  19. retour mobile en icône (« Retour à la liste ») + type du compte.
- **F3 — mon agenda** (W2-E8) :
  1. cellules 108 px rayon 12, bordure 1 px `#EDE6D6`, jour passé `#F1EBDD`, hors mois transparent ;
  2. aujourd'hui bordure 2 px et rond 26 px `#B8492A` ;
  3. pastilles « 10h00 · Libre », « 10h00 · 2 demandes », « 10h00 · Attente FM », « 10h00 · {ville} », « {ville} · annulée / refusée » (38 px, rayon 8, 12 px / 800, contour 3 px de sélection) ;
  4. « + Créneau » pointillé `#C9BFA8`, texte `#3B5221` 12 px / 900 (sélectionné `#E8EEDF`) ;
  5. légende 12 px / 800 gris, pastilles 14 px ;
  6. calendrier dans une carte blanche rayon 24, padding 20 ;
  7. mois précédent / suivant en boutons icône 44 px rayon 12 bordure `#E6DECB` ;
  8. bandeau des demandes : carte `#1B1F3B`, chiffre Lilita 30 `#FDE7A6`, « demandes d'écoles attendent votre réponse », « Répondre » (mobile « demandes à traiter ») ;
  9. heures affichées « 8h00 » ;
  10. format « En classe ou en ligne » (au lieu de « Les deux ») ;
  11. titre « Publier un créneau ce jour-là » Lilita 23, date dans l'en-tête du panneau ;
  12. message de succès sur `#E8EEDF`/`#3B5221` 14 px / 800 ;
  13. panneau blanc rayon 24, bordure 2 px de l'état, en-tête date + pastille (« Jour libre » pointillé vert) ;
  14. « Créneau libre · 10h00 – 11h30 » + format 14 px / 700 ; « Retirer ce créneau » 46 px rayon 14 ;
  15. créneau demandé : « 2 écoles demandent ce créneau » / « Une école demande ce créneau » / « Vous avez accepté, la Fondation M doit valider », demandes en cases `#F7F3EA` (pastille À traiter / Acceptée), note `#7A4100` ;
  16. rencontre : titre Lilita 23, « classe · élèves », Heure / Lieu, clôture et motif en bloc `#F7F3EA`, mot de l'école entre « » ;
  17. mobile : calendrier compact (jours 48 px, pastilles 9 px, jour libre à venir → publication), légende et « Touchez un jour libre pour publier un créneau. » ;
  18. mobile : panneau sous le calendrier (plus de liste des jours ni de vue plein écran).
- **F3 — demandes reçues** (W2-E9) :
  1. onglets tous comptés (40 px, 13 px / 900) ;
  2. cartes de liste rayon 18, bordure 2 px (sélection encre) ;
  3. créneau « Mar 24 nov · 10h00 » 12 px / 900 majuscules terracotta ;
  4. école Lilita 19, ligne 13 px / 700 ;
  5. « 2 demandes sur ce créneau » 12 px / 900 `#7A4100` ;
  6. pastille 11 px ;
  7. « Demande envoyée le 12 novembre » (sans l'année), mobile « Envoyée le … » ;
  8. école Lilita 28 (25 mobile), ville seule 14 px / 800 ;
  9. « Dans votre zone » `#DCE3EF`/`#2B337A` ;
  10. faits en cases `#F7F3EA` rayon 14, « Élèves » « 32 élèves » ;
  11. mot de l'école sur `#FDE7A6` entre « » ;
  12. créneau partagé : bordure 2 px `#EF7A0A` sur `#FDEBD3` (textes PC et mobile) ;
  13. « Accepter » 54 px Lilita 19, « Refuser » 54 px bordure encre ;
  14. refus : « Un mot pour expliquer ? » + « (transmis par la Fondation M) », placeholder de la maquette ;
  15. résultats « Merci, votre accord est enregistré », « Rencontre confirmée », « Vous avez refusé cette demande » + « Votre mot : « … » », « Refusée automatiquement · créneau pris », lien « Voir dans mon agenda » ;
  16. mobile : retour en icône (« Retour à la liste ») + « Demande de {école} ».
- **F4 — intervenants disponibles** (W1-E3) :
  1. recherche en boîte 48 px, rayon 14, bordure `#E6DECB`, loupe, à droite de l'en-tête (largeur 320) ; bouton « Rechercher » masqué (Entrée) ;
  2. filtres dans une carte blanche rayon 20, padding 18 ; libellés 12 px / 900 majuscules gris ;
  3. select Zone bordure 2 px `#2B337A` poids 800, Format poids 700, 44 px ;
  4. pastilles de secteur 40 px, 13 px ; active `#1B1F3B`/blanc poids 900 ;
  5. section carte rayon 24 ; partie carte sur `#DCE3EF`, padding 22 ;
  6. titre « Le réseau près de chez vous » Lilita 24 majuscules (mobile « Le réseau » 19) ;
  7. « {n} bénévoles au Sénégal » 14 px / 800 `#2B337A` ;
  8. libellé de la carte « Carte du Sénégal : 23 intervenants à Dakar, 7 à Thiès, … » ;
  9. panneau de ville : ville Lilita 28, ligne 14 px / 700, singulier « 1 bénévole prêt… », avatars 40 px rayon 12, « Choisir une ville » 12 px / 900, pastilles 36 px ;
  10. titres de section Lilita 24 majuscules + « · {n} intervenants » 15 px / 800 gris ;
  11. cartes rayon 22, padding 18 ; avatar 52 px rayon 16 ;
  12. secteur 11 px / 900 majuscules, nom Lilita 20, métier 13 px / 700, compétences 12 px / 800 ;
  13. « Prochain créneau » 12 px / 900 + créneau en pastille `#FDE7A6` rayon 10 ;
  14. bouton Lilita 17, 46 px, rayon 14 (« Demander » sur mobile) ;
  15. mobile : pastilles-filtres 40 px (zone `#2B337A`/`#FDE7A6`) ;
  16. mobile : bloc « Le réseau » `#DCE3EF` rayon 20 avec 4 avatars 32 px et « {n} bénévoles près de vous, à {ville} » ;
  17. mobile : « Autres zones » en lignes compactes avec bouton icône « Demander une rencontre avec {nom} ».
- **F4 — demander une rencontre** (W1-E4) :
  1. « Vous invitez » sur carte `#4E6A2C` rayon 24, avatar 72 px rayon 22 `#FDE7A6`/`#4E6A2C` ;
  2. « {Nom}, {métier} à {ville} » Lilita 26 (mobile : nom Lilita 21 + « Métier · Ville ») ;
  3. citation entre « », lien « Changer d'intervenant » crème ;
  4. étapes en cartes blanches rayon 22, padding 22 (sans carte sur mobile), légende Lilita 21 ;
  5. créneaux : radio visible 20 px, jour 12 px / 900 majuscules, date Lilita 22, heure 14 px / 800, bordure 3 px ;
  6. classes : ligne 56 px rayon 14, radio visible ;
  7. étape 4 sur `#FDE7A6` bordure 2 px `#E5A60A` ;
  8. récapitulatif « Intervenant : {Nom} · {métier} », « Lieu : En classe · {lieu} » ;
  9. « Un mot pour {Prénom} » + « (facultatif) », placeholder de la maquette ;
  10. pied : texte gris 14 px / 600, « Envoyer la demande » 60 px rayon 18 Lilita 22, « Annuler » en simple lien.
- **F5 — mes rencontres** (W1-E5, revérifié) :
  1. détail mobile : date en gras puis « classe · lieu » en gris, sans libellés visibles ;
  2. message mobile en ligne « **Titre.** texte ».

## Ce que F5 livre

- **Socle commun (maquette, toutes les personas)** :
  - barre latérale : logo Lilita 30, sous-titre 12 px majuscules, liens 44 px rayon 12 en 15 px (inactif
    poids 800, actif poids 900), pastilles 24 px, carte utilisateur rayon 16 avec avatar 44 px rayon 14 ;
    lien sobre « Se déconnecter » (14 px, poids 800) sous la carte ;
  - navigation basse mobile **blanche** (bordure haute `#E6DECB`, actif `#B8492A` poids 900, inactif
    `#4A4A57` poids 800, 11 px ; Fondation 10 px et 5 entrées), libellés courts, sans « Déconnexion » ;
  - plus d'en-tête mobile commun : chaque page a son en-tête (`components/layout/PageTitle.tsx`) ; sur
    mobile, l'avatar (44 px, rayon 14) ouvre un menu « Se déconnecter » (`components/layout/UserMenu.tsx`).
- **`/ecole/rencontres`** (« Mes rencontres », lecture seule), `?mois=AAAA-MM` et `?rencontre={id}` :
  - en-tête « Mon planning » / « Mes rencontres » et « Nouvelle demande » (bouton « + » sur mobile) ;
  - bandeau « Dans {n} jours · {Nom}, {métier}, rencontre vos {classe} {date} à {heure}. » + « Voir le
    détail » (PC) ; bandeau « Votre rencontre avec {intervenant} est terminée. » si un retour est à rédiger,
    « Partager mon retour » affiché « Bientôt » ;
  - calendrier PC (tableau, cellules 104 px, jours passés `#F1EBDD`, aujourd'hui bordure et rond
    `#B8492A`, une pastille-bouton « 10h00 · Awa » par rencontre, contour 3 px de sélection, légende) et
    calendrier compact mobile (un bouton par jour qui a des rencontres, pastille de statut, nombre s'il y
    en a plusieurs) ;
  - détail (`aria-live`) : à venir / passée, statut, intervenant et métier, date, classe, lieu, cases
    « Intervenant » et « Fondation M », message selon le statut, état du retour d'expérience, action ;
  - listes « À venir » et « Passées » (repliable sur PC).
- **Navigation école** : « Mes rencontres » active, pastille = rencontres PENDING ou CONFIRMED à venir.
- **Bandeau de refus de l'annuaire (F4)** : « Voir la demande » mène à la rencontre, sur le mois de son créneau.

## Ce que F4 livre

- **Thèmes de barre latérale par persona** (`components/layout/roleTheme.ts`, une seule table) appliqués
  à toutes les personas, F2 et F3 compris ; navigation basse de la même couleur que la barre latérale.
- **Navigation école** (sous-titre « Espace établissement ») : « Intervenants », « Mes rencontres »,
  « Retours d'expérience », « Mon établissement » (« Bientôt », sans page). Carte utilisateur : initiales et
  nom de l'établissement, « Établissement · {ville} ». Navigation basse : 5 entrées, pas de « Plus ».
- **`/ecole`** redirige vers **`/ecole/intervenants`** ; `/ecole/intervenants` et
  `/ecole/intervenants/{id}/demande` sont réservées au rôle SCHOOL.
- **`/ecole/intervenants`** (« Intervenants disponibles ») :
  - recherche (`q`), filtres « Zone » (select), « Secteur » (pastilles `aria-pressed`), « Format »
    (select), dans l'URL : `?zone=ma-zone|toutes|{ville}&secteur={SECTOR}&format=IN_PERSON|ONLINE&q=` ;
    sur téléphone, boutons-filtres qui ouvrent une feuille (Modal) ;
  - bandeau `role="status"` du dernier refus par un intervenant (14 jours), « Voir la demande » « Bientôt » ;
  - « Le réseau près de chez vous » : carte SVG de la maquette (cercles par ville, ville choisie en
    terracotta avec anneau), « {n} bénévoles au Sénégal », légende, panneau de la ville (jusqu'à
    4 personnes, « et {n} autres personnes »), pastilles « Choisir une ville » (villes hors carte comprises) ;
  - sections « À {ville} · {n} intervenants » puis « Autres zones · disponibles en ligne » ; cartes :
    avatar et libellé aux couleurs du secteur, nom, métier, 3 compétences, « Prochain créneau · Lun 30 nov ·
    9h30 », « {n} créneaux libres », « Demander une rencontre ».
- **`/ecole/intervenants/{id}/demande`** (« Demander une rencontre ») : fil d'Ariane (PC) ou « Retour aux
  intervenants » (téléphone), carte « Vous invitez » (citation = `motivation`), 4 blocs numérotés
  (« Quand ? », « Pour quelle classe ? » avec « Ajouter une classe », « Présentez vos élèves » avec le
  format, « Vérifiez votre demande » mis à jour en direct), « Envoyer la demande » / « Annuler »,
  écran « Demande envoyée ».

## Ce que F3 livre

- **Navigation intervenant** (sous-titre « Espace intervenant ») : « Mon agenda », « Demandes reçues »
  (pastille : demandes PENDING avec `myDecision` PENDING), « Mon impact » (« Bientôt », sans page). Carte
  utilisateur : deux initiales de `fullName`, « métier · ville » (e-mail à défaut). Navigation basse :
  4 entrées (« Mon impact » affichée désactivée, pas de « Plus » : la règle des 5 entrées n'est pas dépassée).
- **`/intervenant`** redirige vers **`/intervenant/agenda`** ; `/intervenant/agenda` et `/intervenant/demandes`
  sont réservées au rôle SPEAKER (gardes existantes).
- **Données** : `GET /api/speaker/slots?includePast=false` et `GET /api/speaker/meetings` (sans filtre),
  toutes les pages, une seule fois (`size=100` demandé ; la pagination suit le `totalPages` renvoyé si le
  serveur plafonne la taille ; 25 pages au plus, avertissement au-delà). L'agenda, le badge et les onglets
  partagent ces données ; elles sont rechargées (invalidation de `['speaker']`) après chaque action.
- **`/intervenant/agenda`** :
  - en-tête « Bonjour {prénom} », « Mon agenda » ; bandeau « {n} demandes d'écoles attendent votre
    réponse » avec « Répondre » (si n > 0) ;
  - PC / tablette (≥ 768 px) : calendrier mensuel (tableau, semaine du lundi, « Mois précédent / suivant »,
    `?mois=AAAA-MM`), un bouton par élément (heure + état en texte, libellé ARIA complet), « + Créneau »
    sur les jours à venir, légende ; panneau de détail à droite (≥ 1024 px) ;
  - téléphone : liste des éléments à venir groupés par jour, bouton « Publier un créneau » (le jour se
    choisit dans le formulaire), détail en plein écran avec « Retour » ;
  - panneau : jour (éléments du jour et formulaire si le jour est à venir), formulaire « Publier un
    créneau » (« De » / « À » au pas de 15 min, format « En classe / En ligne / Les deux »), créneau libre
    (« Retirer ce créneau » avec confirmation dans un Modal), créneau demandé (demandes, ma réponse, lien
    « Répondre »), rencontre (établissement, classe, horaire, format, lieu, mot de l'école, clôture et motif).
- **`/intervenant/demandes`** : onglets « À traiter · n », « Acceptées », « Refusées ou annulées »,
  « Toutes » (filtrés côté client, 20 par page, « Précédent / Suivant ») ; liste (créneau court, statut,
  établissement, « classe · n élèves · ville », « n demandes sur ce créneau ») et détail (date de la
  demande, « Dans votre zone », créneau, format souhaité, lieu, classe, nombre d'élèves, mot de l'école,
  avertissement « créneau partagé ») ; « Accepter » / « Refuser » (motif obligatoire) ; bloc de résultat ;
  mention de confidentialité. URL : `?onglet=a-traiter|acceptees|refusees|toutes`, `page=`, `demande={id}`.

## Ce que F2 livre

- **Navigation Fondation** (barre latérale PC, sous-titre « Pilotage du programme ») : « Tableau de bord »,
  « Comptes à valider » (pastille du nombre de comptes en attente, écoles + intervenants), « Demandes de
  rencontre », « Rencontres », « Retours d'expérience », « Requêtes donateurs ». Seule « Comptes à valider »
  est un lien ; les autres sont affichées avec « Bientôt », sans page. En bas : carte « Fondation M »
  (initiale « F ») avec l'e-mail du compte, puis « Se déconnecter ». Sur téléphone, navigation basse :
  « Comptes à valider », « Plus » (les 5 entrées « Bientôt ») et « Déconnexion ».
- **`/fondation`** redirige vers **`/fondation/comptes`**, réservée au rôle FOUNDATION par les gardes
  existantes (un autre rôle est renvoyé vers son accueil).
- **`/fondation/comptes`** → `GET /api/foundation/accounts?role=&status=&page=&size=20` :
  - onglets ARIA « Écoles · n », « Intervenants · n » (comptes PENDING) et « Déjà traités » ; texte d'aide
    sur l'onglet Intervenants ;
  - « Déjà traités » : deux groupes de pastilles envoyés au serveur, « Écoles / Intervenants » et
    « Validés / Refusés » (par défaut Écoles + Validés) ;
  - liste (pastille d'initiales indigo ou orange, nom, ligne de contexte, badge de statut) et détail
    (type · date de la demande, faits renseignés, compétences, motivation, actions ou bloc de résultat) ;
  - pagination « Précédent / Suivant » avec « Page x sur y » ;
  - URL : `?onglet=ecoles|intervenants|traites`, `type=ecoles|intervenants`, `decision=valides|refuses`,
    `page=` (à partir de 1), `compte={id}`. Sur téléphone, `compte` ouvre le détail en plein écran avec
    « Retour » ; le retour du téléphone le referme. Un compte absent de la page chargée → la liste.
- **Valider** → `POST /api/foundation/accounts/{id}/validate` (sans corps ni confirmation, bouton en
  chargement). **Refuser** → `POST /api/foundation/accounts/{id}/reject` avec `{ reason }` (motif obligatoire).
- Après une action réussie : bloc « Compte validé » / « Compte refusé » (avec « Décision du {date} »),
  sélection du compte suivant, cache `['foundation','accounts']` invalidé (listes, compteurs et badge
  rechargés depuis le serveur).

## Ce que F1 livre

- **`/inscription`** : choix du type de compte (deux cartes : établissement en terracotta, intervenant
  en orange), lien « Déjà un compte ? Se connecter ». Le lien « Pas encore de compte ? » de la
  connexion y mène.
- **`/inscription/ecole`** → `POST /api/auth/register/school` et **`/inscription/intervenant`** →
  `POST /api/auth/register/speaker` : deux colonnes sur PC (colonne de la couleur du rôle avec 3 étapes),
  bandeau sur téléphone, onglets « Se connecter » / « Créer un compte », groupes de champs, suggestions
  (datalist) pour le pays et la ville, charte obligatoire, compétences en pastilles à bascule avec ajout libre.
- **Après inscription (201)** : connexion automatique (`POST /api/auth/login` avec les mêmes identifiants),
  `GET /api/me`, puis `/compte-en-attente`. Si la connexion automatique échoue : `/connexion` avec
  « Compte créé. Connectez-vous pour suivre votre demande. »
- **`/compte-en-attente`** (PENDING seulement) : en-tête blanc (logo, nom, « Se déconnecter »), pastille
  « Compte en attente », « Merci {nom}, votre demande est bien arrivée », frise en 4 étapes avec la date
  de `createdAt`, récapitulatif tiré de `/api/me`, bloc « En attendant », bouton « Actualiser mon statut »
  (relit `/api/me` ; redirection vers l'accueil si le compte est validé).
- **`/compte-refuse`** (REJECTED seulement) : pastille « Demande refusée », motif `rejectionReason` dans un
  bloc « Motif indiqué par la Fondation M », adresse de contact, « Se déconnecter ».
- **`/mot-de-passe-obligatoire`** (`mustChangePassword` seulement) : mot de passe actuel, nouveau,
  confirmation (vérifiée côté client) → `POST /api/me/password` ; le nouveau jeton remplace l'ancien,
  `/api/me` est relu, puis redirection vers l'accueil du rôle.
- Aucun texte ne promet d'e-mail : le backend n'en envoie pas.

## Ce que F0 livre

- **Connexion** (`/connexion`) : e-mail + mot de passe, validation Zod, erreurs du serveur sous les
  champs, messages dédiés (identifiants invalides, trop de tentatives, serveur injoignable, délai dépassé).
- **Aiguillage après connexion** selon `GET /api/me` : PENDING → `/compte-en-attente`,
  REJECTED → `/compte-refuse` (avec `rejectionReason`), `mustChangePassword` → `/mot-de-passe-obligatoire`
  (page provisoire), sinon l'accueil du rôle : `/ecole`, `/intervenant`, `/fondation`, `/donateur`, `/eleve`.
- **Gardes** : sans jeton → connexion ; mauvais rôle → accueil de son rôle ; statut ou mot de passe à
  changer → page correspondante.
- **Session** : déconnexion (jeton + cache TanStack Query) ; 401 → déconnexion automatique et
  « Session expirée », sauf sur `POST /api/auth/login`.
- **403 `PASSWORD_CHANGE_REQUIRED` / `ACCOUNT_NOT_VALIDATED`** sur n'importe quel appel : relecture de
  `/api/me` puis redirection vers la page adaptée.
- **Réveil du serveur** : bandeau après 5 s, abandon à 90 s avec « Réessayer ».
- **Composants** : Button, Input, PasswordInput, Select, Textarea, FormField, Card, Badge, Alert, Spinner,
  EmptyState, ErrorState, PageHeader, Modal ; mise en page avec barre latérale (≥ 1024 px) et navigation
  basse (mobile).
- **Jetons de design** : `fondationm-web/src/styles/theme.css`, extraits de la maquette « Marché »
  (voir décision 10).
- **Connexion au design de la maquette** : deux colonnes sur PC (colonne terracotta + carte blanche),
  une colonne sur téléphone (< 768 px) avec bandeau terracotta et carte qui le chevauche.

## Décisions prises

1. **Pas de proxy Vite** : appel direct de `VITE_API_URL`. Port 5173 imposé (seule origine autorisée
   par le CORS du backend).
2. **Types de l'API** générés depuis `openapi.json` (racine du dépôt) vers `src/api/schema.d.ts`, versionné.
3. **openapi-typescript via `npx`** (écart avec l'accord initial `--legacy-peer-deps`) : TypeScript 7
   n'expose plus l'API JavaScript du compilateur. Vérifié : avec `--legacy-peer-deps`, la génération
   plante (`createKeywordTypeNode` indéfini) ; les `overrides` npm ne lèvent pas le conflit de
   peer-dependency ; aucune version d'openapi-typescript n'accepte TypeScript 7. Le script exécute
   `openapi-typescript@7.13.0` avec `typescript@5.9.3` dans un environnement `npx` isolé (versions épinglées,
   rien dans `package.json`).
4. **Erreurs** : normalisation défensive dans `api/errors.ts`. Corps absent → code déduit du statut ;
   échec de `fetch` sans réponse → `NETWORK_ERROR` ; délai dépassé → `TIMEOUT` ; tout 429 → `RATE_LIMITED` ;
   toute autre exception → `UNEXPECTED_ERROR`. Messages
   français pour les codes connus ; pour un code inconnu, le message du serveur est affiché tel quel.
5. **Pas de nouvelle tentative automatique** (TanStack Query `retry: false`) : le délai de 90 s couvre le
   réveil du serveur, et l'utilisateur garde la main avec « Réessayer ».
6. **Nom affiché** : `schoolName` (SCHOOL), `fullName` (SPEAKER), `firstName lastName` (STUDENT),
   `name` (DONOR) ; e-mail à défaut (FOUNDATION a `profile: null`).
7. **Lint** : oxlint conservé, catégories `correctness` et `suspicious` en erreur, `any`, `console` et
   assertions non nulles interdits, règles React, import et jsx-a11y ; `--deny-warnings`.
   `react-in-jsx-scope` (obsolète avec le runtime JSX automatique) et `prefer-tag-over-role` sont désactivées.
8. **Tests** : `fetch` simulé par `vi.stubGlobal` (pas de MSW), aucun appel réseau réel. Les jetons et
   mots de passe des tests sont des valeurs factices explicites.
9. **Dépendances ajoutées au-delà de la liste B2, avec accord** : `jsdom`, `@testing-library/jest-dom`,
   `@testing-library/user-event`, `@hookform/resolvers`.
10. **Design : tokens extraits de la maquette « Marché »** (couleurs, rayons, polices), centralisés dans
    `src/styles/theme.css`.
    - Couleurs : fond `#F7F3EA`, texte `#1B1F3B`, texte secondaire `#4A4A57`, bordure `#E6DECB`,
      terracotta `#B8492A` / `#8F3720`, indigo `#2B337A`, crème-jaune `#FDE7A6`, jaune `#E5A60A`,
      vert `#4E6A2C`, rouge `#B81C1F`, orange `#EF7A0A`, blanc `#FFFFFF`.
    - Rayons : champs 12 px, boutons 16 px, blocs internes 20 px, cartes 28 px, pastilles 999 px.
    - Polices : Lilita One (titres, chiffres clés, gros boutons), Nunito 400 à 900 (reste).
    - Contrastes vérifiés (texte ≥ 4,5:1). Un seul couple échoue : crème-jaune sur terracotta (4,26:1).
      Le texte crème posé sur terracotta utilise donc `cream-soft` `#FFF0C4` (4,60:1) ; la crème
      d'origine reste utilisée sur indigo (9,24:1) et sur terracotta foncé (6,27:1).
    - Teintes claires dérivées pour les fonds d'alerte (texte ≥ 5,2:1) : `#FBE4DC`, `#E3E5F5`,
      `#E8EFDC`, `#FBE3E3`.
    - La bordure des champs `#E6DECB` sur blanc (1,34:1) suit la maquette ; au focus, bordure
      terracotta et anneau.
    - F1 : texte `#1B1F3B` sur orange (5,71:1 ; le blanc échouerait à 2,82:1), crème-jaune sur `#1B1F3B`
      (13,14:1), légendes terracotta sur blanc (5,22:1).
11. **Inscription sans jeton** : le contrat renvoie un `MeResponse` (201), pas de jeton ; la connexion
    automatique passe donc par `POST /api/auth/login`.
12. **Champs obligatoires côté client, plus stricts que le contrat (volontaire)** : ils servent à la
    validation par la Fondation et au filtrage de l'annuaire.
    - Établissement : nom, type, pays, ville, fonction du référent, e-mail, téléphone, mot de passe, charte.
      Le contrat n'exige que `email`, `password`, `schoolName`, `city`, `country`.
    - Intervenant : nom, métier, secteur, pays, ville, au moins une compétence (20 max, 100 caractères
      chacune), e-mail, téléphone, mot de passe, charte. Facultatifs : structure et motivation (non
      envoyés s'ils sont vides). Le contrat exige `email`, `password`, `fullName`, `city`, `country`, `skills`.
    - Téléphone : motif du contrat `[0-9 +().\-]{6,30}`.
13. **Charte** : case obligatoire côté client ; `charterAccepted: true` toujours envoyé (le contrat
    ne l'exige pas).
14. **Mot de passe** : règles du contrat, 8 à 72 caractères, sans exigence de chiffre. Aide affichée :
    « 8 caractères minimum ». Au changement, le nouveau doit différer de l'actuel (vérifié aussi côté client).
15. **Compétences** envoyées dans la requête d'inscription (`skills`) ; `PUT /api/speaker/profile/skills`
    n'est pas appelé.
16. **Erreurs du serveur dans les formulaires** (`lib/serverFieldErrors.ts`) : chaque `fieldErrors` va sous
    son champ (le premier reçoit le focus). Sans `fieldErrors`, un 409 ou un code contenant « EMAIL » va sous
    le champ e-mail. Sinon, alerte au-dessus du bouton.
17. **Gardes** : `/inscription/*` publiques (utilisateur connecté → son accueil) ; `/compte-en-attente`,
    `/compte-refuse` et `/mot-de-passe-obligatoire` n'acceptent que le statut correspondant. Priorité
    inchangée : PENDING / REJECTED avant `mustChangePassword`.
18. **Build** : le bundle dépassait 500 kB ; les dépendances sont séparées en deux chunks (`react`,
    `vendor`) via `build.rolldownOptions.output.codeSplitting` dans `vite.config.ts`.
19. **Lecture défensive partagée** : `api/wire.ts` (null, absent ou type inattendu → absent) et
    `lib/profiles.ts` (profils école / intervenant) servent à `/api/me` et à `AccountResponse`. Un compte
    sans `id`, sans statut ou d'un rôle autre que SCHOOL / SPEAKER est ignoré dans la liste.
20. **Compteurs** : « Écoles · n », « Intervenants · n » et le badge de la navigation viennent du
    `totalElements` de la première page PENDING de chaque rôle (requêtes partagées avec la liste).
21. **Motif de refus** obligatoire côté client : 1 à 1000 caractères après retrait des espaces (le motif
    envoyé est le texte sans espaces de début et de fin). Erreur `fieldErrors` du serveur sous le champ.
22. **Compte déjà traité** : tout 409 sur la validation ou le refus affiche « Ce compte a déjà été traité »
    (le message du serveur n'est pas repris) et recharge les listes.
23. **Après une action** : le bloc de résultat du compte traité s'affiche en tête du détail, et la sélection
    passe au compte suivant de la page (ou au précédent s'il était le dernier). Si la page courante dépasse
    la dernière page après rechargement, retour automatique à la dernière page existante.
24. **Pas de `GET` d'un compte seul dans le contrat** : le détail vient de la page de liste chargée.
25. **Tests** : délai des attentes asynchrones de Testing Library porté à 4 s et délai par test à 15 s
    (`src/test/setup.ts`, `vite.config.ts`) : sous charge, la suite complète en parallèle dépassait
    ponctuellement 1 s au premier rendu d'un fichier.
26. **Dates et fuseau** : affichage dans le fuseau du navigateur (`lib/dateTime.ts`, « Mardi 24 novembre,
    10h00 – 11h30 ») ; les créneaux sont envoyés avec le décalage du navigateur
    (`2026-11-25T10:00:00+01:00`). Les tests fixent `TZ=Africa/Lagos` (UTC+1, sans heure d'été) et la date
    du jour (`vi.setSystemTime`).
27. **Statuts de l'agenda** : un élément par créneau, rencontres rattachées par `slot.id`. Priorité :
    Confirmé (une rencontre CONFIRMED) > Réalisé (COMPLETED) > Demandé (au moins une PENDING) > Libre
    (créneau AVAILABLE) > Annulé ou refusé (seulement des rencontres REFUSED / CANCELLED). Un créneau libre
    dont des demandes ont été refusées reste « Libre ». Chaque état a une couleur et un libellé texte.
28. **Créneau côté client** : jour à venir, début à venir, fin après le début, durée de 15 min à 8 h, dans
    la journée (débuts de 00:00 à 23:30, fins de 00:15 à 23:45, pas de 15 min). Les listes d'heures ne sont
    pas filtrées selon le début : la règle de durée est signalée sous « À ».
29. **Onglets des demandes** : « À traiter » = PENDING + `myDecision` PENDING ; « Acceptées » = PENDING +
    `myDecision` VALIDATED, CONFIRMED, COMPLETED ; « Refusées ou annulées » = REFUSED, CANCELLED ;
    « Toutes ». Tri par date du créneau.
30. **Motif du refus d'une demande** : obligatoire, 1 à 500 caractères après retrait des espaces (« Un mot
    pour expliquer ? » avec astérisque). Formulaire de motif commun avec le refus de compte (F2) :
    `components/ui/ReasonForm.tsx`.
31. **« Dans votre zone »** : même ville ET même pays que l'intervenant (`/api/me`), sans tenir compte des
    majuscules ni des accents.
32. **Erreurs** : `SLOT_OVERLAP` → « Ce créneau chevauche un de vos créneaux existants. » sous le formulaire ;
    `SLOT_HAS_PENDING_MEETINGS` / `SLOT_NOT_AVAILABLE` → message dédié dans le panneau ; sur une demande,
    `SLOT_PASSED` → « Ce créneau est déjà passé. », tout autre 409 → « Cette demande a déjà été traitée. »,
    avec rechargement ; `fieldErrors` sous le champ (`startAt` / `endAt` → « De » / « À », `reason`).
33. **Invite « Partager mon retour »** omise : l'information demanderait un appel supplémentaire
    (`/api/speaker/feedbacks/awaiting`).
34. **Navigation** : les compteurs sont fournis par `nav/badges.ts` (la mise en page n'importe plus de
    page). Regroupement sous « Plus » seulement si la navigation basse dépasse 5 entrées (Fondation).
35. **Tests** : `<dialog>` (`showModal` / `close`) simulé dans `src/test/setup.ts`, jsdom ne l'implémentant pas.
36. **Thèmes par persona** (`components/layout/roleTheme.ts`) : barre latérale, navigation basse, lien
    actif, pastille de compteur, carte utilisateur et avatar. Contrastes vérifiés (texte ≥ 4,5:1) :
    - École : crème sur indigo 9,24 ; actif blanc sur terracotta 5,22 ; pastille encre sur orange 5,71 ;
      carte crème / blanc sur encre 13,14 / 16,08 ; avatar indigo sur crème 9,24.
    - Intervenant : encre sur orange 5,71 ; actif crème sur encre 13,14 ; pastille encre sur blanc 16,08.
    - Fondation : blanc sur terracotta 5,22 ; actif 13,14 ; pastille encre sur crème 13,14 ; carte blanc /
      crème sur `#8F3720` 7,68 / 6,27 ; **avatar terracotta `#B8492A` sur crème `#FDE7A6` : 4,26 (échec,
      couleur conservée, voir point ouvert 16)**.
    - Donateur : blanc sur vert 6,14 ; carte blanc / crème sur `#3B5221` 8,70 / 7,11 ; avatar vert sur crème 5,01.
    - Élève : encre sur jaune 7,50 ; actif 13,14 ; carte 13,14.
    Les entrées « Bientôt » gardent la couleur du texte (plus d'opacité réduite, qui faisait chuter le contraste).
37. **Couleurs par secteur** (`pages/school/sectorStyle.ts`) : contrastes tous ≥ 4,5:1 (avatars 5,01 à
    9,24 ; libellés sur blanc 5,65 à 11,31 et sur `#F7F3EA` ≥ 5,10). Les 5 secteurs sans couleur dans la
    maquette (BTP et industrie, Commerce, Éducation, Arts et médias, Autre) : avatar encre / crème, libellé encre.
38. **Zones de l'annuaire** (mis à jour en F6.1) : « ma zone » = une requête, `city` + `country` de l'école, puis
    le lien « Voir les intervenants des autres zones » (`?zone=toutes`) ; plus de seconde section
    `format=ONLINE` ni de filtre de format (décision 74 ; avec le drapeau réactivé : seconde requête `format=ONLINE`
    sans ville, intervenants de ma ville exclus côté client). « Toutes les zones » : une
    liste sans filtre de ville ; une ville choisie : une liste filtrée par cette ville (et son pays, pris
    dans les statistiques). Toutes les pages sont chargées (`size=100`, 25 pages au plus). Sans ville
    d'école connue, « Toutes les zones » par défaut.
39. **Un seul créneau par carte** (`nextSlotStartAt` + `availableSlotsCount`), sans format : l'annuaire ne
    renvoie ni la liste des créneaux ni leurs formats (écart ; aucun appel par intervenant).
40. **Classes** : « Ajouter une classe » dans l'étape 2 (intitulé 1–100, filière 1–100, effectif 1–500 ;
    `POST /api/school/classes`), classe créée sélectionnée automatiquement. Ce n'est pas un `<form>`
    (imbriqué dans le formulaire de demande) : Entrée dans ses champs ajoute la classe.
41. **Formulaire de demande** (mis à jour en F6.1) : créneau et classe obligatoires ; seuls les créneaux IN_PERSON
    ou BOTH sont proposés ; `format: "IN_PERSON"` toujours envoyé, sans choix ; lieu obligatoire (1–150) ; message
    facultatif (1000 max), non envoyé s'il est vide (`minLength: 1` du contrat). Avec le drapeau réactivé : format
    imposé par le créneau ou à choisir pour BOTH, lieu facultatif en ligne.
42. **Bandeau de refus** : rencontre REFUSED la plus récente avec `closedBy=SPEAKER` et `refusedAt` de
    14 jours au plus (`GET /api/school/meetings?status=REFUSED`, toutes les pages). Pas de mémoire « déjà vu ».
43. **Erreurs de la demande, par code quel que soit le statut HTTP** : `SLOT_NOT_AVAILABLE`, `SLOT_PASSED`
    (message dédié, sélection retirée, créneaux rechargés), `CLASS_SLOT_OVERLAP`, `CLASS_FULL` (messages
    dédiés), `STUDENT_COUNT_TOO_LOW` (message du serveur, seuil inconnu) ; tout autre code : message du
    serveur ; `fieldErrors` sous les champs (`slotId`, `classId`, `format`, `place`, `message`).
44. **Carte** : SVG de la maquette repris tel quel (`viewBox="-24 -6 410 284"`, polygones, textes, table des
    8 villes dans `pages/school/mapCities.ts`). Rayon `min(21, 7,5 + 2,8·√n)` ; nombre en 14 / 11 / 10
    selon le rayon ; étiquettes 900 / 12 (Dakar, Saint-Louis) ou 800 / 11, agrandies à 15 / 14 sous 768 px.
    Comptes tirés de `byCity` (Sénégal ou pays vide) ; villes absentes de la table : pastilles seulement.
    La carte est une image (`role="img"`, libellé listant les villes) ; le choix de ville passe par les pastilles.
45. **Tests** : `mockApi` répond par défaut (listes vides) à l'annuaire, aux statistiques et aux rencontres
    de l'école, pour les tests de gardes qui aboutissent sur `/ecole` ; les tests de l'école les remplacent.
46. **Fin de session** : `endSession` efface le jeton et annule les requêtes ; `RequireAuth` vide le cache
    quand l'espace connecté se démonte (voir « Corrections »).
47. **Statuts de « Mes rencontres »** (maquette W1-E5) : En attente `#EF7A0A`/`#1B1F3B` (5,71), Confirmée
    `#4E6A2C`/blanc (6,14), Réalisée `#2B337A`/`#FDE7A6` (9,24), Refusée `#B81C1F`/blanc (6,51), Annulée
    `#E6DECB`/`#1B1F3B` (12,00). Cases de validation : Validé `#3B5221`/`#E8EEDF` (7,34), En attente
    `#7A4100`/`#FDEBD3` (6,97), Refusé `#8E1518`/`#FBE3E3` (7,57). Retour : À rédiger `#E5A60A`/`#1B1F3B`
    (7,50), Soumis `#9DAA3C`/`#1B1F3B` (6,32), Validé `#4E6A2C`/blanc (6,14). Jour passé `#4A4A57` sur
    `#F1EBDD` (7,34) ; aujourd'hui blanc sur `#B8492A` (5,22).
48. **Rencontres passées non atténuées** : l'`opacity: 0.8` de la maquette fait chuter le contraste (En
    attente 3,75:1, Confirmée 4,00:1). Elle n'est pas appliquée ; le fond `#F1EBDD` du jour et « passée »
    dans le libellé ARIA marquent la rencontre passée.
49. **Données de « Mes rencontres »** : `GET /api/school/meetings` sans filtre, toutes les pages
    (`size=100`, 25 pages au plus), partagé par le calendrier, les listes, la pastille de navigation et le
    bandeau de refus de F4 (la requête `status=REFUSED` de F4 est supprimée). Retours :
    `GET /api/school/feedbacks/awaiting` (« À rédiger ») et `GET /api/school/feedbacks` (SUBMITTED →
    « Soumis », PUBLISHED → « Validé »), toutes les pages. Métier : `GET /api/school/speakers/{id}` pour la
    rencontre sélectionnée et celle du bandeau, omis si la fiche est introuvable (404).
50. **Cases « Intervenant » / « Fondation M »** déduites du statut (pas de décision par partie dans le
    contrat) : PENDING → En attente / En attente ; CONFIRMED, COMPLETED → Validé / Validé ; refus par
    l'intervenant → Refusé / « — » ; refus par la Fondation → « — » / Refusé ; créneau pris → « — » / « — » ;
    annulée → Validé / Validé si `confirmedAt` existe, sinon « — » / « — ».
51. **Textes des messages** : ceux de la maquette (Tout est prêt, Demande envoyée, Refusée par l'intervenant
    + motif, Annulée par la Fondation M + motif, Comment cela s'est-il passé ?, Merci pour votre retour, Une
    belle rencontre) ; cas absents validés : « Refusée par la Fondation M » / {motif}, « Créneau pris » /
    « Ce créneau a été attribué à une autre classe. » (`pages/school/meetingText.ts`).
52. **Calendrier partagé** : `components/calendar/MonthTable.tsx` (tableau accessible, semaine du lundi,
    `caption`, en-têtes `abbr`, `aria-current="date"`) et `lib/calendar.ts` servent l'agenda F3 et « Mes
    rencontres ». Sélection : l'URL (`rencontre`), sinon la prochaine rencontre, sinon la plus récente.
53. **Navigation (remplace les décisions 34 et 36 pour le mobile)** : navigation basse blanche commune ;
    libellés courts (`NavItem.short`) ; Fondation : 5 entrées (« Requêtes donateurs » absente du mobile,
    comme la maquette) ; plus de menu « Plus ». Les entrées sans écran restent « Bientôt », non cliquables.
    Les pastilles de la navigation basse sont `#B8492A`/blanc (5,22), la maquette n'en montrant pas.
54. **Barres latérales (maquette)** : table `components/layout/roleTheme.ts` mise à jour — texte inactif
    école `#F7F3EA`, intervenant `#1B1F3B`, Fondation blanc ; avatars de carte : école `#E5A60A`/`#1B1F3B`
    (7,50), intervenant `#2B337A`/`#FDE7A6` (9,24), Fondation `#FDE7A6`/`#B8492A` (**4,26, échec signalé**),
    donateur `#FDE7A6`/`#4E6A2C` (5,01) ; détail de la carte en `#F7F3EA`.
55. **Carte utilisateur** : école = nom de l'établissement + ville ; Fondation = « Fondation M » + « Équipe du
    programme » (avatar « F ») ; intervenant inchangé (nom + « métier · ville »).
56. **Corrections de conformité appliquées dans F5** : D1 (couleurs des états de l'agenda), E2 (pastilles des
    demandes), E5 (« Accepter » terracotta, « Refuser » bordure encre), B2 (bandeau de refus), C2 (numéros
    d'étape carrés indigo), F2 (liste des comptes).
57. **F5.1 — composants partagés** : `components/calendar/MonthNav.tsx` (mois précédent / suivant en icônes,
    agenda et « Mes rencontres ») ; `Badge` (tailles `sm` 11 px / `md` 12 px), `Tabs` (`md` 44 px / `sm` 40 px),
    `ChoiceGroup` (`look="filter"`), `FormField` (`labelNote` « (facultatif) », `hintTone`), `Initials`
    (`list` 46 px, `detail` 64 px), `SpeakerAvatar` (carrés arrondis), `AccountStatusLayout` (en-tête de la maquette).
58. **Agenda mobile** : calendrier compact (`pages/speaker/AgendaCompact.tsx`) ; un jour avec un élément sélectionne
    le premier, un jour libre à venir ouvre la publication ; le panneau de détail est sous le calendrier.
59. **Pastilles de l'agenda Confirmé / Réalisé** : la maquette n'affiche que « heure · ville » ; l'état reste écrit
    sur une seconde ligne (jamais la couleur seule, accessibilité inchangée).
60. **Comptes traités** : « Validé le / Refusé le » et « Délai » (jours entre `createdAt` et `decidedAt`) dans les
    faits, comme la maquette ; la date ne figure plus dans le bloc de résultat.
61. **Connexion par persona** : cinq pages, un seul formulaire (`LoginForm`) et un seul appel ; la page ne
    décide de rien, la redirection suit le rôle de `/api/me` (gardes inchangées).
62. **Identifiant élève** : convention `{identifiant}@eleve.fondationm.sn` côté client (décision de l'équipe,
    point ouvert 20) ; une saisie avec « @ » part telle quelle.
63. **Dernier rôle en mémoire vive** (`auth/lastRole.ts`) : pas de stockage d'une information de session en
    plus du jeton ; un rechargement complet ramène à `/connexion`.
64. **Pays / Zone** : listes fermées (`lib/places.ts`, une seule orthographe pour l'inscription et la carte) ;
    Zone libre hors Sénégal faute de villes dans la maquette ; pas d'« Autre ».
65. **Bouton encre / crème** : variante `ink` de `Button` (connexion élève).
66. **Zone de l'annuaire, état unique** : `?zone=` est la seule source de la ville choisie (carte, pastilles, select,
    feuille mobile, panneau, listes) ; l'état local du panneau est supprimé.
67. **Chiffres de la carte sous filtres** : comptage des intervenants chargés par `GET /api/school/speakers` sans ville
    (même requête que « Toutes les zones ») ; statistiques sans filtre. La recherche compte comme un filtre (Carte-Q4).
68. **Zones de clic de la carte** : disques de 24 unités découpés à la médiatrice (fonction pure testée) ; cibles ≥ 24 px
    sur mobile (WCAG 2.5.8), alternative 44 px par le filtre « Zone » (Carte-Q2).
69. **Codes d'accès hors cache** : création d'élève et nouvelle fiche appelées sans TanStack Query ; seules les listes
    sont invalidées. Les codes vivent dans l'état de la page « Mon établissement ».
70. **Adresse générée** : suffixe = premier mot distinctif du nom de l'établissement, repli sur l'identifiant de l'école ;
    numérotation uniquement sur `EMAIL_ALREADY_USED` lu dans le corps (F6-Q2).
71. **Statuts d'accès honnêtes** : « Fiche à remettre » / « Accès créé » ; « Connecté·e » non affichable (F6, point ouvert 23).
72. **Clés de cache des classes** : « Mon établissement » lit les classes sous `['school', 'classes', 'etablissement']`
    (avec `accountsCount`) ; toute action invalide le préfixe `['school', 'classes']`, partagé avec F4.
73. **Placement responsive sans doublon de champs** : le panneau de l'élève et « Imprimer les fiches » sont rendus une
    seule fois, à la place PC ou mobile (`useMediaQuery`, 1024 px) ; sans `matchMedia` (tests), place mobile.
74. **Rencontres uniquement en classe pour le moment** (F6.1) : drapeau `ONLINE_MEETINGS_ENABLED = false`
    (`src/lib/features.ts`). Écrans touchés : agenda (formulaire de créneau sans format, envoi IN_PERSON ; BOTH affiché
    « En classe »), demandes reçues (« Format souhaité » seulement pour une demande ONLINE ancienne), annuaire (filtre
    « Format » et section « Autres zones · disponibles en ligne » retirés, `?format=` ignoré, aucun `format` envoyé,
    carte filtrée par secteur et recherche), demander une rencontre (créneaux ONLINE seuls non proposés, envoi IN_PERSON,
    lieu obligatoire), mes rencontres (« En classe · {lieu} »), textes d'accueil de l'école et du choix de compte. Les
    données ONLINE existantes restent affichées « En ligne ».
75. **Rencontres de la Fondation, états calculés** : « À traiter » = PENDING + `foundationDecision` PENDING (onglet et
    pastille) ; « À marquer » = CONFIRMED et `slot.endAt` passé (bandeau, pastille, « Réalisée » possible) ; conflit =
    autres PENDING du même `slot.id`. `awaitingFoundation` n'est pas utilisé. Contrastes : encre / `#EF7A0A` 5,71,
    blanc / `#4E6A2C` 6,14, crème / `#2B337A` 9,24, `#4A4A57` / `#E6DECB` ≈ 6,5, encre / `#9DAA3C` 6,32, blanc /
    `#B81C1F` 6,51, `#7A4100` / `#FDEBD3` 6,97, `#3B5221` / `#E8EEDF` 7,34, `#8E1518` / `#FBE3E3` 7,57 : aucun échec.
76. **Onglets des demandes** : « Confirmées » = CONFIRMED + COMPLETED ; « Refusées ou annulées » = REFUSED (dont
    « Créneau pris ») + CANCELLED (libellé de F3 au lieu de « Refusées »).
77. **Motif facultatif** (refus, annulation) : `ReasonForm` sans `requiredMessage` ; le texte est envoyé sans espaces
    autour, `{ "reason": "" }` s'il est vide ; une erreur `fieldErrors.reason` s'affiche sous le champ.
78. **Textes sans promesse ni prénom deviné** : « La rencontre apparaît maintenant dans l'espace de l'école et de
    l'intervenant… », « Il manque l'avis de l'intervenant. La rencontre sera confirmée dès son accord. » ; les noms
    complets restent dans les cases et les libellés ARIA.
79. **Sélection fixée avant une action** : la demande ou la rencontre est inscrite dans l'URL avant l'appel, pour que
    le détail reste affiché pendant le rechargement ; le résultat de l'action s'affiche avant la liste rechargée.
80. **Pastilles du calendrier** : nom court d'école = premier mot distinctif (mots génériques retirés) ; intervenant =
    premier mot du nom ; demandes PENDING d'un même créneau groupées (« 2 demandes × … »).
81. **Tableau de bord, deux appels d'indicateurs** : sans période pour « À faire » (instantanés, dont `submittedCount`
    global), avec la période (trimestre ou année civils, fuseau du navigateur, `to` exclu) pour les indicateurs ; ce que
    les indicateurs ne donnent pas (retards, à marquer, taux, rencontres par mois) vient des rencontres de F7.
82. **Taux de réalisation** : COMPLETED / (COMPLETED + CONFIRMED dont `endAt` est passé), début du créneau dans la
    période ; « — » si le dénominateur est 0 ; les annulations ne comptent pas.
83. **« Rencontres par mois »** : 3 mois du trimestre civil (la maquette en montre 4) ou 4 trimestres de l'année (12 mois depuis F16, décision 153) ;
    « Prévues » = PENDING ou CONFIRMED à venir. Contour 1 px `#4A4A57` sur « Prévues » (`#9DAA3C`, ≈ 2,3:1 sur blanc) et
    « Annulées » (`#C9BFA8`, ≈ 1,6:1 sur `#F7F3EA`), barres et pastilles de légende, pour passer le seuil non textuel de
    3:1 ; valeurs écrites et tableau alternatif.
84. **Moment marquant** : retour publié le plus récent avec commentaire, première page de 100 seulement (tri du serveur
    non documenté) ; « Le moment de la semaine » si publié il y a moins de 7 jours, sinon « Un moment marquant ».
85. **Requêtes donateurs** : un message et une réponse (pas de fil) ; « Nouvelle » / « Traitée » ; réponse de 1 à 2000
    caractères, vide refusée côté client ; aucun bouton d'insertion (pas de chiffres inventés).
86. **Comptes donateurs** : consultations en liste principale, e-mail joint par identifiant seulement s'il correspond ;
    création et nouveau code hors TanStack Query, code dans l'état de l'onglet (gardé monté), fiche imprimable partagée
    avec F6 (`components/access/`).
87. **Format du `comment`** : blocs `[Étiquette] contenu` séparés par une ligne vide ; une étiquette n'est reconnue qu'en
    début de ligne. Une ligne de récit qui commence par une étiquette connue (précédée ou non d'espaces) reçoit une
    espace de plus à l'écriture, retirée à la lecture : l'aller-retour est exact. Texte avant la première étiquette,
    étiquette inconnue ou en double, ligne « Classe » ou de pastilles illisible : lecture en texte brut. Un commentaire
    brut se modifie d'un seul tenant (« Votre récit », 2000 caractères), sans mélange avec les rubriques.
88. **Note** : intervenant obligatoire, 5 boutons radio natifs, aucune valeur choisie par défaut (la maquette présélectionne
    « Très bien ») ; affichée par son libellé (Difficile … Inoubliable). **L'école n'envoie pas de note** (pas de maquette).
89. **`rating` envoyé en chaîne** (`{"rating":"4","comment":…}`), comme le type généré du contrat (`type: string`,
    minimum 1, maximum 5) ; vérifié en test.
90. **États et lecture seule** : l'état vient des listes (`/feedbacks` et `/feedbacks/awaiting`, toutes les pages), pas
    d'un GET individuel dont le 404 n'est pas documenté. SUBMITTED : PATCH (« Mettre à jour mon retour ») ; PUBLISHED :
    lecture seule, aucun PATCH tenté.
91. **Brouillon** : `sessionStorage`, clé `fondationm.retour.{compte}.{rencontre}`, valeurs du formulaire seulement
    (jamais de jeton) ; « Finir plus tard » l'enregistre et revient à la liste ; il est repris à l'ouverture (« Brouillon
    repris : il est gardé sur cet appareil, dans cet onglet. »), effacé après un envoi réussi, à la lecture d'un retour
    validé et à toute fin de session (déconnexion ou session expirée). Garde de sortie tant que le formulaire diffère de
    son état de départ.
92. **Confidentialité** : « Un mot pour {prénom} / pour la classe » et « Une remarque pour la Fondation M » sont retirés
    sans « Bientôt » (aucun canal dans le contrat ; le `comment` est lu par les donateurs). Ligne d'aide « vie privée »
    visible sous les récits ; aucun prénom dans les exemples ni les textes indicatifs.
93. **POST en double** : si le POST échoue sans erreur de champ, la liste des retours est relue ; si un retour SUBMITTED
    existe pour la rencontre, un seul PATCH part avec le même corps ; sinon l'erreur lue dans le corps est affichée (y
    compris au-dessus de la lecture seule si le retour s'avère déjà publié).
94. **Publication confirmée** : fenêtre « Publier ce retour ? » (« Il sera visible des donateurs et ne pourra plus être
    retiré. »), focus sur « Annuler » à l'ouverture (`Modal.initialFocus`), boutons « Annuler » / « Publier ».
95. **Retours de la Fondation** : un seul chargement de `GET /api/foundation/feedbacks` (toutes les pages), regroupé par
    `meeting.id` (sans les rencontres : `FoundationFeedbackResponse` porte école, classe, intervenant et créneau). « À
    valider » = au moins un SUBMITTED ; « À valider · N » et la pastille comptent les retours SUBMITTED. La rencontre est
    fixée dans l'URL avant la publication et lue parmi toutes les rencontres : elle reste affichée après avoir quitté
    l'onglet. Le retour publié renvoyé remplace celui de la liste jusqu'au rechargement (non attendu) ; tableau de bord et
    cases de « Rencontres » rechargés.
96. **Pages sans maquette ou réduites** : `/ecole/retours` (liste « À rédiger », « Soumis », « Validé ») ;
    `/intervenant/impact` limité à « Mes retours d'expérience ».
97. **Règles du formulaire** : école = « Présents » (1 à l'effectif de la classe) + au moins un récit ; filles et garçons
    facultatifs mais ensemble, de somme égale aux présents ; âge moyen entier de 8 à 30 ans ; durée par quarts d'heure de
    15 min à 4 h (« Non précisée » possible). Intervenant = note + au moins un récit. Émotions facultatives. 500 caractères
    par récit (`maxLength`), 2000 au total : au-delà, envoi bloqué, rien n'est tronqué.
98. **Citation du tableau de bord** : le moment marquant du retour publié le plus récent (sinon un autre récit, sinon le
    texte brut), pour ne jamais citer les étiquettes.
99. **Consultations du donateur** : chaque `GET /api/donor/impact` et chaque page 0 de `GET /api/donor/feedbacks` compte
    côté Fondation. Plan d'appels : un appel d'impact et une liste de retours (toutes les pages, une seule page 0) par
    période affichée, sans `authorRole` ; le filtre est côté client. Ces requêtes ne se relancent jamais d'elles-mêmes
    (`staleTime` et `gcTime` infinis, ni au focus, ni à la reconnexion, ni au montage) : revenir à une période déjà vue
    ne fait aucun appel. Seul « Réessayer » relance un bloc en échec.
100. **Pas d'histogramme « Rencontres réalisées par mois »** : aucune série mensuelle dans le contrat ; un appel d'impact par
     mois fausserait les consultations.
101. **Indicateurs du donateur** : compteurs à zéro affichés « 0 » (exact selon le contrat), « — » seulement pour un champ
     absent ou null ; note moyenne « — » sans note ; « Aucune rencontre réalisée sur cette période. » si
     `completedMeetings` = 0 ; sous-lignes « dans {n} classes », « bénévoles », « moyenne des notes publiées », puis
     « écoles {x} · intervenants {y} » sans la part absente (la note école est `null` depuis F9).
102. **Retours publiés** : retours individuels anonymes (ni paires, ni noms, ni secteurs) ; triés par date de rencontre
     décroissante, puis date de publication, puis identifiant ; détail lu par le parseur de F9 avec les libellés de
     W4-impact ; sélection `?retour={id}` lue dans la liste filtrée.
103. **« Ce que vous voyez »** : « Uniquement des retours validés par la Fondation M. Les fiches n'indiquent que la ville et
     le pays de l'école ; les récits sont publiés tels que leurs auteurs les ont écrits. » (mobile : « Validés par la
     Fondation M, publiés tels qu'écrits par leurs auteurs. »). Placé dans la page, au-dessus des retours.
104. **Envoi d'une requête** : objet et message obligatoires après retrait des espaces (le contrat accepte vide) ; bouton
     désactivé pendant l'envoi, un seul POST, aucune nouvelle tentative. Après un échec sans erreur de champ, la liste
     est relue : une requête n'est retenue comme envoyée que si son objet ET son message sont identiques ET si elle a été
     créée après le début de l'envoi ; sinon le texte saisi reste affiché avec l'erreur. Erreurs de champ sous le champ.
105. **Requêtes à deux états** : Envoyée = OPEN, Traitée = ANSWERED, une réponse ; « la Fondation M » au lieu de
     « Samirath » ; aucune promesse d'e-mail ; complément = nouvelle requête « Complément : {objet} » (150 caractères,
     « … ») ; tri par `createdAt` décroissant ; pas de `GET /{id}` (liste et réponse du POST) ; `?requete=`, `?vue=nouvelle`,
     `?objet=` ; garde de sortie sur un formulaire modifié.
106. **Navigation donateur** : deux entrées, pastille = requêtes OPEN (requête partagée avec la page) ; `/donateur` →
     `/donateur/impact` ; carte = nom + e-mail ; « Espace donateur ». Plus aucune entrée « Bientôt » dans les
     navigations (l'élève n'avait alors que « Accueil », remplacé en F11 : décision 112).
107. **Périodes partagées** : `lib/period.ts` (`PeriodKind`, `periodBounds`, `periodQuery`, `periodPhrase`,
     `periodFromParam`) et `components/ui/PeriodTabs.tsx` servent F8 et F10 ; `dashboardModel.ts` les réexporte.
108. **Connexion donateur** : « Utilisez l'accès remis par la Fondation M. », pour ne pas promettre un e-mail que le
     backend n'envoie pas.
109. **Contrastes de F10** (calculés) : « Envoyée » encre sur `#EF7A0A` 5,71 (blanc de la maquette : 2,82, échec) ;
     « Traitée », « Validé par la Fondation M », bouton, carte « Jeunes touchés » et barre latérale blanc sur `#4E6A2C`
     6,14 ; bulle Fondation blanc sur `#2B337A` 11,31 ; bulle « Vous » et pastille d'auteur encre sur `#F7F3EA` 14,52 ;
     gris `#4A4A57` sur `#F7F3EA` 7,87 et sur blanc 8,72 ; « Ce que vous voyez » encre sur `#FDE7A6` 13,14 ; succès
     `#4E6A2C` sur `#E8EFDC` 5,21 ; erreur `#B81C1F` sur `#FBE3E3` 5,33 ; lien indigo sur blanc 11,31. Aucun échec retenu.
110. **Rencontres de l'élève** : `GET /api/student/meetings`, toutes les pages, sans filtre de statut ; seuls CONFIRMED et
     COMPLETED sont lus (l'énumération du schéma en déclare 5, la description 2 : tout autre statut est ignoré) ; une
     rencontre sans `id` ou sans début lisible est ignorée.
111. **Libellés et phrase d'accroche de l'élève** : écart en jours de calendrier dans le fuseau du navigateur (`useNow`) ;
     « Aujourd'hui », « Demain », « Dans {n} jours » (2 à 13), date seule (« Lun 14 déc ») à partir de 14 jours ; « Hier »,
     « Il y a {n} jours » pour une rencontre confirmée au créneau passé ; « Vécue avec ta classe ». Textes neutres en genre,
     sans promesse (ni « Prête », ni « Prêt·e », ni « fort en maths »).
112. **Navigation élève** : une entrée (`mobile: false`) ; la navigation basse n'est pas rendue quand aucune entrée n'est
     destinée au mobile, ce qui ne concerne que l'élève (les autres rôles gardent 2 à 5 entrées) ; « Espace élève » ;
     carte = nom + classe (« Élève » sans classe), sans établissement (absent du profil) ni e-mail généré.
113. **Intervenant vu par l'élève** : `jobTitle` et `organization` affichés seulement s'ils sont présents (déclarés par le
     schéma de `SpeakerView`, pas par sa description) ; `motivation` n'est pas lue (texte écrit pour la Fondation) ; ni
     secteur ni « parcours » (absents).
114. **Tri et sélection de l'élève** : « À venir » = CONFIRMED futures par date croissante, puis CONFIRMED au créneau passé
     (fin, sinon début, avant maintenant), la plus récente d'abord ; « Déjà vécues » = COMPLETED par date décroissante.
     `?rencontre={id}` ; identifiant inconnu → la future la plus proche, sinon la plus récente.
115. **Encarts de l'élève** (textes fixes) : « Pour te préparer » (« Note deux questions avant la rencontre. Par exemple :
     à quoi ressemble une journée de travail ? Quelles études faut-il suivre ? »), « En attente de confirmation » (« Cette
     rencontre était prévue le {date}. La Fondation M doit encore confirmer qu'elle a bien eu lieu. »), « Ce que tu as
     vécu » (« Ta classe a rencontré {Nom}. Si ce métier t'a plu, parles-en à ton référent orientation : il peut t'aider à
     regarder les études possibles. ») ; « Bon à savoir » dans la page, avec « Si une rencontre est annulée, elle
     n'apparaît plus ici. ».
116. **Lieu de la rencontre de l'élève** : `placeLabel` de F6.1 (« En classe · {lieu} », « En classe ») ; une rencontre
     ONLINE renvoyée par le serveur est affichée « En ligne » telle quelle.
117. **Élève sans classe** (`classId` absent) : l'appel est fait quand même ; message dédié seulement si la liste est vide.
118. **Contrastes de F11** (calculés) : pastilles « Confirmée » et libellés à venir encre sur `#E5A60A` 7,50 ; « Vécue »
     encre sur `#EDE6D6` 12,94 ; en-têtes crème sur encre 13,14 et crème sur indigo 9,24 ; « Réalisée » et encarts encre
     sur `#FDE7A6` 13,14 ; compétences encre sur `#F7F3EA` 14,52 ; gris sur `#F7F3EA` 7,87 et sur blanc 8,72 ; bordure de
     sélection encre sur blanc 16,08 (la bordure jaune de la maquette, 2,14:1, est sous le seuil non textuel de 3:1).
119. **Profil élève** : `StudentDetails` (prénom, nom, `classId`, classe) dans un type `UserDetails` réservé à
     l'utilisateur connecté ; `ProfileDetails` (comptes à valider, F2) inchangé. Accueil provisoire supprimé.
120. **« Mon impact » calculé côté client** : fonctions pures sur les rencontres et les retours déjà chargés (aucun appel
     nouveau) ; seules les rencontres COMPLETED comptent ; les CONFIRMED au créneau passé (fin, sinon début, avant
     maintenant, fuseau du navigateur) sont comptées à part et annoncées (« {n} rencontre(s) passée(s) en attente de
     confirmation par la Fondation M, pas encore comptée(s). »).
121. **Classes et établissements distincts sans identifiant** : établissement = nom + ville + pays, classe = établissement +
     intitulé, sans casse ni accents ; effectif = le plus grand effectif déclaré connu de la classe ; une classe sans
     effectif n'est pas comptée (et signalée). Risques connus : deux classes homonymes d'une même école sont fusionnées
     (effectif sous-estimé) ; la correspondance casse si une école change de nom.
122. **Trois cartes** (élèves, rencontres, transmission), sans quatrième inventée ; « dans {n} établissements » en
     sous-ligne ; durée = somme des créneaux lisibles (fin après début), moyenne arrondie à la minute, créneaux illisibles
     exclus et signalés ; « 0 h » et « — » sans rencontre.
123. **Émotions** : tous mes retours rédigés (Soumis et Validés), lus par le parseur de F9 ; une émotion compte une fois
     par retour ; tri par fréquence puis ordre alphabétique (français) ; un retour en texte brut n'apporte rien ; une
     étiquette inconnue est comptée telle quelle ; aucune note moyenne affichée.
124. **Période** : « Depuis {mois année} » d'après la première rencontre réalisée ; pas de sélecteur (absent de la maquette).
125. **Contrastes de F12** (calculés) : blanc sur terracotta 5,22, blanc sur indigo 11,31, crème sur indigo 9,24, blanc sur
     vert 6,14, crème sur vert 5,01, pastilles d'émotion blanc sur terracotta 5,22, sur-ligne terracotta sur `#F7F3EA`
     4,71, gris sur blanc 8,72 ; la crème de la maquette sur terracotta (4,26:1) est remplacée par `#FFF0C4` (4,60:1).
126. **Codes d'erreur du contrat** : tous les codes de `ApiError` sont connus ; codes techniques à message fixe, codes
     métier au message du serveur d'abord puis repli français (`FALLBACK_MESSAGES`) ; `INTERNAL_ERROR` remplace
     `SERVER_ERROR` (gardé en synonyme) et propose « Réessayer ».
127. **F9 et les codes** : comportement validé inchangé (relecture, puis un seul PATCH) ; le cas « déjà validé » porte le
     code `FEEDBACK_PUBLISHED` (aucun PATCH envoyé) ; la donnée de test renvoie ce code sur un PATCH refusé.
128. **Formulaire de mot de passe partagé** : extrait de F1 sans changement de comportement (tests de F1 inchangés) ;
     `useChangePassword({ redirect })` enregistre le nouveau jeton (sessionStorage) avant de relire `/api/me`, de sorte
     qu'aucune requête ne part avec l'ancien (testé) ; sur « Mon profil », pas de redirection.
129. **Contrôle du fichier, sans recadrage** : JPG, PNG ou WebP, 5 Mo au plus ; type MIME, extension et premiers octets
     doivent concorder ; formats et taille annoncés par la signature vérifiés aussi. Le fichier part tel quel
     (`c_limit` 800 chez Cloudinary) ; aperçu dans le cadre final ; aucun canvas.
130. **Avatar commun** (`components/ui/Avatar.tsx`) : n'affiche que `https://res.cloudinary.com/` (≤ 300 caractères,
     `lib/photo.ts`) ; photo en `object-cover`, logo en `object-contain` sur fond blanc ; mêmes classes que les initiales
     (aucun décalage) ; initiales en repli (absente, non sûre, image en erreur) ; `alt=""` (le nom est écrit à côté).
     `photoUrl` est facultatif partout. **Jamais côté donateur** (testé même si `photoUrl` arrive).
131. **Envoi à Cloudinary** : aucune clé ni secret dans le code ou le `.env` ; tout vient de la signature. Corps
     `multipart` avec exactement les paramètres signés (sans `resource_type` ni `cloud_name`), `XMLHttpRequest` sans
     jeton de l'application (progression, annulation). Signature expirée (« Stale request ») : « Le délai est dépassé,
     recommencez. », sans nouvel essai automatique. Échec du PUT : réessai du PUT seul.
132. **Profil modifiable ou non** : intervenant et école modifient ce que leur `PATCH` accepte (sauf nom, ville, pays,
     e-mail : « écrivez à la Fondation M ») ; élève, donateur et Fondation en lecture seule. PATCH limité aux champs
     modifiés ; compétences par leur PUT.
133. **Une seule garde de sortie par page** (`useBlocker`) : `ProfilePage` l'arme si un formulaire est modifié ou si un
     envoi d'image est en cours ; `PhotoField` le lui signale (`onBusyChange`).
134. **Lien « Mon profil »** : barre latérale (au-dessus de « Se déconnecter ») et menu de l'avatar, dans tous les espaces.
135. **Contrastes de F13** (calculés) : gris sur blanc 8,72, gris sur `#F7F3EA` 7,87, encre sur `#F7F3EA` 14,52, encre sur
     blanc 16,08, vert sur vert pâle 5,21, rouge sur rouge pâle 5,33, barre de progression verte sur blanc 6,14 (seuil
     non textuel 3) ; initiales inchangées (crème sur indigo 9,24, encre sur orange 5,71, terracotta foncé sur crème
     6,27). **Échec signalé** : cadre blanc du logo sur carte blanche 1,00:1 (bordure `#E6DECB` 1,30:1) ; non textuel et
     décoratif (le logo porte l'information), laissé tel quel.
136. **Vitrine publique à « / »** pour les visiteurs : statique, aucun appel à l'API, illustrations SVG en ligne, aucune
     dépendance nouvelle ; aucune fonctionnalité absente, aucun chiffre, témoignage, logo ni photo.
137. **Routage** : sans jeton, `RequireAuth` rend la vitrine sur « / » seulement ; ailleurs, la connexion du dernier rôle.
     Avec un jeton, « / » mène toujours à `destinationFor(user)` (cas accepté : jeton présent et serveur endormi,
     chargement et bandeau de réveil, pas de vitrine). La 404 « Revenir à l'accueil » mène un visiteur à la vitrine.
138. **Déconnexion, session expirée, page protégée sans jeton** : inchangées (connexion du rôle).
139. **En-tête** : titre seul et menu « Se connecter » à cinq entrées (bouton à volet, `aria-expanded`, Échap ferme et rend
     le focus, clic extérieur ferme, liens de 44 px) ; pas de liens d'ancre, pas de défilement animé.
140. **Liens au texte explicite** (« Connexion établissement », « Connexion mécène »…) plutôt que cinq « Se connecter ».
141. **Titres** : h1 = accroche validée ; h2 = Le projet, Comment ça marche, Pour qui ? ; h3 = étapes et cartes.
142. **Titre et métadonnées** dans `index.html` pour toute l'application (titre, description, Open Graph de base sans
     image) ; la vitrine règle aussi `document.title`.
143. **Contrastes de F14** (calculés, seuil 4,5 pour le texte, 3 pour le reste) : en-tête et titres encre sur `#F7F3EA`
     14,52 ; « Se connecter » crème sur indigo 9,24 ; menu encre sur blanc 16,08 (survol 14,52) ; lien d'évitement crème
     sur encre 13,14 ; bouton principal blanc sur terracotta 5,22 (survol 7,68) ; bouton contour encre sur blanc 16,08 ;
     étapes : numéro blanc sur terracotta 5,22, texte gris sur blanc 8,72 ; cartes : crème sur indigo 9,24, encre sur
     orange 5,71, encre sur jaune 7,50, blanc sur vert 6,14, blanc sur terracotta 5,22, boutons blancs encre 16,08,
     contours survolés 6,95 (école) et 4,86 (intervenant) ; pied de page crème sur encre 13,14. Focus : indigo sur
     `#F7F3EA` 10,21, crème sur indigo 9,24, encre sur orange 5,71, encre sur jaune 7,50, crème sur vert 5,01, crème
     sur terracotta 4,26. Aucun échec ; jamais de blanc sur orange. Compléments de la retouche dans la décision 147.
144. *(Remplacée par la décision 147.)*
145. **Illustrations** : figures géométriques sans visage ni détail, qui ne figurent personne de réel.
146. **Vocabulaire** : « Mécène » sur la vitrine (carte, « Connexion mécène », menu), comme dans les maquettes et les
     pages de connexion.
147. **Animations légères de la vitrine** (remplace la décision 144), uniquement sur `transform` et `opacity`
     (`styles/theme.css`, classes `vitrine-*`) :
     - le fil jaune se dessine une fois (≈ 1,5 s) par un cadre de découpe qui s'élargit ; les trois jeunes se balancent
       lentement (± 2,5°, 3,6 s, décalés) ; la bande « fil tissé » glisse en 48 s, dans un cadre `overflow-hidden` ;
     - sections et cartes apparaissent une fois (fondu, glissement de 24 px) par `IntersectionObserver` (`useReveal`) ;
     - cartes : montée de 4 px et ombre `shadow-raised` au survol et au focus d'un lien ; boutons : montée de 2 px et
       ombre ; seules les montées sont animées.
     **Coupure** : tout est dans `@media (prefers-reduced-motion: no-preference)` ; avec `reduce`, aucune animation ni
     montée. L'état par défaut est l'état final : sans JavaScript, sans `IntersectionObserver` ou avec `reduce`, rien
     n'est masqué ; un élément qui reçoit le focus reste visible. Pas de clignotement ; aucun texte ne dépend d'une
     animation. **Contrastes ajoutés** (calculés) : « Destin » terracotta sur `#F7F3EA` 4,71 ; h1 encre sur `#F7F3EA`
     14,52 et sur `#FFF0C4` 14,18 (fin de ligne sur PC) ; numéros blanc sur terracotta 5,22 ; pictogrammes (seuil 3) :
     indigo sur `#E3E5F5` 9,04, sur blanc indigo 11,31, terracotta foncé 7,68, encre 16,08, vert 6,14, terracotta
     5,22 ; fils orange 5,71 et jaune 7,50 sur encre, terracotta 4,71 sur `#F7F3EA`. Le pictogramme orange sur blanc
     (2,82) est remplacé par le terracotta foncé ; le bord de la pastille blanche sur la carte orange (2,82) est un fond
     décoratif sans texte.
148. **« Impact des rencontres »** : rencontres COMPLETED dont le début est dans la période, retours de tous statuts (le
     plus récent de chaque auteur), secteur tiré des comptes intervenants validés ; trois listes, toutes les pages, aucun
     point d'accès nouveau.
149. **Chiffres de la ligne « Classe » du retour de l'école, sans rien estimer** : effectif = « sur N » de cette ligne
     uniquement (jamais l'effectif actuel de la classe) ; absents = effectif − présents et taux = présents ÷ effectif,
     seulement si l'effectif est connu et ≥ présents (« Incohérent » sinon) ; part de filles = filles ÷ (filles +
     garçons) ; heures-élèves = durée de la ligne ÷ 60 × présents, rien sans durée (la durée du créneau n'est affichée
     qu'en détail, jamais comptée) ; note = moyenne des notes présentes ; émotions des deux retours, 3 au plus, par
     fréquence puis ordre alphabétique ; ambiance = « Les élèves étaient » de l'intervenant.
150. **Synthèse** : sommes et taux pondérés (Σ ÷ Σ) sur les seules rencontres qui ont la donnée, base affichée sur chaque
     carte ; « Présences cumulées » (un élève présent à deux rencontres compte deux fois) ; nombre de retours « Soumis »
     dont un chiffre ou une note est compté, annoncé sous les cartes.
151. **Ville et secteur** : ville = établissement ; secteur = profil du compte de l'intervenant (identifiant du compte =
     `speakerId` / `speaker.id` des rencontres, vérifié dans le backend), sinon « Secteur inconnu ».
152. **Accès et vie privée** : rôle FOUNDATION seulement (route des pages du rôle), entrée de barre latérale
     (`mobile: false`) et lien depuis le tableau de bord sur mobile ; aucun récit cité, aucun nom d'élève, aucun export
     ni « Copier le tableau ».
153. **Tableau de bord « Cette année » sur 12 mois** (remplace les 4 trimestres de la décision 83) ; « Rencontres par
     mois » dans les deux vues ; `periodPhrase` (« depuis janvier ») et `lib/period.ts` inchangés.
154. **12 barres sur mobile** : espacement de 4 px, barres d'environ 21 px à 360 px, totaux en 11 px, initiales des mois
     décoratives ; libellé ARIA et tableau de repli donnent les mois en entier.
155. **Contrastes de F16** (calculés) : cartes encre sur blanc 16,08, bases gris sur blanc 8,72 ; mention « Soumis » encre
     sur `#FDE7A6` 13,14 ; tableau : en-têtes gris sur blanc 8,72, cellules encre 16,08, ligne dépliée encre sur
     `#F7F3EA` 14,52 et gris 7,87 ; pastilles « Validé » vert sur vert pâle 5,21, « Soumis » encre sur `#FDE7A6` 13,14,
     « Absent » gris sur `#F7F3EA` 7,87 ; date des cartes terracotta foncé sur blanc 7,68 ; liens indigo sur blanc 11,31
     et sur `#F7F3EA` 10,21 ; alerte rouge sur rouge pâle 5,33 ; graphique : initiales gris sur blanc 8,72, totaux
     16,08 ; focus indigo ≥ 10,21. Aucun échec.
156. **Barre latérale réespacée** : case d'icône de 24 px, 14 px entre icône et texte, entrées de 44 px au moins (8 px de
     marge verticale, interligne 1,2), pastille à droite (8 px du texte), 6 px entre les entrées ; navigation basse :
     4 px entre icône et libellé. Couleurs, entrée active et focus inchangés (décisions 36 et 54).
157. **Fiche d'impact en page** (`/fondation/impact/:meetingId`) : la ligne dépliable de F16 est retirée ; `?rencontre=`
     redirige vers la fiche ; la fiche garde la période et les filtres de la liste (retour, moyenne de comparaison).
158. **Graphiques de la fiche** : présence (P et E − P, taux P ÷ E si E connu et ≥ P), filles et garçons (F ÷ (F + G)),
     temps (durée de la ligne « Classe », heures-élèves = durée ÷ 60 × présents, comparées à la moyenne des rencontres de
     la période qui en ont), notes (1 à 5, « Pas de note »), émotions (toutes, comptées par retour), ambiance en
     pastilles ; libellé ARIA et « Voir les valeurs » pour chacun.
159. **Graphiques d'ensemble G1 à G5** : présences par mois (Σ P), heures-élèves par mois (Σ heures-élèves), taux de
     présence par mois (Σ P ÷ Σ E sur les rencontres à effectif cohérent, « — » sans base, jamais 0 %), par ville et par
     secteur (présences, rencontres, taux) ; ils suivent période et filtres. Écartés : émotions de la période, notes par
     mois, part de filles par mois, carte.
160. **Tableau** : tri par colonne (Date, Établissement, Intervenant, Présents, Présence, Filles, Heures-élèves, Note),
     `aria-sort`, valeurs absentes toujours en bas, égalités départagées par date décroissante puis identifiant ; région
     de défilement focalisable (`role="region"`, `tabindex="0"`, contour de focus) avec en-tête collant ; un seul lien
     par ligne (l'établissement), étendu à la ligne en CSS (aucun deuxième arrêt de tabulation) ; pastilles texte +
     forme ; mini-barre de présence avec le pourcentage écrit.
161. **Graphiques maison** en SVG et CSS, sans bibliothèque ; motifs SVG (hachures, croisillons) pour ne pas dépendre de
     la couleur ; `print-color-adjust: exact` à l'impression.
162. **Export et impression** : CSV UTF-8 avec BOM, « ; », CRLF, virgule décimale (2 décimales au plus), dates
     jj/mm/aaaa, cellule vide pour l'inconnu, apostrophe devant toute cellule de texte commençant par =, +, -, @,
     tabulation ou retour chariot. 26 colonnes : Date, Heure de début, Établissement, Classe, Ville, Intervenant, Secteur,
     Chiffres, Présents, Effectif déclaré, Absents, Taux de présence (%), Cohérence, Filles, Garçons, Part de filles (%),
     Âge moyen, Durée (min, entière), Heures-élèves, Note école, Note intervenant, Note moyenne, Émotions les plus citées
     (toutes pour une fiche), Les élèves étaient, Retour école, Retour intervenant. Ni récit, ni nom d'élève, ni e-mail,
     ni téléphone. Noms de fichiers neutres : `impact-rencontres-2026-T4.csv`, `impact-rencontres-2026.csv`,
     `impact-rencontre-2026-11-10.csv`. Fenêtre d'avertissement avant l'export et avant l'impression (« Exporter les
     données ? » / « Imprimer les données ? »), focus sur « Annuler » ; elle ne parle d'aucune traçabilité.
163. **Traçabilité des exports** : aucune (pas de point d'accès d'audit, rien de journalisé côté frontend) ; point ouvert 77.
164. **Contrastes de F16.1** (calculés) : pastilles « Validé » 5,21, « Soumis » 13,14, « Absent » 7,87 ; en-têtes triables
     gris 8,72 et encre 16,08 sur blanc ; ligne survolée encre 14,52 et gris 7,87 sur `#F7F3EA` ; « Incohérent » rouge sur
     blanc 6,51, sur `#F7F3EA` 5,88, encart rouge sur rouge pâle 5,33 ; « Voir les valeurs » indigo sur blanc 11,31 ;
     pastilles d'ambiance indigo sur `#E3E5F5` 9,04. Non textuel (seuil 3) : barres indigo 11,31, filles terracotta foncé
     7,68, hachures grises 8,72, croisillons indigo 11,31, mini-barre indigo sur `#F7F3EA` 10,21, focus de la région
     10,21. Aucun échec.
165. **`BrandLogo` unique** : blanc tel quel sur fond foncé (indigo 11,31, terracotta 5,22, vert 6,14, encre 16,08) ; masque
     CSS d'un seul fichier blanc sur fond clair ou vif (encre sur orange 5,71 et sur jaune 7,50, terracotta sur blanc 5,22
     et sur `#F7F3EA` 4,71, encre sur papier 16,08) ; seuil graphique de 3:1 dépassé partout. Couleurs par rôle :
     Établissement, Fondation, Mécène blanc ; Intervenant, Élève encre.
166. **Remplace** « FondationM » dans les barres latérales, connexions, inscription, pages centrées et en-têtes de statut ;
     **accompagne** « Fondation M » écrit sur la fiche d'accès imprimée, au pied de la vitrine et dans l'en-tête
     d'impression de l'impact (logo décoratif).
167. **Un seul « Fondation M » lu** : texte alternatif ou masque nommé quand le logo est seul ; logo décoratif dans un lien
     nommé « Fondation M, accueil » (barre latérale : accueil du rôle ; pages publiques : vitrine) ; logo non cliquable
     sur le mot de passe obligatoire, le chargement et l'erreur de l'espace, les comptes en attente ou refusés, le papier.
168. **Un seul fichier affiché, le PNG 160 × 112** (masque et `<img>`), sans `<picture>` ni `image-set()` ; l'AVIF reste la
     source dans `src/assets`. Le PNG est lu partout, y compris par les anciens Safari.
169. **Production des images sans dépendance** : Edge sans interface, fond transparent (`--default-background-color=00000000`
     et `Emulation.setDefaultBackgroundColorOverride`), transparence vérifiée par décodage du PNG avant intégration.
170. **Favicon** : logo blanc sur carré terracotta arrondi, marge de 18 %, PNG 32 px et icône Apple 180 px ; `favicon.svg`
     retiré ; pas d'`og:image` (point ouvert 73 conservé).
171. **Tailles** : barres latérales 44 px, connexions 48 px (36 px sur mobile), pages centrées 56 px, en-têtes de statut 36 à
     40 px, vitrine 48 px, fiche d'accès 36 px, impressions de l'impact 32 px ; largeur par le ratio, sans décalage de mise
     en page. Contours de focus des liens : blanc sur terracotta (5,22) et vert (6,14), encre sur jaune (7,50) et orange
     (5,71) ; thème inchangé dans les barres latérales.
172. **Titre du hero plus sobre** (F14.2) : taille fluide `clamp(32px, 26px + 1,8vw, 54px)` (32,5 px à 360 px, 49 px à 1280 px,
     plafond 54 px), interligne 1,12, largeur de 22 ch au plus ; titres de section 26 px sur mobile et 36 px sur PC
     (interligne 1,2) pour garder l'échelle hero > sections > cartes ; contenu et couleurs inchangés.

## Écarts

- `--legacy-peer-deps` remplacé par l'exécution `npx` isolée (voir décision 3).
- L'élève n'a pas de navigation basse sur mobile (une seule entrée, décision 112).
- **« Mon profil » sans maquette** (F13) : composants et jetons existants, à valider avec le design.
- **Pas de recadrage** de la photo ni du logo (F13, décision 129) : l'image part telle quelle ; une photo est coupée
  au centre par `object-cover`, un logo jamais.
- **Nom, ville, pays et e-mail non modifiables** par l'école et l'intervenant ; profils de l'élève, du donateur et de
  la Fondation en lecture seule (aucun point d'accès de modification).
- **Avatars ajoutés** là où la maquette ne montre que du texte (détail d'une demande ou d'une rencontre chez
  l'intervenant et la Fondation, auteur d'un retour) : même taille que les initiales existantes.
- **« Impact des rencontres » sans maquette** (F16) : composants et jetons existants, à valider avec le design ; fiche,
  graphiques, export et impression ajoutés en F16.1, sans maquette non plus.
- **Logo** (F17) : la maquette écrit « FondationM » en Lilita (crème, terracotta ou encre) ; le logo le remplace, en blanc
  sur les fonds foncés (au lieu de la crème) et en masque encre ou terracotta ailleurs.
- **Barre latérale** (F16.1) : 6 px entre les entrées au lieu des 4 px de la maquette ; icônes (absentes de la maquette,
  ajoutées en F4) dans une case fixe de 24 px.
- **Vitrine sans maquette** (F14) : structure proposée et validée, à revoir avec le design ; texte « Le projet »
  corrigé (sans « en classe ou en ligne ») ; animations légères ajoutées (décision 147), absentes des maquettes de
  l'application.

## Écarts maquette / backend

| Élément de la maquette | Situation dans le contrat | Choix frontend |
| --- | --- | --- |
| « Prénom et nom » du référent d'établissement | Absent de `RegisterSchoolRequest` et de `SchoolProfileResponse` | Champ non affiché ; « Merci {nom de l'établissement} » sur la page d'attente. **À ajouter côté backend plus tard.** |
| Lien « Lire la charte » | Aucun texte de charte n'existe ; la maquette ne le montre que sur la page d'attente (« Lire la charte des rencontres ») | Affiché inactif sur la page d'attente de l'école, retiré des formulaires d'inscription |
| Lien « Modifier » de la page d'attente | Aucun point d'accès de modification pour un compte en attente | Non affiché |
| Case « Rester connecté », lien « Mot de passe oublié » (connexion) | Pas de point d'accès | Non affichés |
| Encadré « Ce trimestre · 1 240 jeunes » (W3, W4) | Aucune donnée publique d'impact avant connexion | Non affiché : la colonne s'arrête au texte |
| « Identifiant » de l'élève (W5, « khadija.ba.sor ») | `LoginRequest` n'a que `email` ; un élève est créé avec un e-mail | Convention `{identifiant}@eleve.fondationm.sn` (point ouvert 20) |
| Motif de refus « facultatif » (maquette) | `RejectAccountRequest.reason` : ni obligatoire ni de longueur minimale (`minLength: 0`, `maxLength: 1000`) | Obligatoire côté client (1 à 1000 caractères). **Le backend devrait l'exiger ou le documenter.** |
| « Délai » de traitement d'une demande | Absent du contrat | Non affiché |
| Date et auteur de la décision | `decidedAt` fourni ; aucun auteur | « Décision du {date} » ; pas d'auteur |
| « Un e-mail de bienvenue lui a été envoyé » | Le backend n'envoie aucun e-mail | Phrase retirée |
| Code d'erreur « compte déjà traité » | Non documenté (aucune réponse d'erreur dans le contrat) | Tout 409 traité comme « déjà traité » (décision 22). Code vraisemblable : `INVALID_STATUS_TRANSITION` (HTTP 409), non documenté |
| Ordre de la liste des comptes | Non précisé (pas de paramètre de tri) | Ordre du serveur |
| Motif du refus d'une demande « facultatif » (maquette) | `ReasonRequest.reason` : clé obligatoire mais `minLength: 0`, `maxLength: 500` | Obligatoire côté client (1 à 500 caractères) |
| Règles d'un créneau (durée 15 min – 8 h, début à venir, pas de chevauchement) | Absentes de `CreateSlotRequest` (deux chaînes `startAt` / `endAt`) | Vérifiées côté client (décision 28) ; le serveur reste juge |
| Codes `SLOT_OVERLAP`, `SLOT_NOT_AVAILABLE`, `SLOT_HAS_PENDING_MEETINGS`, `INVALID_STATUS_TRANSITION`, `SLOT_PASSED` | Réellement renvoyés (HTTP 409) mais absents du contrat | Messages dédiés (décision 32) |
| Filière de la classe | Absente de `ClassInfo` (`title`, `studentCount`) | Non affichée |
| « Dans votre zone » | Aucun champ | Calculé : ville et pays de l'école = ceux de l'intervenant |
| Format du créneau dans une rencontre | `SpeakerMeetingResponse` ne donne que le format choisi (`format`) et `place` | Format choisi et lieu affichés |
| Invite « Partager mon retour » (agenda de l'intervenant) | Pas d'indicateur dans les rencontres ; seulement `/api/speaker/feedbacks/awaiting` | Bandeau toujours omis (décision 33) ; lien « Mon retour d'expérience » sur une rencontre réalisée et rencontres à raconter dans « Mon impact » (F9) |
| Agenda d'un mois donné | Pas de filtre par période sur les créneaux ni sur les rencontres | Toutes les pages chargées une fois (point ouvert 9) |
| Créneaux libres passés | `includePast=false` par défaut | Non chargés ; les rencontres passées restent visibles |
| Filtre « Date » de l'annuaire (téléphone) | Aucun filtre par date sur `GET /api/school/speakers` | Bouton omis |
| « Ma zone d'abord » | Aucun tri documenté | Deux requêtes (décision 38) |
| « Prochains créneaux · {format} » (2 créneaux) sur chaque carte | L'annuaire ne renvoie que `nextSlotStartAt` et `availableSlotsCount` | Un créneau, sans format (décision 39). **Backend : prochains créneaux et formats dans l'annuaire.** |
| Surtitre « Disponibles surtout en ligne » du panneau de ville | Aucun format dans les statistiques ni dans l'annuaire | Omis ; « Votre zone » ou « Autre zone · en ligne possible » |
| Position des villes sur la carte | Aucune coordonnée dans `CityCount` | Table de la maquette (8 villes) ; autres villes en pastilles seulement |
| Chiffres de la carte sous filtres | `/stats` n'accepte aucun filtre | Comptage de l'annuaire filtré (décision 67, point ouvert 21) |
| Statut « Connecté·e » / « Code remis, pas encore connecté·e » (W5-E2) | `StudentResponse` sans information de connexion | « Fiche à remettre » / « Accès créé » (point ouvert 23) |
| Élève « sans accès » et « Donner l'accès à tous » (W5-E2) | L'élève est créé avec son compte (`email` + `password` obligatoires) | « Imprimer les fiches ({n}) » et « Ajouter plusieurs élèves » |
| Relire le code d'un élève | Aucun point d'accès | Code affiché une seule fois ; « Nouvelle fiche » (`POST …/password`) |
| Citation de présentation de l'intervenant | `motivation` | Affichée si renseignée |
| Prénom et nom du référent (carte utilisateur) | Absents (déjà noté) | Initiales et nom de l'établissement |
| Lien « Voir la demande » du bandeau de refus | — | Lien vers la rencontre dans « Mes rencontres » depuis F5 |
| Classe : intitulé | `CreateClassRequest.title` accepte une chaîne vide (`minLength: 0`) | Obligatoire côté client (1–100) |
| Classe : filière | `fieldOfStudy` existe côté école (absent de `ClassInfo` côté intervenant) | Demandée à la création, non affichée dans le choix |
| Codes d'erreur de `POST /api/school/meetings` | Aucun dans le contrat ; statut HTTP non garanti | Traités par code (décision 43) |
| Libellé « SÉNÉGAL » de la carte (`#B8AE98` sur `#F7F3EA`) | — | Contraste 1,99:1, couleur conservée (point ouvert 16) |
| Cases « Intervenant » / « Fondation M » (W1-E5) | Pas de décision par partie dans `SchoolMeetingResponse` | Déduites du statut (décision 50) ; « Presque confirmée » (intervenant d'accord, Fondation en attente) impossible |
| Métier de l'intervenant (W1-E5) | Absent de `SpeakerInfo` | Lu dans la fiche `GET /api/school/speakers/{id}` (décision 49), omis si 404 |
| « Partager mon retour » (W1-E5, bandeau, cellule, détail) | — | Liens vers `/ecole/retours/{id}` depuis F9 |
| Atténuation des rencontres passées (`opacity: 0.8`) | — | Non appliquée : contraste 3,75 et 4,00 (décision 48) |
| Liste « Passées » sur PC | Absente de la maquette PC | Ajoutée sous « À venir », repliable |
| Lignes des listes mobiles (W1-E5) | Maquette mobile : « Mar 17 nov. · {classe} » sans l'heure | Même format que le PC, heure comprise |
| Déconnexion | Absente de la maquette (barre latérale et navigation basse) | PC : lien sous la carte ; mobile : avatar de l'en-tête → menu « Se déconnecter » |
| Avatar d'en-tête mobile | Absent de la maquette sur W3-comptes, W2-E9, W1-E4, W1-E5 (bouton « + ») | Ajouté sur ces pages pour la déconnexion |
| Entrées de navigation sans écran | La maquette les montre actives, avec pastilles | Plus aucune : toutes les entrées ont leur écran depuis F11 |
| Pastilles de la navigation basse | Absentes de la maquette mobile | Conservées (`#B8492A`/blanc) |
| « Requêtes donateurs » (Fondation) sur mobile | Absente de la navigation basse de la maquette (5 entrées) | Absente aussi |
| Carte utilisateur école / Fondation | Maquette : nom du référent, « Samirath · Chargée de programme » | Établissement + ville ; « Fondation M » + « Équipe du programme » (données absentes) |
| Métier de l'intervenant (W3-demandes, W3-rencontres) | Absent de `SpeakerInfo` | « ville · 2 premières compétences » ; panneau « avec {Nom} » sans métier (point ouvert 31) |
| « Mame Diarra », « Cheikh T. », « Sor » (pastilles W3-rencontres) | Ni prénom séparé ni nom court d'école | Premier mot du nom, mot distinctif de l'école (décision 80, point ouvert 32) |
| Pastilles « Demandes » / « Rencontres » de la navigation | Aucun compteur | Calculées sur toutes les rencontres (point ouvert 27) |
| « Délais de validation » (W3-pilotage) | Aucune donnée | « Notes moyennes » (point ouvert 33) |
| « {n} encore attendus » (retours, W3-pilotage) | Aucune donnée | « {n} à valider » (point ouvert 34) |
| « Bonjour Samirath » (W3-pilotage) | Compte Fondation sans profil | « Bonjour l'équipe » (point ouvert 35) |
| « En cours », plusieurs messages, « Rouvrir », « Mécène depuis 2024 » (W3-requetes) | Un message, une réponse, OPEN / ANSWERED, `DonorInfo` = id + nom | Retirés (point ouvert 37) |
| Code d'erreur « e-mail déjà utilisé » | Non documenté (aucun 409 ni code dans le contrat) | Règle de la décision 16. Code réellement observé : `EMAIL_ALREADY_USED` (HTTP 409, message « Cette adresse e-mail est déjà utilisée. ») |
| Champs structurés des retours (classe, émotions, récits) | Un seul `comment` libre de 2000 caractères | Sérialisés en blocs étiquetés (décision 87) |
| Note « Dans l'ensemble » de l'école | Aucune maquette ; `rating` facultatif | Non demandée ni envoyée : la note moyenne école des indicateurs restera « — » (point ouvert 44) |
| `rating` de `CreateFeedbackRequest` / `UpdateFeedbackRequest` | Typé `string` avec minimum / maximum | Envoyé en chaîne `"4"` (décision 89, point ouvert 42) |
| « Un mot pour {prénom} / pour la classe » (« transmis tel quel, avec votre prénom ») | Aucun canal de message | Retiré (décision 92, point ouvert 43) |
| « Une remarque pour la Fondation M (facultatif) » | Aucun canal privé vers la Fondation | Retiré (décision 92, point ouvert 43) |
| Auteur « Moussa Ndiaye, référent orientation », « Aïssatou Diop, maroquinière » (W3-retours) | Ni nom du référent ni métier dans `FoundationFeedbackResponse` | Nom de l'établissement ; nom complet de l'intervenant (point ouvert 47) |
| « Envoyer un rappel bienveillant » (W3-retours) | Aucun point d'accès | Retiré, ainsi que « Un petit mot chaleureux aide souvent à le recevoir. » (point ouvert 49) |
| Rencontre réalisée sans aucun retour (W3-retours) | La liste Fondation ne contient que des retours écrits | Non listée (point ouvert 45) |
| « Âge moyen : 17 ans », « Durée : 1 h 30 » en texte libre (W1-E6) | — | Entier en années ; durée en liste par quarts d'heure (décision 97) |
| Erreurs d'un retour (doublon, retour publié, rencontre non réalisée) | Aucune documentée | Lues dans le corps ; doublon traité par relecture puis PATCH (décision 93, point ouvert 41) |
| Liste des retours de l'école (`/ecole/retours`) | — | Sans maquette (décision 96) |
| « Mon impact » : chiffres, thèmes, émotions (W2-impact) | Aucune donnée d'impact de l'intervenant | Non livrés ; seule la section « Mes retours d'expérience » (point ouvert 46) |
| « Rencontres réalisées par mois » (W4-impact, PC et mobile) | Aucune série mensuelle dans `DonorImpactResponse` | Non livré (décision 100, point ouvert 51) |
| Retours en paires école × intervenant, noms d'école, d'intervenant et d'auteur, classe, secteur, filtres par secteur (W4-impact) | `DonorFeedbackResponse` : retours individuels, ville et pays seulement, sans identifiant de rencontre | Retours individuels, filtre « Tous / Écoles / Intervenants » (décision 102, point ouvert 55) |
| « dans 9 régions », « bénévoles, 6 secteurs » | Ni région ni secteur dans l'impact | « dans {n} classes », « bénévoles » |
| « ce trimestre (sept. à nov.) » | Période libre (`from` / `to`) | Trimestre civil, comme F8 (« ce trimestre » / « depuis janvier ») |
| « Les noms des élèves ne sont jamais affichés » | Texte libre non modéré | Texte vrai de la décision 103 (point ouvert 52) |
| « Bonjour M. Diaw » | `DonorProfileResponse` : `name` seulement, sans civilité | « Bonjour {nom} » |
| « Mécène depuis 2024 » (carte utilisateur) | Seule la date de création du compte (`createdAt`) | Retiré ; e-mail à la place (point ouvert 57) |
| « Samirath » (encart, bulles, attente, texte indicatif) ; statut « En cours », fil de messages (W4-requetes) | Aucun membre de la Fondation nommé ; OPEN / ANSWERED, une réponse | « la Fondation M » ; deux états (décision 105) |
| « vous serez prévenu par e-mail » ; « l'accès reçu par e-mail » (W4) | Le backend n'envoie aucun e-mail | Retiré ; « Utilisez l'accès remis par la Fondation M. » (décision 108) |
| « n'a pas encore ouvert votre requête » | Aucun statut de lecture | « n'a pas encore répondu » |
| « Cet avis apparaîtra ici dès qu'il aura été validé » | Seuls les retours publiés sont transmis | Retiré |
| Requête envoyée deux fois (réponse perdue) | Aucune clé d'idempotence ni code d'erreur documenté | Relecture prudente (décision 104, point ouvert 56) |
| Secteur et pastille de couleur de l'intervenant (W5-E19) | Absent de `SpeakerView` | Retirés |
| « Son parcours » (W5-E19) | Absent ; `motivation` existe mais est écrite pour la Fondation | Retiré ; `motivation` non lue (décision 113, point ouvert 58) |
| Métier « Ingénieure data » (W5-E19) | `jobTitle` déclaré par le schéma, pas par la description | Affiché s'il est présent (point ouvert 58) |
| « Terminale S2 · Lycée de Sor » (carte utilisateur élève) | `StudentProfileResponse` sans établissement | « Terminale S2 » (point ouvert 62) |
| « En ligne, en salle informatique » (W5-E19) | Rencontres en classe (F6.1) ; `format` peut encore valoir ONLINE | « En classe · {lieu} » ; ONLINE affiché tel quel (décision 116) |
| Rencontre annulée de la classe | Jamais renvoyée (CONFIRMED et COMPLETED seulement) | Disparaît ; phrase dans « Bon à savoir » (point ouvert 60) |
| « Prête à découvrir son métier ? », « Faut-il être fort en maths » | — | Phrases neutres en genre (décisions 111 et 115) |
| « dont 112 filles » (W2-impact) | L'intervenant ne voit pas les chiffres de classe saisis par l'école | Retiré (point ouvert 65) |
| « 5 thèmes abordés », « Les thèmes que vous avez abordés » (W2-impact) | Aucune donnée de thème | Retirés (point ouvert 64) |
| « Le mot du Lycée de Pikine, transmis par la Fondation M » (W2-impact) | Aucun canal de message | Retiré (points ouverts 43 et 66) |
| Élèves rencontrés, établissements (W2-impact) | Ni identifiant d'école ni de classe dans `SpeakerMeetingResponse` | Clés dérivées (décision 121, point ouvert 63) |
| Quatrième carte (thèmes) | — | Trois cartes (décision 122) |

## Points ouverts

1. **`Retry-After` non lisible par le navigateur.** Le backend annonce cet en-tête sur les 429, mais
   le CORS n'expose que `X-Request-Id` (`Access-Control-Expose-Headers`, vérifié le 23/11/2026). Le
   frontend affiche donc « Trop de tentatives. Patientez un peu avant de réessayer. » sans le délai.
   Correctif côté backend : ajouter `Retry-After` aux en-têtes exposés ; aucun changement frontend nécessaire.
2. **Schéma d'erreur** : documenté depuis le contrat de F13 (`ApiError` et ses codes, section « Codes d'erreur du
   contrat ») ; il reste lu de façon défensive, les réponses d'erreur n'étant pas décrites pour chaque point d'accès.
3. **`MeResponse` sans champs obligatoires** dans le contrat : le frontend rejette une réponse sans `id`,
   `role` ou `status` (`INVALID_RESPONSE`). Le backend envoie aussi des `null` explicites, non déclarés
   (`nullable`) dans le contrat ; le frontend les traite comme absents. Marquer ces champs `required` côté backend rendrait les types plus précis.
4. **Expiration du jeton (8 h)** : gérée au premier 401 ; pas de déconnexion préventive basée sur `expiresIn`.
5. **Champs obligatoires du contrat** : `email`, `schoolName`, `city`, `country` et `fullName` sont déclarés
   `minLength: 0`. Le frontend refuse les valeurs vides ; le backend devrait les rejeter aussi (`@NotBlank`).
   `schoolType`, `referentRole`, `phone`, `jobTitle`, `sector` et `charterAccepted` sont facultatifs côté
   serveur alors que le frontend les exige (décision 12) : un client direct de l'API peut s'en passer.
6. **Filtres de `GET /api/foundation/accounts`** : `role` est obligatoire, et `role` comme `status`
   n'acceptent qu'une valeur. « Déjà traités » passe donc par des pastilles (un rôle et un statut à la fois) ;
   une vue « tous les comptes traités » demanderait un filtre multiple côté backend.
7. **`INVALID_STATUS_TRANSITION`** à confirmer et à documenter dans le contrat, avec les autres réponses
   d'erreur de la validation et du refus (404 d'un compte inconnu, 400 du motif).
8. **Mise à jour du badge** : seulement après une action dans cet écran ou un rechargement ; pas de
   rafraîchissement périodique des comptes en attente.
9. **Pas de filtre par période ni par décision** sur `GET /api/speaker/slots` et `GET /api/speaker/meetings` :
   toutes les pages sont chargées (`size=100` demandé, 25 pages au plus, avertissement « tous les éléments
   n'ont pas pu être affichés » au-delà). Des paramètres `from` / `to` et `myDecision` côté backend
   éviteraient ce parcours.
10. **Taille de page maximale non documentée** : le frontend demande `size=100` et suit le `totalPages`
    renvoyé ; à confirmer côté backend.
11. **Rafraîchissement** : pas de rechargement périodique ; une décision de la Fondation ou une nouvelle
    demande n'apparaît qu'après une action ou un rechargement de la page.
12. **Codes d'erreur des créneaux et rencontres** (décision 32) à documenter dans le contrat.
13. **À vérifier avant de réactiver le format** (`ONLINE_MEETINGS_ENABLED`) : `GET /api/school/speakers?format=IN_PERSON`
    (et `format=ONLINE`) inclut-il les intervenants dont les créneaux sont BOTH ? Vérification : compte école validé,
    appel avec `Authorization: Bearer {jeton}`, un intervenant aux créneaux tous BOTH doit y figurer. Tant que ce n'est
    pas vérifié, l'annuaire n'envoie aucun filtre de format (F6.1). Approximation connue : « {n} créneaux libres » et
    « Prochain créneau » des cartes de l'annuaire peuvent compter un créneau ONLINE hérité, non proposé à la demande.
14. **Annuaire** : pas de tri, pas de prochains créneaux ni de formats par intervenant, pas de filtre par
    date, un seul secteur par requête ; taille de page maximale non documentée (100 demandé).
15. **Codes d'erreur de la demande** à documenter (`SLOT_NOT_AVAILABLE`, `SLOT_PASSED`,
    `CLASS_SLOT_OVERLAP`, `CLASS_FULL`, `STUDENT_COUNT_TOO_LOW`, statut HTTP et seuil d'effectif) ; le sens
    exact de `CLASS_FULL` est supposé (« la classe ne peut plus recevoir de demande »).
16. **Contrastes en échec, couleurs conservées comme demandé** : avatar de la carte Fondation
    (terracotta sur crème, 4,26:1) et libellé décoratif « SÉNÉGAL » de la carte (1,99:1).
17. **Conformité à la maquette** : F5.1 a corrigé les écarts relevés ; ceux qui restent (backend, contraste,
    comportement) sont dans « Écarts de design restants ».
18. **Décisions par partie d'une rencontre** (intervenant / Fondation) absentes des réponses de l'école :
    un champ du type `speakerDecision` / `foundationDecision` permettrait « Presque confirmée ».
19. **Retours d'expérience de l'école** : deux listes complètes chargées pour connaître l'état de chaque
    rencontre ; un champ `feedbackStatus` dans `SchoolMeetingResponse` éviterait ces requêtes.
20. **Identifiant des élèves** : la connexion élève complète un identifiant sans « @ » avec
    `@eleve.fondationm.sn` (`lib/studentLogin.ts`). Le lot « Mon établissement » devra créer les comptes élèves
    avec cette adresse générée (identifiant lisible = partie avant le « @ », `studentIdentifier`).
    **Backend : un vrai champ identifiant éviterait cette convention.** Appliquée par « Mon établissement » (F6) :
    `{prénom}.{nom}.{suffixe}@eleve.fondationm.sn`.
21. **Filtres sur `/api/school/speakers/stats`** : sous un filtre, la carte charge tout l'annuaire filtré (25 pages au
    plus, « Chiffres partiels » au-delà). **Backend : des filtres `sector`, `format`, `q` sur `/stats` éviteraient ce
    parcours.** Les statistiques et l'annuaire peuvent aussi ne pas compter les mêmes intervenants (non documenté).
22. **Codes d'erreur des classes et des élèves non documentés** : `CLASS_NOT_EMPTY`, `CLASS_HAS_MEETINGS`,
    `STUDENT_COUNT_TOO_LOW`, `CLASS_FULL`, `EMAIL_ALREADY_USED` sur `POST /api/school/classes/{classId}/students`
    (statut HTTP et corps à confirmer).
23. **Statut de connexion d'un élève** : `StudentResponse` ne dit pas si l'élève s'est connecté. **Backend : un champ
    `lastLoginAt` ou `mustChangePassword` permettrait « Connecté·e » / « Code remis, pas encore connecté·e ».**
24. **Changement de mot de passe imposé à un élève créé par l'école (à vérifier)** : `MeResponse` expose déjà
    `mustChangePassword` dans `openapi.json`. Vérification : se connecter avec un élève fraîchement créé, `GET /api/me`,
    lire `mustChangePassword`. Si `true`, remplacer `ACCESS_NOTE` (une ligne, `establishmentText.ts`). **Depuis F11** : la
    connexion élève garde l'aide « Première connexion ? Tu choisiras ton mot de passe juste après. » ; à vérifier avec un
    vrai compte élève créé par une école. Si le serveur n'impose pas le changement, il faudra retirer cette phrase
    (`pages/login/LoginForm.tsx`).
25. **« Voir ce que l'élève verra » / « Vue élève »** omis jusqu'au lot de l'espace élève (W5-E19) : une seule session
    par onglet ; l'aperçu réutilisera les composants de cet espace avec les rencontres de la classe (F6-Q5).
26. **Vraie carte géographique (non implémentée)** : fond OpenStreetMap avec zoom = autre design que la maquette.
    Coût : bibliothèque (Leaflet ≈ 40 kB compressé, MapLibre ≈ 200 kB), fournisseur de tuiles avec clé et facturation
    (la politique d'OSM exclut un usage applicatif soutenu), RGPD (chaque tuile envoie l'adresse IP à un tiers :
    mention, sans doute consentement), poids sur réseau mobile, coordonnées réelles des villes, lisibilité moindre
    qu'un schéma à 8 cercles.
27. **Compteurs de la navigation Fondation** : « à traiter » et « à marquer » chargent toutes les rencontres sur chaque
    page Fondation. **Backend : un compteur (À traiter / À marquer) éviterait de tout charger.**
28. **Codes d'erreur des rencontres de la Fondation non documentés** (`validate`, `refuse`, `complete`, `cancel`) :
    `INVALID_STATUS_TRANSITION`, `SLOT_NOT_AVAILABLE`, `SLOT_PASSED` traités par leur code, les autres par le message du
    serveur.
29. **`awaitingFoundation`** : désormais documenté dans `GET /api/foundation/indicators` (PENDING avec la décision de
    la Fondation PENDING, même règle que le filtre de `GET /api/foundation/meetings`) ; cohérent avec la règle de F7.
    Point fermé ; le filtre reste inutilisé (toutes les rencontres sont chargées).
30. **`reason` vide à vérifier** avec un compte Fondation : le contrat l'accepte (`minLength: 0`) ; si le serveur le
    refuse, son message s'affiche sous le champ.
31. **Métier de l'intervenant absent** de `SpeakerInfo` : « ville · compétences » à la place. **Backend : `jobTitle` dans
    `SpeakerInfo`.**
32. **Nom court d'école et prénom séparé absents** : « Sor », « Mame » sont dérivés du nom complet ; « Mame Diarra »,
    « Cheikh T. » de la maquette ne sont pas reproductibles.
33. **Délais moyens de validation** (comptes, demandes, retours) absents des indicateurs : carte remplacée par « Notes
    moyennes ». **Backend : délais moyens.**
34. **Retours « encore attendus »** absents : « {n} à valider » à la place. **Backend : nombre de retours attendus.**
35. **Profil ou prénom du compte Fondation** absent (`profile: null`) : « Bonjour l'équipe ».
36. **Retours à valider par période** : `feedbacks.submittedCount` dépend de la période ; « À faire » utilise l'appel
    sans période. **Backend : un compteur global explicite.**
37. **Statut « En cours » et fil de discussion des requêtes donateurs** absents du contrat (un message, une réponse).
38. **Tri de `GET /api/foundation/feedbacks` non documenté** : le moment marquant est cherché dans la première page de 100.
39. **Identifiant commun** entre `donor-consultations` (`donorId`) et `donors` (`id`) non garanti : e-mail omis s'il ne
    correspond pas.
40. **Changement de mot de passe imposé à un donateur créé par la Fondation** à vérifier (`mustChangePassword`), comme le
    point 24 ; la note de la fiche ne promet rien.
41. **Erreurs des retours non documentées** : réponse d'un PATCH sur un retour publié, d'un POST en double, d'un retour sur
    une rencontre non réalisée. Le frontend ne tente pas de PATCH sur un retour publié et lit tout message dans le corps.
42. **`rating` en chaîne** : à vérifier contre le vrai serveur, que le rating soit lu comme un entier. **Backend :
    `type: integer` dans `CreateFeedbackRequest` et `UpdateFeedbackRequest`.**
43. **Canal de message et canal privé vers la Fondation** absents : « Un mot pour… » et « Une remarque pour la Fondation
    M » retirés. **Backend : un champ de message transmis à l'autre partie et une remarque privée, hors `comment`.**
44. **Note moyenne école** : l'école n'envoie pas de note ; `averageRating.school` restera « — » au tableau de bord.
45. **Rencontres réalisées sans retour** absentes de « Retours d'expérience » (Fondation) : il faudrait joindre les
    rencontres COMPLETED. **Backend : une liste « attendus » côté Fondation.**
46. **Lot « Mon impact » complet** (W2-impact) : livré en F12 pour ce que le contrat permet (élèves, rencontres, heures,
    émotions, calculés côté client) ; filles, thèmes et mot de l'école restent impossibles (points ouverts 64 à 66).
47. **Auteur d'un retour** (nom et fonction du référent, métier de l'intervenant) absent de `FoundationFeedbackResponse`.
48. **Texte non modéré lu par les donateurs** : malgré la ligne d'aide, un prénom d'élève peut être écrit ; la Fondation
    publie sans pouvoir modifier. **Backend ou produit : modération ou refus à prévoir.**
49. **Rappel bienveillant** à l'auteur d'un retour non écrit : aucun point d'accès.
50. **Brouillons effacés à l'expiration de la session** (401) comme à la déconnexion : choix de confidentialité pour les
    ordinateurs partagés ; un récit en cours non enregistré est perdu si la session expire.
51. **Série mensuelle absente de `GET /api/donor/impact`** : l'histogramme « Rencontres réalisées par mois » n'est pas
    livré. **Backend : une série par mois (ou par trimestre) dans la réponse, sans consultation supplémentaire.**
52. **Texte non modéré lu par les donateurs** (suite du point 48) : les prénoms d'élèves écrits dans les récits arrivent
    tels quels dans l'espace donateur ; aucun filtrage côté client n'est tenté.
53. **Adresse donateurs@fondationm.sn** (« Accès perdu ? », connexion donateur) reprise de la maquette, non confirmée par
    l'équipe.
54. **Notes des écoles absentes** depuis F9 : `averageRating.school` est `null` ; la part « écoles » de la note moyenne
    n'est pas affichée.
55. **Aucun lien entre les retours d'une même rencontre** dans `DonorFeedbackResponse` (pas d'identifiant de rencontre) :
    les paires école × intervenant de la maquette sont impossibles. **Backend : un identifiant de rencontre anonyme.**
56. **Doublon d'une requête donateur** : sans clé d'idempotence ni code documenté, seule la relecture prudente de la
    décision 104 évite un double envoi après une réponse perdue.
57. **Début du soutien d'un donateur** absent (« Mécène depuis ») : `createdAt` est la date de création du compte.
58. **`SpeakerView` contredit sa description** (« nom, ville, pays et compétences… Aucune autre donnée ») : le schéma déclare
    aussi `jobTitle`, `organization` et `motivation`. Métier et structure affichés s'ils sont présents ; `motivation`
    ignorée. **Backend : trancher et aligner le schéma sur la description (ou l'inverse).**
59. **Statut de `StudentMeetingResponse`** : l'énumération déclare les 5 statuts, la description seulement CONFIRMED et
    COMPLETED ; les autres sont ignorés côté client.
60. **Rencontres annulées invisibles pour l'élève** : une rencontre annulée disparaît de la liste sans aucune trace
    (« Bon à savoir » le dit). Un statut CANCELLED dans la réponse élève permettrait de l'annoncer.
61. **Pas de maquette mobile pour W5-E19** : version mobile déduite (liste puis détail plein écran, sans navigation basse) ;
    à valider avec le design.
62. **Établissement absent du profil élève** : « Lycée de Sor » de la carte utilisateur n'est pas reproductible.
    **Backend : `schoolName` dans `StudentProfileResponse`.**
63. **Identifiants d'école et de classe absents de `SpeakerMeetingResponse`** : « Mon impact » distingue établissements et
    classes par nom + ville + pays + intitulé ; deux classes homonymes d'une même école sont fusionnées (effectif
    sous-estimé) et la correspondance casse si une école change de nom. **Backend : `school.id` et `schoolClass.id`.**
64. **Thèmes abordés** (W2-impact) : aucune donnée (ni sur la rencontre, ni dans le retour). **Backend ou produit : thèmes
    choisis à la demande ou dans le retour.**
65. **Nombre de filles rencontrées** : l'école le saisit dans son retour (F9), mais l'intervenant n'y a pas accès.
    **Backend : un agrégat par intervenant (filles, présents) sans exposer le retour de l'école.**
66. **« Le mot de la classe » transmis par la Fondation** : aucun canal (suite du point 43).
67. **CSP** (F13) : si une Content-Security-Policy est posée au déploiement, autoriser `img-src https://res.cloudinary.com`
    (affichage) et `connect-src https://api.cloudinary.com` (envoi). Le frontend n'en définit aucune aujourd'hui.
68. **Remplacement immédiat chez Cloudinary** : la signature porte `overwrite` sur le `public_id` du compte ; la nouvelle
    image remplace l'ancienne chez Cloudinary **avant** le `PUT /api/me/photo`. Si le PUT échoue, ou si l'utilisateur
    choisit « Ne pas garder cette image », l'adresse déjà enregistrée peut servir la nouvelle image (cache invalidé).
    **Backend : `public_id` distinct par envoi, ou remplacement confirmé par le PUT.**
69. **`Retry-After` (suite du point 1)** : toujours non exposé ; sur un 429 de la signature, message sans délai.
    **Backend : `Access-Control-Expose-Headers: Retry-After`.**
70. **`maxFileSize` indicatif** : la taille annoncée par la signature est vérifiée côté client, mais la signature ne la
    fait pas respecter par Cloudinary (seuls les paramètres signés le sont) ; la limite réelle reste celle du compte
    Cloudinary.
71. **Schémas fusionnés et `photoUrl` facultatif** : le contrat fusionne les profils, et `photoUrl` peut manquer là où il
    est déclaré ; le frontend le traite comme facultatif partout et n'affiche que les adresses Cloudinary.
72. **Polices de la vitrine** : Lilita One et Nunito viennent de Google Fonts (comme le reste de l'application) ; sans
    réseau vers Google, la vitrine s'affiche avec les polices de repli. Auto-héberger les polices supprimerait ce lien.
73. **Partage de la vitrine** : pas d'`og:image` (aucune image validée) ni d'URL canonique (domaine de production non
    fixé).
74. **Secteur absent des rencontres et des retours** (F16) : il vient de la liste des comptes intervenants validés (un
    appel de plus ; un intervenant qui n'est plus validé apparaît « Secteur inconnu »). **Backend : `sector` dans
    `SpeakerInfo`.**
75. **`SpeakerInfo` des retours** : le contrat y déclare ville, pays et compétences, le backend ne renvoie que `id` et
    `fullName` (suite du point 71). La page Impact ne lit que le nom.
76. **Taille des listes** : la page Impact charge toutes les rencontres et tous les retours (25 pages de 100 au plus,
    « Chiffres partiels » au-delà). **Backend : filtres `from` / `to` sur `GET /api/foundation/feedbacks` et
    `GET /api/foundation/meetings`, ou un agrégat par rencontre.**
77. **Audit des exports** (F16.1) : l'export CSV et l'impression de l'impact ne sont tracés nulle part (aucun point
    d'accès). **Backend : un point d'accès d'audit (qui, quand, quelle période, combien de rencontres) appelé avant le
    téléchargement.**
78. **Export côté serveur** : le CSV est construit dans le navigateur à partir des listes chargées (25 pages de 100 au
    plus) ; au-delà, l'export est partiel comme la page (« Chiffres partiels »).
79. **Titre du hero en 3 lignes** (F14.2) : impossible avec le texte validé (103 caractères) et une ligne de 22 ch ; il
    faudrait un texte plus court, ou un titre court (« Les Tisseurs de Destin ») suivi d'une phrase en sous-titre, ce
    qui change la structure validée en F14.

## Écarts de design restants

Après F5.1, seuls restent les écarts qui ne peuvent pas être corrigés. Chacun indique le fichier, la valeur
attendue (maquette) et la raison.

| Écran | Fichier | Attendu (maquette) | Raison |
| --- | --- | --- | --- |
| Connexion école / intervenant | `pages/login/SchoolLoginPage.tsx`, `SpeakerLoginPage.tsx` | Aucune maquette (W1-E1 ne dessine que l'inscription) | Colonne W1-E1 / W2-E1, formulaire aux valeurs de W3, textes « Bon retour parmi nous » / « Connectez-vous avec votre adresse e-mail. ». |
| Connexion Fondation / donateur (W3, W4) | `components/layout/LoginSplitLayout.tsx` | Encadré « Ce trimestre · 1 240 jeunes » | Aucune donnée publique d'impact avant connexion. |
| Connexion (W3, W4) | `pages/login/LoginForm.tsx` | « Rester connecté(e) », « Mot de passe oublié ? » | Pas de point d'accès backend (déjà noté). |
| Connexion Fondation (W3) | `components/layout/LoginSplitLayout.tsx` | Crème `#FDE7A6` sur terracotta | Contraste 4,26:1 : `#FFF0C4` (4,60:1), décision 10. |
| Connexion élève (W5) | `pages/login/StudentLoginPage.tsx` | Pastille « Artisanat » blanc sur orange | Contraste 2,82:1 : encre (5,71:1). |
| Connexion élève (W5) | `pages/login/LoginForm.tsx` | « Identifiant » libre | Envoyé comme `{identifiant}@eleve.fondationm.sn` (point ouvert 20). |
| Connexion donateur (W4 mobile) | `components/layout/LoginSplitLayout.tsx` | Pied mobile « Accès réservé à l'équipe. Accès perdu ? … » | Phrase de l'équipe recopiée par erreur dans la maquette : pied de la colonne PC (« Votre accès vous a été envoyé par la Fondation M. ») sous le formulaire, phrase « Accès perdu ? … » dans la carte. |
| Connexion (W3, W4, W5 mobile) | `components/layout/LoginSplitLayout.tsx`, `LoginForm.tsx` | Phrase de pied hors de la carte | Pied du formulaire dans la carte (comme sur PC), note de la colonne sous la carte. |
| Toutes les connexions | `pages/login/PersonaLinks.tsx` | Aucun lien entre les pages de connexion | Ajoutés (« Vous êtes : … », « Vous êtes une école ou un intervenant ? Se connecter »). |
| Inscription (W1-E1, W2-E1) | `components/layout/AuthSplitLayout.tsx` | Logo, titre et sous-titre `#FDE7A6` sur terracotta | Contraste 4,26:1 : `#FFF0C4` conservé (décision 10). |
| Inscription | `pages/register/PlaceFields.tsx`, `lib/places.ts` | « Zone (ville) » : 5 villes du Sénégal, aucune pour les autres pays | 11 villes ajoutées pour le Sénégal (liste validée) ; Zone en champ libre pour un autre pays (la maquette n'en donne aucune). |
| Inscription école | `pages/register/RegisterSchoolPage.tsx` | Champ « Prénom et nom » du référent | Absent du contrat (déjà noté). |
| Inscription | idem | Aide « 8 caractères minimum, dont un chiffre » | Décision validée G4 : « 8 caractères minimum ». |
| Attente (W1-E1-attente, W2-E7) | `pages/PendingAccountPage.tsx` | Lien « Modifier » ; référent « Moussa Ndiaye, … » | Pas de point d'accès de modification ; nom du référent absent. |
| Attente | idem | « nous vous écrirons à … », « À venir · e-mail de bienvenue », « Vous recevrez un e-mail … » | Décision G6 : aucun texte ne promet d'e-mail. |
| Attente | idem | Pas de bouton « Actualiser mon statut » (seulement un bouton de prototype) | Fonction conservée (relit `/api/me`). |
| Comptes (W3-comptes) | `pages/foundation/AccountDetail.tsx` | Fait « Formats » (intervenant), « Référent » (école) | Absents d'`AccountResponse`. |
| Comptes | idem | « Pourquoi il / elle veut transmettre » | Genre inconnu : « Pourquoi il ou elle veut transmettre ». |
| Comptes | idem | Seulement 4 faits | Pays, e-mail, téléphone et charte conservés en plus (utiles à la vérification). |
| Comptes | `pages/foundation/RejectForm.tsx` | Motif « (facultatif, …) » | Motif obligatoire (décision 21). |
| Comptes | `pages/foundation/AccountsPage.tsx` | Surtitre « E11 · E12 » | Code d'écran : « Comptes » (décision validée). |
| Agenda (W2-E8) | `pages/speaker/SlotForm.tsx` | Heures proposées de 8h00 à 17h30 | Pas de 15 min de 0h00 à 23h45 (décision 28) : comportement inchangé. |
| Agenda (W2-E8) | `pages/speaker/SlotForm.tsx`, `speakerText.ts` | Champ « Format » (« En classe », « En ligne », « En classe ou en ligne ») | Retiré volontairement (F6.1, décision 74) : rencontres en classe seulement ; BOTH affiché « En classe ». |
| Demandes (W2-E9) | `pages/speaker/RequestDetail.tsx` | Fait « Format souhaité » | Retiré (toujours en classe), sauf demande ONLINE ancienne (décision 74). |
| Agenda | `pages/speaker/AgendaItemDetail.tsx` | Ligne « Retour d'expérience » et bouton « Partager mon retour » d'une rencontre réalisée ; invite du bandeau | Lien « Mon retour d'expérience » vers le formulaire (F9), sans état du retour ; bandeau omis (décision 33). |
| Retour école (W1-E6 mobile) | `pages/feedback/FeedbackEditor.tsx` | Libellé « Présents » sur mobile | « Élèves présents » partout (un seul libellé accessible). |
| Retour école (W1-E6) | `pages/feedback/FeedbackEditor.tsx` | Fil d'Ariane « Mes rencontres / Retour d'expérience · {nom} » | « Retours d'expérience / … » : la page de liste existe désormais. |
| Retours (W1-E6, W2-E10) | `pages/feedback/FeedbackEditor.tsx` | Textes d'exemple dans les récits (prénoms d'élèves) | Champs vides, aides seulement (décision 92). |
| Retour intervenant (W2-E10) | `routes/routes.tsx` | Fil « Mon impact / Retour d'expérience » | Formulaire sur `/intervenant/retours/{id}` (contrat validé) : l'entrée « Mon impact » n'y est pas surlignée. |
| Retours (W3-retours) | `pages/foundation/feedbacks/FeedbacksPage.tsx` | Surtitre « E14 » | Code d'écran : « Rencontres racontées ». |
| Retours (W3-retours) | `pages/foundation/feedbacks/FeedbackPairViews.tsx` | Accent orange `#EF7A0A` de la carte intervenant | Bande décorative seulement : blanc sur orange = 2,82:1, aucun texte dessus. |
| Agenda | `pages/speaker/MonthGrid.tsx` | Pastille Confirmé / Réalisé « 10h00 · Thiès » seule | Seconde ligne d'état conservée (décision 59, accessibilité). |
| Agenda | `pages/speaker/MonthGrid.tsx` | « + Créneau » seulement sur les jours à venir sans élément (hors aujourd'hui) | Publication possible aujourd'hui et sur un jour occupé (décision 28) : comportement inchangé. |
| Demandes (W2-E9) | `pages/speaker/RequestDetail.tsx` | « Filière · élèves » | Filière absente de `ClassInfo` : « Élèves ». |
| Demandes | idem | Motif « (facultatif, transmis par la Fondation M) » | Motif obligatoire (décision 30). |
| Demandes | `pages/speaker/RequestsPage.tsx` | Onglet « Refusées · n » | « Refusées ou annulées · n » (décision E1 validée). |
| Demandes | `pages/speaker/RequestDetail.tsx` | Pas de fait « Lieu » | Conservé : lieu choisi par l'école, utile à l'intervenant. |
| Annuaire (W1-E3) | `pages/school/SpeakerCard.tsx` | « Prochains créneaux · {format} » (2 créneaux) | L'annuaire ne renvoie que `nextSlotStartAt` (décision 39). |
| Annuaire | `pages/school/NetworkSection.tsx` | Surtitre « Disponibles surtout en ligne » ; pastilles de ville sur mobile | Aucune donnée de format ; sur mobile le choix de ville passe par la carte et le filtre « Zone ». |
| Annuaire (carte) | `pages/school/NetworkMap.tsx` | Villes à 0 absentes ; aucun repère de la ville de l'école | Ajoutés : cercle blanc à bord pointillé, losange et « · vous » (F6-bis). |
| Annuaire (carte) | `pages/school/mapCities.ts` | — | Cibles de 24 px au moins sur mobile pour Saint-Louis–Louga et Dakar–Thiès (médiatrice), pas 44 px ; alternative : filtre « Zone ». |
| Annuaire (carte) | `pages/school/NetworkSection.tsx` | « {n} bénévoles au Sénégal » | Sous filtre : « {n} intervenants correspondent à vos critères » ; « Chiffres partiels » au-delà de 25 pages. |
| Annuaire | `pages/school/SpeakersPage.tsx` | Bouton-filtre « Date » (mobile) | Aucun filtre par date côté backend. |
| Annuaire | `pages/school/SpeakersPage.tsx` | Filtre « Format » (PC et mobile) ; section « Autres zones · disponibles en ligne » (lignes compactes sur mobile) | Retirés volontairement (F6.1, décision 74) : rencontres en classe seulement ; lien « Voir les intervenants des autres zones ». |
| Annuaire | `pages/school/NetworkSection.tsx` | « Autre zone · en ligne possible » | « Autre zone » (F6.1). |
| Demande (W1-E4) | `pages/school/MeetingRequestPage.tsx` | Choix « En classe / En ligne » ; créneaux de tous formats | Retirés (F6.1) : envoi IN_PERSON, créneaux ONLINE seuls non proposés. |
| Inscription, choix du compte | `pages/register/authColumns.ts`, `RegisterChoicePage.tsx` | « … dans vos classes, ou en ligne, … », « en classe ou en ligne » | « … dans vos classes … », « en classe » (F6.1). |
| Annuaire | `pages/school/NetworkMap.tsx` | Libellé « SÉNÉGAL » `#B8AE98` | Contraste 1,99:1, couleur conservée (décoratif, point ouvert 16). |
| Demande (W1-E4) | `pages/school/MeetingRequestPage.tsx` | Libellé « Intervenante » | Genre inconnu : « Intervenant ». |
| Mes rencontres (W1-E5) | voir « Écarts maquette / backend » | Opacité des rencontres passées, « Presque confirmée », liste « Passées » sur PC, heure dans les listes mobiles | Contraste, données absentes, décisions validées. |
| Toutes | `components/layout/AppLayout.tsx`, `UserMenu.tsx` | Pas de déconnexion ; entrées actives avec pastilles | Déconnexion conservée (lien PC, menu avatar mobile) ; toutes les entrées ont leur écran depuis F10. |
| Toutes | `components/layout/roleTheme.ts` | Avatar Fondation `#B8492A` sur `#FDE7A6` | Contraste 4,26:1, couleur conservée (point ouvert 16). |
| Mon établissement (W5-E2) | `pages/school/establishment/EstablishmentPage.tsx` | Sur-ligne « Mon établissement · Élèves · E2 » | Code d'écran retiré (comme « E11 · E12 »). |
| Mon établissement | `pages/school/establishment/StudentTable.tsx` | « Connecté·e », « Code remis, pas encore connecté·e », « Pas encore d'accès » ; résumé « … · {m} déjà connectés » | Données absentes : « Fiche à remettre » / « Accès créé » ; « effectif déclaré {n} » dans le résumé. |
| Mon établissement | `pages/school/establishment/EstablishmentPage.tsx` | « Donner l'accès à tous ({n}) », « Donner l'accès » | Ajout = création du compte : « Imprimer les fiches ({n}) », « Nouvelle fiche », « Ajouter plusieurs élèves » (F6-Q1). |
| Mon établissement | `pages/school/establishment/AccessPanel.tsx` | Code « SOR-XXXX » ; note « L'élève choisira son mot de passe à la première connexion » | 8 caractères aléatoires ; note prudente `ACCESS_NOTE` tant que `mustChangePassword` n'est pas vérifié (F6-Q3). |
| Mon établissement | `pages/school/establishment/AccessPanel.tsx` | « Voir ce que l'élève verra » (PC), « Vue élève » et « Partager la fiche » (mobile) | Omis (F6-Q5) ; « Imprimer la fiche » aussi sur mobile (F6-Q6). |
| Mon établissement | `pages/school/classes/ClassForm.tsx`, `ClassTabs.tsx`, `AccessPanel.tsx` | Aucune gestion de classe ni changement de classe | Ajoutés sans maquette : « + Nouvelle classe », « Modifier / Supprimer la classe », « Changer de classe », « Retirer l'élève ». |
| Mon établissement | `pages/school/establishment/StudentTable.tsx` | Ligne : un seul bouton | Le nom devient aussi un bouton (« {nom} : gérer l'accès ») qui ouvre le panneau de l'élève. |
| Demandes (W3-demandes) | `pages/foundation/meetings/RequestsPage.tsx` | Sur-ligne « E13 » (PC), « E13 · avis en parallèle de l'intervenant » (mobile) | Code d'écran retiré : « Avis en parallèle de l'intervenant » sur PC et mobile. |
| Demandes | idem | Onglet « Refusées » ; aucune rencontre réalisée ou annulée | « Refusées ou annulées » (CANCELLED compris) ; « Confirmées » compte aussi les réalisées (pastille « Réalisée ») (décision 76). |
| Demandes | `pages/foundation/meetings/foundationMeetingState.ts` | « L'école et {prénom} sont prévenus », « dès qu'il aura accepté » | Sans promesse d'e-mail ni prénom deviné (décision 78). |
| Demandes | `pages/foundation/meetings/RequestDetail.tsx` | Case Intervenant « Ingénieur réseaux · Dakar » | « Dakar · Réseaux, Télécoms » (métier absent du contrat). |
| Demandes | idem | Bloc « Rencontre réalisée », bloc d'annulation | Ajoutés (états absents de la maquette). |
| Rencontres (W3-rencontres) | `pages/foundation/meetings/MeetingsPage.tsx` | Sur-ligne « E15 · suivi » / « E15 · suivi du programme » | « Suivi » / « Suivi du programme ». |
| Rencontres | idem | Boutons du bandeau mobile 40 px | 44 px (cible tactile). |
| Rencontres | idem | Flèches de mois atténuées (opacité 0,4) aux bornes | Mois non bornés, pas d'opacité. |
| Rencontres | `pages/foundation/meetings/MeetingPanel.tsx` | Mobile : bouton « Voir les retours (école : … · intervenant : …) » | Cases « Retour école » / « Retour intervenant » et lien « Voir les retours d'expérience » vers `/fondation/retours` (F9), comme sur PC. |
| Rencontres | idem | « avec Amadou Baila, ingénieur réseaux » | « avec Amadou Baila » (métier absent). |
| Tableau de bord (W3-pilotage) | `pages/foundation/dashboard/DashboardPage.tsx` | « Bonjour Samirath », phrase « 18 actions… » | « Bonjour l'équipe » ; phrase accordée, positive à 0. |
| Tableau de bord | `pages/foundation/dashboard/DashboardBlocks.tsx` | Carte « Délais de validation » | « Notes moyennes » (aucune donnée de délai). |
| Tableau de bord | idem | « {n} encore attendus (écoles et intervenants) » | « {n} à valider ». |
| Tableau de bord | idem | Carte demandes « dont 2 depuis plus de 48 h » | « dont {n} en attente depuis 2 jours ou plus » (règle de F7). |
| Tableau de bord | idem | « Ce trimestre » : 4 barres (Sept. à Déc.) | 3 mois du trimestre civil ; « Cette année » : 12 mois (F16). |
| Tableau de bord | idem | Barres et légende « Prévues » / « Annulées » sans contour | Contour 1 px `#4A4A57` (seuil non textuel 3:1). |
| Tableau de bord (mobile) | `pages/foundation/dashboard/DashboardPage.tsx` | Pas de sélecteur de période | Sélecteur conservé (« Cette année » accessible sur téléphone) ; « Rencontres par statut » masqué comme la maquette. |
| Tableau de bord | `pages/foundation/dashboard/DashboardBlocks.tsx` | « Le moment de la semaine » toujours | « Un moment marquant » si le retour a plus de 7 jours. |
| Requêtes (W3-requetes) | `pages/foundation/donors/DonorRequestsPage.tsx` | Sur-ligne « E16 » | « Donateurs ». |
| Requêtes | `pages/foundation/donors/DonorRequestViews.tsx` | « En cours », « Après envoi : … », « Rouvrir la requête », fil de messages, boutons d'insertion (« Chiffres de Saint-Louis (T4) »…) | Retirés : absents du contrat ; pas de chiffres inventés. |
| Requêtes | idem | « Samirath (Fondation M) » ; « Mécène depuis 2024 » | « Fondation M » ; rôle du donateur omis. |
| Requêtes | idem | Bouton « Envoyer » grisé sans texte (blanc sur `#C9BFA8`, 1,8:1) | Bouton actif, message « Écrivez votre réponse avant de l'envoyer. ». |
| Donateurs | `pages/foundation/donors/DonorsTab.tsx` | Aucune maquette | Onglet « Donateurs », création de compte, fiche d'accès et « Nouveau code » (gabarit de la fiche élève de F6). |
| Rapport d'impact (W4-impact) | `pages/donor/ImpactPage.tsx` | Sur-ligne « Rapport d'impact · E17 » | Code d'écran retiré : « Rapport d'impact ». |
| Rapport d'impact | idem | Encart « Ce que vous voyez » dans la barre latérale | Dans la page, au-dessus des retours (barre latérale commune à toutes les personas), texte de la décision 103. |
| Rapport d'impact (mobile) | idem | En-tête sombre, sélecteur crème sur encre | Sélecteur clair de F8 (composant partagé `PeriodTabs`). |
| Rapport d'impact | idem | Histogramme ; pastilles de secteur ; paires et noms | Retirés (décisions 100 et 102). |
| Mes requêtes (W4-requetes) | `pages/donor/RequestsPage.tsx` | Sur-ligne « Mes requêtes · E18 » | « Mes requêtes ». |
| Mes requêtes | `pages/donor/donorModel.ts` | « Envoyée » blanc sur `#EF7A0A` | Contraste 2,82:1 : encre sur orange (5,71:1). |
| Mes requêtes | `pages/donor/RequestsPage.tsx` | Suivi à 3 étapes (Envoyée, En cours, Traitée) | 2 étapes (décision 105). |
| Mon espace (W5-E19) | `pages/student/StudentHomePage.tsx` | Sur-ligne « Mon espace · E19 » | « Mon espace ». |
| Mon espace | idem | Bordure jaune `#E5A60A` de la rencontre choisie | Contraste 2,14:1 (seuil non textuel 3:1) : bordure encre et `aria-pressed`. |
| Mon espace | idem | « Bon à savoir » dans la barre latérale | Dans la page, sous les listes (barre latérale commune à toutes les personas). |
| Mon espace | idem | Pastille de secteur, « Son parcours » | Retirés (décision 113). |
| Mon espace (mobile) | idem, `components/layout/AppLayout.tsx` | Aucune maquette mobile | Liste puis détail plein écran ; pas de navigation basse (une seule entrée) ; menu de l'avatar pour se déconnecter. |
| Mon impact (W2-impact) | `pages/speaker/ImpactSummary.tsx` | Quatre cartes (élèves dont filles, rencontres, heures, thèmes) | Trois cartes, sans « dont {n} filles » ni thèmes (décision 122). |
| Mon impact | idem | Sous-ligne crème `#FDE7A6` sur la carte terracotta | Contraste 4,26:1 : `#FFF0C4` (4,60:1). |
| Mon impact | `pages/speaker/ImpactPage.tsx` | « Les thèmes que vous avez abordés », citation « Le mot du Lycée … » | Retirés (aucune donnée, aucun canal). |
| Mon impact | `pages/speaker/ImpactSummary.tsx` | — | Ajoutés : notes de fiabilité (effectif ou durée inconnus), rencontres en attente de confirmation, « D'après {n} retours sur {m} rencontres réalisées. ». |
| « Mon profil » (toutes personas) | `pages/profile/ProfilePage.tsx` | Aucune maquette | Sections sur fond blanc, jetons existants (écart F13). |
| Photo / logo | `pages/profile/PhotoField.tsx` | — | Pas de recadrage (décision 129) ; cadre blanc du logo 1,00:1 sur la carte (décoratif, décision 135). |
| Vitrine « / » | `pages/home/HomePage.tsx` | Aucune maquette | Structure validée en ÉTAPE A de F14 ; jetons, polices et thèmes de cartes existants ; animations légères coupées par `prefers-reduced-motion` (décision 147). |
| Tableau de bord (W3-pilotage) | `pages/foundation/dashboard/DashboardBlocks.tsx` | « Cette année » : trimestres | 12 mois, initiales sur mobile (décisions 153 et 154). |
| Impact des rencontres | `pages/foundation/impact/ImpactPage.tsx` | Aucune maquette | Tableau PC et cartes mobiles, jetons existants (F16). |
| Barre latérale (toutes les personas) | `components/layout/AppLayout.tsx` | Entrées sans icône, 4 px entre elles | Icônes en case de 24 px, 14 px d'écart, 6 px entre les entrées (décision 156). |
| Impact : fiche, graphiques, export | `pages/foundation/impact/` | Aucune maquette | Fiche en page, graphiques SVG maison, export CSV et impression (F16.1). |
| Toutes les marques « FondationM » | `components/layout/BrandLogo.tsx`, `Logo.tsx` | Texte Lilita « FondationM » | Logo (F17) : blanc sur fond foncé, masque encre ou terracotta ailleurs (décisions 165 à 171). |
