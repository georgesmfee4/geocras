import * as Haptics from 'expo-haptics';
import { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useTheme } from '../theme/ThemeProvider';
import { fixedColors } from '../theme/tokens';
import { ChamferView } from './ChamferView';
import { Text } from './Text';
import { useReducedMotion } from './useReducedMotion';

export type SosHeroProps = {
  title: string;
  subtitle: string;
  onPress: () => void;
};

/** Hauteur de la carte : le double de la cible SOS minimale, pour un pouce qui tremble. */
const HEIGHT = 128;
/** Diamètre de la cible animée. */
const TARGET = 64;
const WAVE_MS = 2000;

/**
 * Le SOS en tête de l'accueil.
 *
 * Ce n'est pas un bouton parmi d'autres : c'est la seule surface saturée de
 * l'écran, pleine largeur, à portée du pouce, et la première chose que l'œil
 * trouve quand on ouvre l'app en panique. Tout le reste de l'accueil est en
 * blanc chaud et en encre pour que ce rouge garde son sens.
 *
 * Deux ondes s'échappent de la cible, décalées d'une demi-période : la
 * position qu'on émet, mise en mouvement. Elles s'arrêtent si le système
 * demande de réduire les animations. L'angle coupé est celui des boutons
 * d'action rouges.
 */
export function SosHero({ title, subtitle, onPress }: SosHeroProps) {
  const theme = useTheme();
  const reducedMotion = useReducedMotion();
  const waveA = useRef(new Animated.Value(0)).current;
  const waveB = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reducedMotion) {
      waveA.setValue(0);
      waveB.setValue(0);
      return;
    }

    const wave = (value: Animated.Value, delay: number) =>
      Animated.sequence([
        Animated.delay(delay),
        Animated.loop(
          Animated.sequence([
            Animated.timing(value, {
              toValue: 1,
              duration: WAVE_MS,
              easing: Easing.out(Easing.quad),
              useNativeDriver: true,
            }),
            Animated.timing(value, { toValue: 0, duration: 0, useNativeDriver: true }),
          ]),
        ),
      ]);

    const all = Animated.parallel([wave(waveA, 0), wave(waveB, WAVE_MS / 2)]);
    all.start();
    return () => all.stop();
  }, [waveA, waveB, reducedMotion]);

  const ring = (value: Animated.Value) => (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        width: TARGET,
        height: TARGET,
        borderRadius: TARGET / 2,
        borderWidth: 2,
        borderColor: fixedColors.onBrand,
        opacity: value.interpolate({ inputRange: [0, 0.1, 1], outputRange: [0, 0.6, 0] }),
        transform: [{ scale: value.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.7] }) }],
      }}
    />
  );

  return (
    <Pressable
      onPress={() => {
        // `void` : un appareil sans moteur haptique rejette la promesse.
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${subtitle}`}
      style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}
    >
      <ChamferView
        variant="wide"
        fill={theme.colors.primary}
        style={{ minHeight: HEIGHT, shadowColor: theme.colors.primary, ...theme.elevation.e3 }}
        contentStyle={{
          minHeight: HEIGHT,
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.space.lg,
          paddingLeft: theme.space.xl,
          paddingRight: theme.space.xxl,
        }}
      >
        <View
          style={{ width: TARGET, height: TARGET, alignItems: 'center', justifyContent: 'center' }}
        >
          {reducedMotion ? null : ring(waveA)}
          {reducedMotion ? null : ring(waveB)}
          <Svg width={36} height={36} viewBox="0 0 40 40">
            <Circle
              cx={20}
              cy={20}
              r={17.4}
              fill="none"
              stroke={fixedColors.onBrand}
              strokeWidth={4.4}
            />
            <Circle cx={20} cy={20} r={7} fill={fixedColors.onBrand} />
          </Svg>
        </View>

        <View style={{ flex: 1, gap: 4 }}>
          <Text variant="overline" tone="onPrimary" style={{ opacity: 0.8 }}>
            SOS
          </Text>
          <Text variant="h2" tone="onPrimary" numberOfLines={2}>
            {title}
          </Text>
          <Text variant="bodySm" tone="onPrimary" numberOfLines={2} style={{ opacity: 0.85 }}>
            {subtitle}
          </Text>
        </View>

        <Svg width={20} height={20} viewBox="0 0 24 24">
          <Path
            d="M9 5l7 7-7 7"
            fill="none"
            stroke={fixedColors.onBrand}
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </ChamferView>
    </Pressable>
  );
}
