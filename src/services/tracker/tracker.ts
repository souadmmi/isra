/**
 * Agrégation des données du tracker à partir de l'historique réel
 * (useHistoryStore) + des horaires adhan-js. Calcule les vues Jour / Semaine /
 * Mois, en gérant les jours « en pause » (mode menstrues : ni comptés ni
 * manqués, série gelée).
 */
import { computeDayTimes, resolveCurrentAndNext } from '@/services/prayer/prayerTimes';
import type { CalculationMethodId, Coords } from '@/services/prayer/types';
import { dateKey, type PrayerRecord } from '@/store/useHistoryStore';
import { PRAYER_ORDER, type PrayerKey } from '@/theme/prayers';

export type PrayerState = 'done' | 'missed' | 'current' | 'upcoming' | 'pause';
export type HeatState = 'done' | 'missed' | 'pending' | 'pause';

export interface DayPrayerStatus {
  key: PrayerKey;
  adhan: Date;
  state: PrayerState;
  doneTime?: Date;
  delayMin?: number;
}

export interface DayDetail {
  date: Date;
  isToday: boolean;
  isPause: boolean;
  statuses: DayPrayerStatus[];
  doneCount: number;
  avgDelayMin: number | null;
}

export interface WeekDay {
  date: Date;
  key: string;
  label: string;
  dayNum: number;
  isToday: boolean;
  isFuture: boolean;
  isPause: boolean;
  doneCount: number;
  heat: Record<PrayerKey, HeatState>;
  dot: 'full' | 'part' | 'none' | 'today' | 'pause' | 'future';
}

export interface WeekSummary {
  days: WeekDay[];
  doneTotal: number;
  eligibleTotal: number;
  completionPct: number;
  streak: number;
  record: number;
  avgDelayMin: number | null;
  perPrayerAvgDelay: Record<PrayerKey, number | null>;
  perfectDays: number;
  pauseCount: number;
}

export interface MonthDay {
  dayNum: number;
  isToday: boolean;
  isFuture: boolean;
  isPause: boolean;
  doneByPrayer: Record<PrayerKey, boolean>;
  doneCount: number;
}

export interface MonthSummary {
  year: number;
  month: number; // 0-based
  monthLabel: string;
  weeks: (MonthDay | null)[][];
  perfectDays: number;
  doneTotal: number;
  eligibleTotal: number;
  completionPct: number;
  perPrayerPct: Record<PrayerKey, number>;
  perPrayerAvgDelay: Record<PrayerKey, number | null>;
  streak: number;
  record: number;
}

const DAY_LABELS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const MONTH_NAMES = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

/** Index des prières effectuées par jour, + retard par (jour, prière). */
function indexRecords(records: PrayerRecord[]) {
  const doneByDate = new Map<string, Set<PrayerKey>>();
  const delayByKey = new Map<string, number>();
  for (const r of records) {
    if (!doneByDate.has(r.date)) doneByDate.set(r.date, new Set());
    doneByDate.get(r.date)!.add(r.prayer);
    delayByKey.set(`${r.date}|${r.prayer}`, r.delayMin);
  }
  return { doneByDate, delayByKey };
}

function avg(nums: number[]): number | null {
  if (nums.length === 0) return null;
  return Math.round(nums.reduce((a, b) => a + b, 0) / nums.length);
}

type Index = ReturnType<typeof indexRecords>;

/** Statuts des 5 prières pour un jour donné. */
export function computeDayDetail(
  index: Index,
  coords: Coords,
  method: CalculationMethodId,
  date: Date,
  now: Date,
  isPause: (d: Date) => boolean,
): DayDetail {
  const times = computeDayTimes(coords, date, method).times;
  const thisKey = dateKey(date);
  const todayKey = dateKey(now);
  const isToday = thisKey === todayKey;
  const isFuture = thisKey > todayKey;
  const pause = isPause(date);
  const currentKey = isToday ? resolveCurrentAndNext(coords, now, method).current?.key : undefined;

  const done = index.doneByDate.get(thisKey);
  const delays: number[] = [];

  const statuses: DayPrayerStatus[] = PRAYER_ORDER.map((key) => {
    const adhan = times[key];
    if (pause) return { key, adhan, state: 'pause' };

    if (done?.has(key)) {
      const delayMin = index.delayByKey.get(`${thisKey}|${key}`) ?? 0;
      delays.push(delayMin);
      return { key, adhan, state: 'done', delayMin, doneTime: new Date(adhan.getTime() + delayMin * 60000) };
    }
    if (isFuture) return { key, adhan, state: 'upcoming' };
    if (isToday) {
      if (now < adhan) return { key, adhan, state: 'upcoming' };
      if (key === currentKey) return { key, adhan, state: 'current' };
      return { key, adhan, state: 'missed' };
    }
    return { key, adhan, state: 'missed' };
  });

  return {
    date,
    isToday,
    isPause: pause,
    statuses,
    doneCount: statuses.filter((s) => s.state === 'done').length,
    avgDelayMin: avg(delays),
  };
}

