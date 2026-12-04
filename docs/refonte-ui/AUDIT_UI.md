# Audit de l'interface mobile — étape 1

> Relevé fait sur `claude/project-thread-rqhcbg` le 4 décembre 2026. Aucun code modifié.
> Périmètre : `apps/mobile/` (Expo SDK 54, expo-router, MapLibre).

## 1. En une phrase

Les fondations sont **saines** (jetons centralisés, thème clair/sombre, `<Text variant>`), mais
l'interface est au milieu de **deux migrations typographiques inachevées** (Inter → IBM Plex,
puis Bebas Neue par-dessus), avec trois échelles de texte qui cohabitent. C'est la première
cause du rendu « pas fini » : un même écran mélange des titres en Bebas condensé, du corps en
Plex et des restes d'Inter.

## 2. Comment le style est géré aujourd'hui

| Sujet | État | Constat |
|---|---|---|
| Jetons | `src/theme/tokens.ts` | Palette claire + sombre typées (oublier une clé en sombre = erreur TS). Espacements 4/8, rayons, chamfer, ombre du chrome de carte. Très bonne base. |
| Thème | `src/theme/ThemeProvider.tsx` | `useTheme()` utilisé dans **112 fichiers**. Préférence clair / sombre / auto. |
| Typographie | `tokens.ts` + `typography.ts` | **3 familles chargées** (Inter ×5 graisses, IBM Plex Sans ×3 + Condensed + Mono ×4, Bebas Neue) et **3 échelles** : 17 variantes Inter historiques, 10 Plex (`h1`, `txt`, `num`…), 7 Bebas (`h1b`, `btn`, `lblb`…). Usage réel : `txt` 147×, `numSm` 58×, `h2b` 49×, `lblb` 29×, et encore `body`, `heading`, `display`, `caption`, `mono`… |
| Mise en forme | inline + `StyleSheet` | **935 objets `style={{…}}` inline**, `StyleSheet.create` dans seulement 10 fichiers. Lisible, mais difficile à harmoniser en masse. |
| Couleurs en dur | hors `theme/` | ~95 occurrences hex dans 30 fichiers, + **21 `rgba(...)`** (surtout du blanc translucide sur panneaux sombres : `LivePanel`, `TrackingProgress`, itinéraire garagiste). `driving/palette.ts` (36) est une palette dédiée assumée. `map/style.ts` a des couleurs de libellés en dur. `Splash.tsx` en a 13. |
| Tailles en dur | hors `theme/` | 14 `fontSize` littéraux (surtout `IdleCockpit`, `fidelite`), ~14 `borderRadius` littéraux (`carte.tsx`, `UserPuck`, `LivePanel`…). |
| Icônes | `src/ui/icons.tsx` | Jeu dessiné à la main en SVG (une dizaine), pas de bibliothèque. Cohérent mais limité. |
| Carte | `src/map/style.ts` | Style MapLibre maison sur tuiles MapTiler, **une seule version (claire)** : pas de carte sombre. Libellés en Noto Sans. |
| Mode sombre UI | oui | Palette sombre chaude complète. La carte, elle, reste claire. |

### Problèmes de contraste relevés (WCAG AA = 4,5:1 pour du texte courant)

| Couple | Ratio | Verdict |
|---|---|---|
| Texte blanc sur rouge `#E53935` (boutons) | 4,23 | **Échoue** en texte courant |
| Vert succès `#2F8F5B` sur blanc | 4,04 | **Échoue** |
| Discret `#A39D91` sur blanc | 2,70 | **Échoue** (utilisé en texte) |
| Attention `#E0A32E` sur blanc | 2,22 | **Échoue** si utilisé en texte |
| `numSm` à **10 px** | — | Trop petit pour le plein soleil, et c'est la 2e variante la plus utilisée |

## 3. Les écrans (30 fichiers)

Navigation : `Stack` racine → `(drawer)` (tiroir latéral) → `(tabs)` à 3 onglets.

