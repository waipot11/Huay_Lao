import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import os from 'os';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { HISTORICAL_DRAWS, LAO_ANIMALS, LaoLotteryDraw } from '../data/laoLotteryHistory.ts';
import { HANOI_HISTORICAL_DRAWS } from '../data/hanoiLotteryHistory.ts';
import { MALAY_HISTORICAL_DRAWS } from '../data/malayLotteryHistory.ts';
import { THAI_HISTORICAL_DRAWS } from '../data/thaiLotteryHistory.ts';
import { BAAC_HISTORICAL_DRAWS } from '../data/baacLotteryHistory.ts';
import { GSB_HISTORICAL_DRAWS } from '../data/gsbLotteryHistory.ts';
import { STOCK_HISTORICAL_DRAWS, StockLotteryKey } from '../data/stockLotteryHistory.ts';
import {
  LotteryType,
  StockLotteryType,
  LOTTERY_CONFIGS,
  MAIN_LOTTERY_TYPES,
  STOCK_LOTTERY_TYPES,
  ALL_LOTTERY_TYPES,
  DayOfWeekEnglish,
  LiveSyncStatusInfo,
  isLotteryDrawOnDate,
  isLotteryAlertOnDate,
  isStockLottery,
} from '../utils/lotteryTypes.ts';
import { computeComprehensiveStats, getUpcomingLaoDraw } from '../utils/lotteryStats.ts';
import { fetchLiveResultsByType } from '../utils/liveResultFetcher.ts';
import {
  TensDigitEngineConfig,
  DEFAULT_TENS_CONFIG_V3,
  CIRCUIT_BREAKER_LIMIT,
  computeLiveMarketV3Report,
  buildV3TelegramMessage,
  sanitizeTelegramHtmlMessage,
} from '../utils/tensDigitEngineV3.ts';

dotenv.config();

export const isVercelRuntime = Boolean(process.env.VERCEL);
const SEED_DIR = process.cwd();
const RUNTIME_DIR = isVercelRuntime ? os.tmpdir() : SEED_DIR;

export const app = express();
app.use(express.json({ limit: '10mb' }));
app.use('/api', (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
});

function readJsonFile<T>(filename: string): T | null {
  const runtimePath = path.join(RUNTIME_DIR, filename);
  const seedPath = path.join(SEED_DIR, filename);
  for (const candidate of [runtimePath, seedPath]) {
    try {
      if (fs.existsSync(candidate)) {
        return JSON.parse(fs.readFileSync(candidate, 'utf-8')) as T;
      }
    } catch (e) {
      console.error(`Error reading ${candidate}:`, e);
    }
  }
  return null;
}

