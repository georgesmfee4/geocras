import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { SERVICE_LABELS, type Service } from '@geocras/shared';
import {
  useGarageDetail,
  useGarageReviewPages,
  usePublishReview,
  useReviewEligibility,
} from '../../src/api/hooks';
import { forceProbe } from '../../src/api/reachability';
import { useAuth } from '../../src/auth/AuthProvider';
import { OpeningHoursTable, StatStrip } from '../../src/garage/GarageStats';
import { PHOTO_BANNER_HEIGHT, PhotoCarousel } from '../../src/garage/PhotoCarousel';
import { ReviewCard, ReviewSummary } from '../../src/garage/ReviewCard';
import { ReviewSheet } from '../../src/garage/ReviewSheet';
import { RoutePreview } from '../../src/garage/RoutePreview';
import { useI18n } from '../../src/i18n/I18nProvider';
import { useCoordinates } from '../../src/location/LocationProvider';
import { useStableOrigin } from '../../src/location/useStableOrigin';
import { ActiveRequestSearch } from '../../src/sos/ActiveRequestSearch';
import { useSosEntry } from '../../src/sos/useSosEntry';
import { useTheme } from '../../src/theme/ThemeProvider';
import { MIN_TOUCH_TARGET } from '../../src/theme/tokens';
import { Badge } from '../../src/ui/Badge';
import { Button } from '../../src/ui/Button';
import { CheckIcon, ChevronLeftIcon, MapPinIcon, StarIcon } from '../../src/ui/icons';
import { SectionLabel } from '../../src/ui/SectionLabel';
import { Skeleton } from '../../src/ui/Skeleton';
import { resolveLoadState } from '../../src/ui/loadState';
import { Stars } from '../../src/ui/Stars';
import { StateView } from '../../src/ui/StateView';
import { Text } from '../../src/ui/Text';

/**
 * Fiche d'un garage.
 *
 * **Aucun moyen de contacter le garage depuis cet écran** — ni numéro, ni
 * bouton d'appel — alors que la fiche serveur porte bien un téléphone. C'est
 * une règle de produit, pas un oubli : un garagiste appelé directement ne sait
 * ni quel véhicule vient, ni quelle panne, ni où ; il n'a aucune trace de
 * l'intervention, et le client aucun recours. Le contact passe donc par une
 * demande d'assistance, qui porte tout ça et laisse une trace des deux côtés.
 *
 * L'écran répond dans l'ordre aux questions qu'on se pose devant un garage
 * inconnu : à quoi ressemble-t-il, qui est-il, est-il ouvert, où est-il, que
 * sait-il faire, quand travaille-t-il, et enfin ce qu'en disent les autres.
 */