| # | Parcours | Fichier | Lignes | Rôle |
|---|---|---|---|---|
| 1 | Lancement | `src/screens/Splash.tsx` + `nativeSplash.ts` | 302 | Splash animé, dégradé rouge, wordmark |
| 2 | Lancement | `app/index.tsx` | 56 | Aiguillage de démarrage |
| 3 | Auth | `app/connexion.tsx` (+ `ui/AuthHero`, `AuthMark`) | 313 | Connexion / inscription par **téléphone + mot de passe** |
| 4 | Carte | `app/(drawer)/(tabs)/carte.tsx` | **1 012** | Accueil : carte, recherche par nom, chips de filtres, liste de garages, SOS |
| 5 | Carte | `src/screens/CarteSkeleton.tsx` | 118 | Squelette de chargement de la carte |
| 6 | Conduite | `app/(drawer)/(tabs)/conduite.tsx` (+ `src/driving/*`) | 114 | Mode conduite : vitesse, alertes, halo |
| 7 | Garagiste | `app/(drawer)/(tabs)/interventions.tsx` | 422 | File des demandes (onglet visible si garage vérifié) |
| 8 | Navigation | `app/(drawer)/_layout.tsx` | 547 | Tiroir : compte, historique, fidélité, sécurité, réglages |
| 9 | Navigation | `app/(drawer)/(tabs)/_layout.tsx` | 434 | Barre d'onglets personnalisée |
| 10 | SOS | `app/sos/declarer.tsx` | **1 234** | Déclaration de panne (véhicule, photo, description) |
| 11 | SOS | `app/sos/resultats.tsx` | 667 | Garages trouvés, choix |
| 12 | Lieu | `app/garage/[id].tsx` | 475 | Fiche garage : photos, horaires, avis, itinéraire |
| 13 | Suivi | `app/suivi/[requestId].tsx` (+ `src/tracking/*`) | 329 | Suivi en direct du dépanneur |
| 14 | Garagiste | `app/interventions/[requestId].tsx` | 553 | Détail d'une intervention |
| 15 | Garagiste | `app/interventions/route/[requestId].tsx` | 627 | Itinéraire vers le client (panneau sombre) |
| 16 | Garagiste | `app/interventions/sos.tsx` | 175 | Réception d'un SOS |
| 17 | Compte | `app/compte/index.tsx` | 432 | Profil |
| 18 | Compte | `app/compte/garage.tsx` | 412 | Gestion de son garage |
| 19 | Compte | `app/compte/devenir-garagiste.tsx` | 549 | Candidature garagiste |
| 20 | Compte | `app/historique.tsx` (+ `history/RequestCard`) | 435 | Historique des demandes |
| 21 | Compte | `app/fidelite.tsx` (+ `loyalty/*`) | 591 | Points et grades |
| 22 | Réglages | `app/parametres/index.tsx` | 340 | Paramètres (thème, rayon, langue…) |
| 23 | Réglages | `app/parametres/vehicules.tsx` | 550 | Mes véhicules |
| 24 | Sécurité | `app/securite/index.tsx` | 564 | Sécurité, contacts de confiance |
| 25 | Sécurité | `app/securite/mot-de-passe.tsx` | 146 | Changer de mot de passe |
| 26 | Légal | `app/conditions.tsx`, `app/confidentialite.tsx`, `src/screens/LegalPage.tsx` | 193 | Pages légales |
| 27 | Divers | `src/screens/ComingSoon.tsx` | 80 | Écran « bientôt » |

### Écrans des références qui **n'existent pas** dans l'app

Les ajouter n'est pas « que du visuel » : chacun demande de la logique, une route ou le
back-end. Je ne les ferai qu'avec ton accord explicite.

| Écran de référence | Ce qu'il faudrait toucher |
|---|---|
| Onboarding / walkthrough | Une nouvelle route + un drapeau « déjà vu » stocké → navigation + état |
| Connexion OTP 4 cases | Le serveur authentifie par mot de passe, il n'y a ni envoi de SMS ni vérification de code → back-end |
| PIN / biométrie | `expo-local-authentication` absent → dépendance + logique de session |
| Favoris | Aucune API ni table → back-end |
| Écran Recherche dédié | La recherche filtre la liste déjà chargée dans `carte.tsx` ; un écran séparé = nouvelle route |
| Barre Marche / Voiture / Transport | L'itinéraire est calculé pour la voiture uniquement ; on peut afficher « Voiture + durée » sans logique, pas les autres modes |

## 4. Les composants UI existants (`src/ui/`, 48 fichiers + composants métier)

**Boutons et actions** : `Button` (primary / outline / success / danger, chamfer), `SosButton`,
`ActionBar`, `PressableScale`, `SaveChip`, `RevealToggle`.
**Saisie** : `TextField`, `FloatingField`, `PhoneField`, `Segmented`, `Switch`, `ToggleRow`,
`RadiusPicker`, `Chip`.
**Texte et identité** : `Text` (variantes), `SectionLabel` (filet rouge), `Logo` / `Wordmark`,
`ChamferView`, `PlateTag`, `Stars`, `icons.tsx`.
**Structure** : `ScreenHeader`, `MenuRow`, `SettingsCard`, `Accordion`, `Callout`, `OfflineBanner`,
`Reveal`.
**Garages** : `GarageCard`, `GarageThumb` (photo ou initiale), `GarageMarker` (écusson pentagonal).
**États** : `Skeleton`, `StateView` + `art/StateArt`, `EmptyRadius`, `ProcessingOverlay`,
`GhostMap`, `BlinkingDot`, `loadState`.
**Carte** (`src/map/`) : `MapCanvas`, `GarageMarkers`, `UserPuck` (point + cercle de précision +
halo), `RouteLine`, `style.ts`.
**Métier** : `sos/*` (14 : feuille de résultats, radar d'attente, tuiles véhicule…),
`tracking/*` (panneau live, progression, proximité), `garage/*` (carrousel photo, avis,
horaires, aperçu d'itinéraire), `jobs/*` (file garagiste), `driving/*` (cockpit),
`loyalty/*`.

**Manquent** par rapport à ta liste de l'étape 4 : bouton fantôme, bouton pilule, bouton
icône (existe en local dans plusieurs écrans, pas en composant), barre de recherche
(inline dans `carte.tsx`), champ OTP, bottom sheet générique (chaque feuille est faite à la
main), list item générique, avatar, badge générique, onglets (hors barre principale),
header de carte flottant.

## 5. Le point à trancher avant tout

`CLAUDE.md` déclare **non négociables** quatre partis pris : angle coupé, chiffres en mono,
blanc chaud, filet rouge — plus la palette rouge `#E53935` et des rayons à 0. Ta demande ouvre
une direction bleue et des pilules. Les deux directions de `DESIGN_SYSTEM.md` sont donc
construites pour que le choix soit net : **A fait évoluer l'identité actuelle**, **B la
remplace**. Si tu choisis B, je mettrai `CLAUDE.md` à jour dans la foulée pour que les règles
écrites suivent.
