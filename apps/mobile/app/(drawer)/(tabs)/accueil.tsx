import * as Haptics from 'expo-haptics';
import { useNavigation, useRouter } from 'expo-router';
import { useMemo, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { GarageSummary, Service } from '@geocras/shared';
import { useMyRequests, useNearbyGarages } from '../../../src/api/hooks';
import { useAuth } from '../../../src/auth/AuthProvider';
import { useI18n } from '../../../src/i18n/I18nProvider';
import type { TranslationKey } from '../../../src/i18n/translations';
import { useCoordinates, useLocation } from '../../../src/location/LocationProvider';
import { useReverseGeocode } from '../../../src/location/useReverseGeocode';
import { useStableOrigin } from '../../../src/location/useStableOrigin';
import { usePreferences } from '../../../src/settings/preferences';
import { ActiveRequestSearch } from '../../../src/sos/ActiveRequestSearch';
import { screenForStatus, useSosEntry } from '../../../src/sos/useSosEntry';
import { useTheme } from '../../../src/theme/ThemeProvider';
import { MIN_TOUCH_TARGET } from '../../../src/theme/tokens';
import { Avatar } from '../../../src/ui/Avatar';
import { BlinkingDot } from '../../../src/ui/BlinkingDot';
import { ChamferView } from '../../../src/ui/ChamferView';
import { Chip } from '../../../src/ui/Chip';
import {
  AccountGearIcon,
  BatteryIcon,
  ChevronRightSmallIcon,
  ClearIcon,
  ClockIcon,
  MagnifierIcon,
  MapPinIcon,
  ShieldCheckIcon,
  TowTruckIcon,
  TyreIcon,
  WrenchIcon,
  type IconProps,
} from '../../../src/ui/icons';
import { SectionLabel } from '../../../src/ui/SectionLabel';
import { Skeleton } from '../../../src/ui/Skeleton';
import { SosHero } from '../../../src/ui/SosHero';
import { Text, Wordmark } from '../../../src/ui/Text';

/** Statuts d'une demande encore ouverte, dans l'ordre de la machine à états. */
const ACTIVE_STATUSES = ['pending', 'selected', 'accepted', 'en_route', 'awaiting_confirmation'];

/** Nombre de garages listés sur l'accueil ; la carte montre le reste. */
const NEARBY_LIMIT = 5;

type Need = {
  service: Service;
  label: TranslationKey;
  hint: TranslationKey;
  icon: (props: IconProps) => ReactNode;
};

/**
 * Les quatre besoins les plus fréquents au bord d'une route.
 *
 * Choisis parmi les compétences que le serveur sait filtrer : toucher une
 * tuile restreint la liste des garages à ceux qui ont cette compétence, sans
 * rien inventer côté client.
 */
const NEEDS: readonly Need[] = [
  { service: 'towing', label: 'home.needTowing', hint: 'home.needTowingHint', icon: TowTruckIcon },
  { service: 'engine', label: 'home.needEngine', hint: 'home.needEngineHint', icon: WrenchIcon },
  {
    service: 'battery',
    label: 'home.needBattery',
    hint: 'home.needBatteryHint',
    icon: BatteryIcon,
  },
  { service: 'tyre', label: 'home.needTyre', hint: 'home.needTyreHint', icon: TyreIcon },
];

function normalize(value: string): string {
  return value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

/**
 * Accueil sans carte.
 *
 * La carte répondait à « où sont les garages ? ». Quelqu'un qui ouvre l'app se
 * pose d'abord une autre question : « qui peut m'aider, maintenant ? ».
 * L'accueil y répond de haut en bas, dans l'ordre de l'urgence :
 *
 *  1. **qui je suis, où je suis** — salutation et position en une ligne, qui
 *     remplace la carte et dit si le GPS a bien trouvé ;
 *  2. **une demande en cours**, si elle existe : rien n'est plus important ;
 *  3. **le SOS**, seule surface rouge de l'écran ;
 *  4. **de quoi j'ai besoin** — quatre grandes tuiles qui filtrent la liste ;
 *  5. **qui est autour** — recherche, filtres, garages proches, et la carte à
 *     un appui pour qui la veut.
 *
 * Les données sont celles de la carte — mêmes requêtes, même cache — : passer
 * de l'un à l'autre ne relance rien.
 */
export default function AccueilScreen() {
  const theme = useTheme();
  const router = useRouter();
  const navigation = useNavigation();
  const { t, formatNumber } = useI18n();
  const { user } = useAuth();
  const { status, accuracyM } = useLocation();
  const origin = useCoordinates();
  const searchOrigin = useStableOrigin(origin);
  const { label: placeLabel } = useReverseGeocode(origin);
  const sosEntry = useSosEntry();

  const [need, setNeed] = useState<Service | null>(null);
  const [certifiedOnly, setCertifiedOnly] = useState(false);
  const [openNow, setOpenNow] = useState(false);
  const [query, setQuery] = useState('');

  const searchRadiusKm = usePreferences((state) => state.searchRadiusKm);
  const preferencesReady = usePreferences((state) => state.hydrated);

  const nearby = useNearbyGarages(searchOrigin, {
    radiusKm: searchRadiusKm,
    ready: preferencesReady,
    certifiedOnly,
    openNow,
    ...(need ? { services: [need] } : {}),
  });

  const signedIn = user !== null;
  const history = useMyRequests(1, signedIn);

  /** La demande ouverte du client, s'il y en a une. Le serveur n'en autorise qu'une. */
  const active =
    history.data?.results.find(
      (item) => item.role === 'client' && ACTIVE_STATUSES.includes(item.status),
    ) ?? null;

  const garages = useMemo(() => {
    const results = nearby.data?.results ?? [];
    const fallback = nearby.data?.fallback;
    const list = results.length > 0 ? results : fallback ? [fallback] : [];
    const trimmed = query.trim();
    if (!trimmed) return list;
    const needle = normalize(trimmed);
    return list.filter(
      (garage) =>
        normalize(garage.name).includes(needle) || normalize(garage.quarter ?? '').includes(needle),
    );
  }, [nearby.data, query]);

  const loading = nearby.isLoading || (origin === null && status !== 'denied');

  /** Bonjour jusqu'à 18 h, bonsoir ensuite — à l'heure du téléphone. */
  const greeting = new Date().getHours() >= 18 ? t('home.evening') : t('home.morning');
  const firstName = user?.fullName.trim().split(/\s+/)[0] ?? null;

  const place =
    status === 'denied'
      ? t('home.noLocation')
      : (placeLabel ??
        (origin
          ? `${formatNumber(origin.lat, 4)}° · ${formatNumber(origin.lng, 4)}°`
          : t('home.locating')));

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: theme.space.xxxl, gap: theme.space.xl }}
        >
          {/* 1. Qui je suis, où je suis. */}
          <View
            style={{
              paddingHorizontal: theme.space.lg,
              paddingTop: theme.space.md,
              gap: theme.space.lg,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Wordmark size={14} />
              <View style={{ flex: 1 }} />
              <Pressable
                onPress={() => navigation.dispatch({ type: 'OPEN_DRAWER' })}
                accessibilityRole="button"
                accessibilityLabel={t('home.openMenu')}
                hitSlop={6}
                style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
              >
                {user ? (
                  <Avatar name={user.fullName} size="md" />
                ) : (
                  <ChamferView
                    fill={theme.colors.primaryTint}
                    style={{ width: MIN_TOUCH_TARGET, height: MIN_TOUCH_TARGET }}
                    contentStyle={{
                      width: MIN_TOUCH_TARGET,
                      height: MIN_TOUCH_TARGET,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <AccountGearIcon color={theme.colors.primaryText} size={22} />
                  </ChamferView>
                )}
              </Pressable>
            </View>

            <View style={{ gap: theme.space.xs }}>
              <Text variant="body" tone="secondary">
                {firstName ? `${greeting} ${firstName}` : t('home.guest')}
              </Text>
              <Text variant="display">{t('home.question')}</Text>
            </View>

            {/*
              La position en une ligne : c'est tout ce qu'il restait d'utile
              de la carte pour quelqu'un qui cherche de l'aide — savoir que le
              téléphone sait où il est, et avec quelle précision.
            */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: theme.space.sm,
                paddingVertical: theme.space.sm,
                paddingHorizontal: theme.space.md,
                backgroundColor: theme.colors.surface,
                borderWidth: 1,
                borderColor: theme.colors.rule,
                borderRadius: theme.radius.chip,
              }}
            >
              <MapPinIcon color={theme.colors.userPositionDeep} size={16} />
              <Text
                variant="bodySm"
                numberOfLines={1}
                style={{ flex: 1 }}
                accessibilityLabel={`${t('map.exactPosition')} : ${place}`}
              >
                {place}
              </Text>
              {origin && accuracyM !== null ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <BlinkingDot size={6} />
                  <Text variant="dataSm" tone="success">
                    ±{Math.round(accuracyM)}m
                  </Text>
                </View>
              ) : null}
            </View>
          </View>

          {/* 2. Une demande en cours passe avant tout. */}
          {active ? (
            <Pressable
              onPress={() => router.push(screenForStatus(active.status, active.id) as never)}
              accessibilityRole="button"
              style={({ pressed }) => ({
                marginHorizontal: theme.space.lg,
                opacity: pressed ? 0.9 : 1,
              })}
            >
              <View
                style={{
                  backgroundColor: theme.colors.hero,
                  padding: theme.space.lg,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: theme.space.md,
                }}
              >
                <BlinkingDot color={theme.colors.primaryVivid} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text variant="overline" style={{ color: theme.colors.onHeroSecondary }}>
                    {t('home.activeTitle')}
                  </Text>
                  <Text
                    variant="bodyStrong"
                    numberOfLines={1}
                    style={{ color: theme.colors.onHero }}
                  >
                    {active.garageName ?? t('home.sosTitle')}
                  </Text>
                </View>
                <Text variant="label" style={{ color: theme.colors.onHero }}>
                  {t('home.activeCta')}
                </Text>
                <ChevronRightSmallIcon color={theme.colors.onHero} size={16} />
              </View>
            </Pressable>
          ) : null}

          {/* 3. Le SOS. */}
          <View style={{ paddingHorizontal: theme.space.lg }}>
            <SosHero
              title={t('home.sosTitle')}
              subtitle={t('home.sosSubtitle')}
              onPress={() => sosEntry.start()}
            />
          </View>

          {/* 4. De quoi avez-vous besoin ? */}
          <View style={{ paddingHorizontal: theme.space.lg, gap: theme.space.md }}>
            <SectionLabel>{t('home.needs')}</SectionLabel>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.space.md }}>
              {NEEDS.map((item) => (
                <NeedTile
                  key={item.service}
                  need={item}
                  active={need === item.service}
                  onPress={() => {
                    void Haptics.selectionAsync();
                    setNeed((current) => (current === item.service ? null : item.service));
                  }}
                />
              ))}
            </View>
          </View>

          {/* 5. Qui est autour. */}
          <View style={{ gap: theme.space.md }}>
            <View
              style={{
                paddingHorizontal: theme.space.lg,
                flexDirection: 'row',
                alignItems: 'center',
              }}
            >
              <SectionLabel>{t('home.nearby')}</SectionLabel>
              <View style={{ flex: 1 }} />
              <Pressable
                onPress={() => router.push('/(drawer)/(tabs)/carte' as never)}
                accessibilityRole="link"
                hitSlop={12}
                style={({ pressed }) => ({
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 2,
                  opacity: pressed ? 0.6 : 1,
                })}
              >
                <Text variant="labelSm" tone="primary">
                  {t('home.seeMap')}
                </Text>
                <ChevronRightSmallIcon color={theme.colors.primaryText} size={14} />
              </Pressable>
            </View>

            <View style={{ paddingHorizontal: theme.space.lg }}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: theme.space.sm,
                  height: 48,
                  paddingHorizontal: theme.space.md,
                  backgroundColor: theme.colors.surface,
                  borderWidth: 1,
                  borderColor: theme.colors.fieldBorder,
                  borderRadius: theme.radius.field,
                }}
              >
                <MagnifierIcon color={theme.colors.inkSecondary} />
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder={t('map.searchPlaceholder')}
                  placeholderTextColor={theme.colors.inkSecondary}
                  returnKeyType="search"
                  autoCorrect={false}
                  accessibilityLabel={t('map.searchPlaceholder')}
                  style={{
                    flex: 1,
                    fontFamily: theme.type.body.fontFamily,
                    fontSize: theme.type.body.fontSize,
                    height: 48,
                    paddingVertical: 0,
                    color: theme.colors.ink,
                  }}
                />
                {query.length > 0 ? (
                  <Pressable
                    onPress={() => setQuery('')}
                    accessibilityRole="button"
                    accessibilityLabel={t('common.clear')}
                    hitSlop={10}
                  >
                    <ClearIcon color={theme.colors.inkSecondary} />
                  </Pressable>
                ) : null}
              </View>
            </View>

            {/* Les puces défilent jusqu'au bord : une puce coupée par l'écran
                dit qu'il y a une suite. */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{
                gap: theme.space.md,
                paddingHorizontal: theme.space.lg,
                paddingVertical: 4,
              }}
            >
              <Chip
                label={t('map.filterCertified')}
                active={certifiedOnly}
                icon={ShieldCheckIcon}
                onPress={() => setCertifiedOnly((value) => !value)}
              />
              <Chip
                label={t('map.filterOpen')}
                active={openNow}
                icon={ClockIcon}
                onPress={() => setOpenNow((value) => !value)}
              />
            </ScrollView>

            <View
              style={{
                marginHorizontal: theme.space.lg,
                backgroundColor: theme.colors.surface,
                borderWidth: 1,
                borderColor: theme.colors.rule,
              }}
            >
              {loading ? (
                [0, 1, 2].map((index) => (
                  <View
                    key={index}
                    style={{
                      padding: theme.space.lg,
                      borderTopWidth: index === 0 ? 0 : 1,
                      borderTopColor: theme.colors.rule,
                    }}
                  >
                    <Skeleton width="70%" height={16} />
                    <Skeleton width="45%" height={12} style={{ marginTop: theme.space.sm }} />
                  </View>
                ))
              ) : garages.length === 0 ? (
                <Text variant="body" tone="muted" style={{ padding: theme.space.lg }}>
                  {t('home.empty')}
                </Text>
              ) : (
                garages
                  .slice(0, NEARBY_LIMIT)
                  .map((garage, index) => (
                    <GarageRow
                      key={garage.id}
                      garage={garage}
                      first={index === 0}
                      onPress={() => router.push(`/garage/${garage.id}`)}
                    />
                  ))
              )}
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>

      <ActiveRequestSearch visible={sosEntry.checking} />
    </View>
  );
}