function writeJsonFile(filename: string, data: unknown) {
  try {
    const targetPath = path.join(RUNTIME_DIR, filename);
    fs.writeFileSync(targetPath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (e) {
    console.error(`Error writing ${filename}:`, e);
  }
}

// Lazy-safe Google GenAI client (Server-side only)
function getGenAIClient(): GoogleGenAI | null {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export interface FacebookConfig {
  pageId: string;
  pageName: string;
  pageAccessToken: string;
  autoPostEnabled: boolean;
  pauseOnRedZone?: boolean;
  daysAhead: number;
  postingTime: string;
  includeImageCard: boolean;
  lastSyncTime?: string;
  status: 'connected' | 'disconnected' | 'testing';
}

export interface ScheduledPost {
  id: string;
  drawDate: string;
  drawDateThai: string;
  scheduledTime: string;
  status: 'scheduled' | 'published' | 'failed' | 'draft';
  content: string;
  aiAnalysisId?: string;
  publishedAt?: string;
  facebookPostId?: string;
  errorLog?: string;
  highlightNumbers: {
    main: string;
    secondary: string;
    twoDigits: string[];
    threeDigits: string[];
    fourDigits: string[];
  };
}

const CONFIG_FILENAME = '.fb_config.json';
const POSTS_FILENAME = '.fb_posts.json';
const CUSTOM_DRAWS_FILENAMES: Record<LotteryType, string> = {
  lao: '.custom_draws.json',
  hanoi: '.custom_draws_hanoi.json',
  malay: '.custom_draws_malay.json',
  thai: '.custom_draws_thai.json',
  baac: '.custom_draws_baac.json',
  gsb: '.custom_draws_gsb.json',
  ...(Object.fromEntries(
    STOCK_LOTTERY_TYPES.map((lt) => [lt, `.custom_draws_${lt}.json`])
  ) as Record<StockLotteryType, string>),
};

const ALL_LOTTERY_SET = new Set<string>(ALL_LOTTERY_TYPES);

function resolveLotteryType(raw: any): LotteryType {
  const s = String(raw || '').toLowerCase().trim();
  if (ALL_LOTTERY_SET.has(s)) return s as LotteryType;
  return 'lao';
}

function getBaseDrawsByType(type: LotteryType): LaoLotteryDraw[] {
  if (type === 'hanoi') return HANOI_HISTORICAL_DRAWS;
  if (type === 'malay') return MALAY_HISTORICAL_DRAWS;
  if (type === 'thai') return THAI_HISTORICAL_DRAWS;
  if (type === 'baac') return BAAC_HISTORICAL_DRAWS;
  if (type === 'gsb') return GSB_HISTORICAL_DRAWS;
  if (isStockLottery(type)) return STOCK_HISTORICAL_DRAWS[type as StockLotteryKey] || [];
  return HISTORICAL_DRAWS;
}

function loadCustomDrawsByType(type: LotteryType): LaoLotteryDraw[] {
  const parsed = readJsonFile<LaoLotteryDraw[]>(CUSTOM_DRAWS_FILENAMES[type]);
  return Array.isArray(parsed) ? parsed : [];
}

function saveCustomDrawsByType(type: LotteryType, draws: LaoLotteryDraw[]) {
  writeJsonFile(CUSTOM_DRAWS_FILENAMES[type], draws);
}

const customDrawsMap = Object.fromEntries(
  ALL_LOTTERY_TYPES.map((lt) => [lt, loadCustomDrawsByType(lt)])
) as Record<LotteryType, LaoLotteryDraw[]>;

function getAllDraws(type: LotteryType = 'lao'): LaoLotteryDraw[] {
  const map = new Map<string, LaoLotteryDraw>();
  for (const d of getBaseDrawsByType(type)) {
    map.set(d.drawDate, d);
  }
  for (const cd of customDrawsMap[type]) {
    map.set(cd.drawDate, cd);
  }
  return Array.from(map.values()).sort((a, b) => b.drawDate.localeCompare(a.drawDate));
}

const LIVE_SOURCE_LABELS: Record<LotteryType, string> = {
  lao: 'Sanook ตรวจหวยลาว',
  hanoi: 'XSKT เวียดนาม/ฮานอยปกติ (Official XSMB)',
  malay: '4D88 Magnum 4D Live',
  thai: 'Sanook ตรวจสลากกินแบ่งรัฐบาล',
  baac: 'BAAC ธ.ก.ส. Official',
  gsb: 'กรุงเทพธุรกิจ / ผลสลากออมสินพิเศษ',
  ...(Object.fromEntries(
    STOCK_LOTTERY_TYPES.map((lt) => {
      const cfg = LOTTERY_CONFIGS[lt];
      const label =
        lt === 'stock_russia'
          ? 'MOEX ISS Official (IMOEX)'
          : cfg.stockSession === 'morning'
          ? `Yahoo Finance (${cfg.stockSymbol} รอบเช้า ${cfg.stockCutoffHm})`
          : `Yahoo Finance (${cfg.stockSymbol})`;
      return [lt, label];
    })
  ) as Record<StockLotteryType, string>),
};

function createInitialLiveSyncState(type: LotteryType): LiveSyncStatusInfo {
  return {
    lotteryType: type,
    sourceName: LIVE_SOURCE_LABELS[type],
    lastCheckedAt: null,
    lastSyncedAt: null,
    latestLiveDrawDate: null,
    latestLiveNumbers: null,
    addedCount: 0,
    updatedCount: 0,
    lastResultSummary: null,
    lastError: null,
    isSyncing: false,
  };
}

const liveSyncState = Object.fromEntries(
  ALL_LOTTERY_TYPES.map((lt) => [lt, createInitialLiveSyncState(lt)])
) as Record<LotteryType, LiveSyncStatusInfo>;

const LIVE_CHECK_COOLDOWN_MS = 180 * 1000;

type LiveSyncResult = {
  ok: boolean;
  addedCount: number;
  updatedCount: number;
  changedDraws: LaoLotteryDraw[];
  latestDraw?: LaoLotteryDraw;
  message: string;
  skippedByCooldown?: boolean;
};

const inFlightSyncPromises: Partial<Record<LotteryType, Promise<LiveSyncResult>>> = {};
let startupLiveSyncCompleted = false;

export function markStartupLiveSyncCompleted() {
  startupLiveSyncCompleted = true;
}

export async function syncLotteryFromLiveSource(
  type: LotteryType,
  options?: { force?: boolean }
): Promise<LiveSyncResult> {
  const existingFlight = inFlightSyncPromises[type];
  if (existingFlight) {
    return existingFlight;
  }

  const state = liveSyncState[type];
  const cfg = LOTTERY_CONFIGS[type];

  if (!options?.force && state.lastCheckedAt) {
    const elapsed = Date.now() - new Date(state.lastCheckedAt).getTime();
    if (elapsed < LIVE_CHECK_COOLDOWN_MS) {
      return {
        ok: true,
        addedCount: 0,
        updatedCount: 0,
        changedDraws: [],
        message: `ตรวจสอบผล${cfg.shortName}ล่าสุดไปแล้วเมื่อไม่กี่นาทีที่ผ่านมา`,
        skippedByCooldown: true,
      };
    }
  }

  const runPromise = (async (): Promise<LiveSyncResult> => {
    state.isSyncing = true;
    state.lastCheckedAt = new Date().toISOString();

    try {
      const outcome = await fetchLiveResultsByType(type);
    state.sourceName = outcome.sourceName;

    if (!outcome.ok || outcome.fetchedDraws.length === 0) {
      state.lastError = outcome.error || 'ยังไม่มีผลรางวัลงวดใหม่จากแหล่งข้อมูล';
      const fallbackMsg = `${cfg.flag} ${cfg.shortName}: ${state.lastError}`;
      state.lastResultSummary = fallbackMsg;
      return {
        ok: false,
        addedCount: 0,
        updatedCount: 0,
        changedDraws: [],
        message: fallbackMsg,
      };
    }

    const baseMap = new Map<string, LaoLotteryDraw>();
    for (const d of getBaseDrawsByType(type)) baseMap.set(d.drawDate, d);
    const customMap = new Map<string, LaoLotteryDraw>();
    for (const d of customDrawsMap[type]) customMap.set(d.drawDate, d);

    let addedCount = 0;
    let updatedCount = 0;
    const changedDraws: LaoLotteryDraw[] = [];

    for (const liveDraw of outcome.fetchedDraws) {
      const existingCustom = customMap.get(liveDraw.drawDate);
      const existingBase = baseMap.get(liveDraw.drawDate);
      const existing = existingCustom || existingBase;

      if (existingCustom && existingCustom.id.startsWith('manual-') && !existingCustom.isPartial) {
        continue;
      }

      if (!existing) {
        customMap.set(liveDraw.drawDate, liveDraw);
        addedCount += 1;
        changedDraws.push(liveDraw);
      } else {
        const wasPartial = Boolean(existing.isPartial);
        const numbersDiffer =
          existing.sixDigits !== liveDraw.sixDigits ||
          existing.threeDigitsTop !== liveDraw.threeDigitsTop ||
          existing.twoDigitsBottom !== liveDraw.twoDigitsBottom;
        // Preserve verified official SET ATC historical closes in base seed unless adding a new date or fixing partial
        const preserveVerifiedStockBase = type === 'stock_thai' && Boolean(existingBase) && !existingCustom && !wasPartial;
        const replacesBaseSeed = !existingCustom && numbersDiffer && !preserveVerifiedStockBase;

        if ((wasPartial || replacesBaseSeed || (existingCustom && numbersDiffer)) && !liveDraw.isPartial) {
          customMap.set(liveDraw.drawDate, liveDraw);
          updatedCount += 1;
          changedDraws.push(liveDraw);
        }
      }
    }

    if (addedCount > 0 || updatedCount > 0) {
      customDrawsMap[type] = Array.from(customMap.values()).sort((a, b) =>
        b.drawDate.localeCompare(a.drawDate)
      );
      saveCustomDrawsByType(type, customDrawsMap[type]);
      console.log(
        `[LiveSync] ${cfg.shortName}: added=${addedCount}, updated=${updatedCount} (latest=${outcome.fetchedDraws[0].drawDate} ${outcome.fetchedDraws[0].threeDigitsTop}-${outcome.fetchedDraws[0].twoDigitsBottom})`
      );
    }

    const latest = outcome.fetchedDraws[0];
    state.lastSyncedAt = new Date().toISOString();
    state.latestLiveDrawDate = latest.drawDate;
    state.latestLiveNumbers = `${latest.sixDigits} (บน ${latest.threeDigitsTop} / ล่าง ${latest.twoDigitsBottom})`;
    state.addedCount = addedCount;
    state.updatedCount = updatedCount;
    state.lastError = null;

    const msg =
      addedCount > 0 || updatedCount > 0
        ? `${cfg.flag} ดึงผลจริง${cfg.shortName}สำเร็จ! เพิ่มใหม่ ${addedCount} งวด, อัปเดตสมบูรณ์ ${updatedCount} งวด (ล่าสุด ${latest.drawDateThai}: บน ${latest.threeDigitsTop} ล่าง ${latest.twoDigitsBottom})`
        : `${cfg.flag} ผล${cfg.shortName}เป็นปัจจุบันแล้ว (ล่าสุด ${latest.drawDateThai}: บน ${latest.threeDigitsTop} ล่าง ${latest.twoDigitsBottom})`;

    state.lastResultSummary = msg;
    return {
      ok: true,
      addedCount,
      updatedCount,
      changedDraws,
      latestDraw: latest,
      message: msg,
    };
  } catch (err: any) {
    const errMsg: string = err?.message || 'เกิดข้อผิดพลาดในการดึงผลจริง';
    state.lastError = errMsg;
    state.lastResultSummary = errMsg;
    return {
      ok: false,
      addedCount: 0,
      updatedCount: 0,
      changedDraws: [],
      message: errMsg,
    };
    } finally {
      state.isSyncing = false;
      delete inFlightSyncPromises[type];
    }
  })();

  inFlightSyncPromises[type] = runPromise;
  return runPromise;
}

export async function syncAllLotteriesFromLive(options?: { force?: boolean; types?: LotteryType[] }) {
  const types = options?.types && options.types.length > 0 ? options.types : ALL_LOTTERY_TYPES;
  const results: LiveSyncResult[] = [];
  const batchSize = 5;
  for (let i = 0; i < types.length; i += batchSize) {
    const chunk = types.slice(i, i + batchSize);
    const chunkRes = await Promise.all(chunk.map((lt) => syncLotteryFromLiveSource(lt, options)));
    results.push(...chunkRes);
  }
  if (!options?.types || options.types.length === ALL_LOTTERY_TYPES.length) {
    startupLiveSyncCompleted = true;
  }
  return results;
}

function getBangkokDateParts() {
  const bkk = new Date(Date.now() + 7 * 60 * 60 * 1000);
  const hh = String(bkk.getUTCHours()).padStart(2, '0');
  const mm = String(bkk.getUTCMinutes()).padStart(2, '0');
  const ss = String(bkk.getUTCSeconds()).padStart(2, '0');
  const todayIso = bkk.toISOString().slice(0, 10);
  return {
    bangkokDate: bkk,
    todayIso,
    bangkokTimeLabel: `${hh}:${mm}:${ss} (Asia/Bangkok GMT+7)`,
    bangkokHHMM: `${hh}:${mm}`,
    dayOfWeek: bkk.getUTCDay(),
    dayOfMonth: bkk.getUTCDate(),
    totalMin: bkk.getUTCHours() * 60 + bkk.getUTCMinutes(),
  };
}

// Post-draw Auto-Fetch windows in Asia/Bangkok (GMT+7), 15-20 mins after actual draw
const POST_DRAW_FETCH_WINDOWS: Record<
  LotteryType,
  { startMin: number; endMin: number; cronTimeBkk: string; scheduleNote: string }
> = {
  gsb: {
    startMin: 11 * 60 + 15, // Draw 10:30, full result 11:10 -> auto-fetch 11:20 BKK (days 1 & 16)
    endMin: 13 * 60 + 45, // Strictly end before afternoon 14:00 draws so afternoon results never mix
    cronTimeBkk: '11:20 น. (วันที่ 1 และ 16)',
    scheduleNote: 'ผลสลากออมสินพิเศษ (ออก 10:30 น. ประกาศผลครบ 11:10 น.)',
  },
  baac: {
    startMin: 10 * 60 + 45, // Draw 10:30 -> auto-fetch ~10:50 / 11:20 BKK (day 16)
    endMin: 13 * 60 + 45,
    cronTimeBkk: '10:50 น. (วันที่ 16)',
    scheduleNote: 'สลาก ธ.ก.ส. (ออก 10:30 น.)',
  },
  thai: {
    startMin: 16 * 60 + 10, // Draw 15:30 -> auto-fetch 16:15 BKK (days 1 & 16)
    endMin: 19 * 60 + 30,
    cronTimeBkk: '16:15 น. (วันที่ 1 และ 16)',
    scheduleNote: 'สลากกินแบ่งรัฐบาลไทย (ออก 15:30 น.)',
  },
  hanoi: {
    startMin: 18 * 60 + 40, // Draw 18:30 -> auto-fetch 18:45 BKK (daily)
    endMin: 22 * 60 + 30,
    cronTimeBkk: '18:45 น. (ทุกวัน)',
    scheduleNote: 'หวยเวียดนาม/ฮานอยปกติ (ออก 18:30 น.)',
  },
  malay: {
    startMin: 18 * 60 + 40, // Draw 18:30 -> auto-fetch 18:45 BKK (Sun/Wed/Sat)
    endMin: 22 * 60 + 30,
    cronTimeBkk: '18:45 น. (พุธ เสาร์ อาทิตย์)',
    scheduleNote: 'หวยมาเลย์ Magnum 4D (ออก 18:30 น.)',
  },
  lao: {
    startMin: 20 * 60 + 40, // Draw 20:30 -> auto-fetch 20:45 BKK (Mon-Fri)
    endMin: 23 * 60 + 30,
    cronTimeBkk: '20:45 น. (จันทร์–ศุกร์)',
    scheduleNote: 'หวยลาวพัฒนา (ออก 20:30 น.)',
  },
  ...(Object.fromEntries(
    STOCK_LOTTERY_TYPES.map((lt) => {
      const cfg = LOTTERY_CONFIGS[lt];
      const startMin = (cfg.drawHour * 60 + cfg.drawMinute + 15) % (24 * 60);
      const endMin = Math.min(23 * 60 + 55, startMin + 180);
      const startHH = String(Math.floor(startMin / 60)).padStart(2, '0');
      const startMM = String(startMin % 60).padStart(2, '0');
      return [
        lt,
        {
          startMin: lt === 'stock_dowjones' ? 4 * 60 + 15 : startMin,
          endMin: lt === 'stock_dowjones' ? 8 * 60 + 0 : endMin,
          cronTimeBkk: `${lt === 'stock_dowjones' ? '04:15' : `${startHH}:${startMM}`} น. (${cfg.drawDays.includes(0) ? 'อา–พฤ' : 'จ–ศ'})`,
          scheduleNote: `${cfg.name} (ออก ${cfg.drawTimeLabel})`,
        },
      ];
    })
  ) as Record<StockLotteryType, { startMin: number; endMin: number; cronTimeBkk: string; scheduleNote: string }>),
};

export async function runPostDrawLiveSyncCheck(options?: {
  targetTypes?: LotteryType[];
  force?: boolean;
  ignoreWindow?: boolean;
}) {
  const { bangkokDate, todayIso, totalMin } = getBangkokDateParts();
  const candidates = options?.targetTypes && options.targetTypes.length > 0 ? options.targetTypes : ALL_LOTTERY_TYPES;
  const results: Array<{ lotteryType: LotteryType; skipped?: string; outcome?: Awaited<ReturnType<typeof syncLotteryFromLiveSource>> }> = [];

  for (const lt of candidates) {
    const cfg = LOTTERY_CONFIGS[lt];
    if (!options?.force && !isLotteryDrawOnDate(cfg, bangkokDate)) {
      results.push({ lotteryType: lt, skipped: 'ไม่อยู่วันออกรางวัล (Asia/Bangkok GMT+7)' });
      continue;
    }

    const win = POST_DRAW_FETCH_WINDOWS[lt];
    if (!options?.ignoreWindow && !options?.force && (totalMin < win.startMin || totalMin > win.endMin)) {
      results.push({ lotteryType: lt, skipped: `นอกช่วงเวลา Auto-Fetch (${win.cronTimeBkk})` });
      continue;
    }

    const latest = getAllDraws(lt)[0];
    const needsTodayUpdate = options?.force || !latest || latest.drawDate < todayIso || Boolean(latest.isPartial);
    if (needsTodayUpdate) {
      const outcome = await syncLotteryFromLiveSource(lt, { force: Boolean(options?.force) });
      results.push({ lotteryType: lt, outcome });
    } else {
      results.push({ lotteryType: lt, skipped: `อัปเดตผลงวด ${todayIso} ครบถ้วนแล้ว` });
    }
  }

  return results;
}

function loadConfig(): FacebookConfig {
  const parsed = readJsonFile<FacebookConfig>(CONFIG_FILENAME);
  if (parsed) return { pauseOnRedZone: true, ...parsed };
  return {
    pageId: '',
    pageName: 'เพจแนวทางหวยลาว AI มหาเฮง',
    pageAccessToken: '',
    autoPostEnabled: true,
    pauseOnRedZone: true,
    daysAhead: 5,
    postingTime: '09:30',
    includeImageCard: true,
    status: 'disconnected',
  };
}

function saveConfig(cfg: FacebookConfig) {
  writeJsonFile(CONFIG_FILENAME, cfg);
}

// Per-market isolated V3 Scoring Engine configuration store
const V3_CONFIGS_FILENAME = '.v3_market_configs.json';

function loadV3MarketConfigs(): Partial<Record<LotteryType, TensDigitEngineConfig>> {
  const parsed = readJsonFile<Partial<Record<LotteryType, TensDigitEngineConfig>>>(V3_CONFIGS_FILENAME);
  return parsed && typeof parsed === 'object' ? parsed : {};
}

function saveV3MarketConfigs(map: Partial<Record<LotteryType, TensDigitEngineConfig>>) {
  writeJsonFile(V3_CONFIGS_FILENAME, map);
}

let v3MarketConfigs: Partial<Record<LotteryType, TensDigitEngineConfig>> = loadV3MarketConfigs();

function getV3ConfigForMarket(lt: LotteryType): TensDigitEngineConfig {
  return v3MarketConfigs[lt] || DEFAULT_TENS_CONFIG_V3;
}

function loadPosts(): ScheduledPost[] {
  let existing = readJsonFile<ScheduledPost[]>(POSTS_FILENAME);
  if (!Array.isArray(existing)) existing = [];

  const draws = getAllDraws();
  const upcoming = getUpcomingLaoDraw(new Date(), 5, draws);
  const stats = computeComprehensiveStats(draws);
  const conv3D = stats.threeDigitConviction;
  const conv4D = stats.fourDigitConviction;
  const single19 = stats.singleDigit19Door;
  const mainD = single19.primaryPick.digit;
  const secD = single19.backupPick.digit;
  const top2List = conv3D.derivedTwoDigits.topList || [conv3D.derivedTwoDigits.top];
  const bot2List = conv3D.derivedTwoDigits.bottomList || [conv3D.derivedTwoDigits.bottom];

  const hasUpcoming = existing.some((p) => p.drawDate === upcoming.drawDate);
  if (!hasUpcoming) {
    const isCoolDown = single19.signalAction === 'COOL_DOWN';
    existing.unshift({
      id: `post-${upcoming.drawDate}`,
      drawDate: upcoming.drawDate,
      drawDateThai: upcoming.drawDateThai,
      scheduledTime: `${upcoming.postScheduledDate}T09:30:00`,
      status: 'scheduled',
      content: isCoolDown
        ? (() => {
            const breakerLimit = single19.circuitBreaker?.missThreshold ?? CIRCUIT_BREAKER_LIMIT;
            const consecutiveMisses = Math.max(breakerLimit, single19.circuitBreaker?.consecutivePlayMisses ?? breakerLimit);
            return `🇱🇦 ประกาศสถานะหวยลาวพัฒนา ประจำ${upcoming.drawDateThai} 🇱🇦\n🔴 สถานะ: COOL-DOWN (พักดูเชิง - หลุดติดกัน ${consecutiveMisses} รอบ / เกณฑ์ ${breakerLimit} รอบ)\n⏸️ ซ่อนตัวเลขแนะนำชั่วคราว เนื่องจากรอบ PLAY หลุดติดต่อกันครบ ${consecutiveMisses} รอบ และกำลังจำลองผลเบื้องหลังจนกว่าจะกลับมาเข้าเป้าอย่างน้อย 1 รอบ\n#หวยลาว #หวยพัฒนา #สถิติหวยลาว`;
          })()
        : `🇱🇦 สรุปแนวทางหวยลาวพัฒนา ประจำ${upcoming.drawDateThai} 🇱🇦\n(Scoring Engine V3 รูดหน้า (หลักสิบ) บน-ล่าง • ${single19.signalActionLabel})\n\n🔥 【 รูดหน้า (หลักสิบ) บน-ล่าง 】: ⭐ ${mainD} ⭐ (1 ตัว ทุน 20฿ / 2 ตัว ทุน 40฿ • จ่าย 90฿/เด้ง)\n🛡️ ตัวกันรอง: ${secD}\n\n🎯 เจาะ 2 ตัวบน (5 ชุดคัดพิเศษ): ${top2List.slice(0, 5).join(' - ')}\n🎯 เจาะ 2 ตัวล่าง: ${bot2List.slice(0, 4).join(' - ')}\n\n👑 【 ฟันธง 3 ตัวเต็ง เม็ดเดียว 】:  🌟 ${conv3D.mainPick} 🌟\n💎 ชุด 6 กลับ: ${conv3D.permutations6.join(' - ')}\n\n🛡️ 【 พอร์ต 15 ชุด (คัดเฉพาะเลขไม่ซ้ำหลัก) 】:\n🥇 Tier 1 (เม็ดทอง): ${conv3D.fifteenSetsPortfolio.tier1Gold.join(' - ')}\n🥈 Tier 2 (เม็ดเงิน): ${conv3D.fifteenSetsPortfolio.tier2Silver.join(' - ')}\n🥉 Tier 3 (หลักเสริม): ${conv3D.fifteenSetsPortfolio.tier3Shield.join(' - ')}\n\n⭐ 4 ตัวแจ็กพอตเสริม: ${conv3D.fourDigitJackpot}\n🐉 นามสัตว์มงคล: ${conv3D.animalLink.name} (${conv3D.animalLink.number}) / ${conv3D.animalBackup.name} (${conv3D.animalBackup.number})\n\n📌 ข้อมูลคำนวณตามหลักสถิติย้อนหลัง โปรดเสี่ยงโชคอย่างมีสติ\n#หวยลาว #รูดหน้าหลักสิบ #แนวทางหวยลาว #2ตัวบน #15ชุดกันหลุด #หวยพัฒนา #สถิติหวยลาว`,
      highlightNumbers: isCoolDown
        ? {
            main: '⏸️',
            secondary: '⏸️',
            twoDigits: [],
            threeDigits: [],
            fourDigits: [],
          }
        : {
            main: mainD,
            secondary: secD,
            twoDigits: [...top2List.slice(0, 3), ...bot2List.slice(0, 3)],
            threeDigits: [conv3D.mainPick, ...conv3D.supportingPicks],
            fourDigits: [conv3D.fourDigitJackpot, ...conv4D.supportingPicks],
          },
    });
  }

  return existing;
}

function savePosts(posts: ScheduledPost[]) {
  writeJsonFile(POSTS_FILENAME, posts);
}

export let fbConfig = loadConfig();
export let scheduledPosts = loadPosts();

export async function runFacebookAutoPostCheck() {
  if (!fbConfig.autoPostEnabled) return;
  const now = new Date();

  for (const post of scheduledPosts) {
    if (post.status === 'scheduled') {
      const scheduledDate = new Date(post.scheduledTime);
      if (scheduledDate <= now) {
        if (fbConfig.pauseOnRedZone !== false) {
          const laoDraws = getAllDraws('lao');
          const laoLiveV3 = computeLiveMarketV3Report(
            laoDraws,
            'lao',
            post.drawDate,
            post.drawDateThai,
            getV3ConfigForMarket('lao'),
            200
          );
          if (laoLiveV3.report.riskZone === 'RED') {
            console.log(`[AutoScheduler] Paused Facebook post for ${post.drawDate}: RED ZONE (Circuit Breaker Active)`);
            post.errorLog = `หยุดโพสต์อัตโนมัติ: ติดโซนแดง CIRCUIT BREAKER (${laoLiveV3.report.circuitState.consecutivePlayMisses}/2 รอบ)`;
            savePosts(scheduledPosts);
            continue;
          }
        }
        console.log(`[AutoScheduler] Executing scheduled post for draw ${post.drawDate}...`);
        if (fbConfig.pageId && fbConfig.pageAccessToken && fbConfig.pageAccessToken.length > 20) {
          try {
            const graphUrl = `https://graph.facebook.com/v19.0/${fbConfig.pageId}/feed`;
            const response = await fetch(graphUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                message: post.content,
                access_token: fbConfig.pageAccessToken,
              }),
            });
            const data = await response.json();
            if (data.id) {
              post.status = 'published';
              post.publishedAt = new Date().toISOString();
              post.facebookPostId = data.id;
            } else {
              post.status = 'failed';
              post.errorLog = data.error?.message || 'Unknown error';
            }
          } catch (e: any) {
            post.status = 'failed';
            post.errorLog = e.message;
          }
        } else {
          post.status = 'published';
          post.publishedAt = new Date().toISOString();
          post.facebookPostId = `sim_${Date.now()}`;
        }
        savePosts(scheduledPosts);
      }
    }
  }
}

function computeTargetAlertTime(hoursAhead: number, customAlertTime?: string): { hour: number; minute: number; label: string } {
  if (customAlertTime && /^\d{1,2}:\d{2}$/.test(customAlertTime.trim())) {
    const [hStr, mStr] = customAlertTime.trim().split(':');
    const hour = Math.min(23, Math.max(0, parseInt(hStr, 10)));
    const minute = Math.min(59, Math.max(0, parseInt(mStr, 10)));
    return {
      hour,
      minute,
      label: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')} น.`,
    };
  }
  const hour = Math.max(0, 20 - (hoursAhead || 2));
  return {
    hour,
    minute: 30,
    label: `${String(hour).padStart(2, '0')}:30 น.`,
  };
}

