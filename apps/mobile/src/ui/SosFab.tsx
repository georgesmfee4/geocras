import * as Haptics from 'expo-haptics';
import { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '../theme/ThemeProvider';
import { fixedColors, touch } from '../theme/tokens';
import { ChamferView } from './ChamferView';
import { Text } from './Text';
import { useReducedMotion } from './useReducedMotion';

export type SosFabProps = {
  /** Lu par le lecteur d'écran : le bouton ne montre que « SOS ». */
  accessibilityLabel: string;
  onPress: () => void;
};

/** Côté du bouton : la cible SOS du cahier des charges (64 px). */
const SIZE = touch.sos;
/** Durée d'une onde, du bord du bouton à sa disparition. */
const WAVE_MS = 1800;

/**
 * Bouton SOS flottant, empilé sous le bouton de recentrage de la carte.
 *
 * Il a quitté le pied de la feuille des garages pour rester visible quand la
 * feuille est repliée : l'action la plus importante de l'app ne doit jamais
 * dépendre de l'état d'un panneau.
 *
 * Deux ondes rouges sortent de lui en continu, décalées d'une demi-période,
 * et le bouton lui-même bat doucement : c'est ce qui attire l'œil en premier
 * quand on ouvre l'app en panique. Les ondes sont rondes — ce sont des ondes
 * radio, la position qu'on émet — et le bouton garde l'angle coupé des boutons
 * d'action rouges. Tout s'arrête si le système demande de réduire les
 * animations.
 */
export function SosFab({ accessibilityLabel, onPress }: SosFabProps) {
  const theme = useTheme();
  const reducedMotion = useReducedMotion();
  const waveA = useRef(new Animated.Value(0)).current;
  const waveB = useRef(new Animated.Value(0)).current;
  const beat = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reducedMotion) {
      waveA.setValue(0);
      waveB.setValue(0);
      beat.setValue(0);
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
            // Retour instantané : l'onde repart du bouton, elle ne se rétracte pas.
            Animated.timing(value, { toValue: 0, duration: 0, useNativeDriver: true }),
          ]),
        ),
      ]);

    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(beat, {
          toValue: 1,
          duration: WAVE_MS / 2,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(beat, {
          toValue: 0,
          duration: WAVE_MS / 2,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    const all = Animated.parallel([wave(waveA, 0), wave(waveB, WAVE_MS / 2), pulse]);
    all.start();
    return () => all.stop();
  }, [waveA, waveB, beat, reducedMotion]);

  const ring = (value: Animated.Value) => (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        width: SIZE,
        height: SIZE,
        borderRadius: SIZE / 2,
        borderWidth: 3,
        borderColor: theme.colors.primaryVivid,
        backgroundColor: `${theme.colors.primaryVivid}22`,
        opacity: value.interpolate({ inputRange: [0, 0.1, 1], outputRange: [0, 0.7, 0] }),
        transform: [{ scale: value.interpolate({ inputRange: [0, 1], outputRange: [0.9, 2.1] }) }],
      }}
    />
  );

  return (
    <View style={{ width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' }}>
      {reducedMotion ? null : ring(waveA)}
      {reducedMotion ? null : ring(waveB)}

      <Animated.View
        style={{
          transform: [{ scale: beat.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] }) }],
        }}
      >
        <Pressable
          onPress={() => {
            // `void` : un appareil sans moteur haptique rejette la promesse, ce
            // n'est pas une raison pour ne pas déclencher le SOS.
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
            onPress();
          }}
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel}
          style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
        >
          <ChamferView
            fill={theme.colors.primary}
            style={{
              width: SIZE,
              height: SIZE,
              shadowColor: theme.colors.shadow,
              ...theme.elevation.e3,
            }}
            contentStyle={{
              width: SIZE,
              height: SIZE,
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2,
            }}
          >
            {/* La cible à ondes de la marque, la même que sur l'ancien bouton. */}
            <Svg width={20} height={20} viewBox="0 0 40 40">
              <Circle
                cx={20}
                cy={20}
                r={17.4}
                fill="none"
                stroke={fixedColors.onBrand}
                strokeWidth={5.2}
              />
              <Circle cx={20} cy={20} r={6.5} fill={fixedColors.onBrand} />
            </Svg>
            <Text variant="labelSm" tone="onPrimary" style={{ letterSpacing: 1 }}>
              SOS
            </Text>
          </ChamferView>
        </Pressable>
      </Animated.View>
    </View>
  );
}
