import { useState } from 'react';
import { Image, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { ChamferView } from './ChamferView';
import { Text } from './Text';

export type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';

const SIDE: Record<AvatarSize, number> = { sm: 32, md: 40, lg: 56, xl: 72 };

export type AvatarProps = {
  /** Nom affiché : ses initiales servent de repère sans photo. */
  name: string;
  uri?: string | null;
  size?: AvatarSize;
  style?: StyleProp<ViewStyle>;
};

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? [parts[0], parts[parts.length - 1]] : parts;
  return letters.map((part) => part?.[0] ?? '').join('').toUpperCase() || '?';
}

/**
 * Avatar chamfré — l'angle coupé fait partie des quatre partis pris de
 * l'identité, et les avatars sont sur sa liste.
 *
 * Sans photo (le cas le plus courant), initiales sur teinte primaire. La photo
 * qui échoue au chargement retombe sur les mêmes initiales plutôt que sur un
 * trou blanc — réseau lent oblige.
 */
export function Avatar({ name, uri, size = 'md', style }: AvatarProps) {
  const theme = useTheme();
  const [failed, setFailed] = useState(false);
  const side = SIDE[size];
  const showPhoto = Boolean(uri) && !failed;

  return (
    <ChamferView
      variant="standard"
      fill={showPhoto ? theme.colors.surfaceRaised : theme.colors.primaryTint}
      style={[{ width: side, height: side }, style]}
      contentStyle={{ width: side, height: side, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}
      accessibilityRole="image"
      accessibilityLabel={name}
    >
      {showPhoto ? (
        <Image
          source={{ uri: uri ?? undefined }}
          style={{ width: side, height: side }}
          resizeMode="cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <Text variant={size === 'sm' ? 'labelSm' : size === 'md' ? 'label' : 'h2'} tone="primary">
          {initials(name)}
        </Text>
      )}
    </ChamferView>
  );
}
