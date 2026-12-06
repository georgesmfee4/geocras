import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { MIN_TOUCH_TARGET } from '../theme/tokens';
import { ChevronRightSmallIcon, type IconProps } from './icons';
import { Text } from './Text';

/**
 * Ligne de menu.
 *
 * Les lignes forment un bloc continu séparé par des filets, et non des cartes
 * détachées : elles appartiennent à la même liste, et six cartes empilées
 * fragmenteraient la lecture pour rien.
 *
 * Partagée entre le tiroir et les écrans de compte : ces deux listes doivent
 * se ressembler au pixel près, puisqu'on passe de l'une à l'autre d'un geste.
 */
export function MenuRow({
  icon: Icon,
  label,
  hint,
  trailing,
  onPress,
  first = false,
  tone = 'ink',
}: {
  icon: (props: IconProps) => ReactNode;
  label: string;
  /** Seconde ligne : ce que l'entrée fait, quand le libellé seul ne suffit pas. */
  hint?: string;
  trailing?: ReactNode;
  onPress: () => void;
  /** Seule la première ligne porte un filet haut — les autres héritent du bas de la précédente. */
  first?: boolean;
  /** `danger` réserve le rouge aux actions irréversibles. */
  tone?: 'ink' | 'danger';
}) {
  const theme = useTheme();
  const color = tone === 'danger' ? theme.colors.primaryText : theme.colors.ink;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={hint ? `${label}. ${hint}` : label}
      style={({ pressed }) => ({
        minHeight: MIN_TOUCH_TARGET + 12,
        backgroundColor: pressed ? theme.colors.primaryTint : theme.colors.surface,
        borderColor: theme.colors.rule,
        borderLeftWidth: 1,
        borderRightWidth: 1,
        borderTopWidth: first ? 1 : 0,
        borderBottomWidth: 1,
        paddingHorizontal: theme.space.lg,
        paddingVertical: theme.space.sm,
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.space.md,
      })}
    >
      {/*
        Pictogramme posé sur une tuile teintée, comme les listes de réglages des
        références : la colonne d'icônes devient un repère qu'on balaie, au
        lieu de traits fins perdus dans la marge. Tuile carrée, rayon de puce
        — l'angle coupé reste aux avatars et aux boutons d'action.
      */}
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: theme.radius.xs,
          backgroundColor: tone === 'danger' ? theme.colors.primaryTint : theme.colors.iconTile,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon color={color} size={18} />
      </View>

      <View style={{ flex: 1 }}>
        <Text variant="bodyStrong" numberOfLines={1} ellipsizeMode="tail" style={{ color }}>
          {label}
        </Text>
        {hint ? (
          /*
            « secondary » et non « muted ».

            Le gris discret tombe à 2,7:1 sur une surface blanche, très en
            dessous du seuil AA de 4,5:1 — il tient en mode sombre, pas en
            clair. Or cette seconde ligne est ce qui dit à quoi sert l'entrée,
            et l'app doit rester lisible en plein soleil, au bord d'une route.
            Un texte d'aide qu'on ne lit pas ne vaut pas mieux que pas de texte.
          */
          <Text variant="bodySm" tone="secondary" numberOfLines={2} ellipsizeMode="tail">
            {hint}
          </Text>
        ) : null}
      </View>

      {trailing}
      <ChevronRightSmallIcon color={theme.colors.muted} size={16} />
    </Pressable>
  );
}