export default function GarageDetailScreen() {
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t, locale, formatNumber, formatDistance, translateError } = useI18n();
  /**
   * `review=1` arrive de l'historique : on y propose « Noter ce garage » sur
   * une intervention terminée, et le geste doit aboutir à la feuille de note,
   * pas à une fiche où il faut retrouver le bouton soi-même.
   */
  const { id, review } = useLocalSearchParams<{
    id: string;
    review?: string;
  }>();

  const { status: authStatus } = useAuth();
  const sosEntry = useSosEntry();

  /**
   * La distance vient du serveur, calculée depuis le point qu'on lui envoie.
   *
   * Ancrée plutôt que brute : sans ancrage, le tremblement du GPS relancerait
   * la requête toutes les quelques secondes pour un chiffre qui ne bouge pas.
   */
  const origin = useCoordinates();
  const anchored = useStableOrigin(origin);

  const detail = useGarageDetail(id ?? null, anchored ?? undefined);
  const reviews = useGarageReviewPages(id ?? null);

  // Route authentifiée : on ne la sollicite pas pour un invité, qui n'a de
  // toute façon aucune intervention à son nom.
  const eligibility = useReviewEligibility(id ?? null, authStatus === 'authenticated');
  const publish = usePublishReview(eligibility.data?.requestId ?? '', id ?? '');

  /** Feuille de notation ouverte. */
  const [reviewing, setReviewing] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  /**
   * Ouverture différée de la feuille, une seule fois.
   *
   * Le droit de noter vient du serveur : à l'arrivée sur l'écran, `eligibility`
   * n'a pas encore répondu et ouvrir tout de suite donnerait une feuille qui se
   * refuse une seconde plus tard. Le garde-fou empêche aussi la réouverture
   * après une fermeture volontaire, tant que le paramètre reste dans l'URL.
   */
  const autoReviewDone = useRef(false);

  /** La photo est passée sous la barre : la bande du haut devient une barre de titre. */
  const [scrolled, setScrolled] = useState(false);
  const headerHeight = insets.top + theme.space.sm * 2 + MIN_TOUCH_TARGET;

  const garage = detail.data ?? null;
  const pages = reviews.data?.pages ?? [];
  const allReviews = pages.flatMap((page) => page.results);

  const canReview = eligibility.data?.canReview === true;

  /** Adresse lisible : libellé de rue puis quartier, ce qu'on dit à un taxi. */
  // Le quartier n'est ajouté que si le libellé ne le contient pas déjà :
  // « Angalé, Ebolowa · Angalé » répétait le même mot.
  const address = garage
    ? [
        garage.addressLabel,
        garage.quarter && !garage.addressLabel?.toLowerCase().includes(garage.quarter.toLowerCase())
          ? garage.quarter
          : null,
      ]
        .filter(Boolean)
        .join(' · ') || null
    : null;

  /**
   * Pourquoi la notation est fermée, dit en toutes lettres.
   *
   * Un bouton grisé sans explication laisse croire à une panne. Ici la raison
   * est toujours une règle du produit — il faut une intervention terminée avec
   * ce garage — et elle se dit en une ligne.
   */
  const blockedReason =
    authStatus !== 'authenticated'
      ? t('review.needsAccount')
      : eligibility.data?.reason === 'already_reviewed'
        ? t('review.alreadyDone')
        : eligibility.data?.reason === 'no_closed_request'
          ? t('review.needsClosed')
          : null;

  useEffect(() => {
    if (review !== '1' || autoReviewDone.current) return;
    if (eligibility.data?.canReview !== true) return;
    autoReviewDone.current = true;
    setReviewing(true);
  }, [review, eligibility.data?.canReview]);

  const submitReview = useCallback(
    async (stars: number, comment: string | null) => {
      if (!eligibility.data?.requestId) return;
      setReviewError(null);

      try {
        await publish.mutateAsync({ rating: stars, comment });
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setReviewing(false);
      } catch (cause) {
        setReviewError(translateError(cause));
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    },
    [publish, translateError, eligibility.data?.requestId],
  );

  /**
   * L'état de la fiche.
   *
   * Le défaut qu'il corrige est net : la page affichait le **message traduit de
   * l'erreur** — donc « Connexion impossible » — au milieu d'un écran vide, et
   * proposait « Réessayer » sans savoir si l'échec valait une seconde tentative.
   * Un garage supprimé et un serveur arrêté donnaient la même page. Ils
   * donnent maintenant deux écrans distincts, avec deux dessins et deux
   * conduites à tenir.
   */
  const detailState = resolveLoadState({
    pending: detail.isPending,
    fetching: detail.isFetching,
    error: detail.error,
    failureCount: detail.failureCount,
    hasData: garage != null,
  });

  if (!garage) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <StateView
          state={detailState}
          title={detailState === 'not_found' ? t('garage.notFound') : undefined}
          actionLabel={t('state.retry')}
          onAction={() => {
            forceProbe();
            void detail.refetch();
          }}
          skeleton={<DetailSkeleton />}
        />

        {/*
          Le retour reste accessible dans tous les cas. C'est la seule action
          qui marche à coup sûr quand rien d'autre ne marche, et on n'enferme
          personne dans une page vide.
        */}
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          hitSlop={10}
          // Au-dessus de la barre de navigation Android, jamais dessous.
          style={{
            alignSelf: 'center',
            paddingHorizontal: theme.space.lg,
            paddingTop: theme.space.lg,
            paddingBottom: theme.space.lg + insets.bottom,
            minHeight: MIN_TOUCH_TARGET,
          }}
        >
          <Text variant="label" tone="primary">
            {t('sos.back')}
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: theme.space.xxxl }}
        scrollEventThrottle={32}
        onScroll={(event) => {
          const past = event.nativeEvent.contentOffset.y > PHOTO_BANNER_HEIGHT - headerHeight;
          if (past !== scrolled) setScrolled(past);
        }}
      >
        <PhotoCarousel photos={garage.photos} name={garage.name} />

        {/*
          Le panneau remonte sur la photo de vingt pixels, coins hauts arrondis :
          c'est ce chevauchement qui fait tenir les deux blocs ensemble. Sans
          lui, la fiche ressemble à une image posée au-dessus d'un formulaire.
        */}
        <View
          style={{
            marginTop: -theme.radius.sheet,
            backgroundColor: theme.colors.background,
            borderTopLeftRadius: theme.radius.sheet,
            borderTopRightRadius: theme.radius.sheet,
            paddingHorizontal: theme.space.lg,
            paddingTop: theme.space.xl,
            gap: theme.space.xl,
          }}
        >
          <View style={{ gap: theme.space.md }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'flex-start',
                gap: theme.space.md,
              }}
            >
              <Text variant="h1" style={{ flex: 1 }}>
                {garage.name}
              </Text>

              {garage.certified ? (
                <Badge
                  label={t('garage.certified')}
                  tone="solid"
                  icon={CheckIcon}
                  style={{ marginTop: theme.space.xs }}
                />
              ) : null}
            </View>

            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: theme.space.sm,
              }}
            >
              <Stars value={garage.rating} size={14} />
              <Text variant="dataSm" tone="secondary" numberOfLines={1} style={{ flexShrink: 1 }}>
                {formatNumber(garage.rating)} · {garage.reviewCount}{' '}
                {t(garage.reviewCount === 1 ? 'garage.reviewOne' : 'garage.reviewMany')}
                {anchored ? ` · ${formatDistance(garage.distanceM)}` : ''}
              </Text>
            </View>

            {address ? (
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: theme.space.sm }}>
                <MapPinIcon color={theme.colors.primaryVivid} size={16} />
                <Text
                  variant="bodySm"
                  tone="secondary"
                  style={{ flex: 1 }}
                  accessibilityLabel={`${t('garage.address')} : ${address}`}
                >
                  {address}
                </Text>
              </View>
            ) : null}
          </View>

          <StatStrip
            openNow={garage.openNow}
            openingHours={garage.openingHours}
            yearsInBusiness={garage.yearsInBusiness}
            towing={garage.services.includes('towing')}
          />

          {garage.description ? (
            <View style={{ gap: theme.space.md }}>
              <SectionLabel>{t('garage.about')}</SectionLabel>
              <ExpandableText text={garage.description} />
            </View>
          ) : null}

          <View style={{ gap: theme.space.md }}>
            <SectionLabel>{t('garage.route')}</SectionLabel>
            <RoutePreview garage={garage} origin={anchored} />
          </View>

          {garage.services.length > 0 ? (
            <View style={{ gap: theme.space.md }}>
              <SectionLabel>{t('garage.services')}</SectionLabel>
              <View
                style={{
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  gap: theme.space.sm,
                }}
              >
                {garage.services.map((service) => (
                  <ServiceTag key={service} service={service} locale={locale} />
                ))}
              </View>
            </View>
          ) : null}

          <View style={{ gap: theme.space.md }}>
            <SectionLabel>{t('garage.hours')}</SectionLabel>
            <OpeningHoursTable hours={garage.openingHours} openNow={garage.openNow} />
          </View>

          <View style={{ gap: theme.space.md }}>
            <SectionLabel>{t('garage.reviews')}</SectionLabel>

            {/*
              Synthèse et avis dans un même bloc : la note en tête, puis la
              liste, séparés par des filets. Les références posent la synthèse
              au-dessus des avis qu'elle résume ; un seul cadre dit qu'ils vont
              ensemble.
            */}
            <View
              style={{
                backgroundColor: theme.colors.surface,
                borderWidth: 1,
                borderColor: theme.colors.rule,
              }}
            >
              <ReviewSummary rating={garage.rating} count={garage.reviewCount} />

              <View style={{ height: 1, backgroundColor: theme.colors.rule }} />

              {allReviews.length === 0 && !reviews.isLoading ? (
                <Text variant="body" tone="muted" style={{ padding: theme.space.lg }}>
                  {t('garage.reviewsEmpty')}
                </Text>
              ) : null}

              {allReviews.map((item, index) => (
                <ReviewCard key={item.id} review={item} first={index === 0} />
              ))}

              {reviews.isLoading ? (
                <View style={{ padding: theme.space.lg }}>
                  <Skeleton width="100%" height={72} />
                </View>
              ) : null}
            </View>

            {reviews.hasNextPage ? (
              <Button
                label={t('garage.reviewsAll')}
                variant="outline"
                fullWidth
                loading={reviews.isFetchingNextPage}
                onPress={() => void reviews.fetchNextPage()}
              />
            ) : null}
          </View>
        </View>
      </ScrollView>

      {/*
        Bande opaque sous la barre d'état : sans elle, le contenu qui défile
        passe sous l'heure et la batterie et les deux se mélangent.
      */}
      {/*
        Une fois la photo passée, la bande devient une vraie barre de titre :
        assez haute pour loger le retour, filet en bas, nom du garage au
        centre. Le bouton ne flotte plus sur le texte qui défile.
      */}
      <View
        pointerEvents="none"
        style={[
          styles.backLayer,
          {
            height: scrolled ? headerHeight : insets.top,
            backgroundColor: theme.colors.background,
            borderBottomWidth: scrolled ? 1 : 0,
            borderBottomColor: theme.colors.rule,
            justifyContent: 'flex-end',
          },
        ]}
      >
        {scrolled ? (
          <Text
            variant="h3"
            numberOfLines={1}
            style={{
              textAlign: 'center',
              marginHorizontal: MIN_TOUCH_TARGET + theme.space.lg * 2,
              lineHeight: MIN_TOUCH_TARGET,
              marginBottom: theme.space.sm,
            }}
          >
            {garage.name}
          </Text>
        ) : null}
      </View>

      {/*
        Retour flottant : rond de surface surélevé, le contrôle flottant des
        références carte. L'ombre le détache aussi bien d'une photo claire que
        du texte qui défile dessous.
      */}
      <SafeAreaView edges={['top']} style={styles.backLayer} pointerEvents="box-none">
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel={t('sos.back')}
          hitSlop={8}
          style={({ pressed }) => ({
            marginLeft: theme.space.lg,
            marginTop: theme.space.sm,
            width: MIN_TOUCH_TARGET,
            height: MIN_TOUCH_TARGET,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: theme.colors.surface,
            borderRadius: theme.radius.pill,
            shadowColor: theme.colors.shadow,
            // Posé sur la barre de titre, il n'a plus besoin de s'en détacher.
            ...(scrolled ? theme.elevation.e0 : theme.elevation.e2),
            opacity: pressed ? 0.8 : 1,
          })}
        >
          <ChevronLeftIcon color={theme.colors.ink} />
        </Pressable>
      </SafeAreaView>

      <View
        style={{
          borderTopWidth: 1,
          borderTopColor: theme.colors.rule,
          backgroundColor: theme.colors.background,
          paddingHorizontal: theme.space.lg,
          paddingTop: theme.space.md,
          paddingBottom: theme.space.md + insets.bottom,
          gap: theme.space.sm,
        }}
      >
        {blockedReason ? (
          <Text variant="caption" tone="muted">
            {blockedReason}
          </Text>
        ) : null}

        <View style={{ flexDirection: 'row', gap: theme.space.md }}>
          <Pressable
            onPress={() => {
              void Haptics.selectionAsync();
              setReviewError(null);
              setReviewing(true);
            }}
            disabled={!canReview}
            accessibilityRole="button"
            accessibilityLabel={t('garage.rate')}
            accessibilityState={{ disabled: !canReview }}
            style={({ pressed }) => ({
              width: 60,
              minHeight: MIN_TOUCH_TARGET + 4,
              borderWidth: 1.5,
              borderColor: canReview ? theme.colors.ink : theme.colors.fieldBorder,
              alignItems: 'center',
              justifyContent: 'center',
              opacity: !canReview ? 0.5 : pressed ? 0.7 : 1,
            })}
          >
            <StarIcon color={canReview ? theme.colors.warning : theme.colors.muted} size={22} />
          </Pressable>

          {/*
            La seule voie vers ce garage. Elle passe par le parcours SOS, qui
            décrit le véhicule et la panne avant d'engager qui que ce soit.
          */}
          <Button
            label={t('garage.requestAssistance')}
            fullWidth
            style={{ flex: 1 }}
            onPress={() => sosEntry.start(garage.id)}
          />
        </View>
      </View>

      <ActiveRequestSearch visible={sosEntry.checking} />

      <ReviewSheet
        visible={reviewing}
        garageName={garage.name}
        submitting={publish.isPending}
        error={reviewError}
        safeAreaBottom={insets.bottom}
        onClose={() => {
          setReviewing(false);
          setReviewError(null);
        }}
        onSubmit={(stars, comment) => void submitReview(stars, comment)}
      />
    </View>
  );
}

