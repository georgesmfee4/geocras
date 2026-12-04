# GEOCRAS — Design system (proposition, étape 2)

> **Statut : validé le 4 décembre 2026** — direction A « Signal », IBM Plex Sans.
> Fondations codées dans `apps/mobile/src/theme/` (étape 3).
> Audit préalable : [`docs/refonte-ui/AUDIT_UI.md`](docs/refonte-ui/AUDIT_UI.md).
> Tous les ratios de contraste ci-dessous ont été calculés (formule WCAG 2.1), pas estimés.

## 0. Ce que la refonte garde des références, et ce qu'elle laisse

| On prend | On laisse |
|---|---|
| Fonds blancs épurés, cartes flottantes au-dessus de la carte, bottom sheets à poignée | Paiement, wallet, inscription chauffeur, codes QR |
| Carte de lieu : photo + nom + note + distance + statut d'ouverture | Avatars de foule, compteurs « +49 » d'événements |
| Chips de filtres horizontales (« Ouvert », « Certifié », « Proche ») | Logos, noms et illustrations des kits |
| Cercle pulsé autour de la position, tracé d'itinéraire net à liseré | Dégradés violets et formes blob de RideX |
| Gros boutons d'action pleine largeur, CTA flottants bien visibles | Le marqueur goutte générique (on garde l'écusson GeoCras) |
| Titres forts et courts (« À proximité », « Itinéraire ») | Polices iOS seules (SF Pro) |
| Carte sombre pour la nuit et le mode conduite | |
| Splash sobre, connexion par téléphone, inscription courte | |

---

## 1. Couleurs — deux directions

Les deux directions partagent la même **structure de jetons** (mêmes noms de clés), seules les
valeurs changent. Le code ne verra donc qu'un seul fichier de thème, quelle que soit la
direction retenue.

### Direction A — « Signal » (recommandée)

Évolution de l'identité actuelle, rapprochée de la référence Map/Location UI : rouge vif,
blanc chaud, encre anthracite. Elle garde les quatre partis pris du `CLAUDE.md` et corrige
leurs défauts de contraste.

**Pourquoi je la recommande** : le rouge porte déjà le sens « assistance / urgence » au cœur du
produit (bouton SOS), la référence carte que tu cites est rouge, et elle ne casse pas une
identité documentée et déjà déployée sur 112 fichiers.

| Rôle | Clair | Sur blanc | Sombre | Sur surface sombre |
|---|---|---|---|---|
| **Primaire** (aplats, boutons) | `#D32F2F` | 4,98 ✓ (texte blanc dessus 4,98 ✓) | `#D32F2F` | texte blanc 4,98 ✓ |
| Primaire vif (marqueurs, filet, icônes > 24 px) | `#E53935` | décoratif | `#E53935` | décoratif |
| Primaire appuyé / texte sur teinte | `#B3261E` | 6,54 ✓ | `#FF6B63` (texte) | 6,23 ✓ |
| Teinte primaire | `#FCECEA` | — | `#2A1513` | — |
| **Secondaire** (bouton plein foncé, chips actives) | `#1C1A17` | texte blanc 17,4 ✓ | `#F6F4EF` | encre dessus 14,2 ✓ |
| **Succès** | `#1F7A4D` | 5,32 ✓ | `#5BBF8A` | 7,65 ✓ |
| **Erreur** | `#B3261E` + icône | 6,54 ✓ | `#FF8A80` | 7,60 ✓ |
| **Avertissement** (texte) | `#9A6200` | 5,10 ✓ | `#E8B04A` | 8,87 ✓ |
| Avertissement (aplat, texte encre dessus) | `#E0A32E` | encre 7,81 ✓ | `#E0A32E` | — |
| Position utilisateur | `#F5B301` (aplat) / `#8A5E00` (trait) | — | idem / `#FFCB4D` | — |
| Info / lien | `#2D6FD6` | 4,82 ✓ | `#7AA7FF` | 6,97 ✓ |

> **Erreur et primaire sont tous deux rouges.** Règle : une erreur n'est jamais signalée par la
> couleur seule — toujours icône + message. C'est aussi une exigence d'accessibilité.

**Neutres chauds** (aucun gris bleuté)

