import { LaoLotteryDraw } from '../data/laoLotteryHistory';
import { DayOfWeekEnglish } from './lotteryTypes';

export type HybridTargetField = 'twoDigitsTop' | 'twoDigitsBottom';

export interface DayPowerProfile {
  dayIndex: number; // 0 = Sun ... 6 = Sat
  dayEn: DayOfWeekEnglish;
  dayThai: string;
  kamlangWan: number;
  auspiciousDigits: number[];
  colorHex: string;
}

export const DAY_POWER_PROFILES: Record<number, DayPowerProfile> = {
  0: {
    dayIndex: 0,
    dayEn: 'Sunday',
    dayThai: 'วันอาทิตย์',
    kamlangWan: 6,
    auspiciousDigits: [1, 6, 4, 9],
    colorHex: '#f43f5e',
  },
  1: {
    dayIndex: 1,
    dayEn: 'Monday',
    dayThai: 'วันจันทร์',
    kamlangWan: 15,
    auspiciousDigits: [2, 4, 7, 9],
    colorHex: '#f59e0b',
  },
  2: {
    dayIndex: 2,
    dayEn: 'Tuesday',
    dayThai: 'วันอังคาร',
    kamlangWan: 8,
    auspiciousDigits: [3, 5, 8, 1],
    colorHex: '#ec4899',
  },
  3: {
    dayIndex: 3,
    dayEn: 'Wednesday',
    dayThai: 'วันพุธ',
    kamlangWan: 17,
    auspiciousDigits: [4, 8, 2, 5],
    colorHex: '#10b981',
  },
  4: {
    dayIndex: 4,
    dayEn: 'Thursday',
    dayThai: 'วันพฤหัสบดี',
    kamlangWan: 19,
    auspiciousDigits: [5, 7, 1, 9],
    colorHex: '#f97316',
  },
  5: {
    dayIndex: 5,
    dayEn: 'Friday',
    dayThai: 'วันศุกร์',
    kamlangWan: 21,
    auspiciousDigits: [6, 9, 3, 1],
    colorHex: '#3b82f6',
  },
  6: {
    dayIndex: 6,
    dayEn: 'Saturday',
    dayThai: 'วันเสาร์',
    kamlangWan: 10,
    auspiciousDigits: [7, 0, 5, 8],
    colorHex: '#a855f7',
  },
};

export interface HybridScoreBreakdown {
  timeDecayFreq: number; // 0..1 (weight 35%)
  gapDueCycle: number; // 0..1 (weight 25%)
  markovBlockSymmetry: number; // 0..1 (weight 25%)
  dayPowerFactor: number; // 0..1 (weight 15%)
  powerMultiplier: number;
}

export interface HybridNumberScore {
  number: string; // "00".."99"
  rank: number; // 1..100
  role: 'TOP_PICK' | 'SECONDARY' | 'OTHER';
  score: number; // Rounded 0.00..1.00
  rawScore: number; // High-precision 0..1 for sorting
  weightedOccurrences: number;
  rawOccurrences: number;
  recent50Hits: number;
  currentGap: number;
  averageGap: number;
  cycleRatio: number;
  powerMatches: number; // 0, 1, or 2 digits match day's auspiciousDigits
  isDouble: boolean;
  breakdown: HybridScoreBreakdown;
}

export interface HybridScoringReport {
  targetDateIso: string;
  targetField: HybridTargetField;
  excludeDoubles: boolean;
  confidenceThreshold: number;
  totalHistoryUsed: number;
  latestDrawDate: string | null;
  latestActualNumber: string | null;
  dayProfile: DayPowerProfile;
  scores: HybridNumberScore[]; // Sorted "00".."99" for bar chart
  ranked: HybridNumberScore[]; // Sorted by rawScore desc
  topPick: HybridNumberScore;
  secondaryPicks: HybridNumberScore[]; // Up to 5 items
  top6Numbers: string[];
  signalStatus: 'PLAY' | 'LOW CONFIDENCE / SKIP';
  signalReason: string;
}

