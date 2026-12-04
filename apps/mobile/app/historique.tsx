import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { FlatList, Pressable, RefreshControl, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { isRequestOngoing, PROBLEM_LABELS, REQUEST_STATUS_LABELS } from '@geocras/shared';
import { useMyGarage, useMyRequestPages } from '../src/api/hooks';
import { forceProbe } from '../src/api/reachability';
import { cameroonDateParts } from '../src/time/clock';
import { useAuth } from '../src/auth/AuthProvider';
import { RequestCard, RAIL_WIDTH, statusColor, type HistoryRequest } from '../src/history/RequestCard';
import { useI18n } from '../src/i18n/I18nProvider';
import { useTheme } from '../src/theme/ThemeProvider';
import { BlinkingDot } from '../src/ui/BlinkingDot';
import { Button } from '../src/ui/Button';
import { ChamferView } from '../src/ui/ChamferView';
import { ChevronRightSmallIcon } from '../src/ui/icons';
import { ScreenHeader } from '../src/ui/ScreenHeader';
import { SectionLabel } from '../src/ui/SectionLabel';
import { Skeleton } from '../src/ui/Skeleton';
import { resolveLoadState } from '../src/ui/loadState';
import { StateView } from '../src/ui/StateView';
import { Text } from '../src/ui/Text';

/** Identifiant de groupe — « 2026-8 », en heure du Cameroun comme le libellé. */
function monthKeyOf(iso: string): string {
  const parts = cameroonDateParts(iso);
  return parts ? `${parts.year}-${parts.month}` : 'inconnu';
}

type Row =
  | { kind: 'month'; key: string; label: string }
  | { kind: 'request'; key: string; request: HistoryRequest; first: boolean; last: boolean };

/**
 * Historique des demandes.
 *
 * Trois besoins amènent ici, et l'écran les traite dans cet ordre :
 *
 *  1. **retrouver la demande en cours** — quelqu'un a fermé l'app pendant que
 *     le garagiste roulait vers lui. Elle est donc extraite de la liste et
 *     posée en tête, avec un seul bouton ;
 *  2. **retrouver un garage** — « celui qui est venu le mois dernier » ;
 *  3. **noter** ce qu'on n'a pas noté, ce qui rapporte des points.
 *
 * La liste est groupée par mois et cousue d'un fil du temps vertical. Le
 * groupement n'est pas décoratif : sans lui, quinze lignes de dates se lisent
 * comme un journal système. Avec, l'œil saute d'un mois à l'autre.
 *
 * Une seule liste virtualisée porte tout — carte du moment, intitulés de mois,
 * lignes, chargement de la suite. Empiler un `ScrollView` et une `FlatList`
 * aurait cassé le défilement et le recyclage sur les longs historiques.
 */
export default function HistoriqueScreen() {
  const theme = useTheme();
  const { t, plural, formatMonthLabel } = useI18n();
  const router = useRouter();
  const { user, status, role } = useAuth();

  const history = useMyRequestPages(user !== null);

  /**
   * Le compte gère-t-il un garage ?
   *
   * Uniquement pour le libellé de l'écran vide — les lignes, elles, portent
   * chacune leur propre rôle et n'ont besoin de rien d'autre. On n'interroge
   * que pour un compte déjà promu : c'est la seule situation où la réponse peut
   * changer quelque chose ici.
   */
  const garage = useMyGarage(role === 'garage_owner');
  const ownsGarage = garage.data?.garage != null;

  const pages = history.data?.pages ?? [];
  const all = pages.flatMap((page) => page.results);
  const total = pages[0]?.total ?? 0;

  /**
   * La demande vivante, s'il y en a une — **la sienne, en tant que client**.
   *
   * La restriction au rôle client n'est pas cosmétique : l'unicité garantie par
   * `requests_one_active_per_client_idx` ne vaut que de ce côté-là. Un
   * garagiste, lui, peut avoir trois interventions ouvertes en même temps ;
   * en extraire une au hasard pour la coller en tête aurait sorti les deux
   * autres de la liste sans que rien ne l'explique.
   *
   * Ses interventions en cours restent donc dans le fil, et son poste de
   * travail — l'onglet Interventions — est l'endroit fait pour les mener.
   */
  const ongoing =
    all.find((request) => request.role === 'client' && isRequestOngoing(request.status)) ?? null;

  const rows = useMemo<Row[]>(() => {
    const past = all.filter((request) => request.id !== ongoing?.id);
    const output: Row[] = [];
    let currentMonth: string | null = null;

    past.forEach((request, index) => {
      const month = monthKeyOf(request.createdAt);
      if (month !== currentMonth) {
        currentMonth = month;
        output.push({
          kind: 'month',
          key: `m-${month}`,
          label: formatMonthLabel(request.createdAt),
        });
      }

      const nextRequest = past[index + 1];
      output.push({
        kind: 'request',
        key: request.id,
        request,
        // « Premier » et « dernier » se comptent dans le mois, pas dans la
        // liste : c'est là que le fil doit s'ouvrir et se refermer.
        first: output[output.length - 1]?.kind === 'month',
        last: nextRequest === undefined || monthKeyOf(nextRequest.createdAt) !== month,
      });
    });

    return output;
  }, [all, ongoing?.id, formatMonthLabel]);

  /**
   * Où mène une ligne — et **ça dépend du côté où l'on était**.
   *
   * C'était le cœur du défaut : toutes les lignes ouvraient l'écran de suivi du
   * demandeur ou la fiche publique d'un garage. Un garagiste qui touchait sa
   * propre intervention atterrissait donc sur l'écran du client, avec la
   * confirmation d'arrivée du client et le bouton d'annulation du client.
   */
  const openRequest = (request: HistoryRequest): (() => void) | null => {
    if (request.role === 'garage') {
      // Son dossier d'intervention, dans son poste de travail. Il ne vit que
      // tant que la demande est dans sa file : une fois close ou annulée, elle
      // n'y est plus, et la ligne cesse d'être cliquable plutôt que d'ouvrir un
      // écran qui dirait « cette demande n'est plus dans votre file ».
      if (!isRequestOngoing(request.status)) return null;
      return () => router.push(`/interventions/${request.id}` as never);
    }

    if (isRequestOngoing(request.status)) {
      return () => router.push(`/suivi/${request.id}` as never);
    }
    // Une demande close renvoie au garage : c'est de lui qu'on veut le numéro,
    // les horaires ou la note. Une demande annulée sans garage ne mène nulle
    // part — la ligne cesse alors d'être cliquable plutôt que d'ouvrir un écran
    // vide.
    if (request.garageId) {
      return () => router.push(`/garage/${request.garageId}` as never);
    }
    return null;
  };

  const rateRequest = (request: HistoryRequest): (() => void) | null => {
    // Un garage ne se note pas lui-même. L'avis appartient au demandeur, et la
    // règle est structurelle côté serveur — la proposer ici menait droit à un
    // refus, après avoir laissé croire le contraire.
    if (request.role === 'garage') return null;
    if (request.status !== 'closed' || request.reviewed || !request.garageId) return null;
    // `review=1` ouvre la feuille de note dès l'arrivée sur la fiche : sans ce
    // paramètre, on renverrait l'utilisateur chercher lui-même le bouton qu'il
    // vient de demander.
    return () => router.push(`/garage/${request.garageId}?review=1` as never);
  };

  const listEmpty = !history.isPending && all.length === 0;

  /**
   * L'état de l'historique, résolu une fois.
   *
   * `empty` est laissé de côté volontairement : la liste a déjà son propre vide
   * — `<EmptyHistory>` — qui sait dire s'il s'adresse à un invité, à un client
   * sans demande ou à un garagiste. Le remplacer par le vide générique serait
   * un recul.
   */
  const historyState = resolveLoadState({
    pending: history.isPending,
    fetching: history.isFetching,
    error: history.error,
    failureCount: history.failureCount,
    hasData: all.length > 0,
  });

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      edges={['top', 'bottom']}
    >
      <ScreenHeader
        title={t('history.title')}
        action={
          total > 0 ? (
            <Text variant="dataSm" tone="muted">
              {total} {t(plural(total) === 'one' ? 'history.requestsOne' : 'history.requestsMany')}
            </Text>
          ) : null
        }
      />

      <FlatList
        data={rows}
        keyExtractor={(row) => row.key}
        contentContainerStyle={{
          paddingBottom: theme.space.xxxl,
          flexGrow: 1,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={history.isRefetching && !history.isFetchingNextPage}
            onRefresh={() => void history.refetch()}
            tintColor={theme.colors.primary}
            colors={[theme.colors.primary]}
          />
        }
        onEndReachedThreshold={0.4}
        onEndReached={() => {
          if (history.hasNextPage && !history.isFetchingNextPage) {
            void history.fetchNextPage();
          }
        }}
        ListHeaderComponent={
          <View style={{ gap: theme.space.lg, paddingTop: theme.space.lg }}>
            {ongoing ? (
              <OngoingCard request={ongoing} onPress={() => router.push(`/suivi/${ongoing.id}` as never)} />
            ) : null}

            {/*
              L'attente et l'échec passent par le même composant, et surtout par
              le même **état** : c'est ce qui distingue enfin « le serveur est
              arrêté » — où réessayer maintenant ne sert à rien — de « le
              serveur a renvoyé une erreur », où réessayer a du sens. Les deux
              affichaient « Historique indisponible » et le même bouton.
            */}
            <StateView
              state={historyState}
              title={historyState === 'error' ? t('history.failed') : undefined}
              actionLabel={t('state.retry')}
              onAction={() => {
                // Rouvrir le circuit d'abord : sans cela, la requête relancée
                // serait refusée sur-le-champ par le coupe-circuit, et le
                // bouton paraîtrait sans effet.
                forceProbe();
                void history.refetch();
              }}
              skeleton={
                <View style={{ paddingHorizontal: theme.space.xl, gap: theme.space.md }}>
                  <Skeleton width="60%" height={14} />
                  <Skeleton width="100%" height={72} />
                  <Skeleton width="100%" height={72} />
                  <Skeleton width="100%" height={72} />
                </View>
              }
            />
          </View>
        }
        ListEmptyComponent={
          listEmpty && !history.isError ? (
            <EmptyHistory
              signedIn={user !== null && status !== 'loading'}
              asGarage={ownsGarage}
              onOpenMap={() => router.replace('/(drawer)/(tabs)/carte' as never)}
            />
          ) : null
        }
        renderItem={({ item }) =>
          item.kind === 'month' ? (
            <View
              style={{
                paddingLeft: RAIL_WIDTH,
                paddingRight: theme.space.xl,
                paddingTop: theme.space.xl,
                paddingBottom: theme.space.sm,
              }}
            >
              <SectionLabel>{item.label}</SectionLabel>
            </View>
          ) : (
            <RequestCard
              request={item.request}
              first={item.first}
              last={item.last}
              onPress={openRequest(item.request)}
              onRate={rateRequest(item.request)}
            />
          )
        }
        ListFooterComponent={
          history.isFetchingNextPage ? (
            <View style={{ paddingHorizontal: theme.space.xl, paddingTop: theme.space.lg }}>
              <Skeleton width="100%" height={72} />
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

/**
 * La demande du moment, en tête d'écran.
 *
 * Elle sort du fil du temps et prend une carte à elle : c'est la seule ligne de
 * cet écran sur laquelle on peut encore agir, et quelqu'un dont le véhicule est
 * immobilisé ne doit pas avoir à la chercher dans une liste où elle
 * ressemblerait à toutes les autres.
 *
 * La pastille clignote parce que la donnée est vivante — c'est le sens que la
 * pastille a partout ailleurs dans le produit, et il faut qu'elle le garde.
 */
function OngoingCard({ request, onPress }: { request: HistoryRequest; onPress: () => void }) {
  const theme = useTheme();
  const { t, locale, formatAge } = useI18n();

  return (
    <View style={{ paddingHorizontal: theme.space.xl, gap: theme.space.md }}>
      <SectionLabel>{t('history.ongoing')}</SectionLabel>

      <View
        style={{
          backgroundColor: theme.colors.surface,
          borderRadius: theme.radius.sm,
          borderWidth: 1,
          borderColor: theme.colors.rule,
          borderLeftWidth: 3,
          borderLeftColor: statusColor(request.status, theme.colors),
          padding: theme.space.lg,
          gap: theme.space.md,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.space.sm }}>
          <BlinkingDot size={8} color={statusColor(request.status, theme.colors)} />
          <Text variant="h3" style={{ flex: 1 }} numberOfLines={1}>
            {REQUEST_STATUS_LABELS[request.status][locale]}
          </Text>
          {/* Ancienneté en mono : c'est une mesure, et elle se lit d'un coup. */}
          <Text variant="dataSm" tone="muted">
            {formatAge(request.createdAt)}
          </Text>
        </View>

        <View style={{ gap: 2 }}>
          <Text variant="body">{PROBLEM_LABELS[request.problemType][locale]}</Text>
          {request.garageName ? (
            <Text variant="body" tone="secondary" numberOfLines={1}>
              {request.garageName}
            </Text>
          ) : null}
        </View>

        <Pressable
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={t('history.resume')}
          style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
        >
          <ChamferView
            fill={theme.colors.primary}
            style={{ minHeight: 48 }}
            contentStyle={{
              minHeight: 48,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingLeft: theme.space.lg,
              paddingRight: theme.space.xxl,
            }}
          >
            <Text variant="label" tone="onPrimary">
              {t('history.resume')}
            </Text>
            <ChevronRightSmallIcon color={theme.colors.onPrimary} size={16} />
          </ChamferView>
        </Pressable>
      </View>
    </View>
  );
}

/**
 * Historique vide.
 *
 * Il dit **ce que la page contiendra**, pas « aucune donnée ». Un utilisateur
 * qui n'a jamais eu de panne est dans le meilleur des cas ; l'écran ne doit pas
 * lui donner l'impression d'un manque, seulement lui apprendre à quoi sert
 * l'entrée qu'il vient d'ouvrir.
 */
function EmptyHistory({
  signedIn,
  asGarage,
  onOpenMap,
}: {
  signedIn: boolean;
  /**
   * Le compte gère un garage : ce qu'il attend ici, ce sont **ses
   * interventions**, pas ses propres pannes. Lui promettre « le garage qui est
   * intervenu et votre note » sur un écran vide, c'est lui dire une seconde
   * fois qu'on l'a pris pour un client.
   */
  asGarage: boolean;
  onOpenMap: () => void;
}) {
  const theme = useTheme();
  const { t } = useI18n();

  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: theme.space.xxl,
        gap: theme.space.md,
      }}
    >
      {/*
        Un fil du temps sans nœud : le dessin de la page, vidé. Il dit la même
        chose que le texte, avec la grammaire de l'écran.
      */}
      <View style={{ width: 1, height: 46, backgroundColor: theme.colors.rule }} />

      <Text variant="h1" style={{ textAlign: 'center' }}>
        {t('history.emptyTitle')}
      </Text>

      <Text variant="body" tone="secondary" style={{ textAlign: 'center' }}>
        {!signedIn
          ? t('drawer.guestLead')
          : asGarage
            ? t('history.emptyLeadGarage')
            : t('history.emptyLead')}
      </Text>

      <Button label={t('history.emptyAction')} variant="outline" onPress={onOpenMap} />
    </View>
  );
}
