/**
 * Génère les « conseils personnalisés » du tracker à partir des données réelles.
 * Logique simple et bienveillante (pas d'IA) ; sert les 3 vues.
 */
import type { Tip } from '@/components/tracker/Tips';
import { formatDelay, type DayDetail, type MonthSummary, type WeekSummary } from './tracker';
import { PRAYER_ORDER, PRAYERS, type PrayerKey } from '@/theme/prayers';

export function buildDayTips(detail: DayDetail): Tip[] {
  if (detail.isPause) return [];
  const tips: Tip[] = [];
  const current = detail.statuses.find((s) => s.state === 'current');
  const missed = detail.statuses.filter((s) => s.state === 'missed').length;

  if (current) {
    tips.push({
      tone: 'urgent',
      title: `${PRAYERS[current.key].name} en cours`,
      text: "C'est le moment de prier. Tu peux activer un rappel pour ne pas la laisser passer.",
    });
  }
  if (missed > 0) {
    tips.push({
      tone: 'warn',
      title: `${missed} prière${missed > 1 ? 's' : ''} manquée${missed > 1 ? 's' : ''} aujourd'hui`,
      text: 'Essaie de prier dès l\'adhan pour les prochaines.',
    });
  }
  if (detail.doneCount >= 2 && missed === 0) {
    tips.push({
      tone: 'ok',
      title: 'Bon début de journée',
      text: 'Tu es sur la voie d\'une journée complète. Continue ainsi.',
    });
  }
  if (tips.length === 0) {
    tips.push({ tone: 'info', title: 'Journée à venir', text: 'Tes prières du jour t\'attendent — un pas à la fois.' });
  }
  return tips;
}

function donePerWeek(week: WeekSummary): Record<PrayerKey, number> {
  const out: Record<PrayerKey, number> = { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 };
  week.days.forEach((d) => PRAYER_ORDER.forEach((k) => { if (d.heat[k] === 'done') out[k]++; }));
  return out;
}

export function buildWeekTips(week: WeekSummary): Tip[] {
  if (week.pauseCount > 0) {
    return [
      { tone: 'info', title: 'Période en cours', text: 'Prends soin de toi : ta série est gelée et reprendra ensuite.' },
    ];
  }
  const done = donePerWeek(week);
  const weakest = PRAYER_ORDER.reduce((m, k) => (done[k] < done[m] ? k : m), 'fajr' as PrayerKey);
  const best = PRAYER_ORDER.reduce((m, k) => (done[k] > done[m] ? k : m), 'fajr' as PrayerKey);
  const tips: Tip[] = [];

  if (done[weakest] < 7) {
    tips.push({
      tone: 'warn',
      title: `${PRAYERS[weakest].name} est ton point faible`,
      text: `Accomplie ${done[weakest]} fois sur 7 cette semaine. Un rappel avant l'adhan aiderait.`,
    });
  }
  if (done[best] >= 6) {
    tips.push({
      tone: 'ok',
      title: `${PRAYERS[best].name} bien ancrée`,
      text: `Accomplie ${done[best]} fois sur 7. Cette prière fait partie de ta routine.`,
    });
  }
  tips.push({
    tone: 'progress',
    title: 'Garde le cap',
    text: `Complétion de ${week.completionPct}% cette semaine. Chaque prière compte.`,
  });
  return tips;
}

export function buildMonthTips(month: MonthSummary): Tip[] {
  const weakest = PRAYER_ORDER.reduce((m, k) => (month.perPrayerPct[k] < month.perPrayerPct[m] ? k : m), 'fajr' as PrayerKey);
  const best = PRAYER_ORDER.reduce((m, k) => (month.perPrayerPct[k] > month.perPrayerPct[m] ? k : m), 'fajr' as PrayerKey);
  return [
    {
      tone: 'warn',
      title: `${PRAYERS[weakest].name} reste à travailler`,
      text: `${month.perPrayerPct[weakest]}% ce mois. Une routine régulière t'aidera à la maintenir.`,
    },
    {
      tone: 'ok',
      title: `${PRAYERS[best].name} au top`,
      text: `${month.perPrayerPct[best]}% sur le mois. Bravo pour la constance.`,
    },
    {
      tone: 'info',
      title: 'Astuce',
      text: `Retard moyen toutes prières : ${formatDelay(month.perPrayerAvgDelay[best])} pour ta meilleure prière.`,
    },
  ];
}
