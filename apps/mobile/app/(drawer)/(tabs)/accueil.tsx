import * as Haptics from 'expo-haptics';
import { useNavigation, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  TextInput,
  View,
  type ImageSourcePropType,
} from 'react-native';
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
import {
  fixedColors,
  MIN_TOUCH_TARGET,
  needPalette,
  type NeedKey,
} from '../../../src/theme/tokens';
import { Avatar } from '../../../src/ui/Avatar';
import { Button } from '../../../src/ui/Button';
import { BlinkingDot } from '../../../src/ui/BlinkingDot';
import { ChamferView } from '../../../src/ui/ChamferView';
import { Chip } from '../../../src/ui/Chip';
import {
  AccountGearIcon,
  ArrowRightIcon,
  CheckIcon,
  ChevronRightSmallIcon,
  ClearIcon,
  ClockIcon,
  MagnifierIcon,
  MapPinIcon,
  ShieldCheckIcon,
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
  key: NeedKey;
  service: Service;
  label: TranslationKey;
  hint: TranslationKey;
  /** Photo détourée, licence libre — sources dans `assets/needs/CREDITS.md`. */
  image: ImageSourcePropType;
};

/**
 * Les quatre besoins les plus fréquents au bord d'une route.
 *
 * Choisis parmi les compétences que le serveur sait filtrer : toucher une
 * tuile restreint les garages proposés à ceux qui ont cette compétence, sans
 * rien inventer côté client.
 */
const NEEDS: readonly Need[] = [
  {
    key: 'towing',
    service: 'towing',
    label: 'home.needTowing',
    hint: 'home.needTowingHint',
    image: require('../../../assets/needs/towing.png'),
  },
  {
    key: 'engine',
    service: 'engine',
    label: 'home.needEngine',
    hint: 'home.needEngineHint',
    image: require('../../../assets/needs/engine.png'),
  },
  {
    key: 'battery',
    service: 'battery',
    label: 'home.needBattery',
    hint: 'home.needBatteryHint',
    image: require('../../../assets/needs/battery.png'),
  },
  {
    key: 'tyre',
    service: 'tyre',
    label: 'home.needTyre',
    hint: 'home.needTyreHint',
    image: require('../../../assets/needs/tyre.png'),
  },
];

/** Largeur d'une carte de garage du carrousel ; la suivante dépasse du bord. */
const SLIDE_WIDTH = 288;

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

            {/*
              Les garages disponibles défilent, chacun avec son bouton
              d'assistance : on choisit et on demande sans quitter l'accueil.
              La carte suivante dépasse du bord pour dire qu'il y a une suite.
            */}
            {loading ? (
              <ScrollView
                horizontal
                scrollEnabled={false}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: theme.space.md, paddingHorizontal: theme.space.lg }}
              >
                {[0, 1].map((index) => (
                  <Skeleton
                    key={index}
                    width={SLIDE_WIDTH}
                    height={176}
                    style={{ borderRadius: SLIDE_RADIUS }}
                  />
                ))}
              </ScrollView>
            ) : garages.length === 0 ? (
              <Text variant="body" tone="muted" style={{ paddingHorizontal: theme.space.lg }}>
                {t('home.empty')}
              </Text>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                snapToInterval={SLIDE_WIDTH + theme.space.md}
                decelerationRate="fast"
                contentContainerStyle={{
                  gap: theme.space.md,
                  paddingHorizontal: theme.space.lg,
                  paddingVertical: theme.space.sm,
                }}
              >
                {garages.slice(0, NEARBY_LIMIT).map((garage) => (
                  <GarageSlide
                    key={garage.id}
                    garage={garage}
                    onOpen={() => router.push(`/garage/${garage.id}`)}
                    onAssist={() => sosEntry.start(garage.id)}
                  />
                ))}
              </ScrollView>
            )}
          </View>

          {/* 6. À savoir : ce que l'app fait de plus, une action par carte. */}
          <View style={{ gap: theme.space.md }}>
            <View style={{ paddingHorizontal: theme.space.lg }}>
              <SectionLabel>{t('home.infoTitle')}</SectionLabel>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              snapToInterval={SLIDE_WIDTH + theme.space.md}
              decelerationRate="fast"
              contentContainerStyle={{ gap: theme.space.md, paddingHorizontal: theme.space.lg }}
            >
              <InfoSlide
                title={t('home.infoCertifiedTitle')}
                body={t('home.infoCertifiedBody')}
                action={t('home.infoCertifiedCta')}
                onPress={() => setCertifiedOnly(true)}
              />
              <InfoSlide
                title={t('home.infoLoyaltyTitle')}
                body={t('home.infoLoyaltyBody')}
                action={t('home.infoLoyaltyCta')}
                onPress={() => router.push((signedIn ? '/fidelite' : '/connexion') as never)}
              />
              <InfoSlide
                title={t('home.infoDrivingTitle')}
                body={t('home.infoDrivingBody')}
                action={t('home.infoDrivingCta')}
                onPress={() => router.push('/(drawer)/(tabs)/conduite' as never)}
              />
            </ScrollView>
          </View>
        </ScrollView>
      </SafeAreaView>

      <ActiveRequestSearch visible={sosEntry.checking} />
    </View>
  );
}

/** Rayon des tuiles et cartes de l'accueil, comme sur la référence. */
const TILE_RADIUS = 18;
const SLIDE_RADIUS = 16;