export interface HybridBacktestEntry {
  drawDate: string;
  drawDateThai: string;
  dayThai: string;
  actualNumber: string;
  topPick: string;
  topPickScore: number;
  secondaryPicks: string[];
  top6Numbers: string[];
  signalStatus: 'PLAY' | 'LOW CONFIDENCE / SKIP';
  isHitTop6: boolean;
  isHitTop1: boolean;
  matchedNumber: string | null;
  historyCountUsed: number;
}

export interface HybridBacktestReport {
  targetField: HybridTargetField;
  excludeDoubles: boolean;
  confidenceThreshold: number;
  testedDraws: number;
  hitCount: number;
  hitRatePercent: number;
  top1HitCount: number;
  top1HitRatePercent: number;
  playedDraws: number;
  playedHits: number;
  playedHitRatePercent: number;
  skippedDraws: number;
  maxConsecutiveMisses: number;
  currentMissStreak: number;
  randomBaselinePercent: number;
  historyLog: HybridBacktestEntry[];
}

export const HYBRID_CONFIDENCE_THRESHOLD = 0.65;
export const HYBRID_WEIGHTS = {
  timeDecay: 0.35,
  gapCycle: 0.25,
  markovBlock: 0.25,
  dayPower: 0.15,
} as const;

export function getDayProfileFromIsoDate(isoDate: string): DayPowerProfile {
  const parts = isoDate.split('-').map((x) => parseInt(x, 10));
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    return DAY_POWER_PROFILES[new Date().getUTCDay()];
  }
  const dt = new Date(Date.UTC(parts[0], (parts[1] || 1) - 1, parts[2] || 1));
  return DAY_POWER_PROFILES[dt.getUTCDay()] || DAY_POWER_PROFILES[0];
}

function clamp01(val: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(1, val));
}

function normalizeArrayMinMax(values: number[]): number[] {
  let min = Infinity;
  let max = -Infinity;
  for (const v of values) {
    if (v < min) min = v;
    if (v > max) max = v;
  }
  const span = max - min;
  if (!Number.isFinite(span) || span <= 1e-12) {
    return values.map(() => 0.5);
  }
  return values.map((v) => clamp01((v - min) / span));
}

function extractTwoDigit(draw: LaoLotteryDraw, field: HybridTargetField): string | null {
  const raw = (field === 'twoDigitsBottom' ? draw.twoDigitsBottom : draw.twoDigitsTop) || '';
  const cleaned = raw.trim().padStart(2, '0');
  if (/^\d{2}$/.test(cleaned)) return cleaned;
  return null;
}

function sortDrawsDescending(draws: LaoLotteryDraw[]): LaoLotteryDraw[] {
  return [...draws].sort((a, b) => b.drawDate.localeCompare(a.drawDate));
}

function getBlockId(n: number): number {
  // Block symmetry partitioning into 5 balanced mirror blocks of 20 numbers (0-1, 2-3, 4-5, 6-7, 8-9 by tens/units parity)
  const tens = Math.floor(n / 10);
  const units = n % 10;
  const tensBand = tens < 5 ? 0 : 1;
  const unitsParity = units % 2;
  const mirrorClass = (tens + units) % 5;
  return (tensBand * 2 + unitsParity) * 5 + mirrorClass;
}

function computeMirrorNumber(n: number): number {
  const tens = Math.floor(n / 10);
  const units = n % 10;
  return (9 - tens) * 10 + (9 - units);
}

function computeReverseNumber(n: number): number {
  const tens = Math.floor(n / 10);
  const units = n % 10;
  return units * 10 + tens;
}