/**
 * Tuile de besoin, deux par ligne.
 *
 * Grande, pour un pouce qui tremble : pictogramme sur une case teintée,
 * libellé, et une ligne qui dit ce que le besoin recouvre. Active, elle passe
 * en aplat encre — le même langage que les puces de filtre, parce que c'en est
 * une, en plus grand.
 */
function NeedTile({ need, active, onPress }: { need: Need; active: boolean; onPress: () => void }) {
  const theme = useTheme();
  const { t } = useI18n();
  const Icon = need.icon;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={`${t(need.label)}. ${t(need.hint)}`}
      style={({ pressed }) => ({
        // Deux colonnes : la moitié moins la demi-gouttière.
        flexBasis: '47%',
        flexGrow: 1,
        minHeight: 112,
        padding: theme.space.md,
        gap: theme.space.sm,
        justifyContent: 'space-between',
        backgroundColor: active ? theme.colors.ink : theme.colors.surface,
        borderWidth: 1,
        borderColor: active ? theme.colors.ink : theme.colors.rule,
        shadowColor: theme.colors.shadow,
        ...(active ? theme.elevation.e0 : theme.elevation.e1),
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: theme.radius.xs,
          backgroundColor: active ? theme.colors.primary : theme.colors.primaryTint,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon color={active ? theme.colors.onPrimary : theme.colors.primaryText} size={22} />
      </View>
      <View style={{ gap: 2 }}>
        <Text variant="bodyStrong" tone={active ? 'onInk' : 'ink'} numberOfLines={1}>
          {t(need.label)}
        </Text>
        <Text
          variant="caption"
          tone={active ? 'onInk' : 'secondary'}
          numberOfLines={1}
          style={active ? { opacity: 0.75 } : undefined}
        >
          {t(need.hint)}
        </Text>
      </View>
    </Pressable>
  );
}

/**
 * Un garage proche, ligne d'une liste continue.
 *
 * Le rang du serveur en écusson à angle coupé, le nom sur deux lignes au
 * besoin, puis les mesures en mono — note, distance, temps — et l'état en
 * clair. Rien à déchiffrer : on choisit un garage en lisant une ligne.
 */
function GarageRow({
  garage,
  first,
  onPress,
}: {
  garage: GarageSummary;
  first: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  const { t, formatNumber, formatDistance, formatDuration } = useI18n();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={[
        garage.name,
        garage.certified ? t('garage.certified') : null,
        `${formatNumber(garage.rating)} / 5`,
        formatDistance(garage.distanceM),
        garage.openNow ? t('garage.open') : t('garage.closed'),
      ]
        .filter(Boolean)
        .join(', ')}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.space.md,
        padding: theme.space.lg,
        borderTopWidth: first ? 0 : 1,
        borderTopColor: theme.colors.rule,
        backgroundColor: pressed ? theme.colors.primaryTint : 'transparent',
      })}
    >
      <ChamferView
        fill={garage.certified ? theme.colors.primary : theme.colors.ink}
        style={{ width: 32, height: 32 }}
        contentStyle={{ width: 32, height: 32, alignItems: 'center', justifyContent: 'center' }}
      >
        <Text variant="monoStrong" tone={garage.certified ? 'onPrimary' : 'onInk'}>
          {garage.rank}
        </Text>
      </ChamferView>

      <View style={{ flex: 1, gap: 4 }}>
        <Text variant="bodyStrong" numberOfLines={2}>
          {garage.name}
        </Text>
        <Text variant="dataSm" tone="secondary" numberOfLines={1}>
          ★{formatNumber(garage.rating)} · {formatDistance(garage.distanceM)} ·{' '}
          {formatDuration(garage.etaMin)}
        </Text>
      </View>

      <Text variant="labelSm" tone={garage.openNow ? 'success' : 'warning'}>
        {garage.openNow ? t('garage.open') : t('garage.closed')}
      </Text>
      <ChevronRightSmallIcon color={theme.colors.muted} size={16} />
    </Pressable>
  );
}
