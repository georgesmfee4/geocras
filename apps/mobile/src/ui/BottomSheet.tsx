import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeProvider';

export type BottomSheetProps = {
  children: ReactNode;
  /** Poignée de 36 × 4 en tête. À masquer si la feuille ne se déplace pas. */
  handle?: boolean;
  /** Ajoute la marge de sécurité du bas d'écran sous le contenu. */
  safeBottom?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Enveloppe visuelle d'une feuille du bas : coins hauts de 20, poignée, ombre
 * e4, surface du thème.
 *
 * Elle ne gère **ni geste ni hauteur** : chaque écran garde sa propre logique
 * d'ouverture et de défilement, et ne change que d'habillage.
 */
export function BottomSheet({ children, handle = true, safeBottom = true, style }: BottomSheetProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        {
          backgroundColor: theme.colors.surface,
          borderTopLeftRadius: theme.radius.sheet,
          borderTopRightRadius: theme.radius.sheet,
          paddingTop: handle ? theme.space.sm : theme.space.lg,
          paddingBottom: safeBottom ? Math.max(insets.bottom, theme.space.lg) : 0,
          shadowColor: theme.colors.shadow,
          ...theme.elevation.e4,
        },
        theme.scheme === 'dark' ? { borderWidth: 1, borderBottomWidth: 0, borderColor: theme.colors.rule } : null,
        style,
      ]}
    >
      {handle ? <SheetHandle /> : null}
      {children}
    </View>
  );
}

export function SheetHandle() {
  const theme = useTheme();
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        alignSelf: 'center',
        width: 36,
        height: 4,
        borderRadius: theme.radius.pill,
        backgroundColor: theme.colors.fieldBorder,
        marginBottom: theme.space.md,
      }}
    />
  );
}