export function computeHybridScores(
  drawsInput: LaoLotteryDraw[],
  targetDateIso: string,
  options?: {
    targetField?: HybridTargetField;
    excludeDoubles?: boolean;
    confidenceThreshold?: number;
  }
): HybridScoringReport {
  const targetField: HybridTargetField = options?.targetField || 'twoDigitsTop';
  const excludeDoubles = Boolean(options?.excludeDoubles);
  const confidenceThreshold = options?.confidenceThreshold ?? HYBRID_CONFIDENCE_THRESHOLD;
  const dayProfile = getDayProfileFromIsoDate(targetDateIso);

  const sorted = sortDrawsDescending(drawsInput);
  const validSeq: Array<{ draw: LaoLotteryDraw; num: number; str: string }> = [];
  for (const d of sorted) {
    const str = extractTwoDigit(d, targetField);
    if (str !== null) {
      validSeq.push({ draw: d, num: parseInt(str, 10), str });
    }
  }

  const N = validSeq.length;
  const latestItem = validSeq[0] || null;
  const powerSet = new Set(dayProfile.auspiciousDigits);

  // --- Factor 1: Time-Decay Frequency (50 latest draws get 2x weight) ---
  const weightedHits = new Array<number>(100).fill(0);
  const rawHits = new Array<number>(100).fill(0);
  const recent50Hits = new Array<number>(100).fill(0);
  const positionsByNum: number[][] = Array.from({ length: 100 }, () => []);
  let totalWeight = 0;

  for (let age = 0; age < N; age++) {
    const w = age < 50 ? 2.0 : 1.0;
    totalWeight += w;
    const n = validSeq[age].num;
    weightedHits[n] += w;
    rawHits[n] += 1;
    if (age < 50) recent50Hits[n] += 1;
    positionsByNum[n].push(age);
  }

  const rawFreqScores = weightedHits.map((wh) => (totalWeight > 0 ? wh / totalWeight : 0));
  const freqNorm = normalizeArrayMinMax(rawFreqScores);

  // --- Factor 2: Gap & Due Cycle Analysis (Current Gap vs Own Average Gap) ---
  const currentGaps = new Array<number>(100).fill(N);
  const averageGaps = new Array<number>(100).fill(Math.max(10, N / 2));
  const cycleRatios = new Array<number>(100).fill(1);
  const rawGapScores = new Array<number>(100).fill(0.5);

  for (let n = 0; n < 100; n++) {
    const ages = positionsByNum[n];
    if (ages.length === 0) {
      // Never hit in history: moderate-low momentum rather than blindly chasing infinity
      currentGaps[n] = N;
      averageGaps[n] = Math.max(25, N);
      cycleRatios[n] = 1.0;
      rawGapScores[n] = 0.42;
      continue;
    }

    const curGap = ages[0];
    currentGaps[n] = curGap;

    let avgGap: number;
    if (ages.length >= 2) {
      let sumDiff = 0;
      for (let i = 1; i < ages.length; i++) {
        sumDiff += ages[i] - ages[i - 1];
      }
      const empiricalAvg = sumDiff / (ages.length - 1);
      // Light empirical-Bayes stabilization for small hit counts
      avgGap = (empiricalAvg * (ages.length - 1) + 100 * 0.35) / (ages.length - 1 + 0.35);
    } else {
      avgGap = Math.max(18, Math.min(100, (N + 1) / 2));
    }

    averageGaps[n] = avgGap;
    const ratio = curGap / Math.max(1, avgGap);
    cycleRatios[n] = ratio;

    // Smooth bell-shaped momentum curve peaking around cycleRatio = 1.0 (due cycle match)
    const closeness = Math.exp(-Math.pow(ratio - 1.0, 2) / 0.6);
    const approachingBonus = ratio >= 0.72 && ratio <= 1.25 ? 0.12 : 0;
    const slightOverdueLift = ratio > 1.25 && ratio <= 2.2 ? 0.06 : 0;
    rawGapScores[n] = clamp01(0.18 + 0.7 * closeness + approachingBonus + slightOverdueLift);
  }
  const gapNorm = normalizeArrayMinMax(rawGapScores);

  // --- Factor 3: Block Symmetry & Markov Transition Matrix ---
  // Combines exact 100x100 transition, positional 10x10 tens/units Markov, and mirror/reverse/block transitions
  const exactNextCounts = new Array<number>(100).fill(0);
  let exactFromTotal = 0;

  const tensTrans = Array.from({ length: 10 }, () => new Array<number>(10).fill(0.5));
  const unitsTrans = Array.from({ length: 10 }, () => new Array<number>(10).fill(0.5));
  const tensDenom = new Array<number>(10).fill(5);
  const unitsDenom = new Array<number>(10).fill(5);

  const blockTrans = Array.from({ length: 20 }, () => new Array<number>(20).fill(0.25));
  const blockDenom = new Array<number>(20).fill(5);

  let mirrorHitRateCount = 0;
  let reverseHitRateCount = 0;

  for (let i = 0; i < N - 1; i++) {
    const nextNum = validSeq[i].num; // newer draw (Y)
    const prevNum = validSeq[i + 1].num; // older draw (X)

    const pT = Math.floor(prevNum / 10);
    const pU = prevNum % 10;
    const nT = Math.floor(nextNum / 10);
    const nU = nextNum % 10;

    tensTrans[pT][nT] += 1;
    tensDenom[pT] += 1;
    unitsTrans[pU][nU] += 1;
    unitsDenom[pU] += 1;

    const pBlock = getBlockId(prevNum);
    const nBlock = getBlockId(nextNum);
    blockTrans[pBlock][nBlock] += 1;
    blockDenom[pBlock] += 1;

    if (nextNum === computeMirrorNumber(prevNum)) mirrorHitRateCount += 1;
    if (nextNum === computeReverseNumber(prevNum)) reverseHitRateCount += 1;

    if (latestItem && prevNum === latestItem.num) {
      exactNextCounts[nextNum] += 1;
      exactFromTotal += 1;
    }
  }

  const rawMarkovScores = new Array<number>(100).fill(0.5);
  if (latestItem && N >= 2) {
    const x = latestItem.num;
    const xT = Math.floor(x / 10);
    const xU = x % 10;
    const xBlock = getBlockId(x);
    const mirrorX = computeMirrorNumber(x);
    const reverseX = computeReverseNumber(x);
    const mirrorBoost = mirrorHitRateCount > 0 ? 0.08 : 0.03;
    const reverseBoost = reverseHitRateCount > 0 ? 0.1 : 0.04;

    for (let y = 0; y < 100; y++) {
      const yT = Math.floor(y / 10);
      const yU = y % 10;
      const yBlock = getBlockId(y);

      const exactProb = (exactNextCounts[y] + 0.15) / (exactFromTotal + 15);
      const posProb = (tensTrans[xT][yT] / tensDenom[xT]) * (unitsTrans[xU][yU] / unitsDenom[xU]);
      const blkProb = blockTrans[xBlock][yBlock] / blockDenom[xBlock];

      let symmetryAffinity = 0;
      if (y === reverseX) symmetryAffinity += reverseBoost;
      if (y === mirrorX) symmetryAffinity += mirrorBoost;
      if (yT === xT || yU === xU) symmetryAffinity += 0.02;

      rawMarkovScores[y] = 0.4 * (exactProb * 100) + 0.35 * (posProb * 100) + 0.25 * (blkProb * 20) + symmetryAffinity;
    }
  }
  const markovNorm = normalizeArrayMinMax(rawMarkovScores);

  // --- Factor 4: Day-of-Week Power Number Multiplier (Weight 15%) ---
  const kamlangMod = dayProfile.kamlangWan % 100;
  const kamlangPrimary = dayProfile.auspiciousDigits[0];

  const scores: HybridNumberScore[] = [];
  for (let n = 0; n < 100; n++) {
    const str = String(n).padStart(2, '0');
    const t = Math.floor(n / 10);
    const u = n % 10;
    const isDouble = t === u;

    const matchT = powerSet.has(t);
    const matchU = powerSet.has(u);
    const powerMatches = (matchT ? 1 : 0) + (matchU ? 1 : 0);

    let dayPowerFactor = powerMatches === 2 ? 0.92 : powerMatches === 1 ? 0.62 : 0.2;
    if (n === kamlangMod || computeReverseNumber(n) === kamlangMod) {
      dayPowerFactor = Math.min(1, dayPowerFactor + 0.08);
    }
    if ((t + u) % 10 === kamlangPrimary) {
      dayPowerFactor = Math.min(1, dayPowerFactor + 0.05);
    }

    const powerMultiplier = powerMatches === 2 ? 1.12 : powerMatches === 1 ? 1.04 : 0.94;
    const weightedSum =
      HYBRID_WEIGHTS.timeDecay * freqNorm[n] +
      HYBRID_WEIGHTS.gapCycle * gapNorm[n] +
      HYBRID_WEIGHTS.markovBlock * markovNorm[n] +
      HYBRID_WEIGHTS.dayPower * dayPowerFactor;

    const rawScore = clamp01(weightedSum * powerMultiplier);
    const score = Math.round(rawScore * 100) / 100;

    scores.push({
      number: str,
      rank: 0,
      role: 'OTHER',
      score,
      rawScore,
      weightedOccurrences: Math.round(weightedHits[n] * 10) / 10,
      rawOccurrences: rawHits[n],
      recent50Hits: recent50Hits[n],
      currentGap: currentGaps[n],
      averageGap: Math.round(averageGaps[n] * 10) / 10,
      cycleRatio: Math.round(cycleRatios[n] * 100) / 100,
      powerMatches,
      isDouble,
      breakdown: {
        timeDecayFreq: Math.round(freqNorm[n] * 100) / 100,
        gapDueCycle: Math.round(gapNorm[n] * 100) / 100,
        markovBlockSymmetry: Math.round(markovNorm[n] * 100) / 100,
        dayPowerFactor: Math.round(dayPowerFactor * 100) / 100,
        powerMultiplier,
      },
    });
  }

  const eligiblePool = excludeDoubles ? scores.filter((s) => !s.isDouble) : [...scores];
  const ranked = [...eligiblePool].sort(
    (a, b) => b.rawScore - a.rawScore || b.recent50Hits - a.recent50Hits || a.number.localeCompare(b.number)
  );

  // Assign ranks across full sorted view for clarity
  const fullRanked = [...scores].sort(
    (a, b) => b.rawScore - a.rawScore || b.recent50Hits - a.recent50Hits || a.number.localeCompare(b.number)
  );
  fullRanked.forEach((item, idx) => {
    item.rank = idx + 1;
  });

  const topPick = ranked[0];
  const secondaryPicks = ranked.slice(1, 6);
  const top6Numbers = [topPick, ...secondaryPicks].map((x) => x.number);

  topPick.role = 'TOP_PICK';
  for (const s of secondaryPicks) s.role = 'SECONDARY';

  const isLowConfidence = topPick.score < confidenceThreshold;
  const signalStatus: 'PLAY' | 'LOW CONFIDENCE / SKIP' = isLowConfidence
    ? 'LOW CONFIDENCE / SKIP'
    : 'PLAY';
  const signalReason = isLowConfidence
    ? `คะแนน Top Pick (${topPick.number}) = ${topPick.score.toFixed(2)} ต่ำกว่าเกณฑ์ขั้นต่ำ ${confidenceThreshold.toFixed(2)} — แนะนำชะลอการเลือกในรอบนี้`
    : `คะแนน Top Pick (${topPick.number}) = ${topPick.score.toFixed(2)} ผ่านเกณฑ์ขั้นต่ำ ${confidenceThreshold.toFixed(2)} — ผสาน 4 ปัจจัยครบถ้วน`;

  return {
    targetDateIso,
    targetField,
    excludeDoubles,
    confidenceThreshold,
    totalHistoryUsed: N,
    latestDrawDate: latestItem?.draw.drawDate || null,
    latestActualNumber: latestItem?.str || null,
    dayProfile,
    scores,
    ranked,
    topPick,
    secondaryPicks,
    top6Numbers,
    signalStatus,
    signalReason,
  };
}