// ==========================================
// API Endpoints
// ==========================================

app.get('/api/history', async (req: Request, res: Response) => {
  const lotteryType = resolveLotteryType(req.query.type);
  const lastCheck = liveSyncState[lotteryType].lastCheckedAt;
  if (!lastCheck || Date.now() - new Date(lastCheck).getTime() > 15 * 60 * 1000) {
    if (isVercelRuntime) {
      await Promise.race([
        syncLotteryFromLiveSource(lotteryType),
        new Promise((resolve) => setTimeout(resolve, 5000)),
      ]);
    } else {
      void syncLotteryFromLiveSource(lotteryType);
    }
  }
  const allDraws = getAllDraws(lotteryType);
  res.json({
    success: true,
    lotteryType,
    config: LOTTERY_CONFIGS[lotteryType],
    draws: allDraws,
    data: allDraws,
    animals: lotteryType === 'lao' ? LAO_ANIMALS : {},
    syncStatus: liveSyncState[lotteryType],
  });
});

app.post('/api/history/add', (req: Request, res: Response) => {
  const { lotteryType: rawType, drawDate, threeDigitsTop, twoDigitsBottom, fourDigits, sixDigits, animalName } = req.body || {};
  const lotteryType = resolveLotteryType(rawType);
  const cfg = LOTTERY_CONFIGS[lotteryType];

  if (!drawDate || !threeDigitsTop || !/^\d{3}$/.test(String(threeDigitsTop).trim())) {
    return res.status(400).json({
      success: false,
      error: 'กรุณาระบุวันที่ออกรางวัล (YYYY-MM-DD) และเลขท้าย 3 ตัวให้ถูกต้อง (3 หลัก)',
    });
  }

  const t3 = String(threeDigitsTop).trim();
  const clean4 = fourDigits ? String(fourDigits).trim() : '';
  const cleanFull = sixDigits ? String(sixDigits).trim() : '';
  const f4 = /^\d{4}$/.test(clean4)
    ? clean4
    : /^\d{4,7}$/.test(cleanFull)
    ? cleanFull.slice(-4)
    : `-${t3}`;
  const s6 = /^\d{4,7}$/.test(cleanFull)
    ? cleanFull.slice(-6)
    : /^\d{4}$/.test(f4)
    ? f4
    : `---${t3}`;
  const b2 =
    twoDigitsBottom && /^\d{2}$/.test(String(twoDigitsBottom).trim())
      ? String(twoDigitsBottom).trim()
      : /^\d{4}$/.test(f4)
      ? f4.slice(0, 2)
      : '--';
  const top2 = t3.slice(-2);

  const [y, m, d] = String(drawDate).split('-').map((n) => parseInt(n, 10));
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  const dayNum = dt.getUTCDay();
  const thaiMonths = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];

  const weekdayMap: Record<number, { dayOfWeek: DayOfWeekEnglish; dayOfWeekThai: string; shortDay: string }> = {
    0: { dayOfWeek: 'Sunday', dayOfWeekThai: 'วันอาทิตย์', shortDay: 'อาทิตย์' },
    1: { dayOfWeek: 'Monday', dayOfWeekThai: 'วันจันทร์', shortDay: 'จันทร์' },
    2: { dayOfWeek: 'Tuesday', dayOfWeekThai: 'วันอังคาร', shortDay: 'อังคาร' },
    3: { dayOfWeek: 'Wednesday', dayOfWeekThai: 'วันพุธ', shortDay: 'พุธ' },
    4: { dayOfWeek: 'Thursday', dayOfWeekThai: 'วันพฤหัสบดี', shortDay: 'พฤหัสบดี' },
    5: { dayOfWeek: 'Friday', dayOfWeekThai: 'วันศุกร์', shortDay: 'ศุกร์' },
    6: { dayOfWeek: 'Saturday', dayOfWeekThai: 'วันเสาร์', shortDay: 'เสาร์' },
  };
  const { dayOfWeek, dayOfWeekThai, shortDay } = weekdayMap[dayNum] || weekdayMap[3];

  const drawDateThai = `${shortDay} ${d} ${thaiMonths[(m || 1) - 1]} ${y + 543}`;
  const isPartial = !/^\d{4}$/.test(f4) || !/^\d{2}$/.test(b2);

  let resolvedAnimalName = cfg.hasAnimals && animalName ? String(animalName).trim() : '';
  if (cfg.hasAnimals && !resolvedAnimalName) {
    for (const [, a] of Object.entries(LAO_ANIMALS)) {
      if (a.numbers.includes(top2)) {
        resolvedAnimalName = a.name;
        break;
      }
    }
  }

  const newDraw: LaoLotteryDraw = {
    id: `manual-${lotteryType}-${drawDate}`,
    drawDate: String(drawDate),
    drawDateThai,
    dayOfWeek,
    dayOfWeekThai,
    sixDigits: s6,
    fourDigits: f4,
    threeDigitsTop: t3,
    twoDigitsTop: top2,
    twoDigitsBottom: b2,
    animalName: cfg.hasAnimals ? resolvedAnimalName || undefined : undefined,
    animalNumber: cfg.hasAnimals ? top2 : undefined,
    isPartial,
  };

  customDrawsMap[lotteryType] = [
    newDraw,
    ...customDrawsMap[lotteryType].filter((x) => x.drawDate !== newDraw.drawDate),
  ];
  saveCustomDrawsByType(lotteryType, customDrawsMap[lotteryType]);

  const allDraws = getAllDraws(lotteryType);
  const stats = computeComprehensiveStats(allDraws, new Date(), lotteryType);
  const upcoming = getUpcomingLaoDraw(new Date(), cfg.defaultDaysAheadPost, allDraws, lotteryType);

  res.json({
    success: true,
    lotteryType,
    message: `บันทึกผล${cfg.shortName} งวด ${drawDateThai} (${t3}) และคำนวณแนวทางงวด ${upcoming.drawDateThai} ใหม่เรียบร้อยแล้ว!`,
    draws: allDraws,
    stats,
    upcoming,
    syncStatus: liveSyncState[lotteryType],
  });
});

app.post('/api/history/sync-live', async (req: Request, res: Response) => {
  const rawType = req.body?.lotteryType || req.query.type;
  const syncAll = req.body?.all === true || req.query.all === 'true';
  const lotteryType = resolveLotteryType(rawType);
  const cfg = LOTTERY_CONFIGS[lotteryType];

  if (syncAll) {
    const outcomes = await syncAllLotteriesFromLive({ force: true });
    const draws = getAllDraws(lotteryType);
    const stats = computeComprehensiveStats(draws, new Date(), lotteryType);
    const upcoming = getUpcomingLaoDraw(new Date(), cfg.defaultDaysAheadPost, draws, lotteryType);
    return res.json({
      success: outcomes.some((o) => o.ok),
      lotteryType,
      outcomes,
      message: outcomes.map((o) => o.message).join(' | '),
      draws,
      stats,
      upcoming,
      syncStatus: liveSyncState[lotteryType],
      allSyncStatus: liveSyncState,
    });
  }

  const outcome = await syncLotteryFromLiveSource(lotteryType, { force: true });
  const draws = getAllDraws(lotteryType);
  const stats = computeComprehensiveStats(draws, new Date(), lotteryType);
  const upcoming = getUpcomingLaoDraw(new Date(), cfg.defaultDaysAheadPost, draws, lotteryType);

  res.json({
    success: outcome.ok,
    lotteryType,
    addedCount: outcome.addedCount,
    updatedCount: outcome.updatedCount,
    message: outcome.message,
    draws,
    stats,
    upcoming,
    syncStatus: liveSyncState[lotteryType],
  });
});

app.get('/api/stats', async (req: Request, res: Response) => {
  const lotteryType = resolveLotteryType(req.query.type);
  const cfg = LOTTERY_CONFIGS[lotteryType];

  const lastCheck = liveSyncState[lotteryType].lastCheckedAt;
  if (!lastCheck || Date.now() - new Date(lastCheck).getTime() > 5 * 60 * 1000) {
    if (isVercelRuntime) {
      await Promise.race([
        syncLotteryFromLiveSource(lotteryType),
        new Promise((resolve) => setTimeout(resolve, 5000)),
      ]);
    } else {
      void syncLotteryFromLiveSource(lotteryType);
    }
  }

  const draws = getAllDraws(lotteryType);
  const stats = computeComprehensiveStats(draws, new Date(), lotteryType);
  const upcoming = getUpcomingLaoDraw(new Date(), cfg.defaultDaysAheadPost, draws, lotteryType);
  res.json({
    success: true,
    lotteryType,
    config: cfg,
    stats,
    upcoming,
    syncStatus: liveSyncState[lotteryType],
  });
});

