import { View } from 'react-native';
import type { OpeningHours } from '@geocras/shared';
import { useI18n } from '../i18n/I18nProvider';
import type { TranslationKey } from '../i18n/translations';
import { useTheme } from '../theme/ThemeProvider';
import { ClockIcon } from '../ui/icons';
import { Text, type TextTone } from '../ui/Text';
import { currentWeekDay, formatOpeningRange, todayRange, WEEK_DAYS, type WeekDay } from './hours';

const DAY_LABELS: Readonly<Record<WeekDay, TranslationKey>> = {
  mon: 'day.mon',
  tue: 'day.tue',
  wed: 'day.wed',
  thu: 'day.thu',
  fri: 'day.fri',
  sat: 'day.sat',
  sun: 'day.sun',
};

export type StatStripProps = {
  openNow: boolean;
  openingHours: OpeningHours | null;
  yearsInBusiness: number | null;
  towing: boolean;
};

/**
 * Les trois chiffres de la maquette 05, séparés par des filets d'un pixel.
 *
 * Trois questions qu'on se pose avant toute autre devant un garage inconnu :
 * est-il ouvert, depuis combien de temps existe-t-il, peut-il remorquer. Toutes
 * les valeurs sont en mono — ce sont des mesures — et les intitulés en Inter.
 *
 * Le remorquage a droit au vert : c'est la seule des trois cellules dont la
 * réponse change une décision. Un véhicule immobilisé devant un garage qui ne
 * remorque pas, c'est un déplacement pour rien.
 */
export function StatStrip({ openNow, openingHours, yearsInBusiness, towing }: StatStripProps) {
  const theme = useTheme();
  const { t, locale } = useI18n();

  const today = todayRange(openingHours, locale);

  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.rule,
      }}
    >
      <StatCell
        value={today ?? '—'}
        label={openNow ? t('garage.open') : t('garage.closed')}
        labelTone={openNow ? 'success' : 'warning'}
      />
      <View style={{ width: 1, backgroundColor: theme.colors.rule }} />
      <StatCell
        value={
          yearsInBusiness === null
            ? '—'
            : `${yearsInBusiness} ${t(yearsInBusiness > 1 ? 'garage.years' : 'garage.yearsOne')}`
        }
        label={t('garage.trade')}
      />
      <View style={{ width: 1, backgroundColor: theme.colors.rule }} />
      <StatCell
        value={towing ? t('garage.yes') : t('garage.no')}
        valueTone={towing ? 'success' : 'muted'}
        label={t('garage.towing')}
      />
    </View>
  );
}

function StatCell({
  value,
  label,
  valueTone = 'ink',
  labelTone = 'secondary',
}: {
  value: string;
  label: string;
  valueTone?: TextTone;
  labelTone?: TextTone;
}) {
  const theme = useTheme();

  return (
    <View style={{ flex: 1, paddingVertical: theme.space.md, alignItems: 'center', gap: 2 }}>
      <Text variant="data" tone={valueTone} numberOfLines={1}>
        {value}
      </Text>
      <Text variant="caption" tone={labelTone} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

/**
 * La semaine entière, jour courant mis en avant.
 *
 * Sept lignes plutôt qu'un dépliant : elles tiennent en un écran, et quelqu'un
 * qui prévoit de passer demain matin n'a rien à toucher pour le savoir.
 *
 * En tête, l'état du moment — ouvert ou fermé, avec la plage du jour — parce
 * que c'est la question qu'on se pose d'abord. La ligne du jour porte un fond
 * teinté et un filet rouge à gauche, comme la ligne active d'une liste : on la
 * trouve sans lire les jours.
 */
export function OpeningHoursTable({
  hours,
  openNow,
}: {
  hours: OpeningHours | null;
  /** État calculé par le serveur ; sans lui, l'en-tête n'est pas affiché. */
  openNow?: boolean;
}) {
  const theme = useTheme();
  const { t, locale } = useI18n();

  const today = currentWeekDay();
  const todayText = todayRange(hours, locale);

  return (
    <View
      style={{
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.rule,
      }}
    >
      {openNow === undefined ? null : (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.space.sm,
            paddingHorizontal: theme.space.lg,
            paddingVertical: theme.space.md,
            borderBottomWidth: 1,
            borderBottomColor: theme.colors.rule,
          }}
        >
          <ClockIcon color={openNow ? theme.colors.success : theme.colors.warningText} size={18} />
          <Text
            variant="bodyStrong"
            tone={openNow ? 'success' : 'warning'}
            style={{ flex: 1 }}
            numberOfLines={1}
          >
            {openNow ? t('garage.openNow') : t('garage.closedNow')}
          </Text>
          {todayText ? (
            <Text variant="data" tone="secondary">
              {todayText}
            </Text>
          ) : null}
        </View>
      )}

      {WEEK_DAYS.map((day, index) => {
        const range = hours ? formatOpeningRange(hours[day], locale) : null;
        const isToday = day === today;

        return (
          <View
            key={day}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              minHeight: 44,
              paddingHorizontal: theme.space.lg,
              backgroundColor: isToday ? theme.colors.primaryTint : 'transparent',
              borderTopWidth: index === 0 || isToday ? 0 : 1,
              borderTopColor: theme.colors.rule,
            }}
          >
            {isToday ? (
              <View
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: 3,
                  backgroundColor: theme.colors.primaryVivid,
                }}
              />
            ) : null}

            <Text
              variant={isToday ? 'bodyStrong' : 'body'}
              tone={isToday ? 'ink' : 'secondary'}
              style={{ flex: 1 }}
              numberOfLines={1}
            >
              {t(DAY_LABELS[day])}
              {isToday ? (
                <Text variant="bodySm" tone="primary">
                  {'  '}
                  {t('garage.today')}
                </Text>
              ) : null}
            </Text>

            {/* « Fermé » n'est pas une heure : il reste en Plex Sans, quand une
                plage horaire passe en mono comme toute donnée mesurée. */}
            {range ? (
              <Text variant={isToday ? 'monoStrong' : 'mono'} tone={isToday ? 'ink' : 'secondary'}>
                {range}
              </Text>
            ) : (
              <Text variant="body" tone="muted">
                {t('garage.closed')}
              </Text>
            )}
          </View>
        );
      })}
    </View>
  );
}