/** Détail d'un jour à partir des enregistrements bruts (wrapper pratique). */
export function buildDay(
  records: PrayerRecord[],
  coords: Coords,
  method: CalculationMethodId,
  date: Date,
  now: Date,
  isPause: (d: Date) => boolean,
): DayDetail {
  return computeDayDetail(indexRecords(records), coords, method, date, now, isPause);
}

function heatOf(state: PrayerState): HeatState {
  if (state === 'done') return 'done';
  if (state === 'missed') return 'missed';
  if (state === 'pause') return 'pause';
  return 'pending';
}

/** Lundi de la semaine contenant `now`. */
function mondayOf(now: Date): Date {
  const d = new Date(now);
  const dow = (d.getDay() + 6) % 7;
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - dow);
  return d;
}

/** Séries : courante (avant aujourd'hui) et record. Pause = gelée (neutre). */
export function computeStreaks(
  index: Index,
  now: Date,
  isPause: (d: Date) => boolean,
): { streak: number; record: number } {
  const full = (d: Date) => (index.doneByDate.get(dateKey(d))?.size ?? 0) >= 5;

  // Série courante : on part d'hier et on remonte.
  let streak = 0;
  const cursor = new Date(now);
  cursor.setDate(cursor.getDate() - 1);
  for (let i = 0; i < 400; i++) {
    if (isPause(cursor)) {
      cursor.setDate(cursor.getDate() - 1);
      continue;
    }
    if (full(cursor)) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else break;
  }

  // Record : balayage du premier enregistrement jusqu'à hier.
  let record = streak;
  const keys = [...index.doneByDate.keys()].sort();
  if (keys.length > 0) {
    let running = 0;
    const d = new Date(`${keys[0]}T00:00:00`);
    const end = new Date(now);
    end.setHours(0, 0, 0, 0);
    for (let i = 0; i < 800 && d < end; i++) {
      if (isPause(d)) {
        /* gelé : on ne touche pas à running */
      } else if (full(d)) {
        running++;
        if (running > record) record = running;
      } else {
        running = 0;
      }
      d.setDate(d.getDate() + 1);
    }
  }

  return { streak, record };
}

/** Vue Semaine (lundi → dimanche de la semaine courante). */
export function buildWeek(
  records: PrayerRecord[],
  coords: Coords,
  method: CalculationMethodId,
  now: Date,
  isPause: (d: Date) => boolean,
): WeekSummary {
  const index = indexRecords(records);
  const monday = mondayOf(now);
  const todayKey = dateKey(now);

  const days: WeekDay[] = [];
  let doneTotal = 0;
  let eligibleTotal = 0;
  let perfectDays = 0;
  let pauseCount = 0;
  const allDelays: number[] = [];
  const perPrayerDelays: Record<PrayerKey, number[]> = {
    fajr: [], dhuhr: [], asr: [], maghrib: [], isha: [],
  };

  for (let i = 0; i < 7; i++) {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);
    const detail = computeDayDetail(index, coords, method, date, now, isPause);
    const heat = {} as Record<PrayerKey, HeatState>;

    detail.statuses.forEach((s) => {
      heat[s.key] = heatOf(s.state);
      if (s.state === 'done') {
        doneTotal++;
        eligibleTotal++;
        if (s.delayMin != null) {
          allDelays.push(s.delayMin);
          perPrayerDelays[s.key].push(s.delayMin);
        }
      } else if (s.state === 'missed') {
        eligibleTotal++;
      }
    });

    if (detail.isPause) pauseCount++;
    if (!detail.isPause && detail.doneCount === 5) perfectDays++;

    const k = dateKey(date);
    const isFuture = k > todayKey;
    const dot: WeekDay['dot'] = detail.isPause
      ? 'pause'
      : k === todayKey
        ? 'today'
        : isFuture
          ? 'future'
          : detail.doneCount === 5
            ? 'full'
            : detail.doneCount > 0
              ? 'part'
              : 'none';

    days.push({
      date,
      key: k,
      label: DAY_LABELS[i],
      dayNum: date.getDate(),
      isToday: k === todayKey,
      isFuture,
      isPause: detail.isPause,
      doneCount: detail.doneCount,
      heat,
      dot,
    });
  }

  const { streak, record } = computeStreaks(index, now, isPause);
  const perPrayerAvgDelay = {} as Record<PrayerKey, number | null>;
  PRAYER_ORDER.forEach((k) => (perPrayerAvgDelay[k] = avg(perPrayerDelays[k])));

  return {
    days,
    doneTotal,
    eligibleTotal,
    completionPct: eligibleTotal > 0 ? Math.round((doneTotal / eligibleTotal) * 100) : 0,
    streak,
    record,
    avgDelayMin: avg(allDelays),
    perPrayerAvgDelay,
    perfectDays,
    pauseCount,
  };
}