app.post('/api/ai/analyze', async (req: Request, res: Response) => {
  const { targetDate, customWeights, focusDay, lotteryType: rawType } = req.body || {};
  const lotteryType = resolveLotteryType(rawType || req.query.type);
  const cfg = LOTTERY_CONFIGS[lotteryType];
  const draws = getAllDraws(lotteryType);
  const stats = computeComprehensiveStats(draws, new Date(), lotteryType);
  const upcoming = getUpcomingLaoDraw(new Date(), cfg.defaultDaysAheadPost, draws, lotteryType);
  const defaultConv3D = stats.threeDigitConviction;
  const defaultConv4D = stats.fourDigitConviction;
  const single19 = stats.singleDigit19Door;
  const mainD = single19.primaryPick.digit;
  const secD = single19.backupPick.digit;
  const thirdD = String(stats.recommendedRunDigits?.[2] ?? stats.hotDigits[2] ?? defaultConv3D.mainPick[2]);

  const buildV3FbPost = (
    dateLabel: string,
    pick3: string,
    perms: string[],
    jackpot4: string,
    top2: string[],
    bot2: string[],
    d1: string,
    d2: string
  ) => {
    if (single19.signalAction === 'COOL_DOWN') {
      const breakerLimit = single19.circuitBreaker?.missThreshold ?? CIRCUIT_BREAKER_LIMIT;
      const consecutiveMisses = Math.max(breakerLimit, single19.circuitBreaker?.consecutivePlayMisses ?? breakerLimit);
      return `${cfg.flag} ประกาศสถานะ${cfg.name} ประจำ${dateLabel} ${cfg.flag}\n🔴 สถานะ: COOL-DOWN (พักดูเชิง - หลุดติดกัน ${consecutiveMisses} รอบ / เกณฑ์ ${breakerLimit} รอบ)\n\n⏸️ ระบบ Circuit Breaker ทำงานอัตโนมัติ: สถานะ PLAY ล่าสุดหลุดติดต่อกันครบ ${consecutiveMisses} รอบ จึงเปลี่ยนสถานะรอบปัจจุบันเป็น COOL-DOWN และซ่อนตัวเลขแนะนำชั่วคราว จนกว่าระบบจะจำลองผลแล้วกลับมาเข้าเป้าอย่างน้อย 1 รอบจึงจะปลดล็อกตามปกติ\n${cfg.hashtags}`;
    }
    const animalLine = cfg.hasAnimals
      ? `\n🐉 นามสัตว์มงคล: ${defaultConv3D.animalLink.name} (${defaultConv3D.animalLink.number}) / ${defaultConv3D.animalBackup.name} (${defaultConv3D.animalBackup.number})`
      : '';
    return `${cfg.flag} สรุปแนวทาง${cfg.name} ประจำ${dateLabel} ${cfg.flag}\n(Scoring Engine V3 • ${single19.signalActionLabel})\n\n🔥 【 รูดหน้า (หลักสิบ) บน-ล่าง 】: ⭐ ${d1} ⭐ (1 ตัว ทุน 20฿ / 2 ตัว ทุน 40฿ • จ่าย 90฿/เด้ง)\n🛡️ ตัวกันรอง: ${d2}\n\n🎯 เจาะ 2 ตัวบน (5 ชุดคัดพิเศษ): ${top2.slice(0, 5).join(' - ')}\n🎯 เจาะ 2 ตัวล่าง: ${bot2.slice(0, 4).join(' - ')}\n\n👑 【 ฟันธง 3 ตัวเต็ง เม็ดเดียว 】:  🌟 ${pick3} 🌟\n💎 ชุด 6 กลับ: ${perms.join(' - ')}\n\n🛡️ 【 พอร์ต 15 ชุด (คัดเฉพาะเลขไม่ซ้ำหลัก) 】:\n🥇 Tier 1 (เม็ดทอง): ${defaultConv3D.fifteenSetsPortfolio.tier1Gold.join(' - ')}\n🥈 Tier 2 (เม็ดเงิน): ${defaultConv3D.fifteenSetsPortfolio.tier2Silver.join(' - ')}\n🥉 Tier 3 (หลักเสริม): ${defaultConv3D.fifteenSetsPortfolio.tier3Shield.join(' - ')}\n\n⭐ ${cfg.fourDigitsLabel} แจ็กพอตเสริม: ${jackpot4}${animalLine}\n\n📌 สนับสนุนการเสี่ยงโชคอย่างมีสติ ข้อมูลนี้คำนวณตามหลักคณิตศาสตร์สถิติและความน่าจะเป็น\n${cfg.hashtags}`;
  };

  if (single19.signalAction === 'COOL_DOWN') {
    const drawDateThai = targetDate || upcoming.drawDateThai;
    const day = focusDay || upcoming.dayOfWeekThai;
    return res.json({
      success: true,
      result: {
        lotteryType,
        targetDrawDate: upcoming.drawDate,
        targetDrawDateThai: drawDateThai,
        dayOfWeekThai: day,
        highlightMain: '⏸️',
        highlightSecondary: '⏸️',
        runningDigits: [],
        threeDigitConviction: defaultConv3D,
        fourDigitConviction: defaultConv4D,
        fourDigitsSet: [],
        threeDigitsDirect: [],
        threeDigitsSwap: [],
        twoDigitsTop: [],
        twoDigitsBottom: [],
        animalPicks: [],
        confidenceScore: 0,
        rationale: defaultConv3D.strategyReason,
        sourceBreakdown: customWeights || {
          historical: 15,
          dayOfWeek: 12,
          kamlangWan: 12,
          animal: cfg.hasAnimals ? 10 : 0,
          flowMomentum: 12,
          killNumbers: 5,
          crossPosition: 12,
          sumRange: 8,
          expertConsensus: 7,
          aiDeep: 12,
        },
        facebookPostContent: buildV3FbPost(drawDateThai, '---', [], '----', [], [], '⏸️', '⏸️'),
        generatedAt: new Date().toISOString(),
      },
    });
  }

  try {
    const ai = getGenAIClient();
    if (!ai) {
      throw new Error('GEMINI_API_KEY not configured');
    }

    const drawDateThai = targetDate || upcoming.drawDateThai;
    const day = focusDay || upcoming.dayOfWeekThai;
    const latestDraw = draws[0];

    const systemPrompt = `คุณคือผู้เชี่ยวชาญด้านคณิตศาสตร์สถิติและการวิเคราะห์ตัวเลขสำหรับ "${cfg.name}" (Engine V6.0 Dual-Regime: Hanoi Flow-Momentum + Mean-Reversion + Sub-Random Guard)
ผลรางวัลล่าสุด: ${latestDraw.drawDateThai} ออก 3 ตัวท้าย "${latestDraw.threeDigitsTop}" (2 ตัวบน ${latestDraw.twoDigitsTop}, 2 ตัวล่าง ${latestDraw.twoDigitsBottom}${cfg.hasAnimals ? `, สัตว์ ${latestDraw.animalName || '-'}` : ''})
สถานะ Signal Gate ปัจจุบัน: ${single19.signalActionLabel}
ผล Walk-Forward Backtest ย้อนหลัง ${single19.testedDraws} งวดจริง: เข้า ${single19.hitDraws}/${single19.testedDraws} งวด (${single19.hitRatePercent}% | รอบ PLAY เข้า ${single19.gatedHitRatePercent}%) | 12 งวดล่าสุดเข้า ${single19.last12HitDraws}/${single19.last12Tested} (${single19.last12HitRatePercent}%)

ข้อมูลจากเครื่องยนต์ V6.0 สำหรับงวดเป้าหมาย ${drawDateThai} (${day}):
1. รูดหน้า (หลักสิบ) บน-ล่าง (1 ตัว ทุน 20฿ / 2 ตัว ทุน 40฿ จ่าย 90฿/เด้ง): เด่นสุด "${mainD}" | กันรอง "${secD}"
2. สถิติเฉพาะ${day}: เด่นประจำวัน ${stats.dayStats[upcoming.dayOfWeek]?.topDigits.map((t) => t.digit).join(', ') || 'รอสถิติเพิ่มเติม'}
3. เลขล่าสุด 3 งวด (Flow): ${stats.flowDigits.join(', ')}
4. ชุดหลักจาก Scoring Matrix:
   - 3 ตัวเต็งแนะนำ: ${defaultConv3D.mainPick}
   - ชุด 6 กลับ: ${defaultConv3D.permutations6.join(', ')}
   - พอร์ต 15 ชุด: ${defaultConv3D.wheeling15Sets.join(', ')}
   - 2 ตัวบนเด่น (00-99 Matrix): ${defaultConv3D.derivedTwoDigits.topList.join(', ')}
   - 2 ตัวล่างเด่น: ${defaultConv3D.derivedTwoDigits.bottomList.join(', ')}

ส่งผลลัพธ์เป็น JSON ตามโครงสร้างนี้ (ห้ามเปลี่ยนตัวเลขรูดหน้าหลัก "${mainD}" เด็ดขาด):
{
  "highlightMain": "${mainD}",
  "highlightSecondary": "${secD}",
  "runningDigits": ["${mainD}", "${secD}", "${thirdD}"],
  "threeDigitConviction": {
    "mainPick": "${defaultConv3D.mainPick}",
    "confidenceScore": ${defaultConv3D.confidenceScore},
    "positionBreakdown": ${JSON.stringify(defaultConv3D.positionBreakdown)},
    "supportingPicks": ${JSON.stringify(defaultConv3D.supportingPicks)},
    "permutations6": ${JSON.stringify(defaultConv3D.permutations6)},
    "wheeling4Digits": ${JSON.stringify(defaultConv3D.wheeling4Digits)},
    "wheeling4Sets": ${JSON.stringify(defaultConv3D.wheeling4Sets)},
    "wheeling5Digits": ${JSON.stringify(defaultConv3D.wheeling5Digits)},
    "wheeling5Sets": ${JSON.stringify(defaultConv3D.wheeling5Sets)},
    "derivedTwoDigits": {
      "top": "${defaultConv3D.derivedTwoDigits.top}",
      "bottom": "${defaultConv3D.derivedTwoDigits.bottom}"
    },
    "fourDigitJackpot": "${defaultConv3D.fourDigitJackpot}",
    "totalSum": ${defaultConv3D.totalSum},
    "animalLink": { "name": "${defaultConv3D.animalLink.name}", "number": "${defaultConv3D.animalLink.number}" },
    "strategyReason": "คำอธิบายกลยุทธ์ V3 Mean-Reversion + Due-Gap สำหรับ ${cfg.name}"
  },
  "fourDigitsSet": ${JSON.stringify([defaultConv3D.fourDigitJackpot, ...defaultConv4D.supportingPicks])},
  "threeDigitsDirect": ${JSON.stringify([defaultConv3D.mainPick, ...defaultConv3D.supportingPicks])},
  "threeDigitsSwap": ${JSON.stringify(defaultConv3D.permutations6.filter((x) => x !== defaultConv3D.mainPick))},
  "twoDigitsTop": ${JSON.stringify(defaultConv3D.derivedTwoDigits.topList)},
  "twoDigitsBottom": ${JSON.stringify(defaultConv3D.derivedTwoDigits.bottomList)},
  "animalPicks": [
    { "name": "${defaultConv3D.animalLink.name}", "number": "${defaultConv3D.animalLink.number}", "reason": "สอดคล้อง 2 ตัวบน V3" },
    { "name": "${defaultConv3D.animalBackup.name}", "number": "${defaultConv3D.animalBackup.number}", "reason": "สอดคล้อง 2 ตัวล่าง V3" }
  ],
  "confidenceScore": ${defaultConv3D.confidenceScore},
  "rationale": "คำอธิบายกลยุทธ์ Mean-Reversion & Due-Gap สำหรับ${cfg.name} งวด ${drawDateThai}",
  "facebookPostContent": "ข้อความโพสต์ Facebook เต็มรูปแบบสำหรับ ${cfg.name} ที่เน้น วิ่ง/รูด ${mainD}-${secD}, 2 ตัวบน 5 ชุด, และพอร์ต 15 ชุด V3"
}`;

    const userPrompt = `กรุณาสรุปวิเคราะห์ตัวเลข${cfg.name} Engine V3 สำหรับงวด ${drawDateThai} (${day}) หลังผลงวดล่าสุด ${latestDraw.drawDateThai} ออก ${latestDraw.threeDigitsTop} โดยเน้นวิ่ง/รูด ${mainD}-${secD} และ 2 ตัวบน 5 ชุด พร้อมข้อความโพสต์ Facebook`;

    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Gemini request timeout (8s)')), 8000)
    );

    const response = await Promise.race([
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: userPrompt,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: 'application/json',
        },
      }),
      timeoutPromise,
    ]);

    const text = response.text || '{}';
    let parsedData: any;
    try {
      parsedData = JSON.parse(text);
    } catch {
      const clean = text.replace(/```json/g, '').replace(/```/g, '').trim();
      parsedData = JSON.parse(clean);
    }

    const isNonDouble2D = (s: unknown): s is string =>
      typeof s === 'string' && /^\d{2}$/.test(s) && s[0] !== s[1];
    const isNonDouble3D = (s: unknown): s is string =>
      typeof s === 'string' && /^\d{3}$/.test(s) && s[0] !== s[1] && s[1] !== s[2] && s[0] !== s[2];
    const filter2D = (arr: unknown, fallback: string[]) => {
      const cleaned = Array.isArray(arr) ? arr.filter(isNonDouble2D) : [];
      return cleaned.length > 0 ? cleaned : fallback;
    };
    const filter3D = (arr: unknown, fallback: string[]) => {
      const cleaned = Array.isArray(arr) ? arr.filter(isNonDouble3D) : [];
      return cleaned.length > 0 ? cleaned : fallback;
    };

    const conv3D = parsedData.threeDigitConviction || defaultConv3D;
    const main3D = isNonDouble3D(conv3D.mainPick) ? conv3D.mainPick : defaultConv3D.mainPick;
    const top2List = filter2D(parsedData.twoDigitsTop, defaultConv3D.derivedTwoDigits.topList);
    const bot2List = filter2D(parsedData.twoDigitsBottom, defaultConv3D.derivedTwoDigits.bottomList);
    const cleanSupporting3D = filter3D(conv3D.supportingPicks, defaultConv3D.supportingPicks);
    const cleanPerms6 = filter3D(conv3D.permutations6, defaultConv3D.permutations6);
    const cleanDirect3D = filter3D(parsedData.threeDigitsDirect, [main3D, ...cleanSupporting3D]);
    const cleanSwap3D = filter3D(parsedData.threeDigitsSwap, cleanPerms6.filter((x) => x !== main3D));

    const result = {
      lotteryType,
      targetDrawDate: upcoming.drawDate,
      targetDrawDateThai: drawDateThai,
      dayOfWeekThai: day,
      highlightMain: mainD,
      highlightSecondary: secD,
      runningDigits: [mainD, secD, thirdD],
      threeDigitConviction: {
        ...defaultConv3D,
        mainPick: main3D,
        confidenceScore: conv3D.confidenceScore || defaultConv3D.confidenceScore,
        positionBreakdown: conv3D.positionBreakdown || defaultConv3D.positionBreakdown,
        supportingPicks: cleanSupporting3D,
        permutations6: cleanPerms6,
        wheeling4Digits: conv3D.wheeling4Digits || defaultConv3D.wheeling4Digits,
        wheeling4Sets: filter3D(conv3D.wheeling4Sets, defaultConv3D.wheeling4Sets),
        wheeling5Digits: conv3D.wheeling5Digits || defaultConv3D.wheeling5Digits,
        wheeling5Sets: filter3D(conv3D.wheeling5Sets, defaultConv3D.wheeling5Sets),
        derivedTwoDigits: {
          top: top2List[0] || defaultConv3D.derivedTwoDigits.top,
          bottom: bot2List[0] || defaultConv3D.derivedTwoDigits.bottom,
          topList: top2List,
          bottomList: bot2List,
        },
        fourDigitJackpot: conv3D.fourDigitJackpot || defaultConv3D.fourDigitJackpot,
        totalSum: conv3D.totalSum || defaultConv3D.totalSum,
        animalLink: conv3D.animalLink || defaultConv3D.animalLink,
        strategyReason: conv3D.strategyReason || defaultConv3D.strategyReason,
      },
      fourDigitConviction: defaultConv4D,
      fourDigitsSet: parsedData.fourDigitsSet || [defaultConv3D.fourDigitJackpot, ...defaultConv4D.supportingPicks],
      threeDigitsDirect: cleanDirect3D,
      threeDigitsSwap: cleanSwap3D,
      twoDigitsTop: top2List,
      twoDigitsBottom: bot2List,
      animalPicks: cfg.hasAnimals
        ? parsedData.animalPicks || [
            { name: defaultConv3D.animalLink.name, number: defaultConv3D.animalLink.number, reason: `สอดคล้อง 2 ตัวบนเด่น ${defaultConv3D.derivedTwoDigits.top}` },
            { name: defaultConv3D.animalBackup.name, number: defaultConv3D.animalBackup.number, reason: `สอดคล้อง 2 ตัวล่างกำลัง${day}` },
          ]
        : [],
      confidenceScore: parsedData.confidenceScore || defaultConv3D.confidenceScore,
      rationale: parsedData.rationale || defaultConv3D.strategyReason,
      sourceBreakdown: customWeights || {
        historical: 15,
        dayOfWeek: 12,
        kamlangWan: 12,
        animal: cfg.hasAnimals ? 10 : 0,
        flowMomentum: 12,
        killNumbers: 5,
        crossPosition: 12,
        sumRange: 8,
        expertConsensus: 7,
        aiDeep: 12,
      },
      facebookPostContent:
        parsedData.facebookPostContent ||
        buildV3FbPost(
          drawDateThai,
          main3D,
          conv3D.permutations6 || defaultConv3D.permutations6,
          conv3D.fourDigitJackpot || defaultConv3D.fourDigitJackpot,
          top2List,
          bot2List,
          mainD,
          secD
        ),
      generatedAt: new Date().toISOString(),
    };

    res.json({ success: true, result });
  } catch (err: any) {
    console.warn(`AI API temporarily unavailable for ${lotteryType}, using V3/V4 conviction engine:`, err?.message || err);
    const main3D = defaultConv3D.mainPick;
    const top2List = defaultConv3D.derivedTwoDigits.topList;
    const bot2List = defaultConv3D.derivedTwoDigits.bottomList;

    const fallbackResult = {
      lotteryType,
      targetDrawDate: upcoming.drawDate,
      targetDrawDateThai: upcoming.drawDateThai,
      dayOfWeekThai: upcoming.dayOfWeekThai,
      highlightMain: mainD,
      highlightSecondary: secD,
      runningDigits: [mainD, secD, thirdD],
      threeDigitConviction: defaultConv3D,
      fourDigitConviction: defaultConv4D,
      fourDigitsSet: [defaultConv3D.fourDigitJackpot, ...defaultConv4D.supportingPicks],
      threeDigitsDirect: [main3D, ...defaultConv3D.supportingPicks],
      threeDigitsSwap: defaultConv3D.permutations6.filter((x: string) => x !== main3D),
      twoDigitsTop: top2List,
      twoDigitsBottom: bot2List,
      animalPicks: cfg.hasAnimals
        ? [
            { name: defaultConv3D.animalLink.name, number: defaultConv3D.animalLink.number, reason: `สอดคล้อง 2 ตัวบนเด่น ${defaultConv3D.derivedTwoDigits.top}` },
            { name: defaultConv3D.animalBackup.name, number: defaultConv3D.animalBackup.number, reason: `สอดคล้อง 2 ตัวล่างกำลัง${upcoming.dayOfWeekThai}` },
          ]
        : [],
      confidenceScore: defaultConv3D.confidenceScore,
      rationale: defaultConv3D.strategyReason,
      sourceBreakdown: {
        historical: 15,
        dayOfWeek: 12,
        kamlangWan: 12,
        animal: cfg.hasAnimals ? 10 : 0,
        flowMomentum: 12,
        killNumbers: 5,
        crossPosition: 12,
        sumRange: 8,
        expertConsensus: 7,
        aiDeep: 12,
      },
      facebookPostContent: buildV3FbPost(
        upcoming.drawDateThai,
        main3D,
        defaultConv3D.permutations6,
        defaultConv3D.fourDigitJackpot,
        top2List,
        bot2List,
        mainD,
        secD
      ),
      generatedAt: new Date().toISOString(),
    };

    res.json({ success: true, result: fallbackResult });
  }
});

// Facebook Config & Posts APIs
app.get('/api/facebook/config', (_req: Request, res: Response) => {
  res.json({ success: true, config: fbConfig });
});

app.post('/api/facebook/config', (req: Request, res: Response) => {
  const newConfig = { ...fbConfig, ...req.body };
  fbConfig = newConfig;
  saveConfig(fbConfig);
  res.json({ success: true, config: fbConfig });
});

// Per-market isolated V3 Engine Configuration API
app.get('/api/v3/config', (_req: Request, res: Response) => {
  res.json({ success: true, configs: v3MarketConfigs });
});

app.post('/api/v3/config', (req: Request, res: Response) => {
  const { lotteryType: rawType, config } = req.body || {};
  const lt = resolveLotteryType(rawType);
  if (!config || typeof config !== 'object' || !config.weights) {
    return res.status(400).json({ success: false, error: 'ข้อมูลการตั้งค่า V3 ไม่ถูกต้อง' });
  }
  const cleanCfg: TensDigitEngineConfig = {
    weights: {
      w1: Math.max(0, Number(config.weights.w1) || 0),
      w2: Math.max(0, Number(config.weights.w2) || 0),
      w3: Math.max(0, Number(config.weights.w3) || 0),
      w4: Math.max(0, Number(config.weights.w4) || 0),
    },
    dayFactorEnabled: Boolean(config.dayFactorEnabled),
    dayFactorMode: config.dayFactorMode === 'traditional' ? 'traditional' : 'empirical',
    adaptiveCalibrationEnabled: config.adaptiveCalibrationEnabled !== false,
    strictTrueGreenEnabled: config.strictTrueGreenEnabled !== false,
  };
  v3MarketConfigs = { ...v3MarketConfigs, [lt]: cleanCfg };
  saveV3MarketConfigs(v3MarketConfigs);
  return res.json({ success: true, lotteryType: lt, config: cleanCfg, configs: v3MarketConfigs });
});