| Jeton | Valeur | Usage | Contraste sur blanc |
|---|---|---|---|
| `gray50` | `#FAF9F6` | fond de champ | — |
| `gray100` | `#F6F4EF` | **fond de page** | — |
| `gray200` | `#E8E4DB` | filets, séparateurs | — |
| `gray300` | `#D6D1C6` | bordure de champ inactif | — |
| `gray400` | `#A39D91` | **décor uniquement** (icône désactivée) | 2,70 ✗ texte |
| `gray500` | `#857F73` | texte ≥ 18 px seulement | 3,98 |
| `gray600` | `#6E6A62` | **texte secondaire** | 5,38 ✓ |
| `gray700` | `#4F4B45` | texte tertiaire appuyé | 8,66 ✓ |
| `gray800` | `#2E2B27` | surfaces sombres élevées | — |
| `gray900` | `#1C1A17` | **encre** | 17,4 ✓ |

| Fond | Clair | Sombre |
|---|---|---|
| Page | `#F6F4EF` | `#121110` |
| Surface (cartes, feuilles) | `#FFFFFF` | `#1C1A18` |
| Surface élevée (feuille au-dessus d'une feuille) | `#FFFFFF` + ombre | `#262320` |
| Filet | `#E8E4DB` | `#2A2724` |
| Encre / secondaire | `#1C1A17` / `#6E6A62` | `#F6F4EF` / `#BDB7AB` (8,70 ✓) |
| Voile de modale | `rgba(28,26,23,.55)` | `rgba(9,8,8,.72)` |

### Direction B — « Repère » (bleu professionnel)

Inspirée de Mapigato : bleu franc, gris neutres, blanc pur. Plus « app de cartographie
grand public », moins singulière. **Elle remplace l'identité actuelle** : blanc chaud, rouge
primaire et filet rouge disparaissent ; le rouge ne sert plus qu'au SOS et aux erreurs.

| Rôle | Clair | Contraste | Sombre | Contraste |
|---|---|---|---|---|
| **Primaire** | `#2457D6` | 6,16 sur blanc, texte blanc 6,16 ✓ | `#7AA7FF` | 7,07 sur surface ✓, encre `#111318` dessus 7,79 ✓ |
| Primaire appuyé | `#1E4FC2` | 7,11 ✓ | `#9BBEFF` | — |
| Teinte primaire | `#EAF0FD` | primaire dessus 5,39 ✓ | `#16233F` | — |
| **Secondaire / SOS** | `#DC2626` | texte blanc 4,83 ✓ | `#F87171` | 6,10 ✓ |
| **Succès** | `#047857` | 5,48 ✓ | `#34D399` | 8,77 ✓ |
| **Erreur** | `#B91C1C` | 6,47 ✓ | `#F87171` | 6,10 ✓ |
| **Avertissement** | `#B45309` (texte) / `#F59E0B` (aplat) | 5,02 ✓ | `#FBBF24` | 11,1 ✓ |
| Position utilisateur | `#2457D6` + halo | — | `#7AA7FF` | — |

| Neutre | Valeur | Usage |
|---|---|---|
| `gray50` | `#F7F8FA` | fond de page |
| `gray100` | `#F1F3F6` | fond de champ |
| `gray200` | `#E4E7EC` | filets |
| `gray300` | `#CDD2DA` | bordures |
| `gray400` | `#9AA3B2` | décor uniquement (2,54 ✗ texte) |
| `gray500` | `#6B7385` | texte secondaire (4,76 ✓) |
| `gray600` | `#5B6576` | texte secondaire appuyé (5,89 ✓) |
| `gray700` | `#3F4757` | — |
| `gray800` | `#262C38` | — |
| `gray900` | `#0F1A2E` | encre (16,4 ✓ sur fond) |

Fonds sombres B : page `#111318`, surface `#1A1D24`, élevée `#232733`, encre `#E5E7EB` (15,0 ✓),
secondaire `#A3ACBC` (7,38 ✓).

### Comparatif rapide

| | A — Signal | B — Repère |
|---|---|---|
| Personnalité | Assistance, urgence, caractère | Cartographie, calme, générique |
| Respect du `CLAUDE.md` | Oui, avec contraste corrigé | Non — règles à réécrire |
| Lisibilité du SOS | Le SOS est la couleur de marque | Le SOS tranche davantage sur l'interface |
| Effort | Recalage des jetons existants | Tous les écrans changent de teinte |

---

## 2. Typographie

### Recommandation : **IBM Plex Sans + IBM Plex Mono**, et rien d'autre

- Compatible iOS **et** Android, open source (OFL), via `@expo-google-fonts` — déjà embarquée.
- Même dessin que Plex Mono, que l'app utilise déjà pour toutes les données mesurées : les
  chiffres et le texte forment une seule famille.
- On **retire Inter et Bebas Neue** : l'app charge aujourd'hui 14 fichiers de police pour
  3 familles et 3 échelles concurrentes. On passe à 6 fichiers (Sans 400/500/600/700, Mono 500/600),
  donc un APK plus léger et un démarrage plus rapide sur les petits Android.
- Pourquoi pas Bebas : capitales condensées, excellentes sur une affiche, mais les références
  que tu cites ont toutes des titres en bas-de-casse gras (« Nearby », « Events ») — c'est
  ce qui fait le rendu « produit ». Pourquoi pas Poppins : ses chiffres ronds et larges
  s'accordent mal avec le mono, et elle est ~10 % plus large, ce qui coûte cher sur 360 px.
- Si tu préfères **Inter** : tout le tableau ci-dessous s'applique tel quel, en gardant Plex
  Mono pour les chiffres.

> Android ignore `fontWeight` sur les polices personnalisées : chaque niveau pointe vers le
> fichier de sa graisse (règle déjà appliquée dans `typography.ts`).

### Échelle

| Jeton | Taille / interligne | Graisse | Interlettrage | Usage |
|---|---|---|---|---|
| `display` | 32 / 38 | 700 | −0,5 | Splash, onboarding, titre d'état vide |
| `h1` | 24 / 30 | 700 | −0,3 | Titre d'écran (« À proximité ») |
| `h2` | 20 / 26 | 600 | −0,2 | Titre de feuille, nom de garage en fiche |
| `h3` | 17 / 22 | 600 | 0 | Nom de garage en carte, titre de section |
| `bodyLg` | 16 / 24 | 400 | 0 | Texte d'introduction |
| `body` | 15 / 22 | 400 | 0 | Texte courant |
| `bodySm` | 13 / 18 | 400 | 0 | Adresse, description secondaire |
| `label` | 15 / 20 | 600 | 0 | Boutons, onglets |
| `labelSm` | 13 / 16 | 600 | 0 | Chips, petits boutons |
| `caption` | 12 / 16 | 500 | 0,1 | Légendes, aide de champ |
| `overline` | 11 / 14 | 700 | 1,2, capitales | Libellé de section (avec filet rouge en A) |
| `dataXl` *(mono)* | 52 / 52 | 600 | −1,6 | Vitesse du mode conduite |
| `dataHero` *(mono)* | 44 / 48 | 600 | −1,2 | Chiffre-vedette d'un panneau (ETA du suivi, solde de points) |
| `dataLg` *(mono)* | 30 / 34 | 600 | −0,9 | Compteurs, ETA en grand |
| `code` *(mono)* | 22 / 28 | 600 | 3 | Code de parrainage |
| `rank` *(mono)* | 11 / 13 | 600 | 0 | Rang dans une pastille |
| `data` *(mono)* | 16 / 20 | 600 | −0,2 | Distance, note, ETA en ligne |
| `dataSm` *(mono)* | **12** / 16 | 500 | 0 | Méta de carte : ★ 4,6 · 1,2 km |

`dataSm` passe de 10 à **12 px** : c'est la 2ᵉ variante la plus utilisée de l'app et 10 px ne se
lit pas en plein soleil.

---

## 3. Espacements, rayons, ombres, icônes, cibles

### Espacements — grille de 4 pt

| `0` | `xxs` | `xs` | `sm` | `md` | `lg` | `xl` | `2xl` | `3xl` | `4xl` | `5xl` |
|---|---|---|---|---|---|---|---|---|---|---|
| 0 | 2 | 4 | 8 | 12 | 16 | 20 | 24 | 32 | 40 | 48 |

- Marge d'écran : **16** (20 sur ≥ 400 pt de large).
- Écart entre cartes d'une liste : 12. Padding interne d'une carte : 12–16.
- Écart vertical entre sections : 24 à 32.

### Rayons

| Jeton | A — Signal | B — Repère | Où |
|---|---|---|---|
| `none` | 0 | 0 | Écrans, bandeaux |
| `xs` | 2 | 6 | Champs, badges |
| `sm` | 4 | 10 | **Cartes de lieu**, cartes flottantes |
| `md` | 8 | 14 | Photos dans les cartes, tuiles |
| `sheet` | 20 | 24 | Feuilles du bas (coins hauts) |
| `pill` | 999 | 999 | Chips, boutons flottants de carte, boutons pilule, barre de recherche |

En A, l'**angle coupé** reste réservé au logo, aux CTA rouges, aux avatars et aux badges de
fidélité ; les chips et boutons flottants deviennent des pilules (demande de ta brief), ce
qui assouplit la règle « 2 px sur les puces » du `CLAUDE.md` — à confirmer avec la direction.

### Élévations (couleur d'ombre = `shadow` du thème, chaude en A)

| Niveau | iOS (offset y / flou / opacité) | Android `elevation` | Usage |
|---|---|---|---|
| `e0` | — | 0 | À plat, séparé par un filet |
| `e1` | 1 / 3 / 0,08 | 1 | Carte dans une liste |
| `e2` | 2 / 8 / 0,10 | 3 | Chrome de carte (recherche, boutons flottants) |
| `e3` | 6 / 16 / 0,12 | 6 | Carte de lieu flottante, bouton SOS |
| `e4` | −4 / 24 / 0,16 | 12 | Feuille du bas, modale |

En sombre, l'ombre ne se voit plus : la hiérarchie passe par la **surface élevée** (`#262320` en
A) et un filet de 1 px.

