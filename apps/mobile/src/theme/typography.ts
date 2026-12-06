/**
 * Échelle typographique GeoCras — direction « Signal » (voir DESIGN_SYSTEM.md).
 *
 * **Deux familles, six fichiers, rien d'autre.** IBM Plex Sans pour le texte,
 * IBM Plex Mono pour toute donnée mesurée. Inter et Bebas Neue sont retirées :
 * trois familles et trois échelles concurrentes faisaient cohabiter, sur un même
 * écran, des titres condensés en capitales, du corps en Plex et des restes
 * d'Inter — première cause du rendu « pas fini » relevé à l'audit.
 *
 * ---
 *
 * **Une graisse = une famille.** Android ignore `fontWeight` sur les polices
 * personnalisées : `fontFamily: 'IBMPlexSans', fontWeight: '700'` y rend du
 * 400. Chaque niveau porte donc le nom complet du fichier de sa graisse, et
 * aucun ne porte de `fontWeight`.
 *
 * **`letterSpacing` en points.** React Native ne connaît pas les em.
 */

export const plexSans = {
  regular: 'IBMPlexSans_400Regular',
  medium: 'IBMPlexSans_500Medium',
  semibold: 'IBMPlexSans_600SemiBold',
  bold: 'IBMPlexSans_700Bold',
} as const;

export const plexMono = {
  medium: 'IBMPlexMono_500Medium',
  semibold: 'IBMPlexMono_600SemiBold',
} as const;

/**
 * L'échelle de référence. Tout nouvel écran ne pioche que dans celle-ci.
 */
export const scale = {
  /** Splash, onboarding, titre d'état vide. */
  display: { fontFamily: plexSans.bold, fontSize: 32, lineHeight: 38, letterSpacing: -0.5 },
  /** Titre d'écran (« À proximité »). */
  h1: { fontFamily: plexSans.bold, fontSize: 24, lineHeight: 30, letterSpacing: -0.3 },
  /** Titre de feuille, nom de garage en fiche. */
  h2: { fontFamily: plexSans.semibold, fontSize: 20, lineHeight: 26, letterSpacing: -0.2 },
  /** Nom de garage en carte, titre de section, libellé de réglage. */
  h3: { fontFamily: plexSans.semibold, fontSize: 17, lineHeight: 22, letterSpacing: 0 },
  /** Texte d'introduction. */
  bodyLg: { fontFamily: plexSans.regular, fontSize: 16, lineHeight: 24, letterSpacing: 0 },
  /** Texte courant. */
  body: { fontFamily: plexSans.regular, fontSize: 15, lineHeight: 22, letterSpacing: 0 },
  /** Texte courant appuyé. */
  bodyStrong: { fontFamily: plexSans.semibold, fontSize: 15, lineHeight: 22, letterSpacing: 0 },
  /** Adresse, description secondaire. */
  bodySm: { fontFamily: plexSans.regular, fontSize: 13, lineHeight: 18, letterSpacing: 0 },
  /** Boutons. */
  label: { fontFamily: plexSans.semibold, fontSize: 15, lineHeight: 20, letterSpacing: 0 },
  /** Chips, petits boutons, liens secondaires. */
  labelSm: { fontFamily: plexSans.semibold, fontSize: 13, lineHeight: 16, letterSpacing: 0 },
  /** Libellé de barre d'onglets. */
  tab: { fontFamily: plexSans.semibold, fontSize: 11, lineHeight: 14, letterSpacing: 0.1 },
  /** Légendes, aide de champ. */
  caption: { fontFamily: plexSans.medium, fontSize: 12, lineHeight: 16, letterSpacing: 0.1 },
  /** Libellé de section, précédé du filet rouge de `<SectionLabel>`. */
  overline: {
    fontFamily: plexSans.bold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1.2,
    textTransform: 'uppercase' as const,
  },

  // — IBM Plex Mono : toute donnée mesurée —
  /** Vitesse du mode conduite, compteur géant. */
  dataXl: { fontFamily: plexMono.semibold, fontSize: 52, lineHeight: 52, letterSpacing: -1.6 },
  /** Chiffre-vedette d'un panneau : ETA du suivi, solde de points, initiale de photo absente. */
  dataHero: { fontFamily: plexMono.semibold, fontSize: 44, lineHeight: 48, letterSpacing: -1.2 },
  /** Compteurs de session, ETA en grand. */
  dataLg: { fontFamily: plexMono.semibold, fontSize: 30, lineHeight: 34, letterSpacing: -0.9 },
  /** Distance, note, ETA dans une ligne. */
  data: { fontFamily: plexMono.semibold, fontSize: 16, lineHeight: 20, letterSpacing: -0.2 },
  /** Code à recopier (parrainage) : chasse large pour se lire caractère par caractère. */
  code: { fontFamily: plexMono.semibold, fontSize: 22, lineHeight: 28, letterSpacing: 3 },
  /** Rang d'un garage dans une pastille ou un écusson. */
  rank: { fontFamily: plexMono.semibold, fontSize: 11, lineHeight: 13, letterSpacing: 0 },
  /**
   * Méta de carte : ★ 4,6 · 1,2 km.
   *
   * 12 px et non 10 comme l'ancien `numSm` : c'est l'une des variantes les plus
   * employées de l'app, et 10 px ne se lit pas en plein soleil.
   */
  dataSm: { fontFamily: plexMono.medium, fontSize: 12, lineHeight: 16, letterSpacing: 0 },
} as const;