export function runHybridWalkForwardBacktest(
  drawsInput: LaoLotteryDraw[],
  options?: {
    windowSize?: number;
    targetField?: HybridTargetField;
    excludeDoubles?: boolean;
    confidenceThreshold?: number;
  }
): HybridBacktestReport {
  const windowSize = options?.windowSize ?? 30;
  const targetField: HybridTargetField = options?.targetField || 'twoDigitsTop';
  const excludeDoubles = Boolean(options?.excludeDoubles);
  const confidenceThreshold = options?.confidenceThreshold ?? HYBRID_CONFIDENCE_THRESHOLD;

  const sorted = sortDrawsDescending(drawsInput).filter(
    (d) => extractTwoDigit(d, targetField) !== null
  );

  const minTrainingHistory = 12;
  const testedCount = Math.max(0, Math.min(windowSize, sorted.length - minTrainingHistory));

  const historyLog: HybridBacktestEntry[] = [];
  let hitCount = 0;
  let top1HitCount = 0;
  let playedDraws = 0;
  let playedHits = 0;
  let skippedDraws = 0;

  // Walk chronologically (oldest -> newest) strictly using draws older than target (zero future leakage!)
  let runningMissStreak = 0;
  let maxConsecutiveMisses = 0;

  for (let i = testedCount - 1; i >= 0; i--) {
    const targetDraw = sorted[i];
    const pastOnly = sorted.slice(i + 1);
    const actual = extractTwoDigit(targetDraw, targetField)!;

    const pred = computeHybridScores(pastOnly, targetDraw.drawDate, {
      targetField,
      excludeDoubles,
      confidenceThreshold,
    });

    const isHitTop6 = pred.top6Numbers.includes(actual);
    const isHitTop1 = pred.topPick.number === actual;

    if (isHitTop6) {
      hitCount += 1;
      runningMissStreak = 0;
    } else {
      runningMissStreak += 1;
      if (runningMissStreak > maxConsecutiveMisses) {
        maxConsecutiveMisses = runningMissStreak;
      }
    }

    if (isHitTop1) top1HitCount += 1;

    if (pred.signalStatus === 'PLAY') {
      playedDraws += 1;
      if (isHitTop6) playedHits += 1;
    } else {
      skippedDraws += 1;
    }

    historyLog.unshift({
      drawDate: targetDraw.drawDate,
      drawDateThai: targetDraw.drawDateThai,
      dayThai: pred.dayProfile.dayThai,
      actualNumber: actual,
      topPick: pred.topPick.number,
      topPickScore: pred.topPick.score,
      secondaryPicks: pred.secondaryPicks.map((p) => p.number),
      top6Numbers: pred.top6Numbers,
      signalStatus: pred.signalStatus,
      isHitTop6,
      isHitTop1,
      matchedNumber: isHitTop6 ? actual : null,
      historyCountUsed: pastOnly.length,
    });
  }

  const pct = (h: number, t: number) => (t > 0 ? Math.round((h / t) * 1000) / 10 : 0);
  const poolSize = excludeDoubles ? 90 : 100;

  return {
    targetField,
    excludeDoubles,
    confidenceThreshold,
    testedDraws: testedCount,
    hitCount,
    hitRatePercent: pct(hitCount, testedCount),
    top1HitCount,
    top1HitRatePercent: pct(top1HitCount, testedCount),
    playedDraws,
    playedHits,
    playedHitRatePercent: pct(playedHits, playedDraws),
    skippedDraws,
    maxConsecutiveMisses,
    currentMissStreak: runningMissStreak,
    randomBaselinePercent: Math.round((6 / poolSize) * 1000) / 10,
    historyLog,
  };
}
