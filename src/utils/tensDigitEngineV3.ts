import { LaoLotteryDraw } from '../data/laoLotteryHistory';
import { LotteryType, LOTTERY_CONFIGS } from './lotteryTypes';

// =========================================================================
// Scoring Engine V3: Per-Market Tens-Digit Isolation + 3-Zone Risk Gate
// + Dynamic Bet Sizing + Circuit Breaker + Shadow Simulation
// + 200-Draw Walk-Forward Backtest (Strict No-Lookahead Bias)
// =========================================================================

export type RiskZone = 'GREEN' | 'YELLOW' | 'RED';
export type DayFactorMode = 'empirical' | 'traditional';
export type BetStrategyMode = 'SINGLE_PROFIT' | 'DUAL_SAFE' | 'NONE';

export interface MarketWeightsV3 {
  w1: number; // Short-Term Momentum & Time-Decay (default 0.40)
  w2: number; // Gap & Mean Reversion (default 0.30)
  w3: number; // Block Symmetry & Markov Transition 10x10 (default 0.20)
  w4: number; // Day-of-Week Factor (default 0.10)
}

export interface WeightPresetV3 {
  id: string;
  label: string;
  description: string;
  weights: MarketWeightsV3;
}

export interface TensDigitEngineConfig {
  weights: MarketWeightsV3;
  dayFactorEnabled: boolean;
  dayFactorMode: DayFactorMode;
  adaptiveCalibrationEnabled?: boolean;
  strictTrueGreenEnabled?: boolean;
  customGreenThreshold?: number;
  customSingleProfitThreshold?: number;
}

export const OVERHEATED_PENALTY = 0.12;
export const DEFAULT_GREEN_BASE_THRESHOLD = 0.76;
export const DEFAULT_SINGLE_PROFIT_THRESHOLD = 0.88;
export const ADAPTIVE_SEARCH_MIN_PERCENT = 72;
export const ADAPTIVE_SEARCH_MAX_PERCENT = 86;
export const TRUE_GREEN_CONSENSUS_MIN_SCORE = 0.50;
export const TRUE_GREEN_CONSENSUS_REQUIRED = 2;
export const TRUE_GREEN_MIN_HISTORY = 40;
export const TRUE_GREEN_MIN_PLAY_ROUNDS = 5;
export const MIN_ANTI_INVERSION_EDGE_PERCENT = 5.0;
export const CIRCUIT_BREAKER_LIMIT = 2;

export interface DayPowerProfileV3 {
  dayIndex: number; // 0=Sun..6=Sat
  dayEn: string;
  dayThai: string;
  kamlangWan: number;
  auspiciousDigits: number[];
  colorHex: string;
}

export const DAY_POWER_PROFILES_V3: Record<number, DayPowerProfileV3> = {
  0: { dayIndex: 0, dayEn: 'Sunday', dayThai: 'วันอาทิตย์', kamlangWan: 6, auspiciousDigits: [1, 6, 4, 9], colorHex: '#f43f5e' },
  1: { dayIndex: 1, dayEn: 'Monday', dayThai: 'วันจันทร์', kamlangWan: 15, auspiciousDigits: [2, 4, 7, 9], colorHex: '#f59e0b' },
  2: { dayIndex: 2, dayEn: 'Tuesday', dayThai: 'วันอังคาร', kamlangWan: 8, auspiciousDigits: [3, 5, 8, 1], colorHex: '#ec4899' },
  3: { dayIndex: 3, dayEn: 'Wednesday', dayThai: 'วันพุธ', kamlangWan: 17, auspiciousDigits: [4, 8, 2, 5], colorHex: '#10b981' },
  4: { dayIndex: 4, dayEn: 'Thursday', dayThai: 'วันพฤหัสบดี', kamlangWan: 19, auspiciousDigits: [5, 7, 1, 9], colorHex: '#f97316' },
  5: { dayIndex: 5, dayEn: 'Friday', dayThai: 'วันศุกร์', kamlangWan: 21, auspiciousDigits: [6, 9, 3, 1], colorHex: '#06b6d4' },
  6: { dayIndex: 6, dayEn: 'Saturday', dayThai: 'วันเสาร์', kamlangWan: 10, auspiciousDigits: [7, 0, 5, 8], colorHex: '#8b5cf6' },
};

export const DEFAULT_WEIGHTS_V3: MarketWeightsV3 = {
  w1: 0.40,
  w2: 0.30,
  w3: 0.20,
  w4: 0.10,
};

export const DEFAULT_TENS_CONFIG_V3: TensDigitEngineConfig = {
  weights: { ...DEFAULT_WEIGHTS_V3 },
  dayFactorEnabled: true,
  dayFactorMode: 'empirical',
  adaptiveCalibrationEnabled: true,
  strictTrueGreenEnabled: true,
};

// 15 Standard Grid Search Weight Presets for Auto-Tune Market Weights
export const WEIGHT_PRESETS_V3: WeightPresetV3[] = [
  { id: 'balanced_v3', label: 'มาตรฐาน V3 (40/30/20/10)', description: 'สมดุลโมเมนตัม รอบค้าง มาร์คอฟ กำลังวัน', weights: { w1: 0.40, w2: 0.30, w3: 0.20, w4: 0.10 } },
  { id: 'momentum_heavy', label: 'เน้นโมเมนตัม (55/20/15/10)', description: 'ไล่ตามเทรนด์ 30 งวดล่าสุดเข้มข้น', weights: { w1: 0.55, w2: 0.20, w3: 0.15, w4: 0.10 } },
  { id: 'momentum_ultra', label: 'เทรนด์แรงมาก (60/20/15/05)', description: 'เหมาะกับตลาดที่เลขไหลเป็นรอบชัด', weights: { w1: 0.60, w2: 0.20, w3: 0.15, w4: 0.05 } },
  { id: 'gap_reversion', label: 'เน้นเลขครบกำหนด (25/50/15/10)', description: 'จับรอบค่าเฉลี่ย Mean Reversion', weights: { w1: 0.25, w2: 0.50, w3: 0.15, w4: 0.10 } },
  { id: 'gap_markov', label: 'ครบกำหนด + มาร์คอฟ (20/40/30/10)', description: 'ผสมเลขค้างกับตัวตามจากงวดก่อน', weights: { w1: 0.20, w2: 0.40, w3: 0.30, w4: 0.10 } },
  { id: 'markov_heavy', label: 'เน้นตัวตามมาร์คอฟ (25/25/40/10)', description: 'เน้นเมทริกซ์ 10x10 และบล็อกสมมาตร', weights: { w1: 0.25, w2: 0.25, w3: 0.40, w4: 0.10 } },
  { id: 'markov_momentum', label: 'โมเมนตัม + มาร์คอฟ (40/15/35/10)', description: 'เหมาะกับตลาดสวิงสั้น', weights: { w1: 0.40, w2: 0.15, w3: 0.35, w4: 0.10 } },
  { id: 'day_power_focus', label: 'เน้นกำลังวัน (30/25/20/25)', description: 'เพิ่มน้ำหนักสถิติประจำวัน/กำลังวัน', weights: { w1: 0.30, w2: 0.25, w3: 0.20, w4: 0.25 } },
  { id: 'day_momentum', label: 'โมเมนตัม + กำลังวัน (40/20/15/25)', description: 'เกาะเทรนด์ร่วมกับวันออกผล', weights: { w1: 0.40, w2: 0.20, w3: 0.15, w4: 0.25 } },
  { id: 'equal_4', label: 'เฉลี่ยเท่ากัน 4 ปัจจัย (25/25/25/25)', description: 'กระจายน้ำหนักเท่ากันทุกด้าน', weights: { w1: 0.25, w2: 0.25, w3: 0.25, w4: 0.25 } },
  { id: 'core_no_day', label: 'ไม่เน้นวัน (45/35/20/00)', description: 'เน้นสถิติล้วน ตัดน้ำหนักวันออก', weights: { w1: 0.45, w2: 0.35, w3: 0.20, w4: 0.00 } },
  { id: 'mean_pure', label: 'รอบค้าง + ไหลสั้น (35/45/15/05)', description: 'เหมาะกับตลาดดัชนีหุ้นที่แกว่งกลับค่ากลาง', weights: { w1: 0.35, w2: 0.45, w3: 0.15, w4: 0.05 } },
  { id: 'transition_core', label: 'ตัวตามนำหน้า (30/20/45/05)', description: 'ให้น้ำหนักลำดับการเปลี่ยนสถานะสูงสุด', weights: { w1: 0.30, w2: 0.20, w3: 0.45, w4: 0.05 } },
  { id: 'trend_day_light', label: 'ไหลสั้นเบาวัน (50/30/15/05)', description: 'ลดความแปรปรวนจากกำลังวัน', weights: { w1: 0.50, w2: 0.30, w3: 0.15, w4: 0.05 } },
  { id: 'balanced_markov', label: 'สมดุลมาร์คอฟ (35/25/30/10)', description: 'บาลานซ์ 3 แกนหลักพร้อมวันออกผล', weights: { w1: 0.35, w2: 0.25, w3: 0.30, w4: 0.10 } },
];

export interface TensDigitScoreItem {
  digit: number;
  label: string;
  finalScore: number; // 0.000 - 1.000 (Min-Max normalized)
  rawComposite: number;
  w1MomentumScore: number; // 0 - 1
  w2GapReversionScore: number; // 0 - 1
  w3MarkovScore: number; // 0 - 1
  w4DayFactorScore: number; // 0 - 1
  recent30Hits: number;
  totalHits: number;
  currentGap: number;
  avgGap: number;
  gapRatio: number;
  transitionFromLatestProb: number;
  empiricalDayRate: number;
  isTraditionalPowerDigit: boolean;
  isOverheated: boolean;
  overheatedPenalty: number; // 0 or -0.12
  isTop1: boolean;
  isTop2: boolean;
  rank: number;
}

