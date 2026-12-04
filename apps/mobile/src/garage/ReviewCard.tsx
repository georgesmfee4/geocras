import { View } from 'react-native';
import { useI18n } from '../i18n/I18nProvider';
import { useTheme } from '../theme/ThemeProvider';
import { ChamferView } from '../ui/ChamferView';
import { Stars } from '../ui/Stars';
import { Text } from '../ui/Text';

export type ReviewCardProps = {
  review: {
    id: string;
    rating: number;
    comment: string | null;
    authorName: string;
    authorInitials: string;
    createdAt: string;
  };
  /** Seule la première ligne de la liste se passe de filet haut. */
  first?: boolean;
};

/** Largeur de l'avatar : le texte de l'avis s'aligne sur le nom, pas sous l'avatar. */
const AVATAR = 40;

/**
 * Un avis client, ligne d'une liste continue.
 *
 * Les avis ne sont plus des cartes empilées : ils forment un seul bloc séparé
 * par des filets, comme sur les références. Une pile de cadres découpait la
 * lecture ; la liste se balaie d'un trait.
 *
 * L'avatar porte l'angle coupé — le cahier des charges le réserve aux avatars,
 * logos, boutons d'action et badges. Le commentaire s'aligne sur le nom, en
 * retrait de l'avatar : l'œil descend une seule colonne de texte.
 *
 * L'ancienneté est en mono, alignée à droite : c'est une donnée mesurée, et sa
 * place fixe permet de repérer les avis récents en ne lisant que cette colonne.
 *
 * Un avis sans commentaire n'est pas un avis vide : la note suffit, on
 * n'affiche rien à la place.
 */
export function ReviewCard({ review, first = false }: ReviewCardProps) {
  const theme = useTheme();
  const { formatAge } = useI18n();

  return (
    <View
      style={{
        paddingHorizontal: theme.space.lg,
        paddingVertical: theme.space.lg,
        borderTopWidth: first ? 0 : 1,
        borderTopColor: theme.colors.rule,
        gap: theme.space.sm,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.space.md }}>
        <ChamferView
          fill={theme.colors.primaryTint}
          style={{ width: AVATAR, height: AVATAR }}
          contentStyle={{
            width: AVATAR,
            height: AVATAR,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text variant="monoStrong" tone="primary">
            {review.authorInitials}
          </Text>
        </ChamferView>

        <View style={{ flex: 1, gap: 4 }}>
          <Text variant="bodyStrong" numberOfLines={1} ellipsizeMode="tail">
            {review.authorName}
          </Text>
          <Stars value={review.rating} size={12} />
        </View>

        <Text variant="dataSm" tone="muted" style={{ alignSelf: 'flex-start' }}>
          {formatAge(review.createdAt)}
        </Text>
      </View>

      {review.comment ? (
        <Text variant="body" tone="secondary" style={{ marginLeft: AVATAR + theme.space.md }}>
          {review.comment}
        </Text>
      ) : null}
    </View>
  );
}

/**
 * Synthèse de la note, en tête de la section des avis.
 *
 * La note est le chiffre qu'on vient chercher : elle passe en grand, en mono,
 * dans un carré encre qui la détache du reste — l'équivalent de la pastille
 * des références, à l'angle droit de GEOCRAS. À côté, les étoiles et le nombre
 * d'avis.
 *
 * La répartition par étoiles des références (barres 5 → 1) n'est pas dessinée :
 * le serveur ne la fournit pas, et la recalculer sur les seuls avis chargés
 * donnerait des proportions fausses dès qu'il y a plus d'une page.
 */
export function ReviewSummary({ rating, count }: { rating: number; count: number }) {
  const theme = useTheme();
  const { t, formatNumber } = useI18n();

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.space.lg,
        padding: theme.space.lg,
      }}
    >
      <View
        style={{
          width: 76,
          height: 76,
          backgroundColor: theme.colors.hero,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* dataLg et non dataXl : en 52 px, « 3,0 » ne tient pas sur une
            ligne dans 76 px et repousse « sur 5 » hors du carré. */}
        <Text variant="dataLg" numberOfLines={1} style={{ color: theme.colors.onHero }}>
          {formatNumber(rating)}
        </Text>
        <Text variant="caption" style={{ color: theme.colors.onHeroSecondary }}>
          {t('garage.outOf5')}
        </Text>
      </View>

      <View style={{ flex: 1, gap: theme.space.xs }}>
        <Stars value={rating} size={18} />
        <Text variant="data" tone="secondary">
          {count} {t(count === 1 ? 'garage.reviewOne' : 'garage.reviewMany')}
        </Text>
      </View>
    </View>
  );
}
