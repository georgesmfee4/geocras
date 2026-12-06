import {
  Text as RNText,
  type StyleProp,
  type TextProps as RNTextProps,
  type TextStyle,
} from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { fonts, MONO_VARIANTS, type TextVariant } from '../theme/tokens';

export type TextTone =
  | 'ink'
  | 'secondary'
  | 'muted'
  | 'primary'
  | 'success'
  | 'warning'
  | 'error'
  | 'inverse'
  | 'onPrimary'
  | 'onInk';

export type TextProps = RNTextProps & {
  variant?: TextVariant;
  tone?: TextTone;
  style?: StyleProp<TextStyle>;
};

/**
 * Texte de l'application.
 *
 * Le composant n'expose ni `fontFamily` ni `color` : on choisit une variante et
 * une tonalité. C'est ce qui garantit la règle du cahier des charges — mono
 * pour toute donnée mesurée, Plex Sans pour le reste, jamais l'inverse — sans
 * avoir à s'en souvenir à chaque écran.
 *
 * Les variantes en Plex Mono activent `tabular-nums` : sans ça, un compteur
 * d'ETA qui passe de 8 à 11 min décale tout le bloc à chaque mise à jour.
 */

/**
 * Socle appliqué à toutes les variantes, avant le niveau typographique.
 *
 * `includeFontPadding` — Android réserve autour de chaque ligne un padding
 * vertical calculé sur les métriques de la police, invisible mais réel. Avec
 * IBM Plex il décale le texte vers le bas dans tout gabarit centré : badges
 * d'écusson, libellés de boutons, cases de code, pastilles de fidélité.
 *
 * `textAlignVertical` — son complément : sans lui, le texte se cale en haut
 * de sa boîte une fois le padding retiré. Sans effet sur iOS, qui centre déjà.
 */
const BASE = {
  includeFontPadding: false,
  textAlignVertical: 'center',
} as const;

export function Text({ variant = 'body', tone = 'ink', style, ...rest }: TextProps) {
  const theme = useTheme();

  const colorByTone: Record<TextTone, string> = {
    ink: theme.colors.ink,
    secondary: theme.colors.inkSecondary,
    muted: theme.colors.muted,
    primary: theme.colors.primaryText,
    success: theme.colors.success,
    // L'aplat d'avertissement ne tient que 2,2:1 en texte : on prend sa variante foncée.
    warning: theme.colors.warningText,
    error: theme.colors.error,
    inverse: theme.scheme === 'light' ? theme.colors.surface : theme.colors.ink,
    /** Sur un aplat primaire ou succès : blanc dans les deux thèmes. */
    onPrimary: theme.colors.onPrimary,
    /** Sur un aplat d'encre (chip active, bouton secondaire) : suit le thème. */
    onInk: theme.colors.background,
  };

  /**
   * Le texte ne suit jamais la taille de police du système.
   *
   * Exigence produit, pas préférence : les écrans sont denses, les gabarits
   * sont fixes, et le mode conduite doit rester lisible d'un coup d'œil au
   * volant. En « Très grand texte », une interface qui se déforme devient
   * inutilisable au moment précis où on en a besoin — au bord d'une route.
   *
   * Posé **avant** le spread : un écran garde la possibilité de le réactiver
   * ponctuellement en passant `allowFontScaling` explicitement.
   */
  return (
    <RNText
      allowFontScaling={false}
      style={[
        BASE,
        theme.type[variant],
        { color: colorByTone[tone] },
        MONO_VARIANTS.has(variant) ? { fontVariant: ['tabular-nums' as const] } : null,
        style,
      ]}
      {...rest}
    />
  );
}

/**
 * Wordmark GEOCRAS.
 *
 * `GEO` léger, `CRAS` gras : c'est l'écart entre les deux qui fait le mot,
 * pas leur graisse absolue. Le cahier des charges le note 500 / 800 ; IBM Plex
 * Sans n'embarque pas de 800, et **400 / 700 rend le même écart de trois
 * crans** — la lecture du logotype est préservée.
 *
 * Jamais « GeoCras » en CamelCase dans l'interface.
 */
export function Wordmark({
  size = 36,
  color,
  style,
}: {
  size?: number;
  color?: string;
  style?: StyleProp<TextStyle>;
}) {
  const theme = useTheme();
  const base: TextStyle = {
    fontSize: size,
    letterSpacing: Math.round(size * 0.11 * 100) / 100,
    color: color ?? theme.colors.ink,
    lineHeight: Math.round(size * 1.15),
  };

  return (
    <RNText
      allowFontScaling={false}
      style={[base, style]}
      accessibilityRole="header"
      accessibilityLabel="GeoCras"
    >
      <RNText style={{ fontFamily: fonts.sans.regular }}>GEO</RNText>
      <RNText style={{ fontFamily: fonts.sans.bold }}>CRAS</RNText>
    </RNText>
  );
}
