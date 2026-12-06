/**
 * Jetons de design GeoCras.
 *
 * Source unique de toute valeur visuelle. La règle du CLAUDE.md est stricte :
 * **aucune couleur en dur dans un composant**. Si une valeur manque ici, on
 * l'ajoute ici — on ne l'écrit pas dans un `StyleSheet.create`.
 *
 * Direction « Signal » de DESIGN_SYSTEM.md : la palette d'origine (rouge, blanc
 * chaud, encre anthracite), recalée pour tenir le contraste WCAG AA. Les ratios
 * cités en commentaire sont calculés, pas estimés. Aucun gris bleuté nulle
 * part, pas même dans les ombres.
 */

import { plexMono, plexSans } from './typography';

const lightColors = {
  /**
   * Aplats, boutons, texte primaire.
   *
   * `#D32F2F` et non plus `#E53935` : du blanc sur l'ancien rouge plafonnait à
   * 4,23:1, sous le seuil AA du texte courant — or c'est le libellé de chaque
   * bouton d'action. Ici 4,98:1, et 4,53:1 en texte rouge sur le fond de page.
   */
  primary: '#D32F2F',
  /**
   * Rouge vif d'origine, gardé pour ce qui n'est pas du texte : écussons
   * certifiés, filet de section, tracé d'itinéraire, splash. C'est lui qu'on
   * reconnaît de loin sur la carte.
   */
  primaryVivid: '#E53935',
  /** État appuyé, et texte posé sur `primaryTint` (6,5:1 sur blanc). */
  primaryDark: '#B3261E',
  primaryTint: '#FCECEA',
  /** Texte rouge sur fond clair ou teinté : 5,1:1 sur le fond de page. */
  primaryText: '#C62828',
  /** Encre posée sur un aplat primaire ou succès. Blanche dans les deux thèmes. */
  onPrimary: '#FFFFFF',
  background: '#F6F4EF',
  surface: '#FFFFFF',
  /** Surface posée sur une surface (feuille au-dessus d'une feuille). */
  surfaceRaised: '#FFFFFF',
  ink: '#1C1A17',
  /** 5,38:1 sur blanc. */
  inkSecondary: '#6E6A62',
  /**
   * Méta discrète. `#857F73` (3,98:1) au lieu de `#A39D91` (2,70:1) : l'ancien
   * ton était employé en texte et disparaissait au soleil. À réserver aux
   * textes courts et secondaires ; un paragraphe passe en `inkSecondary`.
   */
  muted: '#857F73',
  /** Décor seulement — icône désactivée, pictogramme de fond. Jamais du texte. */
  disabled: '#A39D91',
  rule: '#E8E4DB',
  /** Bordure de champ inactif. */
  fieldBorder: '#D6D1C6',
  /** Fond de champ de saisie. */
  fieldFill: '#FAF9F6',
  /** Tuile derrière un pictogramme de liste (menu, réglages). */
  iconTile: '#F1EEE7',
  /** Succès en texte et en icône : 5,32:1 sur blanc. */
  success: '#1F7A4D',
  /** Aplat de succès sous un texte `onPrimary` (5,32:1). */
  successFill: '#1F7A4D',
  /** Aplat d'avertissement — pastille, étoile, bord d'encart. Texte encre dessus. */
  warning: '#E0A32E',
  /** Avertissement en texte : l'aplat ne tient que 2,2:1 sur blanc. */
  warningText: '#9A6200',
  /** Erreur : toujours accompagnée d'une icône, le primaire étant rouge aussi. */
  error: '#B3261E',
  /** Lien, information neutre. */
  info: '#2D6FD6',
  /**
   * Position de l'utilisateur.
   *
   * ⚠️ Écart assumé par rapport au tableau du CLAUDE.md, qui donne `#2D6FD6`.
   * Le jaune a été demandé explicitement.
   *
   * Conséquence à connaître : il est **proche de `warning`** (`#E0A32E`). Les
   * deux ne se croisent nulle part aujourd'hui — `warning` ne sert qu'au
   * libellé « Fermé » et au bandeau de position simulée — mais toute nouvelle
   * alerte posée à côté du point utilisateur deviendra ambiguë.
   */
  userPosition: '#F5B301',
  /**
   * Même rôle, assombri pour tenir sur une surface claire.
   *
   * Le jaune vif atteint à peine 1,8:1 sur du blanc : une icône tracée
   * directement en `userPosition` serait illisible en plein soleil, ce qui est
   * précisément la condition d'usage de l'app. On le réserve donc aux
   * **aplats**, et on passe à cette variante dès qu'il s'agit d'un trait.
   */
  userPositionDeep: '#8A5E00',
  /** Libellé des intitulés de section — ni encre, ni discret. */
  sectionLabel: '#8A8578',
  /** Onglet inactif : 3,98:1, l'ancien `#B5AFA3` tombait sous 2:1. */
  tabInactive: '#857F73',
  /** Voile du haut de carte, pour que la recherche reste lisible. */
  scrim: 'rgba(246, 244, 239, 0.92)',
  /**
   * Voile plein écran des modales.
   *
   * Encre translucide, jamais un noir neutre : le fond de l’app est chaud, et
   * un voile gris bleuté refroidirait toute l’image dès qu’une modale s’ouvre.
   * Assez dense pour que la feuille porte, assez clair pour qu’on reconnaisse
   * l’écran qu’on n’a pas quitté.
   */
  overlay: 'rgba(28, 26, 23, 0.55)',
  /**
   * Mise en avant contextuelle — le jaune des messages qui expliquent une
   * situation particulière, comme le garage demandé depuis sa fiche et
   * placé en tête des résultats.
   *
   * Le même ton dans les deux thèmes : c’est un aplat vif dont tout l’intérêt
   * est de trancher sur le fond, et l’assombrir en mode sombre reviendrait à
   * le fondre dans la page.
   */
  highlight: '#F5B301',
  /**
   * Encre posée **sur** `highlight`.
   *
   * Nécessairement sombre dans les deux thèmes, et c'est pour ça qu'elle ne
   * peut pas être `ink` : en sombre, `ink` vaut blanc, et du blanc sur ce
   * jaune tombe à 1,9:1 — illisible, a fortiori en plein soleil.
   */
  onHighlight: '#1C1A17',
  /**
   * Fond des encarts jaunes — avertissement de changement de numéro, dossier de
   * garage en cours de vérification.
   *
   * `highlight` est un aplat vif : sous un paragraphe entier il crie, et le
   * texte encre y perd en confort. Ce ton pâle porte le même sens sans occuper
   * tout le regard, le vif restant réservé au trait de bord et aux pastilles.
   */
  /**
   * Bronze du premier grade de fidélité.
   *
   * Seule couleur de la palette qui ne serve qu'à un endroit : l'échelle des
   * grades avait besoin d'un cran entre le discret et le jaune, et le gris
   * qu'on y mettait faisait lire « rien gagné » là où il y a un premier
   * dépannage réussi. Terre cuite plutôt que brun froid, comme le reste du
   * blanc chaud.
   */
  /**
   * Plaque d'immatriculation.
   *
   * Deux jetons **identiques dans les deux thèmes**, et c'est voulu : une plaque
   * n'est pas un élément d'interface, c'est un objet physique — comme un
   * panneau routier. L'assombrir en mode nuit reviendrait à repeindre la
   * voiture. Sans ces jetons, l'encre du thème sombre (blanche) écrirait du
   * blanc sur du blanc.
   */
  plateFace: '#F5F3EE',
  plateInk: '#1C1A17',
  tierBronze: '#B06B3A',
  highlightTint: '#FBF0D8',
  /**
   * Bandeau sombre des écrans d'authentification.
   *
   * Sombre dans les **deux** thèmes, et c'est tout le sujet du jeton : on
   * arrive sur `/connexion` juste après le splash, ou depuis un SOS interrompu
   * par l'absence de compte. Retrouver le même noir chaud dit qu'on est encore
   * dans le même geste — un bandeau qui blanchirait en thème clair couperait
   * ce fil.
   *
   * Il ne peut valoir ni `ink` ni `surface` : les deux changent de camp d'un
   * thème à l'autre (`ink` devient blanc en sombre, `surface` est blanche en
   * clair). La seule contrainte tenue ici est qu'il **se détache du fond de
   * page** — plus sombre que lui en clair, un cran plus clair que lui en
   * sombre. C'est cet écart, et non une couleur absolue, qui fait exister le
   * filet rouge en diagonale posé entre les deux.
   */
  hero: '#1C1A17',
  /** Encre posée sur le bandeau. Blanche dans les deux thèmes, comme lui. */
  onHero: '#FFFFFF',
  /**
   * Second niveau sur le bandeau : sous-titre, chevron de retour.
   *
   * Un gris chaud plein plutôt qu'un blanc translucide — l'alpha se recompose
   * différemment sur les deux valeurs de `hero`, et le sous-titre changerait
   * de densité en basculant de thème alors qu'il ne le devrait pas.
   */
  onHeroMuted: '#A8A196',
  /** Texte secondaire sur bandeau sombre (sous-titre, adresse). */
  onHeroSecondary: 'rgba(255, 255, 255, 0.72)',
  /** Libellés discrets sur bandeau sombre (« ETA », « DISTANCE »). */
  onHeroTertiary: 'rgba(255, 255, 255, 0.55)',
  /** Piste de progression et contours sur bandeau sombre. */
  onHeroTrack: 'rgba(255, 255, 255, 0.22)',
  /** Filets et fonds de pastille sur bandeau sombre. */
  onHeroRule: 'rgba(255, 255, 255, 0.14)',
  shadow: '#1C1A17',
};