app.post('/api/facebook/test-token', async (req: Request, res: Response) => {
  const { pageId, pageAccessToken } = req.body;
  if (!pageId || !pageAccessToken) {
    return res.status(400).json({
      success: false,
      error: 'กรุณากรอก Page ID และ Page Access Token ให้ครบถ้วน',
    });
  }

  try {
    const url = `https://graph.facebook.com/v19.0/${pageId}?fields=id,name,fan_count,verification_status&access_token=${encodeURIComponent(
      pageAccessToken
    )}`;
    const fbRes = await fetch(url);
    const fbData = await fbRes.json();

    if (fbData.error) {
      fbConfig.status = 'disconnected';
      saveConfig(fbConfig);
      return res.status(400).json({
        success: false,
        error: `Facebook Graph API Error: ${fbData.error.message} (Code: ${fbData.error.code})`,
      });
    }

    fbConfig.status = 'connected';
    fbConfig.pageName = fbData.name || fbConfig.pageName;
    fbConfig.lastSyncTime = new Date().toISOString();
    saveConfig(fbConfig);

    res.json({
      success: true,
      data: fbData,
      message: `เชื่อมต่อกับเพจ "${fbData.name}" สำเร็จเรียบร้อย! พร้อมใช้งานระบบโพสต์อัตโนมัติ`,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: `ไม่สามารถเชื่อมต่อไปยัง Facebook ได้: ${err.message}`,
    });
  }
});

app.get('/api/facebook/posts', (_req: Request, res: Response) => {
  res.json({ success: true, posts: scheduledPosts });
});

app.post('/api/facebook/posts', (req: Request, res: Response) => {
  const post: ScheduledPost = req.body;
  const existingIndex = scheduledPosts.findIndex((p) => p.id === post.id);

  if (existingIndex >= 0) {
    scheduledPosts[existingIndex] = { ...scheduledPosts[existingIndex], ...post };
  } else {
    scheduledPosts.unshift(post);
  }

  savePosts(scheduledPosts);
  res.json({ success: true, post, posts: scheduledPosts });
});

app.post('/api/facebook/publish-now', async (req: Request, res: Response) => {
  const { postId, content } = req.body;
  const postIndex = scheduledPosts.findIndex((p) => p.id === postId);
  const targetPost = postIndex >= 0 ? scheduledPosts[postIndex] : null;

  const textToPost = content || (targetPost ? targetPost.content : '');

  if (!textToPost) {
    return res.status(400).json({ success: false, error: 'ไม่มีเนื้อหาข้อความที่จะโพสต์' });
  }

  if (fbConfig.pageId && fbConfig.pageAccessToken && fbConfig.pageAccessToken.length > 20) {
    try {
      const graphUrl = `https://graph.facebook.com/v19.0/${fbConfig.pageId}/feed`;
      const response = await fetch(graphUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToPost,
          access_token: fbConfig.pageAccessToken,
        }),
      });

      const data = await response.json();
      if (data.error) {
        if (targetPost) {
          targetPost.status = 'failed';
          targetPost.errorLog = data.error.message;
          savePosts(scheduledPosts);
        }
        return res.status(400).json({
          success: false,
          error: `Facebook API: ${data.error.message}`,
        });
      }

      if (targetPost) {
        targetPost.status = 'published';
        targetPost.publishedAt = new Date().toISOString();
        targetPost.facebookPostId = data.id;
        savePosts(scheduledPosts);
      }

      return res.json({
        success: true,
        facebookPostId: data.id,
        isSimulated: false,
        message: 'โพสต์ไปยังเพจ Facebook จริงสำเร็จเรียบร้อย!',
        posts: scheduledPosts,
      });
    } catch (err: any) {
      if (targetPost) {
        targetPost.status = 'failed';
        targetPost.errorLog = err.message;
        savePosts(scheduledPosts);
      }
      return res.status(500).json({
        success: false,
        error: `เกิดข้อผิดพลาดในการเชื่อมต่อ Facebook: ${err.message}`,
      });
    }
  }

  const simulatedPostId = `fb_${Date.now()}_simulated`;
  if (targetPost) {
    targetPost.status = 'published';
    targetPost.publishedAt = new Date().toISOString();
    targetPost.facebookPostId = simulatedPostId;
    savePosts(scheduledPosts);
  }

  return res.json({
    success: true,
    facebookPostId: simulatedPostId,
    isSimulated: true,
    message: 'จำลองการโพสต์สำเร็จเรียบร้อย! (สามารถใส่ Facebook Page Token ในแท็บตั้งค่าเพื่อเชื่อมต่อกับเพจจริง)',
    posts: scheduledPosts,
  });
});

// ==========================================
// Telegram Group Notification Bot API System
// ==========================================
export interface TelegramNotificationConfig {
  enabled: boolean;
  botToken: string;
  chatId: string;
  topicThreadId?: string;
  pinMessage?: boolean;
  disableNotification?: boolean;
  hoursAhead: number;
  customAlertTime: string;
  earlyAlertTime?: string;
  preDrawAlertTime?: string;
  enabledLotteries?: LotteryType[];
  targetTime: string;
  status: 'connected' | 'disconnected' | 'testing';
  botUsername?: string;
  lastNotifiedDate?: string;
  lastAttemptDate?: string;
  lastNotifiedByType?: Partial<Record<LotteryType, string>>;
  lastAttemptByType?: Partial<Record<LotteryType, string>>;
  sentLog?: Record<string, string>; // key: "${marketId}_${YYYY-MM-DD}" -> ISO timestamp
  lastSyncTime?: string;
}

export interface TelegramNotificationLog {
  id: string;
  sentAt: string;
  lotteryType?: LotteryType;
  drawDate: string;
  drawDateThai: string;
  status: 'success' | 'failed' | 'simulated';
  recipient: string;
  numbersSummary: string;
  messagePreview: string;
  error?: string;
}

const TELEGRAM_CONFIG_FILENAME = '.telegram_config.json';
const TELEGRAM_LOGS_FILENAME = '.telegram_logs.json';

function getEffectiveTelegramToken(overrideToken?: string): string {
  return (overrideToken || telegramConfig?.botToken || process.env.TELEGRAM_BOT_TOKEN || '').trim();
}

function getEffectiveTelegramChatId(overrideChatId?: string): string {
  return (overrideChatId || telegramConfig?.chatId || process.env.TELEGRAM_CHAT_ID || '').trim();
}

