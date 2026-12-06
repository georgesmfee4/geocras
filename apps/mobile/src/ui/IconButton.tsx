import type { ReactNode } from 'react';
import { Pressable, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { iconSize, touch } from '../theme/tokens';
import type { IconProps } from './icons';

export type IconButtonVariant = 'floating' | 'primary' | 'plain';

export type IconButtonProps = {
  icon: (props: IconProps) => ReactNode;
  /** Obligatoire : un bouton sans texte n'existe pas pour un lecteur d'écran. */
  accessibilityLabel: string;
  onPress?: () => void;
  /**
   * - `floating` : rond blanc surélevé, posé sur la carte (recentrer, 2D/3D).
   * - `primary` : rond rouge plein, action principale flottante.
   * - `plain` : sans fond, dans un en-tête ou une ligne.
   */
  variant?: IconButtonVariant;
  /** Diamètre visuel. La zone tactile ne descend jamais sous 44 pt. */
  size?: number;
  active?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Bouton icône rond — le langage des contrôles flottants des références carte.
 *
 * Rond et non chamfré : ce sont des contrôles, pas des actions de marque. Le
 * chamfer reste un signal rare, réservé aux aplats d'action.
 */
export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  variant = 'floating',
  size = touch.comfort,
  active = false,
  disabled = false,
  style,
}: IconButtonProps) {
  const theme = useTheme();
  const slop = Math.max(0, (touch.min - size) / 2);

  const background =
    variant === 'primary'
      ? theme.colors.primary
      : variant === 'floating'
        ? active
          ? theme.colors.ink
          : theme.colors.surface
        : 'transparent';

  const color =
    variant === 'primary'
      ? theme.colors.onPrimary
      : variant === 'floating' && active
        ? theme.colors.background
        : theme.colors.ink;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled, selected: active }}
      hitSlop={slop}
      style={({ pressed }) => [
        {
          width: size,
          height: size,
          borderRadius: theme.radius.pill,
          backgroundColor: background,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: disabled ? 0.4 : pressed ? 0.8 : 1,
        },
        variant === 'plain' ? null : { shadowColor: theme.colors.shadow, ...theme.elevation.e2 },
        style,
      ]}
    >
      {icon({ color, size: size >= touch.comfort ? iconSize.standard : iconSize.list })}
    </Pressable>
  );
}