/**
 * Les valeurs sont typées `string` et non littérales : les deux thèmes doivent
 * être interchangeables. En figeant les littéraux, `colors.primaryTint` du
 * thème sombre ne serait pas assignable à celui du thème clair.
 *
 * Le type reste dérivé des CLÉS du thème clair : oublier une couleur en sombre
 * est une erreur de compilation.
 */
export type Colors = { readonly [K in keyof typeof lightColors]: string };

const darkColors: Colors = {
  // Même aplat qu'en clair : le texte blanc dessus tient 4,98:1.
  primary: '#D32F2F',
  primaryVivid: '#E53935',
  // En sombre, le texte rouge doit s'éclaircir pour se lire (6,2:1 sur surface).
  primaryDark: '#FF6B63',
  primaryTint: '#2A1513',
  primaryText: '#FF6B63',
  onPrimary: '#FFFFFF',
  background: '#121110',
  surface: '#1C1A18',
  // En sombre l'ombre ne porte plus : la hiérarchie passe par un cran de surface.
  surfaceRaised: '#262320',
  ink: '#FFFFFF',
  inkSecondary: '#BDB7AB',
  muted: '#8C867A',
  disabled: '#5A554D',
  rule: '#2A2724',
  fieldBorder: '#3A3632',
  fieldFill: '#171614',
  iconTile: '#262320',
  // Texte vert éclairci (7,7:1) ; l'aplat, lui, reste foncé pour porter du blanc.
  success: '#5BBF8A',
  successFill: '#1F7A4D',
  warning: '#E0A32E',
  warningText: '#E8B04A',
  error: '#FF8A80',
  info: '#7AA7FF',
  userPosition: '#F5B301',
  // Sur fond sombre, la contrainte s'inverse : c'est le jaune sombre qui
  // disparaîtrait. On éclaircit au lieu d'assombrir.
  userPositionDeep: '#FFCB4D',
  sectionLabel: '#8A8578',
  tabInactive: '#8C867A',
  scrim: 'rgba(18, 17, 16, 0.92)',
  // Plus dense qu’en clair : sur un fond déjà sombre, un voile à 55 % ne
  // détache plus la feuille de ce qui reste derrière.
  overlay: 'rgba(9, 8, 8, 0.72)',
  highlight: '#F5B301',
  onHighlight: '#1C1A17',
  // Ambre très sombre : en clair l'encart s'éclaircit par rapport au fond, en
  // sombre il s'assombrit — dans les deux cas il se détache de la surface.
  plateFace: '#F5F3EE',
  plateInk: '#1C1A17',
  tierBronze: '#C98450',
  highlightTint: '#2A2113',
  // Un cran **au-dessus** du fond (`#121110`) et non en dessous : en sombre on
  // ne peut plus assombrir, la hiérarchie s'inverse donc. L'écart reste faible,
  // trois points de luminance — le filet rouge fait le reste du travail.
  hero: '#1F1C19',
  onHero: '#FFFFFF',
  onHeroMuted: '#A8A196',
  onHeroSecondary: 'rgba(255, 255, 255, 0.72)',
  onHeroTertiary: 'rgba(255, 255, 255, 0.55)',
  onHeroTrack: 'rgba(255, 255, 255, 0.22)',
  onHeroRule: 'rgba(255, 255, 255, 0.14)',
  shadow: '#000000',
};

