import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { ChamferView } from './ChamferView';
import type { IconProps } from './icons';
import { Text, type TextTone } from './Text';

export type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'solid';

export type BadgeProps = {
  label: string;
  tone?: BadgeTone;
  icon?: (props: IconProps) => ReactNode;
  /**
   * Coupe l'angle. Réservé aux badges de fidélité (règle de l'identité) :
   * ailleurs, un badge reste un rectangle à peine arrondi.
   */
  chamfer?: boolean;
  style?: StyleProp<ViewStyle>;
};

const HEIGHT = 22;

/**
 * Étiquette courte : « Certifié », « Ouvert », « Fermé », grade de fidélité.
 * Fond teinté et texte foncé, pour tenir le contraste AA à 12 px.
 */
export function Badge({ label, tone = 'neutral', icon, chamfer = false, style }: BadgeProps) {
  const theme = useTheme();

  const palette: Record<BadgeTone, { fill: string; text: TextTone; icon: string }> = {
    neutral: { fill: theme.colors.background, text: 'secondary', icon: theme.colors.inkSecondary },
    primary: { fill: theme.colors.primaryTint, text: 'primary', icon: theme.colors.primaryText },
    success: { fill: theme.colors.background, text: 'success', icon: theme.colors.success },
    warning: { fill: theme.colors.highlightTint, text: 'warning', icon: theme.colors.warningText },
    solid: { fill: theme.colors.primary, text: 'onPrimary', icon: theme.colors.onPrimary },
  };
  const look = palette[tone];

  const content = (
    <>
      {icon?.({ color: look.icon, size: 12 })}
      <Text variant="caption" tone={look.text} numberOfLines={1}>
        {label}
      </Text>
    </>
  );

  const layout: ViewStyle = {
    height: HEIGHT,
    paddingHorizontal: theme.space.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.xs,
  };

  if (chamfer) {
    return (
      <ChamferView variant="subtle" fill={look.fill} style={[{ alignSelf: 'flex-start' }, style]} contentStyle={layout}>
        {content}
      </ChamferView>
    );
  }

  return (
    <View
      style={[layout, { alignSelf: 'flex-start', backgroundColor: look.fill, borderRadius: theme.radius.xs }, style]}
    >
      {content}
    </View>
  );
}
