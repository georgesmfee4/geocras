import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { touch } from '../theme/tokens';
import { ChamferView, type ChamferVariant } from './ChamferView';
import type { IconProps } from './icons';
import { Text, type TextTone } from './Text';

/**
 * - `primary` : l'action de l'écran, rouge plein, angle coupé.
 * - `secondary` : action forte non urgente, aplat encre.
 * - `outline` : action secondaire, contour encre.
 * - `ghost` : lien d'action, sans fond ni contour.
 * - `pill` : bouton d'action posé sur la carte ou dans une carte flottante.
 * - `success` : confirmation positive, vert plein, angle coupé.
 * - `danger` : action destructive, contour rouge (jamais un aplat : l'aplat
 *   rouge est réservé à l'appel à l'aide).
 */
export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'pill' | 'success' | 'danger';
export type ButtonSize = 'regular' | 'large';

export type ButtonProps = Omit<PressableProps, 'style' | 'children'> & {
  label: string;
  /** Deuxième ligne, plus petite — cf. le bouton SOS de la maquette 01. */
  sublabel?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  /** Pictogramme placé avant le libellé ; reçoit la couleur du libellé. */
  icon?: (props: IconProps) => ReactNode;
  /**
   * Force la variante de coupe des boutons chamfrés (`primary`, `success`).
   * Par défaut elle se déduit de la largeur.
   */
  chamfer?: ChamferVariant;
  style?: StyleProp<ViewStyle>;
};

const HEIGHT = { regular: 52, large: 64 } as const;
const COMPACT_HEIGHT = touch.min;

/**
 * Bouton d'action.
 *
 * L'angle coupé est réservé aux aplats d'action (`primary`, `success`) : c'est
 * la règle du cahier des charges, et elle fait de la coupe un repère — l'œil
 * apprend que le bloc coupé est celui qui agit. La variante `wide` s'active
 * automatiquement en pleine largeur.
 *
 * Hauteurs : 52 (standard), 64 (`large`), 44 pour `ghost` et `pill`. La hauteur
 * minimale respecte la cible tactile de 44 px — le produit s'utilise
 * debout au bord d'une route, pas assis à un bureau.
 */
export function Button({
  label,
  sublabel,
  variant = 'primary',
  size = 'regular',
  loading = false,
  fullWidth = false,
  icon,
  chamfer,
  disabled,
  style,
  ...rest
}: ButtonProps) {
  const theme = useTheme();
  const isDisabled = disabled === true || loading;
  const compact = variant === 'ghost' || variant === 'pill';
  const height = compact ? COMPACT_HEIGHT : HEIGHT[size];

  const chamfered = variant === 'primary' || variant === 'success';

  const fill: Record<ButtonVariant, string> = {
    primary: theme.colors.primary,
    secondary: theme.colors.ink,
    outline: 'transparent',
    ghost: 'transparent',
    pill: theme.colors.surface,
    success: theme.colors.successFill,
    danger: 'transparent',
  };

  const tone: Record<ButtonVariant, TextTone> = {
    primary: 'onPrimary',
    secondary: 'onInk',
    outline: 'ink',
    ghost: 'primary',
    pill: 'ink',
    success: 'onPrimary',
    danger: 'primary',
  };

  const border =
    variant === 'outline'
      ? theme.colors.ink
      : variant === 'danger'
        ? theme.colors.primaryText
        : null;

  const labelColor: Record<ButtonVariant, string> = {
    primary: theme.colors.onPrimary,
    secondary: theme.colors.background,
    outline: theme.colors.ink,
    ghost: theme.colors.primaryText,
    pill: theme.colors.ink,
    success: theme.colors.onPrimary,
    danger: theme.colors.primaryText,
  };

  const content = loading ? (
    <ActivityIndicator color={labelColor[variant]} />
  ) : (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.space.sm }}>
      {icon?.({ color: labelColor[variant], size: compact ? 18 : 20 })}
      <View style={{ flexShrink: 1 }}>
        {/* `numberOfLines={1}` : le titre et le sous-titre du bouton SOS
            tiennent chacun sur une ligne. */}
        <Text
          variant={compact ? 'labelSm' : 'label'}
          tone={tone[variant]}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {label}
        </Text>
        {sublabel ? (
          <Text variant="bodySm" tone={tone[variant]} numberOfLines={1} style={{ opacity: 0.85 }}>
            {sublabel}
          </Text>
        ) : null}
      </View>
    </View>
  );

  const contentStyle: ViewStyle = {
    minHeight: height,
    justifyContent: 'center',
    alignItems: sublabel ? 'flex-start' : 'center',
    paddingHorizontal: variant === 'ghost' ? theme.space.sm : compact ? theme.space.lg : theme.space.xl,
    paddingVertical: compact ? theme.space.sm : theme.space.md,
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      accessibilityLabel={sublabel ? `${label}. ${sublabel}` : label}
      disabled={isDisabled}
      style={({ pressed }) => [
        { opacity: isDisabled ? 0.5 : pressed ? 0.85 : 1 },
        fullWidth ? { alignSelf: 'stretch' } : null,
        style,
      ]}
      {...rest}
    >
      {chamfered ? (
        <ChamferView
          variant={chamfer ?? (fullWidth ? 'wide' : 'standard')}
          fill={fill[variant]}
          style={{ minHeight: height }}
          contentStyle={contentStyle}
        >
          {content}
        </ChamferView>
      ) : (
        <View
          style={[
            contentStyle,
            {
              backgroundColor: fill[variant],
              borderWidth: border ? 1.5 : 0,
              borderColor: border ?? 'transparent',
              borderRadius: variant === 'pill' ? theme.radius.pill : theme.radius.none,
            },
            variant === 'pill' ? { shadowColor: theme.colors.shadow, ...theme.elevation.e2 } : null,
          ]}
        >
          {content}
        </View>
      )}
    </Pressable>
  );
}