export type ColorScheme = 'light' | 'dark';

export const palette: Record<ColorScheme, Colors> = {
  light: lightColors,
  dark: darkColors,
};

/**
 * Neutres chauds, de 50 à 900 — la rampe de référence du design system.
 *
 * Les rôles de `palette` y puisent ; un composant passe par les rôles, pas par
 * la rampe, pour rester juste dans les deux thèmes.
 */
export const gray = {
  50: '#FAF9F6',
  100: '#F6F4EF',
  200: '#E8E4DB',
  300: '#D6D1C6',
  400: '#A39D91',
  500: '#857F73',
  600: '#6E6A62',
  700: '#4F4B45',
  800: '#2E2B27',
  900: '#1C1A17',
} as const;

/**
 * Couleurs du fond de carte, en clair et en sombre.
 *
 * Un seul tracé de couches dans `map/style.ts`, deux jeux de couleurs ici. Le
 * sombre sert au thème sombre et à la conduite de nuit : une carte crème sous
 * une interface noire éblouit et casse l'adaptation de l'œil.
 */
export type MapColors = {
  readonly land: string;
  readonly road: string;
  readonly roadMajor: string;
  readonly roadCasing: string;
  readonly roadCasingMajor: string;
  readonly water: string;
  readonly vegetation: string;
  readonly building: string;
  readonly buildingOutline: string;
  readonly label: string;
  readonly placeLabel: string;
  readonly labelHalo: string;
};