/** Vue Mois (calendrier lundi-first du mois affiché). */
export function buildMonth(
  records: PrayerRecord[],
  coords: Coords,
  method: CalculationMethodId,
  monthDate: Date,
  now: Date,
  isPause: (d: Date) => boolean,
): MonthSummary {
  const index = indexRecords(records);
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const todayKey = dateKey(now);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDow = (new Date(year, month, 1).getDay() + 6) % 7; // 0 = lundi

  const monthDays: (MonthDay | null)[] = [];
  for (let i = 0; i < firstDow; i++) monthDays.push(null);

  let perfectDays = 0;
  let doneTotal = 0;
  let eligibleTotal = 0;
  const perPrayerDone: Record<PrayerKey, number> = { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 };
  const perPrayerElapsed: Record<PrayerKey, number> = { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 };
  const perPrayerDelays: Record<PrayerKey, number[]> = { fajr: [], dhuhr: [], asr: [], maghrib: [], isha: [] };

  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d);
    const k = dateKey(date);
    const isFuture = k > todayKey;
    const isToday = k === todayKey;
    const pause = isPause(date);
    const detail = computeDayDetail(index, coords, method, date, now, isPause);

    const doneByPrayer = {} as Record<PrayerKey, boolean>;
    let dayDone = 0;
    detail.statuses.forEach((s) => {
      const isDone = s.state === 'done';
      doneByPrayer[s.key] = isDone;
      if (isDone) {
        dayDone++;
        doneTotal++;
        eligibleTotal++;
        perPrayerDone[s.key]++;
        perPrayerElapsed[s.key]++;
        if (s.delayMin != null) perPrayerDelays[s.key].push(s.delayMin);
      } else if (s.state === 'missed') {
        eligibleTotal++;
        perPrayerElapsed[s.key]++;
      }
    });
    if (!pause && dayDone === 5) perfectDays++;

    monthDays.push({ dayNum: d, isToday, isFuture, isPause: pause, doneByPrayer, doneCount: dayDone });
  }

  // Découpe en semaines de 7.
  const weeks: (MonthDay | null)[][] = [];
  for (let i = 0; i < monthDays.length; i += 7) weeks.push(monthDays.slice(i, i + 7));
  if (weeks.length) {
    const last = weeks[weeks.length - 1];
    while (last.length < 7) last.push(null);
  }

  const perPrayerPct = {} as Record<PrayerKey, number>;
  const perPrayerAvgDelay = {} as Record<PrayerKey, number | null>;
  PRAYER_ORDER.forEach((k) => {
    perPrayerPct[k] = perPrayerElapsed[k] > 0 ? Math.round((perPrayerDone[k] / perPrayerElapsed[k]) * 100) : 0;
    perPrayerAvgDelay[k] = avg(perPrayerDelays[k]);
  });

  const { streak, record } = computeStreaks(index, now, isPause);

  return {
    year,
    month,
    monthLabel: `${MONTH_NAMES[month]} ${year}`,
    weeks,
    perfectDays,
    doneTotal,
    eligibleTotal,
    completionPct: eligibleTotal > 0 ? Math.round((doneTotal / eligibleTotal) * 100) : 0,
    perPrayerPct,
    perPrayerAvgDelay,
    streak,
    record,
  };
}

/** Formate un retard (minutes) en « +Xh YY » ou « +YY min ». */
export function formatDelay(min: number | null): string {
  if (min == null) return '—';
  const sign = min < 0 ? '−' : '+';
  const abs = Math.abs(min);
  if (abs < 60) return `${sign}${abs} min`;
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return m === 0 ? `${sign}${h}h` : `${sign}${h}h${String(m).padStart(2, '0')}`;
}

/** Prière la plus faible du mois (plus bas %). */
export function weakestPrayer(perPrayerPct: Record<PrayerKey, number>): PrayerKey {
  return PRAYER_ORDER.reduce((min, k) => (perPrayerPct[k] < perPrayerPct[min] ? k : min), PRAYER_ORDER[0]);
}