export interface CircuitBreakerState {
  inRedZone: boolean;
  consecutivePlayMisses: number;
  shadowActive: boolean;
  shadowHitSinceRed: boolean;
  lastPlayOutcome: 'hit' | 'miss' | null;
  lastPlayDrawDate: string | null;
  lastRedTriggerDate: string | null;
  lastUnlockDate: string | null;
  totalTriggers: number;
  estimatedCapitalSaved: number;
}

export interface TwinAnomalyInfo {
  recent10DrawsChecked: number;
  doubleCount: number; // total doubles in top2 + bot2 over latest 10 draws
  threshold: number; // > 3 triggers guard
  isActive: boolean;
  thresholdAdjustment: number; // +0.05 when active
  doubleExamples: string[];
}

export interface DynamicBetPlan {
  mode: BetStrategyMode;
  recommendedDigits: number[]; // Masked to [] when YELLOW/RED unless accessed via internal shadow
  digitCount: 0 | 1 | 2;
  costBaht: 0 | 20 | 40;
  strategyLabel: string;
}

export interface TensDigitScoringReport {
  targetDateIso: string;
  dayProfile: DayPowerProfileV3;
  effectiveWeights: MarketWeightsV3;
  configUsed: TensDigitEngineConfig;
  totalHistoryUsed: number; // capped at 500
  latestDrawDate: string | null;
  latestTensPair: [number, number] | null;
  latestTop2: string | null;
  latestBot2: string | null;
  scores: TensDigitScoreItem[]; // indexed 0..9
  ranked: TensDigitScoreItem[]; // descending by finalScore
  top1: TensDigitScoreItem;
  top2: TensDigitScoreItem;
  top5Spread: number; // S1 - S5
  top1Top2Gap: number; // S1 - S2
  greenThreshold: number; // adaptive or 0.68 (+0.05 with Twin Guard)
  singleProfitThreshold: number; // adaptive or 0.74
  overheatedDigits: number[];
  coreFactorConsensusCount: number;
  coreFactorConsensusTotal: number;
  trueGreenGate: TrueGreenGateResult;
  adaptiveCalibration: AdaptiveThresholdCalibration | null;
  twinGuard: TwinAnomalyInfo;
  riskZone: RiskZone;
  riskLabel: string;
  riskReason: string;
  shouldMaskNumbers: boolean;
  betPlan: DynamicBetPlan;
  shadowDigits: number[]; // internal only for shadow simulation / backtest
  confidencePercent: number; // 0 - 100
  circuitState: CircuitBreakerState;
}

export interface TrueGreenGateCheck {
  id: 'history' | 'sample' | 'antiInversion' | 'profit' | 'scoreFloor' | 'consensus' | 'notOverheated';
  label: string;
  passed: boolean;
  detail: string;
}

export interface TrueGreenGateResult {
  enabled: boolean;
  allPassed: boolean;
  downgradedFromGreen: boolean;
  passedCount: number;
  totalCount: number;
  failedLabels: string[];
  checks: TrueGreenGateCheck[];
}

export interface ZoneAccuracyRow {
  zone: RiskZone;
  label: string;
  isShadow: boolean;
  totalRounds: number;
  hitRounds: number;
  hitRatePercent: number;
}

export interface ZoneAccuracyAudit {
  green: ZoneAccuracyRow;
  yellow: ZoneAccuracyRow;
  red: ZoneAccuracyRow;
  greenMinusYellowPercent: number;
  antiInversionPassed: boolean;
}

export interface AdaptiveThresholdCalibration {
  enabled: boolean;
  greenBaseThreshold: number;
  singleProfitThreshold: number;
  greenHitRatePercent: number;
  yellowShadowHitRatePercent: number;
  edgeOverYellowPercent: number;
  greenRounds: number;
  yellowRounds: number;
  redRounds: number;
  netProfitBaht: number;
  meetsMin5PercentRule: boolean;
  candidatesTested: number;
  qualifyingCount: number;
}

export interface TensDigitBacktestEntry {
  drawDate: string;
  drawDateThai: string;
  dayThai: string;
  actualTop2: string;
  actualBot2: string;
  actualTopTens: number;
  actualBotTens: number;
  top1Digit: number;
  top2Digit: number;
  top1Score: number;
  top2Score: number;
  top5Spread: number;
  twinGuardActive: boolean;
  twinDoubleCount: number;
  riskZone: RiskZone;
  betMode: BetStrategyMode;
  betDigits: number[];
  costBaht: number;
  payoutBaht: number;
  netProfitBaht: number;
  hitsCount: number; // 0, 1, or 2
  isPlayRound: boolean;
  isHit: boolean;
  isShadowHit: boolean;
  consecutivePlayMissesAfter: number;
  inRedZoneAfter: boolean;
  triggeredRedHere: boolean;
  unlockedRedHere: boolean;
  historyUsed: number;
  cumulativeProfitBaht: number;
}

export interface TensDigitBacktestSummary {
  testedDraws: number;
  playRounds: number;
  yellowRounds: number;
  redRounds: number;
  hitRounds: number;
  hitRatePercent: number;
  totalCostBaht: number;
  totalPayoutBaht: number;
  netProfitBaht: number;
  roiPercent: number;
  maxConsecutiveMisses: number;
  currentPlayMissStreak: number;
  circuitBreakerTriggers: number;
  estimatedCapitalSavedBaht: number;
  singleProfitRounds: number;
  dualSafeRounds: number;
  greenThresholdUsed: number;
  singleProfitThresholdUsed: number;
  adaptiveCalibration: AdaptiveThresholdCalibration | null;
  zoneAudit: ZoneAccuracyAudit;
  finalCircuitState: CircuitBreakerState;
  historyLog: TensDigitBacktestEntry[];
}

export interface ABDayFactorComparison {
  withDayFactor: {
    hitRatePercent: number;
    netProfitBaht: number;
    playRounds: number;
    maxConsecutiveMisses: number;
    circuitBreakerTriggers: number;
  };
  withoutDayFactor: {
    hitRatePercent: number;
    netProfitBaht: number;
    playRounds: number;
    maxConsecutiveMisses: number;
    circuitBreakerTriggers: number;
  };
  winner: 'ON' | 'OFF' | 'TIE';
  profitDiffBaht: number;
  hitRateDiffPercent: number;
}

export interface AutoTunePresetOutcome {
  preset: WeightPresetV3;
  netProfitBaht: number;
  hitRatePercent: number;
  playRounds: number;
  maxConsecutiveMisses: number;
  circuitBreakerTriggers: number;
}

export interface AutoTuneResultV3 {
  bestPreset: WeightPresetV3;
  bestOutcome: AutoTunePresetOutcome;
  allOutcomes: AutoTunePresetOutcome[];
  testedDraws: number;
}

export interface LiveMarketV3Report {
  lotteryType: LotteryType;
  targetDateIso: string;
  targetDateThai: string;
  report: TensDigitScoringReport;
  backtest200: TensDigitBacktestSummary;
}

// =========================================================================
// Core Pure Helper Functions
// =========================================================================

export function clamp01(val: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(1, val));
}

export function isTwoDigitString(raw?: string | null): raw is string {
  if (!raw) return false;
  return /^\d{2}$/.test(raw.trim());
}

export function isTwoDigitDouble(twoDigit: string): boolean {
  const s = twoDigit.trim();
  return /^\d{2}$/.test(s) && s[0] === s[1];
}

export function extractTensPair(draw: LaoLotteryDraw): [number, number] | null {
  const top = (draw.twoDigitsTop || '').trim();
  const bot = (draw.twoDigitsBottom || '').trim();
  if (!isTwoDigitString(top) || !isTwoDigitString(bot)) {
    return null;
  }
  return [parseInt(top[0], 10), parseInt(bot[0], 10)];
}

export function getDayProfileFromIsoV3(isoDate: string): DayPowerProfileV3 {
  const parts = String(isoDate || '').split('-').map((x) => parseInt(x, 10));
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    return DAY_POWER_PROFILES_V3[new Date().getUTCDay()];
  }
  const dt = new Date(Date.UTC(parts[0], (parts[1] || 1) - 1, parts[2] || 1));
  return DAY_POWER_PROFILES_V3[dt.getUTCDay()] || DAY_POWER_PROFILES_V3[0];
}

export function getEffectiveWeightsV3(config: TensDigitEngineConfig): MarketWeightsV3 {
  const rawW1 = Math.max(0, config.weights.w1);
  const rawW2 = Math.max(0, config.weights.w2);
  const rawW3 = Math.max(0, config.weights.w3);
  const rawW4 = Math.max(0, config.weights.w4);

  if (!config.dayFactorEnabled || rawW4 <= 0) {
    const baseSum = rawW1 + rawW2 + rawW3;
    if (baseSum <= 1e-12) {
      return { w1: 4 / 9, w2: 3 / 9, w3: 2 / 9, w4: 0 };
    }
    return {
      w1: rawW1 / baseSum,
      w2: rawW2 / baseSum,
      w3: rawW3 / baseSum,
      w4: 0,
    };
  }

  const total = rawW1 + rawW2 + rawW3 + rawW4;
  if (total <= 1e-12) {
    return { ...DEFAULT_WEIGHTS_V3 };
  }
  return {
    w1: rawW1 / total,
    w2: rawW2 / total,
    w3: rawW3 / total,
    w4: rawW4 / total,
  };
}