export const mapPalette: Record<ColorScheme, MapColors> = {
  light: {
    land: '#EFEBE2',
    road: '#FEFBF0',
    roadMajor: '#FFFFFF',
    roadCasing: '#E2DDD1',
    roadCasingMajor: '#D8D2C4',
    water: '#BBD5EA',
    vegetation: '#D9E6C8',
    building: '#E6E1D6',
    buildingOutline: '#DCD6C9',
    label: '#6E6A62',
    placeLabel: '#857F73',
    labelHalo: 'rgba(254, 251, 240, 0.9)',
  },
  dark: {
    land: '#1A1816',
    road: '#2A2723',
    roadMajor: '#3E3933',
    roadCasing: '#141311',
    roadCasingMajor: '#0E0D0C',
    water: '#1A2630',
    vegetation: '#1E2419',
    building: '#22201D',
    buildingOutline: '#2A2724',
    label: '#8C867A',
    placeLabel: '#A39D91',
    labelHalo: 'rgba(18, 17, 16, 0.9)',
  },
};

/**
 * Fond de carte clair, pour les illustrations qui imitent la carte.
 * @deprecated Préférer `mapPalette[scheme]`, qui suit le thème.
 */
export const mapColors = mapPalette.light;

/** Dégradé radial du splash, clair et sombre. */
export const splashGradient = {
  light: ['#F1544F', '#E53935', '#BF2723'],
  dark: ['#2A1513', '#1A1412', '#121110'],
} as const;

/**
 * Couleurs fixes, identiques dans les deux thèmes, pour les rares rendus qui
 * s'exécutent hors du `ThemeProvider` ou dans un `StyleSheet` statique : écran
 * d'attente des polices, disque du mode conduite.
 */
export const fixedColors = {
  brand: '#E53935',
  onBrand: '#FFFFFF',
} as const;