export type ScaleVariant = keyof typeof scale;

/**
 * Anciens noms de variantes, rabattus sur l'échelle de référence.
 *
 * Les écrans demandent encore `txt`, `h2b`, `numSm`… Plutôt que de tout renommer
 * d'un coup — et de risquer une régression par écran — chaque ancien nom pointe
 * ici vers un niveau de `scale`. Résultat : **toute l'app passe en Plex dès
 * maintenant**, et les écrans repris à l'étape 5 basculent sur les nouveaux noms
 * un par un. Ce bloc disparaîtra quand plus aucun écran ne l'emploiera.
 *
 * @deprecated Utiliser les noms de `scale`.
 */
export const legacy = {
  // Ancienne échelle Plex
  d1: { ...scale.display, fontSize: 34, lineHeight: 38 },
  txt: scale.body,
  lbl: scale.overline,
  num: scale.data,
  numSm: scale.dataSm,
  numLg: scale.dataLg,
  numXl: scale.dataXl,
  cnd: { ...scale.bodySm, fontFamily: plexSans.semibold },

  // Ancienne échelle Bebas (les capitales venaient de la police : on les
  // abandonne volontairement, sauf sur les libellés de section)
  d1b: { ...scale.display, fontSize: 34, lineHeight: 38 },
  h1b: scale.h1,
  h2b: scale.h3,
  lblb: scale.overline,
  btn: scale.label,
  btnSm: scale.labelSm,

  // Ancienne échelle Inter
  title: scale.h2,
  heading: scale.h3,
  small: scale.bodySm,
  smallStrong: scale.labelSm,
  sectionLabel: scale.overline,
  tabLabel: scale.tab,
  baseline: { ...scale.overline, fontFamily: plexSans.medium, letterSpacing: 2.4 },
  mono: { fontFamily: plexMono.medium, fontSize: 14, lineHeight: 20, letterSpacing: 0 },
  monoSmall: scale.dataSm,
  monoStrong: { fontFamily: plexMono.semibold, fontSize: 14, lineHeight: 20, letterSpacing: 0 },
  /** Vitesse du mode conduite : 104 px de mono. */
  speed: { fontFamily: plexMono.semibold, fontSize: 104, lineHeight: 112, letterSpacing: -3 },
  speedUnit: {
    fontFamily: plexMono.medium,
    fontSize: 11,
    lineHeight: 15,
    letterSpacing: 3,
    textTransform: 'uppercase' as const,
  },
  /** Pied de page : 11 px (et non plus 9,5, illisible dehors). */
  footnote: {
    fontFamily: plexMono.medium,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1.6,
    textTransform: 'uppercase' as const,
  },
} as const;

export const type = { ...legacy, ...scale } as const;

export type TextVariant = keyof typeof type;

/** Variantes en Plex Mono : `<Text>` leur active `tabular-nums`. */
export const MONO_VARIANTS: ReadonlySet<string> = new Set(
  Object.entries(type)
    .filter(([, style]) => style.fontFamily.startsWith('IBMPlexMono'))
    .map(([name]) => name),
);