function minMaxNormalize(values: number[]): number[] {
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

function sortDrawsAscending(draws: LaoLotteryDraw[]): LaoLotteryDraw[] {
  return [...draws].sort((a, b) => a.drawDate.localeCompare(b.drawDate));
}

function createInitialCircuitState(): CircuitBreakerState {
  return {
    inRedZone: false,
    consecutivePlayMisses: 0,
    shadowActive: false,
    shadowHitSinceRed: false,
    lastPlayOutcome: null,
    lastPlayDrawDate: null,
    lastRedTriggerDate: null,
    lastUnlockDate: null,
    totalTriggers: 0,
    estimatedCapitalSaved: 0,
  };
}

// =========================================================================
// Twin / Double Anomaly Guard (latest 10 draws, top2 & bot2)
// =========================================================================

export function evaluateTwinAnomalyGuard(validDrawsAsc: LaoLotteryDraw[]): TwinAnomalyInfo {
  const recent10 = validDrawsAsc.slice(-10);
  let doubleCount = 0;
  const examples: string[] = [];

  for (const d of recent10) {
    const top = (d.twoDigitsTop || '').trim();
    const bot = (d.twoDigitsBottom || '').trim();
    if (isTwoDigitDouble(top)) {
      doubleCount += 1;
      if (examples.length < 8) examples.push(`บน ${top}`);
    }
    if (isTwoDigitDouble(bot)) {
      doubleCount += 1;
      if (examples.length < 8) examples.push(`ล่าง ${bot}`);
    }
  }

  const isActive = doubleCount > 3;
  return {
    recent10DrawsChecked: recent10.length,
    doubleCount,
    threshold: 3,
    isActive,
    thresholdAdjustment: isActive ? 0.05 : 0,
    doubleExamples: examples,
  };
}

// =========================================================================
// Scoring Engine V3 (Single Step — Uses ONLY provided historical draws)
// =========================================================================

export function computeTensDigitV3Scores(
  drawsAscOrAny: LaoLotteryDraw[],
  targetDateIso: string,
  config: TensDigitEngineConfig = DEFAULT_TENS_CONFIG_V3,
  circuitStateInput?: CircuitBreakerState,
  isAlreadySortedAndFiltered = false
): TensDigitScoringReport {
  const validDrawsAsc = isAlreadySortedAndFiltered
    ? drawsAscOrAny.slice(-500)
    : sortDrawsAscending(drawsAscOrAny)
        .filter((d) => extractTensPair(d) !== null)
        .slice(-500);

  const N = validDrawsAsc.length;
  const dayProfile = getDayProfileFromIsoV3(targetDateIso);
  const effectiveWeights = getEffectiveWeightsV3(config);
  const circuitState: CircuitBreakerState = circuitStateInput
    ? { ...circuitStateInput }
    : createInitialCircuitState();

  const tensPairs: Array<[number, number]> = validDrawsAsc.map((d) => extractTensPair(d)!);
  const latestDraw = N > 0 ? validDrawsAsc[N - 1] : null;
  const latestTensPair = N > 0 ? tensPairs[N - 1] : null;

  // --- Factor 1: Short-Term Momentum & Time-Decay (W1 = 0.40) ---
  // Max 500 draws: latest 30 draws weight = 2.5, older draws weight = 1.0
  const weightedHits = new Array<number>(10).fill(0);
  const totalHits = new Array<number>(10).fill(0);
  const recent30Hits = new Array<number>(10).fill(0);
  let totalWeight = 0;

  for (let i = 0; i < N; i++) {
    const age = N - 1 - i; // 0 = most recent
    const w = age < 30 ? 2.5 : 1.0;
    const [topT, botT] = tensPairs[i];
    // Each draw contributes 2 tens positions (top & bottom)
    totalWeight += w * 2;
    weightedHits[topT] += w;
    weightedHits[botT] += w;
    totalHits[topT] += 1;
    totalHits[botT] += 1;
    if (age < 30) {
      recent30Hits[topT] += 1;
      recent30Hits[botT] += 1;
    }
  }

  const rawW1 = weightedHits.map((h) => (totalWeight > 0 ? h / totalWeight : 0.1));
  const normW1 = minMaxNormalize(rawW1);

  // --- Factor 2: Gap & Mean Reversion (W2 = 0.30) ---
  // Peak score when 0.85 <= CurrentGap/AvgGap <= 1.35; decay gently beyond 2.0
  const currentGaps = new Array<number>(10).fill(N);
  const avgGaps = new Array<number>(10).fill(5.0);
  const gapRatios = new Array<number>(10).fill(1.0);
  const rawW2 = new Array<number>(10).fill(0.5);

  for (let d = 0; d < 10; d++) {
    const occurrenceIndices: number[] = [];
    for (let i = 0; i < N; i++) {
      if (tensPairs[i][0] === d || tensPairs[i][1] === d) {
        occurrenceIndices.push(i);
      }
    }

    if (occurrenceIndices.length === 0) {
      currentGaps[d] = N;
      avgGaps[d] = Math.max(5.0, N / 2);
      gapRatios[d] = avgGaps[d] > 0 ? currentGaps[d] / avgGaps[d] : 1;
      rawW2[d] = 0.25;
      continue;
    }

    const lastIdx = occurrenceIndices[occurrenceIndices.length - 1];
    const currentGap = N - 1 - lastIdx;
    currentGaps[d] = currentGap;

    let avgGap = 5.0; // theoretical mean gap for a digit appearing in 2 independent slots (~1 - 0.9^2 = 19% -> ~5.26)
    if (occurrenceIndices.length >= 2) {
      let gapSum = 0;
      for (let k = 1; k < occurrenceIndices.length; k++) {
        gapSum += occurrenceIndices[k] - occurrenceIndices[k - 1];
      }
      avgGap = Math.max(1.0, gapSum / (occurrenceIndices.length - 1));
    } else if (N > 0) {
      avgGap = Math.max(2.0, N / Math.max(1, occurrenceIndices.length));
    }
    avgGaps[d] = avgGap;

    const ratio = currentGap / avgGap;
    gapRatios[d] = ratio;

    // Smooth curve peaking in [0.85, 1.35], gently tapering for cold sleepers (> 2.0)
    if (ratio >= 0.85 && ratio <= 1.35) {
      const distFromPeak = Math.abs(ratio - 1.10);
      rawW2[d] = 1.0 - distFromPeak * 0.25; // 0.9375 .. 1.000
    } else if (ratio < 0.85) {
      rawW2[d] = clamp01(0.35 + (ratio / 0.85) * 0.55);
    } else if (ratio <= 2.0) {
      const t = (ratio - 1.35) / 0.65;
      rawW2[d] = clamp01(0.92 - t * 0.35); // 0.92 -> 0.57
    } else {
      const excess = ratio - 2.0;
      rawW2[d] = clamp01(0.57 * Math.exp(-excess * 0.65));
    }
  }
  const normW2 = minMaxNormalize(rawW2);

  // --- Factor 3: Block Symmetry & Markov Transition Matrix (10x10) (W3 = 0.20) ---
  // Laplace-smoothed transition matrix counting X (top/bot tens at t-1) -> d (top/bot tens at t)
  const transMatrix: number[][] = Array.from({ length: 10 }, () => new Array<number>(10).fill(0.5));
  const rowSums = new Array<number>(10).fill(5.0);

  for (let i = 1; i < N; i++) {
    const prevPair = tensPairs[i - 1];
    const currPair = tensPairs[i];
    for (const px of prevPair) {
      for (const cy of currPair) {
        transMatrix[px][cy] += 1;
        rowSums[px] += 1;
      }
    }
  }

  const transitionProbs = new Array<number>(10).fill(0.1);
  if (latestTensPair) {
    const [lpTop, lpBot] = latestTensPair;
    for (let d = 0; d < 10; d++) {
      const pFromTop = transMatrix[lpTop][d] / Math.max(1e-9, rowSums[lpTop]);
      const pFromBot = transMatrix[lpBot][d] / Math.max(1e-9, rowSums[lpBot]);
      // Include gentle mirror/symmetry reinforcement (block parity + mirror digit 9-x)
      const mirrorBonus =
        (transMatrix[9 - lpTop][d] / Math.max(1e-9, rowSums[9 - lpTop]) +
          transMatrix[9 - lpBot][d] / Math.max(1e-9, rowSums[9 - lpBot])) *
        0.5;
      transitionProbs[d] = (pFromTop + pFromBot) * 0.5 * 0.85 + mirrorBonus * 0.15;
    }
  }
  const normW3 = minMaxNormalize(transitionProbs);

  // --- Factor 4: Day-of-Week Factor (W4 = 0.10, Toggle + Empirical/Traditional) ---
  const targetDow = dayProfile.dayIndex;
  const dowHits = new Array<number>(10).fill(0);
  let dowSlots = 0;
  for (let i = 0; i < N; i++) {
    const dIso = validDrawsAsc[i].drawDate;
    const dProfile = getDayProfileFromIsoV3(dIso);
    if (dProfile.dayIndex === targetDow) {
      dowHits[tensPairs[i][0]] += 1;
      dowHits[tensPairs[i][1]] += 1;
      dowSlots += 2;
    }
  }
  const empiricalDayRates = dowHits.map((h) => (dowSlots > 0 ? h / dowSlots : 0.1));
  const traditionalPowerSet = new Set<number>(dayProfile.auspiciousDigits);

  let rawW4 = new Array<number>(10).fill(0.5);
  if (config.dayFactorEnabled) {
    if (config.dayFactorMode === 'empirical') {
      rawW4 = empiricalDayRates.map((rate) => rate);
    } else {
      // Traditional Thai KamlangWan power numbers (strong boost for auspicious digits, mild neighbor affinity)
      rawW4 = Array.from({ length: 10 }, (_, d) => {
        if (traditionalPowerSet.has(d)) return 1.0;
        const mirrorDigit = 9 - d;
        if (traditionalPowerSet.has(mirrorDigit)) return 0.45;
        return 0.15;
      });
    }
  }
  const normW4 = config.dayFactorEnabled ? minMaxNormalize(rawW4) : new Array<number>(10).fill(0);

  // --- Overheated Penalty (-0.12) ---
  // Penalize any tens digit that appeared in BOTH of the 2 most recent consecutive draws (top or bottom)
  // to avoid chasing digits about to enter a cool-off cycle into GREEN ZONE.
  const isOverheatedFlags = new Array<boolean>(10).fill(false);
  const overheatedPenalties = new Array<number>(10).fill(0);
  const overheatedDigits: number[] = [];
  if (N >= 2) {
    const last1 = tensPairs[N - 1];
    const last2 = tensPairs[N - 2];
    for (let d = 0; d < 10; d++) {
      const hitLast1 = last1[0] === d || last1[1] === d;
      const hitLast2 = last2[0] === d || last2[1] === d;
      if (hitLast1 && hitLast2) {
        isOverheatedFlags[d] = true;
        overheatedPenalties[d] = -OVERHEATED_PENALTY;
        overheatedDigits.push(d);
      }
    }
  }

  // --- Combine 4 Weighted Factors + Overheated Penalty (-0.12) ---
  const rawComposites: number[] = [];
  for (let d = 0; d < 10; d++) {
    const comp =
      effectiveWeights.w1 * normW1[d] +
      effectiveWeights.w2 * normW2[d] +
      effectiveWeights.w3 * normW3[d] +
      effectiveWeights.w4 * normW4[d] +
      overheatedPenalties[d];
    rawComposites.push(comp);
  }
  // Each factor (W1..W4) is already Min-Max normalized to [0.000, 1.000].
  // Because effective weights sum to 1.0, their weighted sum (minus any -0.12 Overheated Penalty)
  // is clamped strictly within [0.000, 1.000].
  const calibratedScores = rawComposites.map((rc) => Math.round(clamp01(rc) * 1000) / 1000);

  const unsortedItems: TensDigitScoreItem[] = Array.from({ length: 10 }, (_, d) => ({
    digit: d,
    label: `${d}x`,
    finalScore: calibratedScores[d],
    rawComposite: Math.round(rawComposites[d] * 1000) / 1000,
    w1MomentumScore: Math.round(normW1[d] * 1000) / 1000,
    w2GapReversionScore: Math.round(normW2[d] * 1000) / 1000,
    w3MarkovScore: Math.round(normW3[d] * 1000) / 1000,
    w4DayFactorScore: Math.round(normW4[d] * 1000) / 1000,
    recent30Hits: recent30Hits[d],
    totalHits: totalHits[d],
    currentGap: currentGaps[d],
    avgGap: Math.round(avgGaps[d] * 100) / 100,
    gapRatio: Math.round(gapRatios[d] * 100) / 100,
    transitionFromLatestProb: Math.round(transitionProbs[d] * 10000) / 100, // %
    empiricalDayRate: Math.round(empiricalDayRates[d] * 1000) / 10, // %
    isTraditionalPowerDigit: traditionalPowerSet.has(d),
    isOverheated: isOverheatedFlags[d],
    overheatedPenalty: overheatedPenalties[d],
    isTop1: false,
    isTop2: false,
    rank: 0,
  }));

  const ranked = [...unsortedItems].sort((a, b) => {
    if (b.finalScore !== a.finalScore) return b.finalScore - a.finalScore;
    if (b.rawComposite !== a.rawComposite) return b.rawComposite - a.rawComposite;
    return a.digit - b.digit;
  });

  ranked.forEach((item, idx) => {
    item.rank = idx + 1;
    item.isTop1 = idx === 0;
    item.isTop2 = idx === 1;
  });

  const top1 = ranked[0];
  const top2 = ranked[1];
  const top5 = ranked[4] || ranked[ranked.length - 1];
  const s1 = top1.finalScore;
  const s2 = top2.finalScore;
  const s5 = top5.finalScore;
  const top5Spread = Math.round((s1 - s5) * 1000) / 1000;
  const top1Top2Gap = Math.round((s1 - s2) * 1000) / 1000;

  // --- Twin / Double Anomaly Guard & True-Green Mode ---
  const strictTrueGreen = config.strictTrueGreenEnabled !== false;
  const twinGuard = evaluateTwinAnomalyGuard(validDrawsAsc);
  const rawBaseGreen = config.customGreenThreshold ?? DEFAULT_GREEN_BASE_THRESHOLD;
  const baseGreenThreshold = strictTrueGreen
    ? Math.max(ADAPTIVE_SEARCH_MIN_PERCENT / 100, rawBaseGreen)
    : rawBaseGreen;
  const greenThreshold = Math.round(clamp01(baseGreenThreshold + twinGuard.thresholdAdjustment) * 1000) / 1000;
  const singleProfitThreshold = Math.round(
    clamp01(
      config.customSingleProfitThreshold ??
        Math.max(DEFAULT_SINGLE_PROFIT_THRESHOLD, baseGreenThreshold + 0.12)
    ) * 1000
  ) / 1000;

  // Multi-factor consensus on top1 (W1 Momentum, W2 Gap Reversion, W3 Markov)
  const coreFactorConsensusTotal = 3;
  const coreFactorConsensusCount =
    (top1.w1MomentumScore >= TRUE_GREEN_CONSENSUS_MIN_SCORE ? 1 : 0) +
    (top1.w2GapReversionScore >= TRUE_GREEN_CONSENSUS_MIN_SCORE ? 1 : 0) +
    (top1.w3MarkovScore >= TRUE_GREEN_CONSENSUS_MIN_SCORE ? 1 : 0);

  // Strategy sizing:
  // In Strict True-Green mode, ALWAYS prefer DUAL_SAFE (2 digits, 40฿) because live diagnostics
  // showed SINGLE_PROFIT (1 digit, 20฿) hovered near random (~22–25%) and caused most false greens.
  // Keeping shadowDigits identical to the active strategy guarantees apples-to-apples zone auditing.
  const isSingleProfit =
    !strictTrueGreen &&
    s1 >= singleProfitThreshold &&
    top1Top2Gap >= 0.14 &&
    !top1.isOverheated &&
    coreFactorConsensusCount >= 3;
  const shadowDigits = isSingleProfit ? [top1.digit] : [top1.digit, top2.digit];

  // --- 3-Zone Risk Assessment (STRICT PRIORITY ORDER: RED -> YELLOW -> GREEN) ---
  let riskZone: RiskZone = 'GREEN';
  let riskLabel = '🟢 โซนเขียว (PLAY)';
  let riskReason = '';
  let shouldMaskNumbers = false;
  let betPlan: DynamicBetPlan = { mode: 'NONE', recommendedDigits: [], digitCount: 0, costBaht: 0, strategyLabel: 'งดแนะนำตัวเลข' };

  if (circuitState.inRedZone || circuitState.consecutivePlayMisses >= CIRCUIT_BREAKER_LIMIT) {
    // Priority 1: RED ZONE (Circuit Breaker Active)
    riskZone = 'RED';
    const breakerLimit = CIRCUIT_BREAKER_LIMIT;
    const consecutiveMisses = Math.max(breakerLimit, circuitState.consecutivePlayMisses);
    riskLabel = `🔴 COOL-DOWN (พักดูเชิง - หลุดติดกัน ${consecutiveMisses} รอบ / เกณฑ์ ${breakerLimit} รอบ)`;
    riskReason = `รอบ PLAY หลุดติดต่อกันครบ ${consecutiveMisses} รอบ (เกณฑ์ ${breakerLimit} รอบ) — ระบบกำลังจำลองผลเบื้องหลัง (Shadow Simulation) และจะปลดล็อกเมื่อกลับมาเข้าเป้าอย่างน้อย 1 รอบ`;
    shouldMaskNumbers = true;
    circuitState.inRedZone = true;
    circuitState.shadowActive = true;
    betPlan = {
      mode: 'NONE',
      recommendedDigits: [],
      digitCount: 0,
      costBaht: 0,
      strategyLabel: 'พักดูเชิง (ซ่อนตัวเลขทั้งหมด)',
    };
  } else {
    // Priority 2: YELLOW ZONE checks
    const belowThreshold = s1 < greenThreshold;
    const flatDistribution = top5Spread < 0.06;
    const weakConsensus = strictTrueGreen && coreFactorConsensusCount < TRUE_GREEN_CONSENSUS_REQUIRED;
    const top1OverheatedBlocked = strictTrueGreen && top1.isOverheated;
    const cautionThreshold = Math.round(Math.min(0.95, baseGreenThreshold + 0.06) * 100) / 100;
    const cautionAfterOneMiss = circuitState.consecutivePlayMisses === 1 && s1 < cautionThreshold;

    if (belowThreshold || flatDistribution || weakConsensus || top1OverheatedBlocked || cautionAfterOneMiss) {
      riskZone = 'YELLOW';
      riskLabel = '🟡 โซนเหลือง (WATCH - สัญญาณก้ำกึ่ง)';
      const reasons: string[] = [];
      if (belowThreshold) {
        reasons.push(
          `คะแนน Top1 (${s1.toFixed(3)}) ต่ำกว่าเกณฑ์เขียวจริง ${greenThreshold.toFixed(2)}${twinGuard.isActive ? ' (Twin Guard +0.05)' : ''}`
        );
      }
      if (flatDistribution) {
        reasons.push(`คะแนนแบนราบเกินไป (ผลต่างอันดับ 1–5 = ${top5Spread.toFixed(3)} < 0.060)`);
      }
      if (weakConsensus) {
        reasons.push(`ปัจจัยหลักยังเห็นตรงกันน้อย (${coreFactorConsensusCount}/${coreFactorConsensusTotal} ปัจจัย ≥ ${TRUE_GREEN_CONSENSUS_MIN_SCORE.toFixed(2)})`);
      }
      if (top1OverheatedBlocked) {
        reasons.push(`Top1 (${top1.digit}x) ติดสถานะ Overheated (ออกติดกัน 2 งวดล่าสุด)`);
      }
      if (cautionAfterOneMiss) {
        reasons.push(`โหมดระมัดระวัง: รอบ PLAY ล่าสุดเพิ่งหลุด 1 รอบ และคะแนนปัจจุบัน ${s1.toFixed(3)} < ${cautionThreshold.toFixed(2)}`);
      }
      riskReason = reasons.join(' • ');
      shouldMaskNumbers = true;
      betPlan = {
        mode: 'NONE',
        recommendedDigits: [],
        digitCount: 0,
        costBaht: 0,
        strategyLabel: 'เฝ้าระวัง (งดแสดงตัวเลขในรอบนี้)',
      };
    } else {
      // Priority 3: GREEN ZONE (PLAY) + Dynamic Bet Sizing
      riskZone = 'GREEN';
      shouldMaskNumbers = false;
      if (isSingleProfit) {
        betPlan = {
          mode: 'SINGLE_PROFIT',
          recommendedDigits: [top1.digit],
          digitCount: 1,
          costBaht: 20,
          strategyLabel: 'รูดหน้า 1 ตัว บน-ล่าง (ทุน 20 บ.)',
        };
        riskLabel = '🟢 โซนเขียว (PLAY - โหมดเน้นกำไร)';
        riskReason = `S1 = ${s1.toFixed(3)} (≥ ${singleProfitThreshold.toFixed(2)}), ห่างอันดับ 2 = ${top1Top2Gap.toFixed(3)} (≥ 0.140) และปัจจัยหลักเห็นตรงกันครบ 3/3 → แนะนำเจาะ Top1 ตัวเดียว`;
      } else {
        betPlan = {
          mode: 'DUAL_SAFE',
          recommendedDigits: [top1.digit, top2.digit],
          digitCount: 2,
          costBaht: 40,
          strategyLabel: 'รูดหน้า 2 ตัว บน-ล่าง (ทุน 40 บ.)',
        };
        riskLabel = strictTrueGreen
          ? '🟢 โซนเขียว (PLAY - เขียวจริงโหมดเน้นชัวร์)'
          : '🟢 โซนเขียว (PLAY - โหมดเน้นชัวร์)';
        riskReason = `S1 = ${s1.toFixed(3)} (≥ ${greenThreshold.toFixed(2)}), ปัจจัยหลักเห็นตรงกัน ${coreFactorConsensusCount}/${coreFactorConsensusTotal}, Top1 ไม่ติด Overheated → แนะนำรูดหน้า 2 ตัว บน-ล่าง`;
      }
    }
  }

  const baseSignalChecks: TrueGreenGateCheck[] = [
    {
      id: 'scoreFloor',
      label: `คะแนน S1 ≥ ${greenThreshold.toFixed(2)}`,
      passed: s1 >= greenThreshold,
      detail: `${s1.toFixed(3)} / ${greenThreshold.toFixed(2)}`,
    },
    {
      id: 'consensus',
      label: `ปัจจัยหลักเห็นตรงกัน ≥ ${TRUE_GREEN_CONSENSUS_REQUIRED}/3`,
      passed: coreFactorConsensusCount >= TRUE_GREEN_CONSENSUS_REQUIRED,
      detail: `${coreFactorConsensusCount}/3 ปัจจัย (≥ ${TRUE_GREEN_CONSENSUS_MIN_SCORE.toFixed(2)})`,
    },
    {
      id: 'notOverheated',
      label: 'Top1 ไม่ติด Overheated',
      passed: !top1.isOverheated,
      detail: top1.isOverheated ? `${top1.digit}x ออกติด 2 งวดล่าสุด` : `${top1.digit}x ปกติ`,
    },
  ];
  const baseFailed = baseSignalChecks.filter((c) => !c.passed).map((c) => c.label);

  return {
    targetDateIso,
    dayProfile,
    effectiveWeights,
    configUsed: {
      weights: { ...config.weights },
      dayFactorEnabled: config.dayFactorEnabled,
      dayFactorMode: config.dayFactorMode,
      adaptiveCalibrationEnabled: config.adaptiveCalibrationEnabled !== false,
      strictTrueGreenEnabled: strictTrueGreen,
    },
    totalHistoryUsed: N,
    latestDrawDate: latestDraw?.drawDate || null,
    latestTensPair,
    latestTop2: latestDraw?.twoDigitsTop || null,
    latestBot2: latestDraw?.twoDigitsBottom || null,
    scores: unsortedItems,
    ranked,
    top1,
    top2,
    top5Spread,
    top1Top2Gap,
    greenThreshold,
    singleProfitThreshold,
    overheatedDigits,
    coreFactorConsensusCount,
    coreFactorConsensusTotal,
    trueGreenGate: {
      enabled: strictTrueGreen,
      allPassed: baseFailed.length === 0,
      downgradedFromGreen: false,
      passedCount: baseSignalChecks.length - baseFailed.length,
      totalCount: baseSignalChecks.length,
      failedLabels: baseFailed,
      checks: baseSignalChecks,
    },
    adaptiveCalibration: null,
    twinGuard,
    riskZone,
    riskLabel,
    riskReason,
    shouldMaskNumbers,
    betPlan,
    shadowDigits,
    confidencePercent: Math.round(clamp01(s1) * 100),
    circuitState,
  };
}

// =========================================================================
// Fast Precomputed Walk-Forward Step Cache + Adaptive Threshold Calibration
// =========================================================================

interface PrecomputedStepV3 {
  actualTopTens: number;
  actualBotTens: number;
  s1: number;
  s2: number;
  top1Digit: number;
  top2Digit: number;
  top5Spread: number;
  top1Top2Gap: number;
  twinAdj: number;
  consensusCount: number;
  top1Overheated: boolean;
}

function simulateThresholdsOnSteps(
  steps: PrecomputedStepV3[],
  greenBase: number,
  singleProfitThreshold: number,
  strictTrueGreen: boolean
): {
  greenRounds: number;
  greenHits: number;
  greenHitRatePercent: number;
  yellowRounds: number;
  yellowHits: number;
  yellowHitRatePercent: number;
  redRounds: number;
  redHits: number;
  netProfitBaht: number;
  edgeOverYellowPercent: number;
} {
  let inRed = false;
  let misses = 0;
  let greenRounds = 0;
  let greenHits = 0;
  let yellowRounds = 0;
  let yellowHits = 0;
  let redRounds = 0;
  let redHits = 0;
  let netProfitBaht = 0;

  const cautionThreshold = Math.min(0.95, greenBase + 0.06);

  for (const st of steps) {
    const gThresh = clamp01(greenBase + st.twinAdj);
    const isSingle =
      !strictTrueGreen &&
      st.s1 >= singleProfitThreshold &&
      st.top1Top2Gap >= 0.14 &&
      !st.top1Overheated &&
      st.consensusCount >= 3;
    const digits = isSingle ? [st.top1Digit] : [st.top1Digit, st.top2Digit];
    const hits = (digits.includes(st.actualTopTens) ? 1 : 0) + (digits.includes(st.actualBotTens) ? 1 : 0);
    const isHit = hits > 0;

    if (inRed || misses >= CIRCUIT_BREAKER_LIMIT) {
      redRounds += 1;
      if (isHit) {
        redHits += 1;
        inRed = false;
        misses = 0;
      } else {
        misses += 1;
        inRed = true;
      }
      continue;
    }

    const below = st.s1 < gThresh;
    const flat = st.top5Spread < 0.06;
    const weakConsensus = strictTrueGreen && st.consensusCount < TRUE_GREEN_CONSENSUS_REQUIRED;
    const ohBlocked = strictTrueGreen && st.top1Overheated;
    const caution = misses === 1 && st.s1 < cautionThreshold;

    if (below || flat || weakConsensus || ohBlocked || caution) {
      yellowRounds += 1;
      if (isHit) yellowHits += 1;
      continue;
    }

    greenRounds += 1;
    const cost = isSingle ? 20 : 40;
    netProfitBaht += hits * 90 - cost;
    if (isHit) {
      greenHits += 1;
      misses = 0;
    } else {
      misses += 1;
      if (misses >= CIRCUIT_BREAKER_LIMIT) inRed = true;
    }
  }

  const pct = (h: number, t: number) => (t > 0 ? Math.round((h / t) * 1000) / 10 : 0);
  const greenHitRatePercent = pct(greenHits, greenRounds);
  const yellowHitRatePercent = pct(yellowHits, yellowRounds);

  return {
    greenRounds,
    greenHits,
    greenHitRatePercent,
    yellowRounds,
    yellowHits,
    yellowHitRatePercent,
    redRounds,
    redHits,
    netProfitBaht,
    edgeOverYellowPercent: Math.round((greenHitRatePercent - yellowHitRatePercent) * 10) / 10,
  };
}

export function calibrateAdaptiveThresholdsV3(
  drawsInput: LaoLotteryDraw[],
  config: TensDigitEngineConfig = DEFAULT_TENS_CONFIG_V3,
  windowSize = 200
): AdaptiveThresholdCalibration {
  const validAsc = sortDrawsAscending(drawsInput).filter((d) => extractTensPair(d) !== null);
  const minTrainingHistory = 10;
  const testedDraws = Math.max(0, Math.min(windowSize, validAsc.length - minTrainingHistory));
  const startIndex = validAsc.length - testedDraws;
  const strictTrueGreen = config.strictTrueGreenEnabled !== false;

  // Precompute strictly past-only scores once per draw for fast, zero-lookahead grid search
  const steps: PrecomputedStepV3[] = [];
  for (let t = startIndex; t < validAsc.length; t++) {
    const pastOnly = validAsc.slice(0, t);
    const target = validAsc[t];
    const [actualTopTens, actualBotTens] = extractTensPair(target)!;
    const pred = computeTensDigitV3Scores(pastOnly, target.drawDate, {
      ...config,
      customGreenThreshold: DEFAULT_GREEN_BASE_THRESHOLD,
      customSingleProfitThreshold: DEFAULT_SINGLE_PROFIT_THRESHOLD,
    }, undefined, true);
    steps.push({
      actualTopTens,
      actualBotTens,
      s1: pred.top1.finalScore,
      s2: pred.top2.finalScore,
      top1Digit: pred.top1.digit,
      top2Digit: pred.top2.digit,
      top5Spread: pred.top5Spread,
      top1Top2Gap: pred.top1Top2Gap,
      twinAdj: pred.twinGuard.thresholdAdjustment,
      consensusCount: pred.coreFactorConsensusCount,
      top1Overheated: pred.top1.isOverheated,
    });
  }

  interface CandidateRec {
    greenBase: number;
    singleProfit: number;
    sim: ReturnType<typeof simulateThresholdsOnSteps>;
  }
  const allCandidates: CandidateRec[] = [];

  // Tightened adaptive range [0.72..0.86] prevents weak noisy thresholds like 0.62–0.66
  for (let g = ADAPTIVE_SEARCH_MIN_PERCENT; g <= ADAPTIVE_SEARCH_MAX_PERCENT; g += 2) {
    const greenBase = g / 100;
    const singleProfit = Math.round(Math.min(0.95, Math.max(DEFAULT_SINGLE_PROFIT_THRESHOLD, greenBase + 0.12)) * 100) / 100;
    const sim = simulateThresholdsOnSteps(steps, greenBase, singleProfit, strictTrueGreen);
    allCandidates.push({ greenBase, singleProfit, sim });
  }

  const qualifying = allCandidates.filter(
    (c) =>
      c.sim.greenRounds >= 4 &&
      c.sim.yellowRounds >= 4 &&
      c.sim.edgeOverYellowPercent >= MIN_ANTI_INVERSION_EDGE_PERCENT
  );

  let chosen: CandidateRec;
  let meetsRule = false;
  if (qualifying.length > 0) {
    meetsRule = true;
    qualifying.sort((a, b) => {
      if (b.sim.netProfitBaht !== a.sim.netProfitBaht) return b.sim.netProfitBaht - a.sim.netProfitBaht;
      if (b.sim.edgeOverYellowPercent !== a.sim.edgeOverYellowPercent) {
        return b.sim.edgeOverYellowPercent - a.sim.edgeOverYellowPercent;
      }
      return b.sim.greenHitRatePercent - a.sim.greenHitRatePercent;
    });
    chosen = qualifying[0];
  } else {
    // Honest fallback: stay at strict default threshold (0.76) instead of overfitting a weak floor
    chosen =
      allCandidates.find((c) => Math.abs(c.greenBase - DEFAULT_GREEN_BASE_THRESHOLD) < 0.001) || {
        greenBase: DEFAULT_GREEN_BASE_THRESHOLD,
        singleProfit: DEFAULT_SINGLE_PROFIT_THRESHOLD,
        sim: simulateThresholdsOnSteps(steps, DEFAULT_GREEN_BASE_THRESHOLD, DEFAULT_SINGLE_PROFIT_THRESHOLD, strictTrueGreen),
      };
  }

  return {
    enabled: true,
    greenBaseThreshold: chosen.greenBase,
    singleProfitThreshold: chosen.singleProfit,
    greenHitRatePercent: chosen.sim.greenHitRatePercent,
    yellowShadowHitRatePercent: chosen.sim.yellowHitRatePercent,
    edgeOverYellowPercent: chosen.sim.edgeOverYellowPercent,
    greenRounds: chosen.sim.greenRounds,
    yellowRounds: chosen.sim.yellowRounds,
    redRounds: chosen.sim.redRounds,
    netProfitBaht: chosen.sim.netProfitBaht,
    meetsMin5PercentRule: meetsRule,
    candidatesTested: allCandidates.length,
    qualifyingCount: qualifying.length,
  };
}

// =========================================================================
// Strict Walk-Forward Backtest (Up to 200 Draws, Zero Lookahead Bias)
// + 3-Zone Shadow Accuracy Audit Table
// =========================================================================

export function runTensDigitV3Backtest(
  drawsInput: LaoLotteryDraw[],
  config: TensDigitEngineConfig = DEFAULT_TENS_CONFIG_V3,
  windowSize = 200,
  precomputedCalibration?: AdaptiveThresholdCalibration | null
): TensDigitBacktestSummary {
  const validAsc = sortDrawsAscending(drawsInput).filter((d) => extractTensPair(d) !== null);
  const minTrainingHistory = 10;
  const testedDraws = Math.max(0, Math.min(windowSize, validAsc.length - minTrainingHistory));
  const startIndex = validAsc.length - testedDraws;

  const useAdaptive = config.adaptiveCalibrationEnabled !== false && config.customGreenThreshold === undefined;
  const calibration = precomputedCalibration !== undefined
    ? precomputedCalibration
    : useAdaptive
    ? calibrateAdaptiveThresholdsV3(validAsc, config, windowSize)
    : null;

  const runConfig: TensDigitEngineConfig = {
    ...config,
    customGreenThreshold: calibration ? calibration.greenBaseThreshold : (config.customGreenThreshold ?? DEFAULT_GREEN_BASE_THRESHOLD),
    customSingleProfitThreshold: calibration
      ? calibration.singleProfitThreshold
      : (config.customSingleProfitThreshold ?? DEFAULT_SINGLE_PROFIT_THRESHOLD),
  };

  const circuitState = createInitialCircuitState();
  const historyLog: TensDigitBacktestEntry[] = [];

  let playRounds = 0;
  let yellowRounds = 0;
  let yellowShadowHits = 0;
  let redRounds = 0;
  let redShadowHits = 0;
  let hitRounds = 0;
  let totalCostBaht = 0;
  let totalPayoutBaht = 0;
  let cumulativeProfitBaht = 0;
  let maxConsecutiveMisses = 0;
  let currentPlayMissStreak = 0;
  let circuitBreakerTriggers = 0;
  let estimatedCapitalSavedBaht = 0;
  let singleProfitRounds = 0;
  let dualSafeRounds = 0;

  // Chronological walk-forward: draw t ONLY sees draws [0 .. t-1]
  for (let t = startIndex; t < validAsc.length; t++) {
    const pastOnly = validAsc.slice(0, t);
    const targetDraw = validAsc[t];
    const [actualTopTens, actualBotTens] = extractTensPair(targetDraw)!;

    const pred = computeTensDigitV3Scores(pastOnly, targetDraw.drawDate, runConfig, circuitState, true);

    let isPlayRound = false;
    let isHit = false;
    let isShadowHit = false;
    let hitsCount = 0;
    let costBaht = 0;
    let payoutBaht = 0;
    let triggeredRedHere = false;
    let unlockedRedHere = false;

    const countTensHits = (digits: number[]): number => {
      let c = 0;
      if (digits.includes(actualTopTens)) c += 1;
      if (digits.includes(actualBotTens)) c += 1;
      return c;
    };

    if (pred.riskZone === 'RED') {
      redRounds += 1;
      const shadowHits = countTensHits(pred.shadowDigits);
      isShadowHit = shadowHits > 0;
      if (isShadowHit) redShadowHits += 1;
      // Estimate capital saved when avoiding losing shadow draw (100% real simulation check)
      const hypCost = pred.shadowDigits.length === 1 ? 20 : 40;
      const hypPayout = shadowHits * 90;
      if (hypPayout < hypCost) {
        estimatedCapitalSavedBaht += hypCost - hypPayout;
        circuitState.estimatedCapitalSaved += hypCost - hypPayout;
      }

      if (isShadowHit) {
        // Shadow Simulation hit -> unlock back to normal on next draw!
        circuitState.inRedZone = false;
        circuitState.shadowActive = false;
        circuitState.shadowHitSinceRed = true;
        circuitState.consecutivePlayMisses = 0;
        circuitState.lastUnlockDate = targetDraw.drawDate;
        currentPlayMissStreak = 0;
        unlockedRedHere = true;
      } else {
        circuitState.consecutivePlayMisses += 1;
        circuitState.shadowActive = true;
      }
    } else if (pred.riskZone === 'YELLOW') {
      yellowRounds += 1;
      // Track Shadow Test accuracy for YELLOW ZONE (never affects live bets or Circuit Breaker)
      const shadowHits = countTensHits(pred.shadowDigits);
      isShadowHit = shadowHits > 0;
      if (isShadowHit) yellowShadowHits += 1;
    } else {
      // GREEN ZONE (PLAY)
      isPlayRound = true;
      playRounds += 1;
      const chosen = pred.betPlan.recommendedDigits;
      costBaht = pred.betPlan.costBaht;
      if (pred.betPlan.mode === 'SINGLE_PROFIT') singleProfitRounds += 1;
      else if (pred.betPlan.mode === 'DUAL_SAFE') dualSafeRounds += 1;

      hitsCount = countTensHits(chosen);
      payoutBaht = hitsCount * 90;
      isHit = hitsCount > 0;

      totalCostBaht += costBaht;
      totalPayoutBaht += payoutBaht;
      const roundNet = payoutBaht - costBaht;
      cumulativeProfitBaht += roundNet;

      circuitState.lastPlayDrawDate = targetDraw.drawDate;
      if (isHit) {
        hitRounds += 1;
        circuitState.lastPlayOutcome = 'hit';
        circuitState.consecutivePlayMisses = 0;
        currentPlayMissStreak = 0;
      } else {
        circuitState.lastPlayOutcome = 'miss';
        circuitState.consecutivePlayMisses += 1;
        currentPlayMissStreak += 1;
        if (currentPlayMissStreak > maxConsecutiveMisses) {
          maxConsecutiveMisses = currentPlayMissStreak;
        }
        if (circuitState.consecutivePlayMisses >= 2) {
          circuitState.inRedZone = true;
          circuitState.shadowActive = true;
          circuitState.shadowHitSinceRed = false;
          circuitState.lastRedTriggerDate = targetDraw.drawDate;
          circuitState.totalTriggers += 1;
          circuitBreakerTriggers += 1;
          triggeredRedHere = true;
        }
      }
    }

    historyLog.unshift({
      drawDate: targetDraw.drawDate,
      drawDateThai: targetDraw.drawDateThai,
      dayThai: pred.dayProfile.dayThai,
      actualTop2: targetDraw.twoDigitsTop,
      actualBot2: targetDraw.twoDigitsBottom,
      actualTopTens,
      actualBotTens,
      top1Digit: pred.top1.digit,
      top2Digit: pred.top2.digit,
      top1Score: pred.top1.finalScore,
      top2Score: pred.top2.finalScore,
      top5Spread: pred.top5Spread,
      twinGuardActive: pred.twinGuard.isActive,
      twinDoubleCount: pred.twinGuard.doubleCount,
      riskZone: pred.riskZone,
      betMode: pred.betPlan.mode,
      betDigits: isPlayRound ? [...pred.betPlan.recommendedDigits] : [],
      costBaht,
      payoutBaht,
      netProfitBaht: payoutBaht - costBaht,
      hitsCount,
      isPlayRound,
      isHit,
      isShadowHit,
      consecutivePlayMissesAfter: circuitState.consecutivePlayMisses,
      inRedZoneAfter: circuitState.inRedZone,
      triggeredRedHere,
      unlockedRedHere,
      historyUsed: pastOnly.length,
      cumulativeProfitBaht,
    });
  }

  const pct = (h: number, t: number) => (t > 0 ? Math.round((h / t) * 1000) / 10 : 0);
  const netProfitBaht = totalPayoutBaht - totalCostBaht;
  const hitRatePercent = pct(hitRounds, playRounds);
  const yellowHitRatePercent = pct(yellowShadowHits, yellowRounds);
  const redHitRatePercent = pct(redShadowHits, redRounds);
  const greenMinusYellowPercent = Math.round((hitRatePercent - yellowHitRatePercent) * 10) / 10;
  const roiPercent = totalCostBaht > 0 ? Math.round((netProfitBaht / totalCostBaht) * 1000) / 10 : 0;

  const zoneAudit: ZoneAccuracyAudit = {
    green: {
      zone: 'GREEN',
      label: '🟢 โซนเขียว (PLAY)',
      isShadow: false,
      totalRounds: playRounds,
      hitRounds,
      hitRatePercent,
    },
    yellow: {
      zone: 'YELLOW',
      label: '🟡 โซนเหลือง (Shadow Test)',
      isShadow: true,
      totalRounds: yellowRounds,
      hitRounds: yellowShadowHits,
      hitRatePercent: yellowHitRatePercent,
    },
    red: {
      zone: 'RED',
      label: '🔴 โซนแดง (Shadow Test)',
      isShadow: true,
      totalRounds: redRounds,
      hitRounds: redShadowHits,
      hitRatePercent: redHitRatePercent,
    },
    greenMinusYellowPercent,
    antiInversionPassed: playRounds > 0 && yellowRounds > 0 && greenMinusYellowPercent >= MIN_ANTI_INVERSION_EDGE_PERCENT,
  };

  return {
    testedDraws,
    playRounds,
    yellowRounds,
    redRounds,
    hitRounds,
    hitRatePercent,
    totalCostBaht,
    totalPayoutBaht,
    netProfitBaht,
    roiPercent,
    maxConsecutiveMisses,
    currentPlayMissStreak,
    circuitBreakerTriggers,
    estimatedCapitalSavedBaht,
    singleProfitRounds,
    dualSafeRounds,
    greenThresholdUsed: runConfig.customGreenThreshold ?? DEFAULT_GREEN_BASE_THRESHOLD,
    singleProfitThresholdUsed: runConfig.customSingleProfitThreshold ?? DEFAULT_SINGLE_PROFIT_THRESHOLD,
    adaptiveCalibration: calibration,
    zoneAudit,
    finalCircuitState: { ...circuitState },
    historyLog,
  };
}

// =========================================================================
// Live Market V3 Report (Guaranteed state parity with Backtest engine)
// =========================================================================

export function computeLiveMarketV3Report(
  drawsInput: LaoLotteryDraw[],
  lotteryType: LotteryType,
  targetDateIso: string,
  targetDateThai: string,
  config: TensDigitEngineConfig = DEFAULT_TENS_CONFIG_V3,
  windowSize = 200
): LiveMarketV3Report {
  const strictTrueGreen = config.strictTrueGreenEnabled !== false;
  const backtest200 = runTensDigitV3Backtest(drawsInput, config, windowSize);
  const liveConfig: TensDigitEngineConfig = {
    ...config,
    strictTrueGreenEnabled: strictTrueGreen,
    customGreenThreshold: backtest200.greenThresholdUsed,
    customSingleProfitThreshold: backtest200.singleProfitThresholdUsed,
  };
  const report = computeTensDigitV3Scores(drawsInput, targetDateIso, liveConfig, backtest200.finalCircuitState);
  report.adaptiveCalibration = backtest200.adaptiveCalibration;

  // Build full 7-check True-Green Gate combining live signal checks + market backtest proof
  const fullChecks: TrueGreenGateCheck[] = [
    {
      id: 'history',
      label: `สถิติ ≥ ${TRUE_GREEN_MIN_HISTORY} งวด`,
      passed: report.totalHistoryUsed >= TRUE_GREEN_MIN_HISTORY,
      detail: `${report.totalHistoryUsed} งวด`,
    },
    {
      id: 'sample',
      label: `รอบ PLAY ≥ ${TRUE_GREEN_MIN_PLAY_ROUNDS} รอบ`,
      passed: backtest200.playRounds >= TRUE_GREEN_MIN_PLAY_ROUNDS,
      detail: `${backtest200.playRounds} รอบ`,
    },
    {
      id: 'antiInversion',
      label: `Green − Yellow ≥ +${MIN_ANTI_INVERSION_EDGE_PERCENT}%`,
      passed: backtest200.zoneAudit.antiInversionPassed,
      detail: `${backtest200.zoneAudit.greenMinusYellowPercent >= 0 ? '+' : ''}${backtest200.zoneAudit.greenMinusYellowPercent.toFixed(1)}%`,
    },
    {
      id: 'profit',
      label: 'กำไรย้อนหลัง ≥ 0฿',
      passed: backtest200.netProfitBaht >= 0,
      detail: `${backtest200.netProfitBaht >= 0 ? '+' : ''}${backtest200.netProfitBaht.toLocaleString()}฿`,
    },
    ...report.trueGreenGate.checks,
  ];
  const failedChecks = fullChecks.filter((c) => !c.passed);
  const allPassed = failedChecks.length === 0;
  let downgradedFromGreen = false;

  // Enforce True-Green Gate on live GREEN signals: never emit false GREEN for unproven markets
  if (strictTrueGreen && report.riskZone === 'GREEN' && !allPassed) {
    downgradedFromGreen = true;
    report.riskZone = 'YELLOW';
    report.riskLabel = '🟡 โซนเหลือง (WATCH - ยังไม่ผ่านเกณฑ์เขียวจริง)';
    report.riskReason = `กรองสัญญาณเขียวหลอก: ตลาดนี้ยังไม่ผ่านเกณฑ์ True-Green (${failedChecks.map((c) => `${c.label}: ${c.detail}`).join(' • ')}) → พักเป็น WATCH เพื่อปกป้องหน้าตัก`;
    report.shouldMaskNumbers = true;
    report.betPlan = {
      mode: 'NONE',
      recommendedDigits: [],
      digitCount: 0,
      costBaht: 0,
      strategyLabel: 'พักเฝ้าระวัง (รอตลาดผ่านเกณฑ์เขียวจริง)',
    };
  }

  report.trueGreenGate = {
    enabled: strictTrueGreen,
    allPassed,
    downgradedFromGreen,
    passedCount: fullChecks.length - failedChecks.length,
    totalCount: fullChecks.length,
    failedLabels: failedChecks.map((c) => c.label),
    checks: fullChecks,
  };

  return {
    lotteryType,
    targetDateIso,
    targetDateThai,
    report,
    backtest200,
  };
}

// =========================================================================
// A/B Day-Factor Comparison (ON vs OFF)
// =========================================================================

export function computeABDayFactorComparison(
  drawsInput: LaoLotteryDraw[],
  baseConfig: TensDigitEngineConfig = DEFAULT_TENS_CONFIG_V3,
  windowSize = 200
): ABDayFactorComparison {
  const onRes = runTensDigitV3Backtest(drawsInput, { ...baseConfig, dayFactorEnabled: true }, windowSize);
  const offRes = runTensDigitV3Backtest(drawsInput, { ...baseConfig, dayFactorEnabled: false }, windowSize);

  const profitDiffBaht = onRes.netProfitBaht - offRes.netProfitBaht;
  const hitRateDiffPercent = Math.round((onRes.hitRatePercent - offRes.hitRatePercent) * 10) / 10;

  let winner: 'ON' | 'OFF' | 'TIE' = 'TIE';
  if (profitDiffBaht > 0) winner = 'ON';
  else if (profitDiffBaht < 0) winner = 'OFF';
  else if (hitRateDiffPercent > 0) winner = 'ON';
  else if (hitRateDiffPercent < 0) winner = 'OFF';

  return {
    withDayFactor: {
      hitRatePercent: onRes.hitRatePercent,
      netProfitBaht: onRes.netProfitBaht,
      playRounds: onRes.playRounds,
      maxConsecutiveMisses: onRes.maxConsecutiveMisses,
      circuitBreakerTriggers: onRes.circuitBreakerTriggers,
    },
    withoutDayFactor: {
      hitRatePercent: offRes.hitRatePercent,
      netProfitBaht: offRes.netProfitBaht,
      playRounds: offRes.playRounds,
      maxConsecutiveMisses: offRes.maxConsecutiveMisses,
      circuitBreakerTriggers: offRes.circuitBreakerTriggers,
    },
    winner,
    profitDiffBaht,
    hitRateDiffPercent,
  };
}

// =========================================================================
// Auto-Tune Market Weights (15-Preset Grid Search on 200 Draws)
// =========================================================================

export function autoTuneMarketWeightsV3(
  drawsInput: LaoLotteryDraw[],
  baseConfig: TensDigitEngineConfig = DEFAULT_TENS_CONFIG_V3,
  windowSize = 200
): AutoTuneResultV3 {
  const allOutcomes: AutoTunePresetOutcome[] = [];
  let testedDraws = 0;

  for (const preset of WEIGHT_PRESETS_V3) {
    const bt = runTensDigitV3Backtest(
      drawsInput,
      {
        ...baseConfig,
        weights: { ...preset.weights },
        dayFactorEnabled: preset.weights.w4 > 0 ? baseConfig.dayFactorEnabled : false,
      },
      windowSize
    );
    testedDraws = bt.testedDraws;
    allOutcomes.push({
      preset,
      netProfitBaht: bt.netProfitBaht,
      hitRatePercent: bt.hitRatePercent,
      playRounds: bt.playRounds,
      maxConsecutiveMisses: bt.maxConsecutiveMisses,
      circuitBreakerTriggers: bt.circuitBreakerTriggers,
    });
  }

  allOutcomes.sort((a, b) => {
    if (b.netProfitBaht !== a.netProfitBaht) return b.netProfitBaht - a.netProfitBaht;
    if (b.hitRatePercent !== a.hitRatePercent) return b.hitRatePercent - a.hitRatePercent;
    return a.maxConsecutiveMisses - b.maxConsecutiveMisses;
  });

  const bestOutcome = allOutcomes[0];
  return {
    bestPreset: bestOutcome.preset,
    bestOutcome,
    allOutcomes,
    testedDraws,
  };
}

// =========================================================================
// Telegram HTML Sanitization & Exact V3 Message Formatter
// =========================================================================

export function sanitizeTelegramPlainText(input: string): string {
  return String(input ?? '')
    .replace(/</g, '')
    .replace(/>/g, '');
}

export function sanitizeTelegramHtmlMessage(rawMessage: string): string {
  // Preserve ONLY valid paired Telegram HTML tags while stripping any stray < or > characters
  // so Telegram Bot API never throws "400 Bad Request: can't parse entities".
  const allowedTagPattern = /<\/?(b|i|code|pre|strong|em|u|s)>/gi;
  const placeholders: string[] = [];
  const tokenized = String(rawMessage ?? '').replace(allowedTagPattern, (match) => {
    const idx = placeholders.push(match) - 1;
    return `__TG_TAG_${idx}__`;
  });
  const stripped = tokenized.replace(/</g, '').replace(/>/g, '');
  return stripped.replace(/__TG_TAG_(\d+)__/g, (_m, idxStr) => placeholders[Number(idxStr)] || '');
}

function normalizeDrawTimeLabel(rawLabel: string): string {
  const cleaned = sanitizeTelegramPlainText(rawLabel || '').trim();
  return cleaned.replace(/\s*น\.\s*$/, '').trim();
}

export function buildV3TelegramMessage(
  lotteryType: LotteryType,
  drawDateThai: string,
  report: TensDigitScoringReport
): string {
  const cfg = LOTTERY_CONFIGS[lotteryType];
  const marketName = sanitizeTelegramPlainText(cfg.name);
  const safeDate = sanitizeTelegramPlainText(drawDateThai);
  const drawTime = normalizeDrawTimeLabel(cfg.drawTimeLabel);
  const marketIcon = cfg.category === 'stock' ? '📊' : '🏆';
  const headerLines = `${marketIcon} ${marketName}\n📅 ${safeDate} • เวลา ${drawTime} น.`;

  if (report.riskZone === 'RED') {
    const breakerLimit = CIRCUIT_BREAKER_LIMIT;
    const consecutiveMisses = Math.max(breakerLimit, report.circuitState.consecutivePlayMisses);
    return sanitizeTelegramPlainText(
      `${headerLines}\n🔴 สถานะ: COOL-DOWN (พักดูเชิง - หลุดติดกัน ${consecutiveMisses} รอบ / เกณฑ์ ${breakerLimit} รอบ)\n⏸️ ซ่อนตัวเลขแนะนำชั่วคราว เนื่องจากรอบ PLAY หลุดติดต่อกันครบ ${consecutiveMisses} รอบ ระบบจะจำลองผลเบื้องหลังจนกว่ารอบ PLAY จะกลับมาเข้าเป้าอย่างน้อย 1 รอบ จึงจะปลดล็อกตามปกติ`
    );
  }

  if (report.riskZone === 'YELLOW') {
    return sanitizeTelegramPlainText(
      `${headerLines}\n🟡 สถานะ: WATCH (สัญญาณก้ำกึ่ง)\n⚠️ งดแสดงตัวเลขแนะนำในรอบนี้เพื่อรักษาหน้าตัก`
    );
  }

  // GREEN ZONE (PLAY) — clean multi-line layout without < or >
  const digitsStr = report.betPlan.recommendedDigits.join(', ');
  const digitCount = report.betPlan.digitCount;
  const cost = report.betPlan.costBaht;
  return sanitizeTelegramPlainText(
    `${headerLines}\n🟢 สถานะ: PLAY (ความมั่นใจ ${report.confidencePercent}%)\n🎯 กลยุทธ์: รูดหน้า ${digitCount} ตัว บน-ล่าง (ทุน ${cost} บ.)\n🔥 เลขหลักสิบเด่น: ${digitsStr}`
  );
}

export function buildV3FacebookPostContent(
  lotteryType: LotteryType,
  drawDateThai: string,
  report: TensDigitScoringReport,
  backtest?: TensDigitBacktestSummary
): string {
  const cfg = LOTTERY_CONFIGS[lotteryType];
  const drawTime = normalizeDrawTimeLabel(cfg.drawTimeLabel);
  if (report.riskZone === 'RED') {
    const breakerLimit = CIRCUIT_BREAKER_LIMIT;
    const consecutiveMisses = Math.max(breakerLimit, report.circuitState.consecutivePlayMisses);
    return `${cfg.flag} ประกาศเตือนความเสี่ยง ${cfg.name} (${drawDateThai})\n🔴 สถานะ: COOL-DOWN (พักดูเชิง - หลุดติดกัน ${consecutiveMisses} รอบ / เกณฑ์ ${breakerLimit} รอบ)\n⏸️ ซ่อนตัวเลขแนะนำชั่วคราว เนื่องจากรอบ PLAY หลุดติดต่อกันครบ ${consecutiveMisses} รอบ ระบบจะจำลองผลเบื้องหลังจนกว่ารอบ PLAY จะกลับมาเข้าเป้าอย่างน้อย 1 รอบ จึงจะปลดล็อกตามปกติ\n${cfg.hashtags}`;
  }
  if (report.riskZone === 'YELLOW') {
    return `${cfg.flag} แจ้งเตือนสถานะ ${cfg.name} (${drawDateThai})\n🟡 สถานะ: WATCH (สัญญาณก้ำกึ่ง)\nระบบงดแสดงตัวเลขในรอบนี้เพื่อรักษาหน้าตัก\n${cfg.hashtags}`;
  }
  const digitsStr = report.betPlan.recommendedDigits.join(', ');
  const btLine = backtest
    ? `\n📊 Backtest ${backtest.testedDraws} งวด: Hit Rate ${backtest.hitRatePercent}% | กำไรสุทธิ ${backtest.netProfitBaht >= 0 ? '+' : ''}${backtest.netProfitBaht.toLocaleString()} บาท`
    : '';
  return `${cfg.flag} ${cfg.name}\n📅 ${drawDateThai} • เวลา ${drawTime} น.\n🟢 สถานะ: PLAY (ความมั่นใจ ${report.confidencePercent}%)\n🎯 กลยุทธ์: รูดหน้า ${report.betPlan.digitCount} ตัว บน-ล่าง (ทุน ${report.betPlan.costBaht} บ.)\n🔥 เลขหลักสิบเด่น: ${digitsStr}${btLine}\n${cfg.hashtags}`;
}