/** Échelle d'espacement, multiples de 4. */
export const space = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
  giant: 48,
  /** Marge latérale d'écran. */
  screen: 16,
} as const;

/**
 * Rayons — volontairement pauvres.
 *
 * Le cahier des charges interdit le « 8/12/16 px partout » qui rend une app
 * générique : 0 par défaut, 2 sur les champs et les puces, 20–22 sur les
 * feuilles du bas, 50 % sur les pastilles.
 */
export const radius = {
  none: 0,
  /** Champs, badges. */
  xs: 2,
  field: 2,
  chip: 2,
  /** Cartes de lieu, cartes flottantes. */
  sm: 4,
  /** Photos dans une carte, tuiles. */
  md: 8,
  sheet: 20,
  sheetLarge: 22,
  /** Pastilles, chips, boutons flottants de carte, barre de recherche. */
  pill: 999,
} as const;

/**
 * Élévations e0 → e4. La couleur vient de `colors.shadow` (chaude en clair).
 * En sombre l'ombre ne se voit plus : la hiérarchie passe par `surfaceRaised`.
 */
export const elevation = {
  e0: { shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0, shadowRadius: 0, elevation: 0 },
  e1: { shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 3, elevation: 1 },
  e2: { shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 3 },
  e3: { shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.12, shadowRadius: 16, elevation: 6 },
  e4: { shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.16, shadowRadius: 24, elevation: 12 },
} as const;

/** Tailles d'icônes. */
export const iconSize = {
  inline: 16,
  list: 20,
  standard: 24,
  tab: 28,
  empty: 32,
} as const;

/**
 * Chamfer — l'angle coupé à 45° en bas à droite.
 *
 * Exprimé en fractions de la boîte, pour être converti en points au moment du
 * rendu quelle que soit la taille. S'applique aux logos, boutons d'action
 * rouges, avatars et badges de fidélité — **jamais** aux cartes de contenu ni
 * aux champs de saisie.
 */
export const chamfer = {
  /** polygon(0 0, 100% 0, 100% 74%, 74% 100%, 0 100%) */
  standard: { x: 0.74, y: 0.74 },
  /** Coupe plus douce sur un bouton large : 100% 72%, 94% 100% */
  wide: { x: 0.94, y: 0.72 },
  /**
   * Coupe réduite — blocs de menu, boutons de largeur intermédiaire.
   *
   * Les deux variantes ci-dessus sont calées sur des boîtes carrées ou
   * presque. Posées sur un bandeau de 330 × 58, leur ratio horizontal emporte
   * quatre-vingts points de large : l'angle coupé cesse d'être une signature
   * et devient une facette, qui mange le libellé et tire l'œil vers le vide.
   *
   * Celle-ci vise l'inverse — une dizaine de points sur les deux axes, quelle
   * que soit la longueur du bloc.
   *
   * Rappel de géométrie : le tracé est étiré (`preserveAspectRatio="none"`), la
   * coupe n'est donc à 45° que sur une boîte carrée. Ces valeurs sont réglées
   * pour les deux gabarits qui l'emploient — 48 et 58 points de haut, pleine
   * largeur ou presque — où elles tombent toutes deux autour de dix à quinze
   * points.
   */
  subtle: { x: 0.95, y: 0.78 },
} as const;

/**
 * Écusson pentagonal des marqueurs de carte.
 * polygon(0 0, 100% 0, 100% 62%, 50% 100%, 0 62%) — jamais la goutte par défaut.
 */
export const markerShape = { shoulder: 0.62 } as const;

export const markerSize = {
  certified: 38,
  standard: 33,
} as const;

/**
 * Ombre portée elliptique au sol, sous chaque écusson.
 *
 * C'est elle qui pose le marqueur *sur* la carte au lieu de le laisser flotter
 * au-dessus. L'ellipse est centrée sur la pointe du pentagone : elle déborde
 * donc de `height / 2` sous le point d'ancrage, ce dont le marqueur doit tenir
 * compte pour que la pointe reste exactement sur la coordonnée du garage.
 */
export const markerShadow = { width: 24, height: 7 } as const;