/**
 * Tuile de besoin, deux par ligne, sur le modèle de la référence : fond
 * pastel propre au besoin, photo détourée en haut, libellé et précision en
 * bas, rond fléché de la couleur du besoin.
 *
 * Active, elle se cerne d'un trait de son accent et le rond devient une
 * coche : le filtre est posé, la liste en dessous le montre.
 */
function NeedTile({ need, active, onPress }: { need: Need; active: boolean; onPress: () => void }) {
  const theme = useTheme();
  const { t } = useI18n();
  const colors = needPalette[theme.scheme][need.key];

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
        height: 168,
        padding: theme.space.md,
        borderRadius: TILE_RADIUS,
        backgroundColor: colors.fill,
        borderWidth: 2,
        borderColor: active ? colors.accent : 'transparent',
        transform: [{ scale: pressed ? 0.97 : 1 }],
      })}
    >
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Image
          source={need.image}
          resizeMode="contain"
          style={{ width: '100%', height: 84 }}
          accessibilityIgnoresInvertColors
        />
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: theme.space.sm }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="bodyStrong" numberOfLines={1}>
            {t(need.label)}
          </Text>
          <Text variant="caption" tone="secondary" numberOfLines={1}>
            {t(need.hint)}
          </Text>
        </View>
        <View
          style={{
            width: 30,
            height: 30,
            borderRadius: 15,
            backgroundColor: colors.accent,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {active ? (
            <CheckIcon color={fixedColors.onBrand} size={16} />
          ) : (
            <ArrowRightIcon color={fixedColors.onBrand} size={16} />
          )}
        </View>
      </View>
    </Pressable>
  );
}

/**
 * Un garage disponible, carte du carrousel.
 *
 * Le haut s'ouvre sur la fiche ; le bas porte l'action — demander une
 * assistance à ce garage, qui passe par le parcours SOS avec ce garage en
 * tête des résultats. Le rang vient du serveur, en écusson à angle coupé.
 */
function GarageSlide({
  garage,
  onOpen,
  onAssist,
}: {
  garage: GarageSummary;
  onOpen: () => void;
  onAssist: () => void;
}) {
  const theme = useTheme();
  const { t, formatNumber, formatDistance, formatDuration } = useI18n();

  return (
    <View
      style={{
        width: SLIDE_WIDTH,
        borderRadius: SLIDE_RADIUS,
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.rule,
        padding: theme.space.lg,
        gap: theme.space.md,
        shadowColor: theme.colors.shadow,
        ...theme.elevation.e2,
      }}
    >
      <Pressable
        onPress={onOpen}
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
          gap: theme.space.md,
          opacity: pressed ? 0.7 : 1,
        })}
      >
        <ChamferView
          fill={garage.certified ? theme.colors.primary : theme.colors.ink}
          style={{ width: 36, height: 36 }}
          contentStyle={{ width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}
        >
          <Text variant="monoStrong" tone={garage.certified ? 'onPrimary' : 'onInk'}>
            {garage.rank}
          </Text>
        </ChamferView>

        <View style={{ flex: 1, gap: 4 }}>
          <Text variant="bodyStrong" numberOfLines={2} style={{ minHeight: 44 }}>
            {garage.name}
          </Text>
          <Text variant="dataSm" tone="secondary" numberOfLines={1}>
            ★{formatNumber(garage.rating)} · {formatDistance(garage.distanceM)} ·{' '}
            {formatDuration(garage.etaMin)}
          </Text>
          <Text variant="labelSm" tone={garage.openNow ? 'success' : 'warning'}>
            {garage.openNow ? t('garage.open') : t('garage.closed')}
            {garage.certified ? `  ·  ${t('garage.certified')}` : ''}
          </Text>
        </View>
      </Pressable>

      <Button label={t('garage.requestAssistance')} fullWidth onPress={onAssist} />
    </View>
  );
}

/**
 * Carte d'information du carrousel « À savoir » : un titre, une phrase, une
 * action. Fond encre, comme les blocs de mise en avant des références : elle
 * se distingue des garages sans emprunter le rouge du SOS.
 */
function InfoSlide({
  title,
  body,
  action,
  onPress,
}: {
  title: string;
  body: string;
  action: string;
  onPress: () => void;
}) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${body}. ${action}`}
      style={({ pressed }) => ({
        width: SLIDE_WIDTH,
        minHeight: 148,
        borderRadius: SLIDE_RADIUS,
        backgroundColor: theme.colors.hero,
        padding: theme.space.lg,
        gap: theme.space.sm,
        justifyContent: 'space-between',
        opacity: pressed ? 0.9 : 1,
      })}
    >
      <View style={{ gap: theme.space.xs }}>
        <Text variant="h3" style={{ color: theme.colors.onHero }} numberOfLines={2}>
          {title}
        </Text>
        <Text variant="bodySm" style={{ color: theme.colors.onHeroSecondary }} numberOfLines={3}>
          {body}
        </Text>
      </View>
      <View
        style={{
          alignSelf: 'flex-start',
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.space.xs,
          minHeight: MIN_TOUCH_TARGET - 8,
          paddingHorizontal: theme.space.md,
          borderRadius: theme.radius.pill,
          backgroundColor: theme.colors.onHero,
        }}
      >
        <Text variant="labelSm" style={{ color: theme.colors.hero }}>
          {action}
        </Text>
        <ArrowRightIcon color={theme.colors.hero} size={14} />
      </View>
    </Pressable>
  );
}