function parseTelegramChatIds(rawChatId: string): string[] {
  return rawChatId
    .split(/[\n,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function normalizeEnabledLotteries(input?: any): LotteryType[] {
  if (Array.isArray(input) && input.length > 0) {
    const filtered = input.map(resolveLotteryType);
    return Array.from(new Set(filtered));
  }
  return [...ALL_LOTTERY_TYPES];
}

function loadTelegramConfig(): TelegramNotificationConfig {
  const envAlertTime = (process.env.TELEGRAM_ALERT_TIME || '').trim();
  const envEarlyAlertTime = (process.env.TELEGRAM_EARLY_ALERT_TIME || '').trim();
  const envPreDrawAlertTime = (process.env.TELEGRAM_PREDRAW_ALERT_TIME || '').trim();
  const defaultAlert = /^\d{1,2}:\d{2}$/.test(envAlertTime) ? envAlertTime : '17:30';
  const defaultEarly = /^\d{1,2}:\d{2}$/.test(envEarlyAlertTime) ? envEarlyAlertTime : '16:30';
  const defaultPreDraw = /^\d{1,2}:\d{2}$/.test(envPreDrawAlertTime) ? envPreDrawAlertTime : '18:00';
  const defaultTimeInfo = computeTargetAlertTime(2, defaultAlert);

  const data = readJsonFile<any>(TELEGRAM_CONFIG_FILENAME);
  if (data) {
    const hoursAhead = data.hoursAhead || 2;
    const resolvedCustomTime = /^\d{1,2}:\d{2}$/.test(envAlertTime)
      ? envAlertTime
      : data.customAlertTime || defaultAlert;
    const timeInfo = computeTargetAlertTime(hoursAhead, resolvedCustomTime);
    const earlyAlert = /^\d{1,2}:\d{2}$/.test(envEarlyAlertTime)
      ? envEarlyAlertTime
      : /^\d{1,2}:\d{2}$/.test(data.earlyAlertTime || '')
      ? data.earlyAlertTime
      : defaultEarly;
    const preDrawAlert = /^\d{1,2}:\d{2}$/.test(envPreDrawAlertTime)
      ? envPreDrawAlertTime
      : /^\d{1,2}:\d{2}$/.test(data.preDrawAlertTime || '')
      ? data.preDrawAlertTime
      : defaultPreDraw;
    return {
      enabled: data.enabled ?? true,
      botToken: data.botToken || '',
      chatId: data.chatId || '',
      topicThreadId: data.topicThreadId || '',
      pinMessage: data.pinMessage ?? false,
      disableNotification: data.disableNotification ?? false,
      hoursAhead,
      customAlertTime: `${String(timeInfo.hour).padStart(2, '0')}:${String(timeInfo.minute).padStart(2, '0')}`,
      earlyAlertTime: earlyAlert,
      preDrawAlertTime: preDrawAlert,
      enabledLotteries: normalizeEnabledLotteries(data.enabledLotteries),
      targetTime: data.targetTime || timeInfo.label,
      status: data.status || 'connected',
      botUsername: data.botUsername,
      lastNotifiedDate: data.lastNotifiedDate,
      lastAttemptDate: data.lastAttemptDate,
      lastNotifiedByType: data.lastNotifiedByType || (data.lastNotifiedDate ? { lao: data.lastNotifiedDate } : {}),
      lastAttemptByType: data.lastAttemptByType || {},
      lastSyncTime: data.lastSyncTime,
    };
  }

  return {
    enabled: true,
    botToken: '',
    chatId: '',
    topicThreadId: '',
    pinMessage: false,
    disableNotification: false,
    hoursAhead: 2,
    customAlertTime: `${String(defaultTimeInfo.hour).padStart(2, '0')}:${String(defaultTimeInfo.minute).padStart(2, '0')}`,
    earlyAlertTime: defaultEarly,
    preDrawAlertTime: defaultPreDraw,
    enabledLotteries: [...ALL_LOTTERY_TYPES],
    targetTime: defaultTimeInfo.label,
    status: 'connected',
    lastNotifiedByType: {},
    lastAttemptByType: {},
  };
}

function saveTelegramConfig(cfg: TelegramNotificationConfig) {
  writeJsonFile(TELEGRAM_CONFIG_FILENAME, cfg);
}

function loadTelegramLogs(): TelegramNotificationLog[] {
  const parsed = readJsonFile<TelegramNotificationLog[]>(TELEGRAM_LOGS_FILENAME);
  return Array.isArray(parsed) ? parsed : [];
}

function saveTelegramLogs(logs: TelegramNotificationLog[]) {
  writeJsonFile(TELEGRAM_LOGS_FILENAME, logs);
}

let telegramConfig = loadTelegramConfig();
let telegramLogs = loadTelegramLogs();

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function getAlertTimeInfoForLottery(lt: LotteryType) {
  if (lt === 'lao') {
    return computeTargetAlertTime(telegramConfig.hoursAhead, telegramConfig.customAlertTime);
  }
  if (lt === 'hanoi' || lt === 'malay') {
    return computeTargetAlertTime(2, telegramConfig.earlyAlertTime || '16:30');
  }
  if (isStockLottery(lt)) {
    return computeTargetAlertTime(1, LOTTERY_CONFIGS[lt].defaultAlertTime);
  }
  return computeTargetAlertTime(2, telegramConfig.preDrawAlertTime || LOTTERY_CONFIGS[lt].defaultAlertTime);
}

export function buildDefaultTelegramMessage(
  upcoming: ReturnType<typeof getUpcomingLaoDraw>,
  _stats: ReturnType<typeof computeComprehensiveStats>,
  lotteryType: LotteryType = 'lao',
  drawsInput?: LaoLotteryDraw[]
) {
  const draws = drawsInput && drawsInput.length > 0 ? drawsInput : getAllDraws(lotteryType);
  const liveV3 = computeLiveMarketV3Report(
    draws,
    lotteryType,
    upcoming.drawDate,
    upcoming.drawDateThai,
    getV3ConfigForMarket(lotteryType),
    200
  );
  return buildV3TelegramMessage(lotteryType, upcoming.drawDateThai, liveV3.report);
}

function getTelegramSchedulerStatus() {
  const now = new Date();
  const bangkokTime = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  const dayOfWeek = bangkokTime.getUTCDay();
  const currentHour = bangkokTime.getUTCHours();
  const currentMin = bangkokTime.getUTCMinutes();
  const todayStr = bangkokTime.toISOString().slice(0, 10);
  const thaiDays = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];

  const enabledLotteries = normalizeEnabledLotteries(telegramConfig.enabledLotteries);
  const isDrawDay = enabledLotteries.some((lt) => isLotteryAlertOnDate(LOTTERY_CONFIGS[lt], bangkokTime));

  const timeInfo = computeTargetAlertTime(telegramConfig.hoursAhead, telegramConfig.customAlertTime);
  const earlyTimeInfo = computeTargetAlertTime(2, telegramConfig.earlyAlertTime || '16:30');
  const preDrawTimeInfo = computeTargetAlertTime(2, telegramConfig.preDrawAlertTime || '18:00');
  const currentTotalMin = currentHour * 60 + currentMin;
  const targetTotalMin = timeInfo.hour * 60 + timeInfo.minute;

  const effectiveToken = getEffectiveTelegramToken();
  const effectiveChatIds = parseTelegramChatIds(getEffectiveTelegramChatId());
  const hasEnvToken = Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_BOT_TOKEN.trim().length > 20);
  const hasEnvChatId = Boolean(process.env.TELEGRAM_CHAT_ID && parseTelegramChatIds(process.env.TELEGRAM_CHAT_ID).length > 0);
  const hasToken = Boolean(effectiveToken.length > 20);
  const hasChatId = effectiveChatIds.length > 0;

  const byTypeStatus = ALL_LOTTERY_TYPES.reduce((acc, lt) => {
    const cfg = LOTTERY_CONFIGS[lt];
    acc[lt] = {
      enabled: enabledLotteries.includes(lt),
      isDrawDayToday: isLotteryDrawOnDate(cfg, bangkokTime),
      isAlertDayToday: isLotteryAlertOnDate(cfg, bangkokTime),
      alertDaysBefore: cfg.alertDaysBefore || 0,
      alertTimeLabel: getAlertTimeInfoForLottery(lt).label,
      drawTimeLabel: cfg.drawTimeLabel,
      notifiedToday: telegramConfig.lastNotifiedByType?.[lt] === todayStr,
    };
    return acc;
  }, {} as Record<LotteryType, any>);

  const alreadyNotifiedToday =
    enabledLotteries
      .filter((lt) => isLotteryAlertOnDate(LOTTERY_CONFIGS[lt], bangkokTime))
      .every((lt) => telegramConfig.lastNotifiedByType?.[lt] === todayStr) &&
    enabledLotteries.some((lt) => isLotteryAlertOnDate(LOTTERY_CONFIGS[lt], bangkokTime));

  return {
    serverBangkokTime: `${String(currentHour).padStart(2, '0')}:${String(currentMin).padStart(2, '0')} น.`,
    serverBangkokDate: todayStr,
    dayOfWeekThai: thaiDays[dayOfWeek],
    isDrawDay,
    targetAlertTime: timeInfo.label,
    targetAlertHHMM: `${String(timeInfo.hour).padStart(2, '0')}:${String(timeInfo.minute).padStart(2, '0')}`,
    earlyAlertTime: earlyTimeInfo.label,
    earlyAlertHHMM: `${String(earlyTimeInfo.hour).padStart(2, '0')}:${String(earlyTimeInfo.minute).padStart(2, '0')}`,
    preDrawAlertTime: preDrawTimeInfo.label,
    preDrawAlertHHMM: `${String(preDrawTimeInfo.hour).padStart(2, '0')}:${String(preDrawTimeInfo.minute).padStart(2, '0')}`,
    isPastAlertTimeToday: currentTotalMin >= targetTotalMin,
    isBeforeDrawToday: currentTotalMin <= 20 * 60 + 30,
    enabled: telegramConfig.enabled,
    enabledLotteries,
    byTypeStatus,
    hasToken,
    hasChatId,
    groupCount: effectiveChatIds.length,
    envConfigured: {
      hasEnvToken,
      hasEnvChatId,
    },
    configSaved: fs.existsSync(path.join(RUNTIME_DIR, TELEGRAM_CONFIG_FILENAME)) || (hasEnvToken && hasEnvChatId),
    alreadyNotifiedToday,
    lastNotifiedDate: telegramConfig.lastNotifiedDate || null,
    lastSyncTime: telegramConfig.lastSyncTime || null,
    runtimeMode: isVercelRuntime ? 'vercel-serverless' : 'node-server',
  };
}

// =========================================================================
// Cross-Instance / Same-Host Telegram Deduplication & Atomic Lock Layer
// - Priority 1: Upstash Redis / Vercel KV REST (SET ... NX EX) if configured
// - Priority 2: OS-level atomic lock files (O_CREAT | O_EXCL) + persisted config
// - Priority 3: In-memory claim map & short-window message-hash dedup
// =========================================================================
interface TelegramSendClaim {
  key: string;
  lockPath: string;
  usedRedis: boolean;
  acquired: boolean;
  reason?: string;
}

const CLAIM_SENDING_TTL_SEC = 300; // 5 minutes while sending
const CLAIM_SENT_TTL_SEC = 90000; // 25 hours after successful send
const MEMORY_DEDUP_MS = 25 * 60 * 60 * 1000;
const MANUAL_DEDUP_MS = 15 * 1000; // Prevent accidental double-clicks on test-send
const inFlightOrSentClaims = new Map<string, { status: 'sending' | 'sent'; expiresAt: number }>();
const recentDispatchHashes = new Map<string, number>();

function getRedisRestConfig(): { url: string; token: string } | null {
  const url = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').trim().replace(/\/+$/, '');
  const token = (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  if (!url || !token) return null;
  return { url, token };
}

async function execRedisRestCommand(args: Array<string | number>): Promise<any | null> {
  const cfg = getRedisRestConfig();
  if (!cfg) return null;
  try {
    const res = await fetch(cfg.url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(args),
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const data = await res.json().catch(() => null);
    return data && 'result' in data ? data.result : null;
  } catch {
    return null;
  }
}

const inFlightSentLogKeys = new Set<string>();

function buildSentLogKey(marketId: LotteryType, dateStr: string): string {
  return `${marketId}_${dateStr}`;
}

function hasSentLog(marketId: LotteryType, dateStr: string): boolean {
  const key = buildSentLogKey(marketId, dateStr);
  return Boolean(inFlightSentLogKeys.has(key) || telegramConfig.sentLog?.[key]);
}

function pruneSentLog(logMap?: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {};
  if (!logMap || typeof logMap !== 'object') return out;
  const cutoffMs = Date.now() - 35 * 24 * 60 * 60 * 1000;
  for (const [k, ts] of Object.entries(logMap)) {
    if (!ts) continue;
    const parsed = Date.parse(ts);
    if (Number.isNaN(parsed) || parsed >= cutoffMs) {
      out[k] = ts;
    }
  }
  return out;
}

function buildTelegramClaimKey(chatIds: string[], lotteryType: LotteryType, todayStr: string): string {
  const sortedChats = [...chatIds].sort().join(',');
  const chatHash = crypto.createHash('sha256').update(sortedChats || 'default').digest('hex').slice(0, 12);
  return `tg_alert_claim:${chatHash}:${lotteryType}:${todayStr}`;
}

function syncTelegramConfigFlagsFromDisk() {
  const disk = readJsonFile<Partial<TelegramNotificationConfig>>(TELEGRAM_CONFIG_FILENAME);
  if (!disk) return;

  const mergeNewerDates = (
    diskMap?: Partial<Record<LotteryType, string>>,
    memMap?: Partial<Record<LotteryType, string>>
  ): Partial<Record<LotteryType, string>> => {
    const out: Partial<Record<LotteryType, string>> = { ...(memMap || {}) };
    for (const [k, v] of Object.entries(diskMap || {})) {
      const key = k as LotteryType;
      if (v && (!out[key] || v > out[key]!)) {
        out[key] = v;
      }
    }
    return out;
  };

  telegramConfig.lastNotifiedByType = mergeNewerDates(
    disk.lastNotifiedByType,
    telegramConfig.lastNotifiedByType
  );
  telegramConfig.lastAttemptByType = mergeNewerDates(
    disk.lastAttemptByType,
    telegramConfig.lastAttemptByType
  );
  telegramConfig.sentLog = pruneSentLog({
    ...(telegramConfig.sentLog || {}),
    ...(disk.sentLog || {}),
  });
  if (
    disk.lastNotifiedDate &&
    (!telegramConfig.lastNotifiedDate || disk.lastNotifiedDate > telegramConfig.lastNotifiedDate)
  ) {
    telegramConfig.lastNotifiedDate = disk.lastNotifiedDate;
  }
}

async function acquireTelegramSendClaim(key: string): Promise<TelegramSendClaim> {
  const safeName = key.replace(/[^a-zA-Z0-9_-]/g, '_');
  const lockPath = path.join(RUNTIME_DIR, `.${safeName}.lock`);
  const now = Date.now();

  // 1. In-memory fast check
  const mem = inFlightOrSentClaims.get(key);
  if (mem && mem.expiresAt > now) {
    return { key, lockPath, usedRedis: false, acquired: false, reason: `memory:${mem.status}` };
  }

  // 2. Distributed Redis/KV atomic lock (cross-container & cross-deployment on Vercel)
  let usedRedis = false;
  if (getRedisRestConfig()) {
    const res = await execRedisRestCommand(['SET', key, `sending:${now}`, 'EX', CLAIM_SENDING_TTL_SEC, 'NX']);
    if (res === 'OK') {
      usedRedis = true;
    } else if (res !== null) {
      // Redis answered definitively that another instance already claimed/sent this key
      inFlightOrSentClaims.set(key, { status: 'sent', expiresAt: now + CLAIM_SENDING_TTL_SEC * 1000 });
      return { key, lockPath, usedRedis: false, acquired: false, reason: 'redis:already-claimed' };
    }
  }

  // 3. OS-level atomic lock file (prevents overlapping sends on the same host)
  try {
    const fd = fs.openSync(lockPath, 'wx');
    fs.writeFileSync(fd, JSON.stringify({ status: 'sending', ts: now }), 'utf-8');
    fs.closeSync(fd);
  } catch (err: any) {
    if (err?.code === 'EEXIST') {
      try {
        const existing = JSON.parse(fs.readFileSync(lockPath, 'utf-8'));
        const isSent = existing?.status === 'sent' && now - (existing?.ts || 0) < MEMORY_DEDUP_MS;
        const isActiveSending = existing?.status === 'sending' && now - (existing?.ts || 0) < CLAIM_SENDING_TTL_SEC * 1000;
        if (isSent || isActiveSending) {
          if (usedRedis) await execRedisRestCommand(['DEL', key]);
          inFlightOrSentClaims.set(key, {
            status: isSent ? 'sent' : 'sending',
            expiresAt: now + (isSent ? MEMORY_DEDUP_MS : CLAIM_SENDING_TTL_SEC * 1000),
          });
          return { key, lockPath, usedRedis: false, acquired: false, reason: `file:${existing?.status}` };
        }
        // Stale lock file from crashed attempt -> take over atomically
        fs.writeFileSync(lockPath, JSON.stringify({ status: 'sending', ts: now }), 'utf-8');
      } catch {
        if (usedRedis) await execRedisRestCommand(['DEL', key]);
        return { key, lockPath, usedRedis: false, acquired: false, reason: 'file:busy' };
      }
    }
  }

  inFlightOrSentClaims.set(key, { status: 'sending', expiresAt: now + CLAIM_SENDING_TTL_SEC * 1000 });
  return { key, lockPath, usedRedis, acquired: true };
}

async function markTelegramSendClaimSent(claim: TelegramSendClaim) {
  const now = Date.now();
  inFlightOrSentClaims.set(claim.key, { status: 'sent', expiresAt: now + MEMORY_DEDUP_MS });
  try {
    fs.writeFileSync(claim.lockPath, JSON.stringify({ status: 'sent', ts: now }), 'utf-8');
  } catch {}
  if (claim.usedRedis) {
    await execRedisRestCommand(['SET', claim.key, `sent:${now}`, 'EX', CLAIM_SENT_TTL_SEC]);
  }
}

async function releaseTelegramSendClaimOnFailure(claim: TelegramSendClaim) {
  inFlightOrSentClaims.delete(claim.key);
  try {
    if (fs.existsSync(claim.lockPath)) fs.unlinkSync(claim.lockPath);
  } catch {}
  if (claim.usedRedis) {
    await execRedisRestCommand(['DEL', claim.key]);
  }
}

async function dispatchTelegramNotification(
  message: string,
  overrideChatId?: string,
  overrideToken?: string,
  options?: {
    topicThreadId?: string;
    pinMessage?: boolean;
    disableNotification?: boolean;
    dedupWindowMs?: number;
  }
): Promise<{ success: boolean; message: string; isSimulated?: boolean; skippedDuplicate?: boolean; details?: any }> {
  const token = getEffectiveTelegramToken(overrideToken);
  const rawChatId = getEffectiveTelegramChatId(overrideChatId);
  const chatIds = parseTelegramChatIds(rawChatId);

  if (token && token.length > 20) {
    if (chatIds.length === 0) {
      return {
        success: false,
        message: 'กรุณากรอก Telegram Group Chat ID (เช่น -1001234567890) หรือกดปุ่ม "🔍 ค้นหากลุ่มอัตโนมัติ"',
        isSimulated: false,
      };
    }

    // Content-hash dedup inside same process to stop rapid double-triggers / double-clicks
    const dedupWindowMs = options?.dedupWindowMs ?? MANUAL_DEDUP_MS;
    const msgHash = crypto
      .createHash('sha256')
      .update(`${[...chatIds].sort().join(',')}|${message.trim()}`)
      .digest('hex')
      .slice(0, 24);
    const nowMs = Date.now();
    const lastSentAt = recentDispatchHashes.get(msgHash);
    if (dedupWindowMs > 0 && lastSentAt && nowMs - lastSentAt < dedupWindowMs) {
      return {
        success: true,
        skippedDuplicate: true,
        message: 'ข้ามการส่งซ้ำอัตโนมัติ (ข้อความเดียวกันเพิ่งถูกส่งไปแล้ว)',
        isSimulated: false,
      };
    }
    // Prune stale hashes
    if (recentDispatchHashes.size > 200) {
      for (const [h, ts] of recentDispatchHashes.entries()) {
        if (nowMs - ts > MEMORY_DEDUP_MS) recentDispatchHashes.delete(h);
      }
    }
    // Reserve immediately before awaiting network
    recentDispatchHashes.set(msgHash, nowMs);

    const threadIdStr = (options?.topicThreadId ?? telegramConfig.topicThreadId ?? '').trim();
    const threadId = threadIdStr && /^\d+$/.test(threadIdStr) ? parseInt(threadIdStr, 10) : undefined;
    const shouldPin = options?.pinMessage ?? telegramConfig.pinMessage ?? false;
    const silent = options?.disableNotification ?? telegramConfig.disableNotification ?? false;
    const looksLikeHtml = /<(b|i|code|pre|strong|em|u|s)\b/i.test(message);
    const safeText = looksLikeHtml
      ? sanitizeTelegramHtmlMessage(message)
      : message.replace(/</g, '').replace(/>/g, '');

    const successes: string[] = [];
    const failures: string[] = [];

    for (const cid of chatIds) {
      try {
        const endpoint = `https://api.telegram.org/bot${token}/sendMessage`;
        const payload: Record<string, any> = {
          chat_id: cid,
          text: safeText,
          disable_notification: silent,
        };
        if (looksLikeHtml) payload.parse_mode = 'HTML';
        if (threadId) payload.message_thread_id = threadId;

        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(10000),
        });
        const data = await response.json().catch(() => ({}));

        if (!response.ok || !data.ok) {
          const desc = String(data.description || `HTTP ${response.status}`);
          let friendly = desc;
          if (response.status === 401 || desc.includes('Unauthorized')) {
            friendly = 'Telegram Bot Token ไม่ถูกต้อง (กรุณาคัดลอก Token จาก @BotFather ให้ครบถ้วน)';
          } else if (desc.includes('chat not found')) {
            friendly = `ไม่พบกลุ่ม Chat ID "${cid}" (ตรวจสอบว่าได้เพิ่มบอทเข้ากลุ่ม Telegram และส่งข้อความทักทายในกลุ่มอย่างน้อย 1 ครั้งแล้ว)`;
          } else if (desc.includes('bot was kicked') || desc.includes('not a member') || response.status === 403) {
            friendly = `บอทไม่มีสิทธิ์ส่งข้อความในกลุ่ม "${cid}" หรือถูกลบออกจากกลุ่ม (กรุณาเพิ่มบอทกลับเข้ากลุ่ม)`;
          } else if (desc.includes('not enough rights')) {
            friendly = `กลุ่ม "${cid}" ปิดสิทธิ์ไม่ให้บอทส่งข้อความ (กรุณาตั้งบอทเป็น Admin หรือเปิดสิทธิ์ Send Messages)`;
          }
          failures.push(`${cid}: ${friendly}`);
          continue;
        }

        successes.push(cid);

        if (shouldPin && data.result?.message_id) {
          await fetch(`https://api.telegram.org/bot${token}/pinChatMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chat_id: cid,
              message_id: data.result.message_id,
              disable_notification: true,
            }),
            signal: AbortSignal.timeout(5000),
          }).catch(() => {});
        }
      } catch (err: any) {
        failures.push(`${cid}: ${err.message}`);
      }
    }

    if (successes.length > 0 && failures.length === 0) {
      telegramConfig.status = 'connected';
      telegramConfig.lastSyncTime = new Date().toISOString();
      saveTelegramConfig(telegramConfig);
      return {
        success: true,
        message: `ส่งแจ้งเตือนเข้ากลุ่ม Telegram สำเร็จแล้ว! (${successes.join(', ')})`,
        isSimulated: false,
      };
    }

    if (successes.length > 0 && failures.length > 0) {
      return {
        success: true,
        message: `ส่งสำเร็จ ${successes.length} กลุ่ม (${successes.join(', ')}) แต่ไม่สำเร็จ ${failures.length} กลุ่ม: ${failures.join(' | ')}`,
        isSimulated: false,
      };
    }

    recentDispatchHashes.delete(msgHash);
    return {
      success: false,
      message: failures.join(' | '),
      isSimulated: false,
    };
  }

  return {
    success: true,
    message: 'จำลองการส่งเข้ากลุ่ม Telegram สำเร็จ (ยังไม่ได้ใส่ Bot Token — กรุณากรอก Token จาก @BotFather หรือตั้งค่าใน Secrets เพื่อส่งเข้ากลุ่มจริง)',
    isSimulated: true,
  };
}

let isTelegramSchedulerRunning = false;

const STOCK_CRON_GROUPS: Record<
  'stock_morning' | 'stock_afternoon' | 'stock_evening' | 'stock_night' | 'stock_1530' | 'stock_1830',
  StockLotteryType[]
> = {
  stock_morning: ['stock_nikkei_m', 'stock_china_m', 'stock_hangseng_m', 'stock_taiwan'],
  stock_afternoon: ['stock_nikkei_a', 'stock_korea', 'stock_china_a', 'stock_hangseng_a'],
  stock_evening: ['stock_singapore', 'stock_thai', 'stock_india', 'stock_egypt'],
  stock_night: ['stock_russia', 'stock_germany', 'stock_uk', 'stock_dowjones'],
  stock_1530: ['stock_singapore', 'stock_thai'],
  stock_1830: ['stock_egypt', 'stock_germany', 'stock_uk', 'stock_dowjones'],
};

type SchedulerSlot =
  | 'morning'
  | 'thai'
  | 'predraw'
  | 'early'
  | 'lao'
  | 'stock_morning'
  | 'stock_afternoon'
  | 'stock_evening'
  | 'stock_night'
  | 'stock_1530'
  | 'stock_1830';

export async function runTelegramAutoScheduler(options?: {
  force?: boolean;
  source?: string;
  lotteryType?: LotteryType;
  slot?: SchedulerSlot;
  allowCronHourGrace?: boolean;
  skipInternalSync?: boolean;
}) {
  if (isTelegramSchedulerRunning) {
    return { triggered: false, reason: 'กำลังประมวลผลรอบส่ง Telegram อยู่' };
  }
  isTelegramSchedulerRunning = true;
  try {
    syncTelegramConfigFlagsFromDisk();
    if (!telegramConfig.enabled && !options?.force) {
      return { triggered: false, reason: 'ระบบแจ้งเตือนกลุ่ม Telegram ถูกปิดอยู่' };
    }

    const now = new Date();
    const bangkokTime = new Date(now.getTime() + 7 * 60 * 60 * 1000);
    const currentHour = bangkokTime.getUTCHours();
    const currentMin = bangkokTime.getUTCMinutes();
    const todayStr = bangkokTime.toISOString().slice(0, 10);
    const currentTotalMin = currentHour * 60 + currentMin;

    const enabledLotteries = normalizeEnabledLotteries(telegramConfig.enabledLotteries);

    let scopedEnabled = enabledLotteries;
    if (options?.slot === 'morning') {
      scopedEnabled = enabledLotteries.filter((lt) => lt === 'baac' || lt === 'gsb');
    } else if (options?.slot === 'thai' || options?.slot === 'predraw') {
      scopedEnabled = enabledLotteries.filter((lt) => lt === 'thai' || lt === 'gsb' || lt === 'baac');
    } else if (options?.slot === 'early') {
      scopedEnabled = enabledLotteries.filter((lt) => lt === 'hanoi' || lt === 'malay');
    } else if (options?.slot === 'lao') {
      scopedEnabled = enabledLotteries.filter((lt) => lt === 'lao');
    } else if (options?.slot && options.slot in STOCK_CRON_GROUPS) {
      const groupSet = new Set<LotteryType>(
        STOCK_CRON_GROUPS[options.slot as keyof typeof STOCK_CRON_GROUPS]
      );
      scopedEnabled = enabledLotteries.filter((lt) => groupSet.has(lt));
    }

    const targetTypes: LotteryType[] = options?.force
      ? options.lotteryType
        ? [options.lotteryType]
        : scopedEnabled.filter((lt) => isLotteryAlertOnDate(LOTTERY_CONFIGS[lt], bangkokTime)).length > 0
        ? scopedEnabled.filter((lt) => isLotteryAlertOnDate(LOTTERY_CONFIGS[lt], bangkokTime))
        : [options.lotteryType || 'lao']
      : options?.lotteryType
      ? scopedEnabled.filter((lt) => lt === options.lotteryType)
      : scopedEnabled;

    const dueTypes: LotteryType[] = [];
    const skipReasons: string[] = [];

    // Vercel Hobby crons trigger anywhere inside the configured UTC hour (up to ~35m earlier than :30)
    const cronGraceMinutes = options?.allowCronHourGrace ? 35 : 0;

    for (const lt of targetTypes) {
      const cfg = LOTTERY_CONFIGS[lt];
      if (!options?.force) {
        if (!isLotteryAlertOnDate(cfg, bangkokTime)) {
          skipReasons.push(
            (cfg.alertDaysBefore || 0) >= 1
              ? `${cfg.shortName}: วันนี้ไม่ใช่รอบเตือนล่วงหน้า 1 วัน`
              : `${cfg.shortName}: วันนี้ไม่ออก`
          );
          continue;
        }
        const alertInfo = getAlertTimeInfoForLottery(lt);
        const alertMin = alertInfo.hour * 60 + alertInfo.minute - cronGraceMinutes;
        if (currentTotalMin < alertMin) {
          skipReasons.push(`${cfg.shortName}: รอ ${alertInfo.label}`);
          continue;
        }
        const effectiveCutoffMin =
          (cfg.alertDaysBefore || 0) >= 1 || lt === 'stock_dowjones' ? 23 * 60 + 55 : cfg.cutoffTotalMin;
        if (currentTotalMin > effectiveCutoffMin) {
          skipReasons.push(`${cfg.shortName}: เลยเวลาส่งแล้ว`);
          continue;
        }
        if (hasSentLog(lt, todayStr)) {
          skipReasons.push(`${cfg.shortName}: กันซ้ำ (${buildSentLogKey(lt, todayStr)} ส่งแล้ว)`);
          continue;
        }
        if (telegramConfig.lastNotifiedByType?.[lt] === todayStr) {
          skipReasons.push(`${cfg.shortName}: ส่งแล้ววันนี้`);
          continue;
        }
        if (telegramConfig.lastAttemptByType?.[lt] === todayStr) {
          skipReasons.push(`${cfg.shortName}: รอตรวจ Token/ChatID`);
          continue;
        }
      }
      dueTypes.push(lt);
    }

    if (dueTypes.length === 0) {
      return {
        triggered: false,
        reason: skipReasons.length > 0 ? skipReasons.join(' | ') : 'ยังไม่ถึงรอบแจ้งเตือนวันนี้',
      };
    }

    // Guarantee live historical results for due lotteries are synced BEFORE computing predictions & sending Telegram
    if (!options?.skipInternalSync) {
      await Promise.race([
        Promise.all(
          dueTypes.map((lt) => {
            const st = liveSyncState[lt];
            const needsFreshSync =
              !st.lastSyncedAt ||
              Boolean(inFlightSyncPromises[lt]) ||
              Date.now() - new Date(st.lastSyncedAt).getTime() > LIVE_CHECK_COOLDOWN_MS;
            return needsFreshSync ? syncLotteryFromLiveSource(lt, { force: !st.lastSyncedAt }) : Promise.resolve();
          })
        ),
        new Promise((resolve) => setTimeout(resolve, 6000)),
      ]);
    }

    const dispatchedResults: any[] = [];
    const targetChatIds = parseTelegramChatIds(getEffectiveTelegramChatId());
    telegramConfig.lastNotifiedByType = telegramConfig.lastNotifiedByType || {};
    telegramConfig.lastAttemptByType = telegramConfig.lastAttemptByType || {};

    telegramConfig.sentLog = pruneSentLog(telegramConfig.sentLog);

    for (const lt of dueTypes) {
      syncTelegramConfigFlagsFromDisk();
      const sentLogKey = buildSentLogKey(lt, todayStr);
      // Re-check persistent sentLog + flag after async live-sync wait to guarantee zero duplicate sends
      if (!options?.force && (hasSentLog(lt, todayStr) || telegramConfig.lastNotifiedByType?.[lt] === todayStr)) {
        skipReasons.push(`${LOTTERY_CONFIGS[lt].shortName}: กันส่งซ้ำ (${sentLogKey})`);
        continue;
      }

      const cfg = LOTTERY_CONFIGS[lt];
      let claim: TelegramSendClaim | null = null;
      if (!options?.force) {
        const claimKey = buildTelegramClaimKey(targetChatIds, lt, todayStr);
        claim = await acquireTelegramSendClaim(claimKey);
        if (!claim.acquired) {
          skipReasons.push(`${cfg.shortName}: ป้องกันส่งซ้ำ (${claim.reason || 'locked'})`);
          continue;
        }
        // Reserve sentLog key immediately in memory BEFORE awaiting network dispatch
        inFlightSentLogKeys.add(sentLogKey);
      }

      const draws = getAllDraws(lt);
      const upcoming = getUpcomingLaoDraw(new Date(), cfg.defaultDaysAheadPost, draws, lt);
      const liveV3 = computeLiveMarketV3Report(
        draws,
        lt,
        upcoming.drawDate,
        upcoming.drawDateThai,
        getV3ConfigForMarket(lt),
        200
      );
      const autoMsg = buildV3TelegramMessage(lt, upcoming.drawDateThai, liveV3.report);

      let res: { success: boolean; message: string; isSimulated?: boolean; skippedDuplicate?: boolean };
      try {
        res = await dispatchTelegramNotification(autoMsg, undefined, undefined, {
          dedupWindowMs: options?.force ? MANUAL_DEDUP_MS : CLAIM_SENT_TTL_SEC * 1000,
        });
      } catch (dispatchErr: any) {
        inFlightSentLogKeys.delete(sentLogKey);
        if (claim) await releaseTelegramSendClaimOnFailure(claim);
        throw dispatchErr;
      }
      telegramConfig.lastSyncTime = new Date().toISOString();

      if (res.success && !res.isSimulated) {
        telegramConfig.sentLog[sentLogKey] = new Date().toISOString();
        telegramConfig.lastNotifiedByType[lt] = todayStr;
        if (lt === 'lao') telegramConfig.lastNotifiedDate = todayStr;
        delete telegramConfig.lastAttemptByType[lt];
        if (claim) await markTelegramSendClaimSent(claim);
        // Persist immediately after each successful send so crashes/restarts/overlapping crons never re-send
        saveTelegramConfig(telegramConfig);
      } else if (res.isSimulated) {
        telegramConfig.sentLog[sentLogKey] = new Date().toISOString();
        telegramConfig.lastAttemptByType[lt] = todayStr;
        if (claim) await markTelegramSendClaimSent(claim);
        saveTelegramConfig(telegramConfig);
      } else {
        inFlightSentLogKeys.delete(sentLogKey);
        telegramConfig.lastAttemptByType[lt] = todayStr;
        if (claim) await releaseTelegramSendClaimOnFailure(claim);
        saveTelegramConfig(telegramConfig);
      }

      if (res.skippedDuplicate) {
        skipReasons.push(`${cfg.shortName}: ข้ามข้อความซ้ำอัตโนมัติ`);
        continue;
      }

      const breakerLimit = CIRCUIT_BREAKER_LIMIT;
      const consecutiveMisses = Math.max(breakerLimit, liveV3.report.circuitState.consecutivePlayMisses);
      const targetRecipient = getEffectiveTelegramChatId() || (res.isSimulated ? 'จำลอง' : 'Telegram Group');
      const v3Summary =
        liveV3.report.riskZone === 'RED'
          ? `[${cfg.shortName} 🔴COOL-DOWN] พักดูเชิง (หลุด ${consecutiveMisses}/${breakerLimit} รอบ) — ซ่อนตัวเลขทั้งหมด`
          : liveV3.report.riskZone === 'YELLOW'
          ? `[${cfg.shortName} 🟡WATCH] สัญญาณก้ำกึ่ง — งดแสดงตัวเลขในรอบนี้`
          : `[${cfg.shortName} 🟢PLAY] รูดหน้า (หลักสิบ) บน-ล่าง ${liveV3.report.betPlan.digitCount} ตัว: ${liveV3.report.betPlan.recommendedDigits.join(',')} (ทุน ${liveV3.report.betPlan.costBaht}฿ • จ่าย 90฿ • ${liveV3.report.confidencePercent}%)`;
      const logItem: TelegramNotificationLog = {
        id: `tg_auto_${lt}_${Date.now()}`,
        sentAt: new Date().toISOString(),
        lotteryType: lt,
        drawDate: todayStr,
        drawDateThai: `${cfg.flag} ${cfg.shortName} • ${upcoming.drawDateThai}`,
        status: res.success ? (res.isSimulated ? 'simulated' : 'success') : 'failed',
        recipient: targetRecipient,
        numbersSummary: v3Summary,
        messagePreview: autoMsg.replace(/<[^>]+>/g, '').slice(0, 140) + '...',
        error: res.success ? undefined : res.message,
      };
      telegramLogs.unshift(logItem);
      dispatchedResults.push({ lotteryType: lt, result: res, log: logItem });
    }

    if (telegramLogs.length > 60) telegramLogs = telegramLogs.slice(0, 60);
    saveTelegramConfig(telegramConfig);
    saveTelegramLogs(telegramLogs);

    return {
      triggered: dispatchedResults.length > 0,
      reason: dispatchedResults.length === 0 && skipReasons.length > 0 ? skipReasons.join(' | ') : undefined,
      dispatched: dispatchedResults,
      result: dispatchedResults[0]?.result,
      log: dispatchedResults[0]?.log,
      logs: telegramLogs,
    };
  } catch (e: any) {
    console.error('[TelegramAutoNotifier] Error:', e.message);
    return { triggered: false, reason: e.message };
  } finally {
    isTelegramSchedulerRunning = false;
  }
}

app.get('/api/telegram/config', (_req: Request, res: Response) => {
  res.json({ success: true, config: telegramConfig, schedulerStatus: getTelegramSchedulerStatus() });
});

app.get('/api/telegram/status', async (_req: Request, res: Response) => {
  // Keep status polling strictly read-only everywhere so open browser tabs or refreshes never race with the scheduler or fire duplicate alerts.
  syncTelegramConfigFlagsFromDisk();
  res.json({
    success: true,
    schedulerStatus: getTelegramSchedulerStatus(),
    config: telegramConfig,
    logs: telegramLogs,
    check: { triggered: false, reason: 'readonly-status' },
  });
});

app.post('/api/telegram/config', (req: Request, res: Response) => {
  const {
    botToken,
    chatId,
    topicThreadId,
    pinMessage,
    disableNotification,
    enabled,
    hoursAhead,
    customAlertTime,
    earlyAlertTime,
    preDrawAlertTime,
    enabledLotteries,
  } = req.body;
  const nextHours = hoursAhead !== undefined ? hoursAhead : telegramConfig.hoursAhead;
  const nextCustomTime = customAlertTime !== undefined ? customAlertTime : telegramConfig.customAlertTime;
  const timeInfo = computeTargetAlertTime(nextHours, nextCustomTime);
  const nextEarlyTime =
    earlyAlertTime !== undefined && /^\d{1,2}:\d{2}$/.test(String(earlyAlertTime).trim())
      ? String(earlyAlertTime).trim()
      : telegramConfig.earlyAlertTime || '16:30';
  const nextPreDrawTime =
    preDrawAlertTime !== undefined && /^\d{1,2}:\d{2}$/.test(String(preDrawAlertTime).trim())
      ? String(preDrawAlertTime).trim()
      : telegramConfig.preDrawAlertTime || '18:00';

  telegramConfig = {
    ...telegramConfig,
    ...req.body,
    botToken: botToken !== undefined ? String(botToken).trim() : telegramConfig.botToken,
    chatId: chatId !== undefined ? String(chatId).trim() : telegramConfig.chatId,
    topicThreadId: topicThreadId !== undefined ? String(topicThreadId).trim() : telegramConfig.topicThreadId,
    pinMessage: pinMessage !== undefined ? Boolean(pinMessage) : telegramConfig.pinMessage,
    disableNotification: disableNotification !== undefined ? Boolean(disableNotification) : telegramConfig.disableNotification,
    enabled: enabled !== undefined ? enabled : telegramConfig.enabled,
    hoursAhead: nextHours,
    customAlertTime: `${String(timeInfo.hour).padStart(2, '0')}:${String(timeInfo.minute).padStart(2, '0')}`,
    earlyAlertTime: nextEarlyTime,
    preDrawAlertTime: nextPreDrawTime,
    enabledLotteries:
      enabledLotteries !== undefined
        ? normalizeEnabledLotteries(enabledLotteries)
        : normalizeEnabledLotteries(telegramConfig.enabledLotteries),
    targetTime: timeInfo.label,
  };
  delete telegramConfig.lastAttemptDate;
  telegramConfig.lastAttemptByType = {};
  saveTelegramConfig(telegramConfig);
  res.json({ success: true, config: telegramConfig, schedulerStatus: getTelegramSchedulerStatus() });
});

app.get('/api/telegram/logs', (_req: Request, res: Response) => {
  res.json({ success: true, logs: telegramLogs });
});

app.post('/api/telegram/detect-groups', async (req: Request, res: Response) => {
  const token = getEffectiveTelegramToken(req.body?.botToken);
  if (!token || token.length < 20) {
    return res.status(400).json({
      success: false,
      error: 'กรุณากรอก Bot Token จาก @BotFather ก่อนกดค้นหากลุ่ม',
    });
  }

  try {
    const meRes = await fetch(`https://api.telegram.org/bot${token}/getMe`);
    const meData = await meRes.json().catch(() => ({}));
    if (!meRes.ok || !meData.ok) {
      return res.status(400).json({
        success: false,
        error: `Bot Token ไม่ถูกต้อง: ${meData.description || meRes.status}`,
      });
    }

    const botUsername = meData.result?.username || '';
    if (botUsername) {
      telegramConfig.botUsername = botUsername;
      saveTelegramConfig(telegramConfig);
    }

    const updatesRes = await fetch(`https://api.telegram.org/bot${token}/getUpdates?limit=50`);
    const updatesData = await updatesRes.json().catch(() => ({}));
    const chatsMap = new Map<string, { chatId: string; title: string; type: string; username?: string }>();

    if (updatesData.ok && Array.isArray(updatesData.result)) {
      for (const upd of updatesData.result) {
        const chat =
          upd.message?.chat ||
          upd.my_chat_member?.chat ||
          upd.channel_post?.chat ||
          upd.edited_message?.chat;
        if (chat && chat.id !== undefined) {
          const cid = String(chat.id);
          chatsMap.set(cid, {
            chatId: cid,
            title: chat.title || [chat.first_name, chat.last_name].filter(Boolean).join(' ') || cid,
            type: chat.type || 'group',
            username: chat.username,
          });
        }
      }
    }

    const groups = Array.from(chatsMap.values());
    return res.json({
      success: true,
      bot: {
        id: meData.result?.id,
        firstName: meData.result?.first_name,
        username: botUsername,
      },
      groups,
      message:
        groups.length > 0
          ? `เชื่อมต่อบอท @${botUsername} สำเร็จ! พบ ${groups.length} แชต/กลุ่มล่าสุด`
          : `เชื่อมต่อบอท @${botUsername} สำเร็จ แต่ยังไม่พบข้อความล่าสุดในกลุ่ม (ให้เพิ่มบอทเข้ากลุ่ม แล้วพิมพ์ /start หรือข้อความใดก็ได้ในกลุ่ม 1 ครั้ง จากนั้นกดค้นหาใหม่)`,
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: `ไม่สามารถเชื่อมต่อ Telegram API ได้: ${err.message}`,
    });
  }
});

app.post('/api/telegram/test-send', async (req: Request, res: Response) => {
  const { customMessage, botToken, chatId, topicThreadId, pinMessage, disableNotification, lotteryType: rawType } = req.body || {};
  const lotteryType = resolveLotteryType(rawType);
  const cfg = LOTTERY_CONFIGS[lotteryType];
  const draws = getAllDraws(lotteryType);
  const stats = computeComprehensiveStats(draws, new Date(), lotteryType);
  const upcoming = getUpcomingLaoDraw(new Date(), cfg.defaultDaysAheadPost, draws, lotteryType);
  const conv3D = stats.threeDigitConviction;

  const tokenToUse = getEffectiveTelegramToken(botToken);
  const chatIdToUse = getEffectiveTelegramChatId(chatId);

  let configChanged = false;
  const typedToken = botToken !== undefined ? String(botToken).trim() : '';
  const typedChatId = chatId !== undefined ? String(chatId).trim() : '';
  if (typedToken && typedToken !== telegramConfig.botToken) {
    telegramConfig.botToken = typedToken;
    configChanged = true;
  }
  if (typedChatId && typedChatId !== telegramConfig.chatId) {
    telegramConfig.chatId = typedChatId;
    configChanged = true;
  }
  if (topicThreadId !== undefined && String(topicThreadId).trim() !== (telegramConfig.topicThreadId || '')) {
    telegramConfig.topicThreadId = String(topicThreadId).trim();
    configChanged = true;
  }
  if (pinMessage !== undefined && Boolean(pinMessage) !== Boolean(telegramConfig.pinMessage)) {
    telegramConfig.pinMessage = Boolean(pinMessage);
    configChanged = true;
  }
  if (disableNotification !== undefined && Boolean(disableNotification) !== Boolean(telegramConfig.disableNotification)) {
    telegramConfig.disableNotification = Boolean(disableNotification);
    configChanged = true;
  }
  if (configChanged) {
    delete telegramConfig.lastAttemptDate;
    telegramConfig.lastAttemptByType = {};
    saveTelegramConfig(telegramConfig);
  }

  const liveV3 = computeLiveMarketV3Report(
    draws,
    lotteryType,
    upcoming.drawDate,
    upcoming.drawDateThai,
    getV3ConfigForMarket(lotteryType),
    200
  );
  const messageToSend = customMessage || buildV3TelegramMessage(lotteryType, upcoming.drawDateThai, liveV3.report);
  const result = await dispatchTelegramNotification(messageToSend, chatIdToUse, tokenToUse, {
    topicThreadId,
    pinMessage,
    disableNotification,
  });

  const testBreakerLimit = CIRCUIT_BREAKER_LIMIT;
  const testConsecutiveMisses = Math.max(testBreakerLimit, liveV3.report.circuitState.consecutivePlayMisses);
  const v3Summary =
    liveV3.report.riskZone === 'RED'
      ? `[${cfg.shortName} 🔴COOL-DOWN] พักดูเชิง (หลุด ${testConsecutiveMisses}/${testBreakerLimit} รอบ) — ซ่อนตัวเลขทั้งหมด`
      : liveV3.report.riskZone === 'YELLOW'
      ? `[${cfg.shortName} 🟡WATCH] สัญญาณก้ำกึ่ง — งดแสดงตัวเลขในรอบนี้`
      : `[${cfg.shortName} 🟢PLAY] รูดหน้า (หลักสิบ) บน-ล่าง ${liveV3.report.betPlan.digitCount} ตัว: ${liveV3.report.betPlan.recommendedDigits.join(',')} (ทุน ${liveV3.report.betPlan.costBaht}฿ • จ่าย 90฿ • ${liveV3.report.confidencePercent}%)`;

  const newLog: TelegramNotificationLog = {
    id: `tg_log_${Date.now()}`,
    sentAt: new Date().toISOString(),
    lotteryType,
    drawDate: upcoming.drawDate,
    drawDateThai: `${cfg.flag} ${cfg.shortName} • ${upcoming.drawDateThai}`,
    status: result.success ? (result.isSimulated ? 'simulated' : 'success') : 'failed',
    recipient: chatIdToUse || (result.isSimulated ? 'จำลอง' : 'Telegram Group'),
    numbersSummary: v3Summary,
    messagePreview: messageToSend.replace(/<[^>]+>/g, '').slice(0, 140) + '...',
    error: result.success ? undefined : result.message,
  };

  telegramLogs.unshift(newLog);
  if (telegramLogs.length > 60) telegramLogs = telegramLogs.slice(0, 60);
  saveTelegramLogs(telegramLogs);

  res.json({
    ...result,
    log: newLog,
    logs: telegramLogs,
    config: telegramConfig,
    schedulerStatus: getTelegramSchedulerStatus(),
  });
});

// External / Vercel Cron Trigger Endpoint for Telegram
app.all('/api/telegram/cron-trigger', async (req: Request, res: Response) => {
  const force = req.query.force === 'true' || req.body?.force === true;
  const rawType = req.query.type || req.body?.lotteryType;
  const lotteryType = rawType ? resolveLotteryType(rawType) : undefined;
  const rawSlot = String(req.query.slot || req.body?.slot || '').toLowerCase().trim();
  const validSlots = new Set<string>([
    'morning',
    'thai',
    'predraw',
    'early',
    'lao',
    'stock_morning',
    'stock_afternoon',
    'stock_evening',
    'stock_night',
    'stock_1530',
    'stock_1830',
  ]);
  const slot: SchedulerSlot | undefined = validSlots.has(rawSlot) ? (rawSlot as SchedulerSlot) : undefined;
  const ua = String(req.headers['user-agent'] || '').toLowerCase();
  const isVercelCron = ua.includes('vercel-cron') || Boolean(req.headers['x-vercel-cron']) || req.query.cron === 'vercel';

  // Sync only the relevant lottery types for this slot first (with 5s timeout) so slow unrelated feeds never cause stale numbers
  const syncTargetTypes: LotteryType[] = lotteryType
    ? [lotteryType]
    : slot === 'morning'
    ? ['baac', 'gsb']
    : slot === 'thai' || slot === 'predraw'
    ? ['thai', 'gsb', 'baac']
    : slot === 'early'
    ? ['hanoi', 'malay']
    : slot === 'lao'
    ? ['lao']
    : slot && slot in STOCK_CRON_GROUPS
    ? [...STOCK_CRON_GROUPS[slot as keyof typeof STOCK_CRON_GROUPS]]
    : [...MAIN_LOTTERY_TYPES];

  await Promise.race([
    syncAllLotteriesFromLive({ force: false, types: syncTargetTypes }),
    new Promise((resolve) => setTimeout(resolve, 5000)),
  ]);

  const outcome = await runTelegramAutoScheduler({
    force,
    source: force ? 'manual-force' : isVercelCron ? 'vercel-cron' : 'external-cron',
    lotteryType,
    slot,
    allowCronHourGrace: isVercelCron || Boolean(slot) || Boolean(lotteryType),
    skipInternalSync: true,
  });

  res.json({
    success: true,
    ...outcome,
    schedulerStatus: getTelegramSchedulerStatus(),
    config: telegramConfig,
    logs: telegramLogs,
    liveSyncStatus: liveSyncState,
  });
});

// Post-Draw Auto-Fetch Cron Endpoint (Asia/Bangkok GMT+7)
// Schedules:
//   - ?slot=gsb          : 11:20 BKK (1st & 16th) -> ผลสลากออมสินพิเศษ (draw 10:30, full result 11:10) [+ baac on 16th]
//   - ?slot=thai         : 16:15 BKK (1st & 16th) -> หวยรัฐบาลไทย (draw 15:30)
//   - ?slot=hanoi_malay  : 18:45 BKK (Daily)      -> ฮานอยชุด & มาเลย์ชุด (draw 18:30)
//   - ?slot=lao          : 20:45 BKK (Mon-Fri)    -> ลาวพัฒนาชุด (draw 20:30)
app.all('/api/cron', async (req: Request, res: Response) => {
  const configuredSecret = (process.env.CRON_SECRET || '').trim();
  if (configuredSecret) {
    const authHeader = String(req.headers.authorization || '').trim();
    const cronHeader = String(req.headers['x-cron-secret'] || '').trim();
    if (authHeader !== `Bearer ${configuredSecret}` && cronHeader !== configuredSecret) {
      return res.status(401).json({ success: false, error: 'Unauthorized cron trigger' });
    }
  }

  const bkk = getBangkokDateParts();
  const force = req.query.force === 'true' || req.body?.force === true;
  const rawSlot = String(req.query.slot || req.body?.slot || '').toLowerCase().trim();
  const rawType = String(req.query.type || req.query.lottery || req.body?.lotteryType || '').toLowerCase().trim();

  let targetTypes: LotteryType[] = [];
  let resolvedSlot = rawSlot || 'auto-window';

  if (rawType) {
    const allowed = new Set<string>(ALL_LOTTERY_TYPES);
    targetTypes = Array.from(
      new Set(
        rawType
          .split(',')
          .map((s) => s.trim())
          .filter((s) => allowed.has(s))
      )
    ) as LotteryType[];
  } else if (rawSlot === 'gsb' || rawSlot === 'morning') {
    resolvedSlot = 'gsb';
    targetTypes = bkk.dayOfMonth === 16 ? ['gsb', 'baac'] : ['gsb'];
  } else if (rawSlot === 'baac') {
    targetTypes = ['baac'];
  } else if (rawSlot === 'thai') {
    targetTypes = ['thai'];
  } else if (rawSlot === 'hanoi_malay' || rawSlot === 'early') {
    resolvedSlot = 'hanoi_malay';
    targetTypes = ['hanoi', 'malay'];
  } else if (rawSlot === 'lao') {
    targetTypes = ['lao'];
  } else if (rawSlot in STOCK_CRON_GROUPS) {
    targetTypes = [...STOCK_CRON_GROUPS[rawSlot as keyof typeof STOCK_CRON_GROUPS]];
  } else if (rawSlot === 'stocks' || rawSlot === 'stock') {
    resolvedSlot = 'stocks';
    targetTypes = [...STOCK_LOTTERY_TYPES];
  } else {
    targetTypes = [...ALL_LOTTERY_TYPES];
  }

  // When invoked via an explicit slot (Vercel Cron / external cron-job.org), run immediately within bounded timeout
  const hasExplicitTarget = Boolean(rawType || (rawSlot && rawSlot !== 'all' && rawSlot !== 'auto'));
  const syncPromise = runPostDrawLiveSyncCheck({
    targetTypes,
    force,
    ignoreWindow: hasExplicitTarget,
  });

  const synced = await Promise.race([
    syncPromise,
    new Promise<Array<{ lotteryType: LotteryType; skipped: string }>>((resolve) =>
      setTimeout(
        () => resolve(targetTypes.map((lt) => ({ lotteryType: lt, skipped: 'timeout (8s)' }))),
        8000
      )
    ),
  ]);

  return res.json({
    success: true,
    timezone: 'Asia/Bangkok (GMT+7)',
    bangkokDate: bkk.todayIso,
    bangkokTime: bkk.bangkokTimeLabel,
    slot: resolvedSlot,
    targetTypes,
    scheduleBkk: {
      gsb: POST_DRAW_FETCH_WINDOWS.gsb.cronTimeBkk,
      thai: POST_DRAW_FETCH_WINDOWS.thai.cronTimeBkk,
      hanoi_malay: '18:45 น. (ทุกวัน • มาเลย์ พ/ส/อา)',
      lao: POST_DRAW_FETCH_WINDOWS.lao.cronTimeBkk,
    },
    synced,
    liveSyncStatus: liveSyncState,
  });
});

// Health Check Endpoint (Vercel / uptime pingers)
app.get('/api/health', (_req: Request, res: Response) => {
  const bkk = getBangkokDateParts();
  res.json({
    ok: true,
    status: 'healthy',
    timezone: 'Asia/Bangkok (GMT+7)',
    bangkokTime: bkk.bangkokTimeLabel,
    runtime: isVercelRuntime ? 'vercel-serverless' : 'node-server',
    timestamp: new Date().toISOString(),
  });
});