/** Boutons flottants de la carte : bascule 2D/3D et recentrage. */
export const mapControlSize = 48;

/**
 * Ombre du chrome posé sur la carte — recherche, filtres, boutons flottants.
 *
 * Elle existe pour une raison précise : ces éléments sont blancs sur un fond
 * de carte crème (`#EFEBE2`), soit à peine trois pour cent d'écart de
 * luminance. Sans ombre, ils ne se détachent que par leur filet d'un pixel,
 * qui disparaît en plein soleil — la condition d'usage du produit.
 *
 * Volontairement basse et large : elle décolle sans dramatiser. La couleur est
 * fournie par l'appelant depuis `colors.shadow`, jamais en dur, pour rester
 * chaude en clair et neutre en sombre — un gris bleuté trahirait tout de suite
 * le parti pris du blanc chaud.
 */
export const chromeShadow = {
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.1,
  shadowRadius: 8,
  /** Android dessine son ombre à partir de l'élévation seule. */
  elevation: 3,
} as const;

/**
 * Inclinaison de la caméra en vue 3D.
 *
 * 52° et non 60 : au-delà, l'horizon entre dans le cadre et les écussons des
 * garages lointains se tassent en une ligne illisible.
 */
export const MAP_PITCH_3D = 52;

/** Cible tactile minimale imposée par le cahier des charges. */
export const MIN_TOUCH_TARGET = 44;

/** Cibles tactiles : minimum, confort (boutons principaux et de carte), SOS. */
export const touch = {
  min: MIN_TOUCH_TARGET,
  comfort: 48,
  sos: 64,
} as const;

/**
 * Familles de caractères — IBM Plex Sans et IBM Plex Mono, rien d'autre.
 *
 * L'échelle elle-même vit dans `typography.ts`. Ces alias ne servent qu'aux
 * rares rendus hors `<Text>` (wordmark).
 */
export const fonts = {
  sans: plexSans,
  mono: plexMono,
} as const;

export { type, MONO_VARIANTS } from './typography';
export type { TextVariant, ScaleVariant } from './typography';

/** Filet rouge de 14 × 2 px qui précède chaque intitulé de section. */
export const sectionRule = { width: 14, height: 2 } as const;

/** Trait de l'onglet actif, collé au bord haut de la barre. */
export const tabIndicator = { width: 26, height: 2.5 } as const;

export const tabBarHeight = 82;

// Le tiroir occupe désormais tout l'écran : il n'y a plus de ratio de largeur
// à régler. `DRAWER_WIDTH_RATIO` a été retiré plutôt que laissé à 0,81 — un
// jeton que plus personne ne lit finit par être repris de travers.

/**
 * Tuiles « De quoi avez-vous besoin ? » de l'accueil.
 *
 * Une teinte pastel par besoin, et un accent plus soutenu pour le rond fléché :
 * la couleur aide à retrouver une tuile sans relire son nom. Les pastels
 * restent chauds — sable, pêche, menthe, lin — pour ne pas casser le blanc
 * chaud de l'app, et aucun n'est rouge : le rouge reste au SOS.
 *
 * Les accents sont choisis pour porter une flèche blanche à 3:1 au moins
 * (élément graphique, WCAG 1.4.11).
 */
export type NeedKey = 'towing' | 'engine' | 'battery' | 'tyre';
export type NeedColors = Record<NeedKey, { fill: string; accent: string }>;

export const needPalette: Record<'light' | 'dark', NeedColors> = {
  light: {
    towing: { fill: '#FBEBD3', accent: '#B86A00' },
    engine: { fill: '#E3EEE4', accent: '#2F7A4E' },
    battery: { fill: '#E6E9F5', accent: '#3F55B5' },
    tyre: { fill: '#EFE7F1', accent: '#7A4A8C' },
  },
  dark: {
    towing: { fill: '#2B2216', accent: '#E0A32E' },
    engine: { fill: '#1A261E', accent: '#5BBF8A' },
    battery: { fill: '#1C2030', accent: '#8C9EF0' },
    tyre: { fill: '#251C28', accent: '#C49AD6' },
  },
};