### Icônes

- Bibliothèque : **`lucide-react-native`** (autorisée par `CLAUDE.md`, trait 2 px, ~1 500
  icônes, import à l'unité). Le jeu maison actuel (10 icônes) ne suffit pas pour les écrans
  cibles. *Ajout d'une dépendance — à valider.*
- Tailles : `16` (dans le texte), `20` (listes, chips), `24` (standard), `28` (barre d'onglets),
  `32` (états vides en petit).

### Cibles tactiles

- **Minimum 44 × 44 pt** partout (`hitSlop` si le visuel est plus petit).
- **48 pt** pour les boutons principaux et les boutons flottants de carte.
- **64 pt** minimum pour le bouton SOS, toujours atteignable au pouce.

---

## 4. Composants clés (aperçu pour l'étape 4)

| Composant | Spécification |
|---|---|
| Bouton primaire | Hauteur 52, `label`, primaire plein, texte blanc ; A : angle coupé `wide`. Pleine largeur dans les feuilles. |
| Bouton secondaire | Hauteur 52, fond `secondary`, texte inversé. |
| Bouton fantôme | Hauteur 44, sans fond, texte primaire (A : `#B3261E`). |
| Bouton pilule | Hauteur 44, rayon `pill`, icône 20 + `labelSm`, `e2` — boutons d'action sur la carte (« Itinéraire », « Appeler »). |
| Bouton icône | 48 × 48, rond, surface + `e2` — recentrer, 2D/3D, retour sur carte. |
| Barre de recherche | Hauteur 48, pilule, surface + `e2`, icône loupe, placeholder `gray600`. |
| Chip | Hauteur 36 (cible 44 via hitSlop), pilule, inactive : contour `gray300` ; active : `secondary` plein. |
| Carte de lieu | Photo 72 × 72 (`md`), nom `h3`, adresse `bodySm`, ligne mono `★ 4,6 · 1,2 km · Ouvert`, badge certifié. Placeholder = initiale sur teinte (état nominal, la plupart des garages n'ont pas de photo). |
| Bottom sheet | Rayon `sheet`, poignée 36 × 4, 3 hauteurs (replié 96 / mi-hauteur / plein). |
| Champ | Hauteur 52, fond `gray50`, bordure 1 `gray300`, focus 2 px primaire, erreur = bordure + icône + message. |
| Champ OTP | 4 cases 56 × 64, mono `dataLg` — *uniquement si le serveur envoie un jour un code*. |
| Skeleton | Blocs `gray200` (sombre `#262320`), balayage 1,2 s, statique si « réduire les animations ». |

### Implémentation (étape 4, `apps/mobile/src/ui/`)

| Besoin | Composant |
|---|---|
| Boutons primaire, secondaire, contour, fantôme, pilule, succès, danger | `Button` (`variant`, `icon`, `size`) |
| Bouton icône rond | `IconButton` (`floating`, `primary`, `plain`) |
| Champ de saisie | `TextField`, `FloatingField`, `PhoneField` |
| Barre de recherche | `SearchBar` (`floating`, `inline`) |
| Chips / filtres | `Chip` |
| Carte de lieu | `GarageCard` |
| Élément de liste | `ListItem` (générique), `MenuRow`, `SettingsCard` |
| Avatar | `Avatar` (chamfré, initiales en repli) |
| Badge | `Badge` (`chamfer` pour la fidélité) |
| Notes étoilées | `Stars` |
| Bottom sheet | `BottomSheet` (habillage seul, sans geste) |
| En-tête | `ScreenHeader` |
| Onglets | `Segmented` |
| Interrupteur | `Switch` |
| États vide / erreur / chargement | `StateView`, `Skeleton` |

Le champ OTP n'est pas construit : l'app n'a pas de connexion par code.

---

## 5. Style de carte

### Principes

- Le fond reste discret pour que **les garages soient les objets les plus visibles** : pas de
  couche POI, routes claires, eau et végétation désaturées.
- **Un style clair et un style sombre**. Le sombre sert au thème sombre et au mode conduite
  de nuit. Aujourd'hui l'app n'en a qu'un : `buildMapStyle(apiKey)` deviendrait
  `buildMapStyle(apiKey, scheme)` — choix de style seulement, aucune logique.
- Mêmes tuiles qu'aujourd'hui (MapTiler, schéma OpenMapTiles), même liste de couches.

### JSON — Direction A, clair

```json
{
  "version": 8,
  "name": "GeoCras Signal — clair",
  "glyphs": "https://api.maptiler.com/fonts/{fontstack}/{range}.pbf?key={MAPTILER_KEY}",
  "sources": {
    "openmaptiles": { "type": "vector", "url": "https://api.maptiler.com/tiles/v3/tiles.json?key={MAPTILER_KEY}" }
  },
  "layers": [
    { "id": "background", "type": "background", "paint": { "background-color": "#EFEBE2" } },
    { "id": "landcover-vegetation", "type": "fill", "source": "openmaptiles", "source-layer": "landcover",
      "filter": ["in", "class", "wood", "grass", "farmland"], "paint": { "fill-color": "#D9E6C8", "fill-opacity": 0.7 } },
    { "id": "park", "type": "fill", "source": "openmaptiles", "source-layer": "park",
      "paint": { "fill-color": "#D9E6C8", "fill-opacity": 0.8 } },
    { "id": "water", "type": "fill", "source": "openmaptiles", "source-layer": "water",
      "paint": { "fill-color": "#BBD5EA" } },
    { "id": "waterway", "type": "line", "source": "openmaptiles", "source-layer": "waterway",
      "paint": { "line-color": "#BBD5EA", "line-width": ["interpolate", ["linear"], ["zoom"], 10, 0.5, 16, 3] } },
    { "id": "building", "type": "fill", "source": "openmaptiles", "source-layer": "building", "minzoom": 14,
      "paint": { "fill-color": "#E6E1D6", "fill-outline-color": "#DCD6C9" } },
    { "id": "road-minor-casing", "type": "line", "source": "openmaptiles", "source-layer": "transportation",
      "filter": ["in", "class", "minor", "service", "track"], "layout": { "line-cap": "round", "line-join": "round" },
      "paint": { "line-color": "#E2DDD1", "line-width": ["interpolate", ["exponential", 1.5], ["zoom"], 13, 1.5, 18, 14] } },
    { "id": "road-secondary-casing", "type": "line", "source": "openmaptiles", "source-layer": "transportation",
      "filter": ["in", "class", "secondary", "tertiary"], "layout": { "line-cap": "round", "line-join": "round" },
      "paint": { "line-color": "#E2DDD1", "line-width": ["interpolate", ["exponential", 1.5], ["zoom"], 10, 1.5, 18, 22] } },
    { "id": "road-major-casing", "type": "line", "source": "openmaptiles", "source-layer": "transportation",
      "filter": ["in", "class", "primary", "trunk", "motorway"], "layout": { "line-cap": "round", "line-join": "round" },
      "paint": { "line-color": "#D8D2C4", "line-width": ["interpolate", ["exponential", 1.5], ["zoom"], 8, 1.5, 18, 28] } },
    { "id": "road-minor", "type": "line", "source": "openmaptiles", "source-layer": "transportation",
      "filter": ["in", "class", "minor", "service", "track"], "layout": { "line-cap": "round", "line-join": "round" },
      "paint": { "line-color": "#FEFBF0", "line-width": ["interpolate", ["exponential", 1.5], ["zoom"], 13, 0.8, 18, 11] } },
    { "id": "road-secondary", "type": "line", "source": "openmaptiles", "source-layer": "transportation",
      "filter": ["in", "class", "secondary", "tertiary"], "layout": { "line-cap": "round", "line-join": "round" },
      "paint": { "line-color": "#FEFBF0", "line-width": ["interpolate", ["exponential", 1.5], ["zoom"], 10, 1, 18, 18] } },
    { "id": "road-major", "type": "line", "source": "openmaptiles", "source-layer": "transportation",
      "filter": ["in", "class", "primary", "trunk", "motorway"], "layout": { "line-cap": "round", "line-join": "round" },
      "paint": { "line-color": "#FFFFFF", "line-width": ["interpolate", ["exponential", 1.5], ["zoom"], 8, 1, 18, 24] } },
    { "id": "road-label", "type": "symbol", "source": "openmaptiles", "source-layer": "transportation_name", "minzoom": 14,
      "layout": { "symbol-placement": "line", "text-field": ["get", "name"], "text-font": ["Noto Sans Regular"], "text-size": 11 },
      "paint": { "text-color": "#6E6A62", "text-halo-color": "rgba(254,251,240,0.9)", "text-halo-width": 1.5 } },
    { "id": "place-label", "type": "symbol", "source": "openmaptiles", "source-layer": "place",
      "filter": ["in", "class", "city", "town", "suburb", "neighbourhood"],
      "layout": { "text-field": ["get", "name"], "text-font": ["Noto Sans Bold"],
                  "text-size": ["match", ["get", "class"], "city", 15, "town", 13, 11.5],
                  "text-transform": "uppercase", "text-letter-spacing": 0.08 },
      "paint": { "text-color": "#857F73", "text-halo-color": "rgba(254,251,240,0.9)", "text-halo-width": 1.5 } }
  ]
}
```

### JSON — Direction A, sombre

Même structure ; seules les couleurs changent. Pour rester compact, voici les `paint` qui
diffèrent (couche par couche, dans l'ordre ci-dessus) :

```json
{
  "name": "GeoCras Signal — sombre",
  "paint-overrides": {
    "background":            { "background-color": "#1A1816" },
    "landcover-vegetation":  { "fill-color": "#1E2419", "fill-opacity": 0.8 },
    "park":                  { "fill-color": "#1E2419", "fill-opacity": 0.9 },
    "water":                 { "fill-color": "#1A2630" },
    "waterway":              { "line-color": "#1A2630" },
    "building":              { "fill-color": "#22201D", "fill-outline-color": "#2A2724" },
    "road-minor-casing":     { "line-color": "#141311" },
    "road-secondary-casing": { "line-color": "#141311" },
    "road-major-casing":     { "line-color": "#0E0D0C" },
    "road-minor":            { "line-color": "#2A2723" },
    "road-secondary":        { "line-color": "#34302B" },
    "road-major":            { "line-color": "#3E3933" },
    "road-label":            { "text-color": "#8C867A", "text-halo-color": "rgba(18,17,16,0.9)" },
    "place-label":           { "text-color": "#A39D91", "text-halo-color": "rgba(18,17,16,0.9)" }
  }
}
```

Dans le code, ce sera une seule fonction qui lit un objet `mapPalette[scheme]` : un seul tracé
de couches, deux jeux de couleurs.

### Direction B — couleurs de carte (même structure)

| Couche | Clair | Sombre |
|---|---|---|
| Fond | `#F3F4F6` | `#14171D` |
| Végétation / parcs | `#DCEBD5` | `#18221C` |
| Eau | `#C9DDF2` | `#1B2A3D` |
| Bâtiments | `#E9EBEF` | `#1C2029` |
| Routes (mineures / majeures) | `#FFFFFF` / `#FFFFFF` | `#232833` / `#2E3442` |
| Liseré de route | `#E2E5EA` | `#0E1015` |
| Libellés / halo | `#5B6576` / `#FFFFFF` | `#9AA3B2` / `#14171D` |

### Marqueurs de garage

On garde l'**écusson pentagonal numéroté** (`<GarageMarker>`, règle `CLAUDE.md`), le `rank`
venant du serveur. Ajustements :

| État | Clair | Sombre |
|---|---|---|
| Certifié | Primaire plein, chiffre blanc mono, pastille ✓ blanche | Idem + liseré 2 px `#121110` |
| Non certifié | Blanc, bordure encre 2 px, chiffre encre | Surface `#262320`, bordure `#F6F4EF` 2 px |
| Sélectionné | Échelle 1,15 + ombre `e3` + anneau primaire 3 px à 30 % | Idem |
| Fermé | Opacité 0,55, chiffre `gray600` | Idem |

Tailles : 38 (certifié), 33 (standard), 44 (sélectionné). Ombre elliptique au sol conservée.

### Cercle de position (style « pulse » des références)

- Point : 16 px, remplissage `userPosition`, bordure blanche 3 px, ombre `e2`.
- **Halo pulsé** : deux anneaux successifs de 16 → 56 px, opacité 0,35 → 0, cycle 1,8 s,
  décalés de 0,9 s. Statique (un seul anneau à 0,2) si « réduire les animations » est actif.
- **Cercle de précision** (mètres réels, existant) : remplissage 12 %, contour 1 px à 40 %.
- Cap / direction en mode conduite : cône 60° dégradé de `userPosition` à transparent.

### Tracé d'itinéraire

| Élément | Clair | Sombre |
|---|---|---|
| Liseré (dessous) | `#FFFFFF`, 9 px | `#121110`, 9 px |
| Tracé restant | Primaire `#E53935`, 5 px, `line-cap: round` | `#FF6B63`, 5 px |
| Tracé parcouru | `#A39D91`, 5 px, opacité 0,6 | `#5A554D`, 5 px |
| Itinéraire alternatif | `#857F73`, 4 px, pointillé `[1, 1.5]` | `#8C867A` |
| Départ | Rond 12 px blanc, bordure primaire 3 px | Rond `#1C1A18`, bordure `#FF6B63` |
| Arrivée | Écusson du garage, taille sélectionnée | Idem |

Direction B : mêmes épaisseurs, tracé `#2457D6` / `#7AA7FF`.

---

## 6. Ce que je ferai, et ce qui demandera ton accord

**Couche visuelle uniquement (étapes 3 à 5)** : jetons, thème, composants, application écran
par écran, carte sombre, nettoyage des polices et des couleurs en dur.

**Demande d'accord séparée**, parce que ça touche la logique, la navigation ou le serveur :
onboarding, connexion OTP, PIN / biométrie, favoris, écran Recherche dédié, modes Marche /
Transport. Détail dans l'audit, section 3.

**Petite dépendance à valider** : `lucide-react-native` pour les icônes.

## 7. Décisions attendues

1. Direction de couleurs : **A — Signal** (recommandée) ou **B — Repère**.
2. Police : **IBM Plex Sans** (recommandée, retire Inter et Bebas) ou Inter.
3. Écrans absents des références : on les laisse de côté pour cette refonte, ou tu en
   choisis certains (je chiffrerai la logique à ajouter).
