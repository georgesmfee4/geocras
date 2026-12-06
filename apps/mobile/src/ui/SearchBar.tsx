import { forwardRef } from 'react';
import { Pressable, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';
import { useI18n } from '../i18n/I18nProvider';
import { useTheme } from '../theme/ThemeProvider';
import { iconSize, touch } from '../theme/tokens';
import { ClearIcon, MagnifierIcon } from './icons';

export type SearchBarProps = Omit<TextInputProps, 'style'> & {
  /** Affiche la croix d'effacement quand il y a du texte. */
  onClear?: () => void;
  /** `floating` : posée sur la carte, avec ombre. `inline` : dans une page. */
  variant?: 'floating' | 'inline';
  style?: StyleProp<ViewStyle>;
};

export const SEARCH_BAR_HEIGHT = touch.comfort;

/**
 * Barre de recherche en pilule.
 *
 * Purement visuelle : elle relaie toutes les props de `TextInput`, et c'est à
 * l'écran de décider ce que la saisie filtre.
 */
export const SearchBar = forwardRef<TextInput, SearchBarProps>(function SearchBar(
  { onClear, variant = 'floating', value, style, ...rest },
  ref,
) {
  const theme = useTheme();
  const { t } = useI18n();
  const showClear = Boolean(onClear) && Boolean(value);

  return (
    <View
      style={[
        {
          height: SEARCH_BAR_HEIGHT,
          borderRadius: theme.radius.pill,
          backgroundColor: variant === 'floating' ? theme.colors.surface : theme.colors.fieldFill,
          borderWidth: variant === 'floating' ? 0 : 1,
          borderColor: theme.colors.fieldBorder,
          flexDirection: 'row',
          alignItems: 'center',
          paddingLeft: theme.space.lg,
          paddingRight: showClear ? theme.space.xs : theme.space.lg,
          gap: theme.space.sm,
        },
        variant === 'floating' ? { shadowColor: theme.colors.shadow, ...theme.elevation.e2 } : null,
        style,
      ]}
    >
      <MagnifierIcon color={theme.colors.inkSecondary} size={iconSize.list} />

      <TextInput
        ref={ref}
        value={value}
        allowFontScaling={false}
        placeholderTextColor={theme.colors.inkSecondary}
        returnKeyType="search"
        style={{
          flex: 1,
          height: SEARCH_BAR_HEIGHT,
          fontFamily: theme.type.body.fontFamily,
          fontSize: theme.type.body.fontSize,
          color: theme.colors.ink,
        }}
        {...rest}
      />

      {showClear ? (
        <Pressable
          onPress={onClear}
          accessibilityRole="button"
          accessibilityLabel={t('common.clear')}
          style={({ pressed }) => ({
            width: touch.min,
            height: touch.min,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: pressed ? 0.6 : 1,
          })}
        >
          <ClearIcon color={theme.colors.inkSecondary} />
        </Pressable>
      ) : null}
    </View>
  );
});
