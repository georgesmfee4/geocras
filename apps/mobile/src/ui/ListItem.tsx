import type { ReactNode } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { iconSize, touch } from '../theme/tokens';
import { ChevronRightSmallIcon } from './icons';
import { Text } from './Text';

export type ListItemProps = {
  title: string;
  subtitle?: string;
  /** Pictogramme, avatar ou vignette à gauche. */
  leading?: ReactNode;
  /** Valeur, interrupteur ou badge à droite. */
  trailing?: ReactNode;
  onPress?: () => void;
  /** Chevron de navigation. Par défaut : affiché si la ligne est pressable. */
  chevron?: boolean;
  tone?: 'ink' | 'danger';
  /** Filet sous la ligne. */
  divider?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Ligne de liste générique : réglages, menu du compte, historique.
 *
 * 56 pt de haut au minimum — au-dessus des 44 imposés, parce qu'une ligne est
 * une cible large qu'on vise vite, souvent d'une main.
 */
export function ListItem({
  title,
  subtitle,
  leading,
  trailing,
  onPress,
  chevron,
  tone = 'ink',
  divider = false,
  style,
}: ListItemProps) {
  const theme = useTheme();
  const showChevron = chevron ?? Boolean(onPress);
  const color = tone === 'danger' ? theme.colors.primaryText : theme.colors.ink;

  const body = (
    <>
      {leading}
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="bodyStrong" numberOfLines={1} ellipsizeMode="tail" style={{ color }}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="bodySm" tone="secondary" numberOfLines={2} ellipsizeMode="tail">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {trailing}
      {showChevron ? <ChevronRightSmallIcon color={theme.colors.muted} size={iconSize.inline} /> : null}
    </>
  );

  const layout: ViewStyle = {
    minHeight: touch.min + 12,
    paddingHorizontal: theme.space.lg,
    paddingVertical: theme.space.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.md,
    borderBottomWidth: divider ? 1 : 0,
    borderBottomColor: theme.colors.rule,
  };

  if (!onPress) {
    return <View style={[layout, style]}>{body}</View>;
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${title}. ${subtitle}` : title}
      style={({ pressed }) => [
        layout,
        { backgroundColor: pressed ? theme.colors.primaryTint : 'transparent' },
        style,
      ]}
    >
      {body}
    </Pressable>
  );
}