/**
 * Description repliée sur quatre lignes, « Lire la suite » pour la déplier.
 *
 * Une présentation de garage peut faire dix lignes, et elle repoussait les
 * horaires et les avis hors de l'écran. Le lien n'apparaît que si le texte
 * dépasse vraiment : mesuré au premier rendu, pas deviné sur sa longueur.
 */
function ExpandableText({ text }: { text: string }) {
  const theme = useTheme();
  const { t } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const [overflows, setOverflows] = useState(false);
  const [measured, setMeasured] = useState(false);

  return (
    <View style={{ gap: theme.space.xs }}>
      <Text
        variant="body"
        tone="secondary"
        numberOfLines={expanded || !measured ? undefined : COLLAPSED_LINES}
        onTextLayout={(event) => {
          if (measured) return;
          setOverflows(event.nativeEvent.lines.length > COLLAPSED_LINES);
          setMeasured(true);
        }}
      >
        {text}
      </Text>

      {overflows ? (
        <Pressable
          onPress={() => setExpanded((value) => !value)}
          accessibilityRole="button"
          hitSlop={{ top: 12, bottom: 12, left: 8, right: 8 }}
          style={({ pressed }) => ({ alignSelf: 'flex-start', opacity: pressed ? 0.6 : 1 })}
        >
          <Text variant="labelSm" tone="primary">
            {expanded ? t('garage.readLess') : t('garage.readMore')}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const COLLAPSED_LINES = 4;

/** Compétence du garage : une étiquette, pas un bouton — il n'y a rien à filtrer ici. */
function ServiceTag({ service, locale }: { service: Service; locale: 'fr' | 'en' }) {
  const theme = useTheme();

  return (
    <View
      style={{
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.fieldBorder,
        borderRadius: theme.radius.pill,
        paddingHorizontal: theme.space.md,
        paddingVertical: theme.space.sm,
      }}
    >
      <Text variant="labelSm" tone="secondary">
        {SERVICE_LABELS[service][locale]}
      </Text>
    </View>
  );
}

/**
 * Attente de la fiche.
 *
 * Elle reprend la **silhouette** de l'écran final — bandeau, titre, bandeau de
 * statistiques — plutôt qu'un indicateur centré : le contenu se pose alors à sa
 * place au lieu de la faire apparaître d'un coup.
 */
function DetailSkeleton() {
  const theme = useTheme();

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <Skeleton width="100%" height={216} />

      <View style={{ padding: theme.space.lg, gap: theme.space.lg }}>
        <Skeleton width="72%" height={26} />
        <Skeleton width="54%" height={16} />
        <Skeleton width="100%" height={64} />
        <Skeleton width="100%" height={72} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backLayer: { position: 'absolute', top: 0, left: 0, right: 0 },
});
