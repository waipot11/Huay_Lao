import React, { useState, useEffect, useMemo } from 'react';
import { Navbar } from './components/Navbar';
import { AIAnalysisTab, AIAnalysisResult, RecordDrawPayload } from './components/AIAnalysisTab';
import { FacebookSchedulerTab, ScheduledPost, FacebookConfig } from './components/FacebookSchedulerTab';
import {
  TelegramNotifyTab,
  TelegramConfig,
  TelegramNotificationLog,
  TelegramSchedulerStatus,
} from './components/TelegramNotifyTab';
import { BannerCardStudio } from './components/BannerCardStudio';
import { StatisticsTab } from './components/StatisticsTab';
import { HybridScoringTab } from './components/HybridScoringTab';
import {
  TensDigitEngineConfig,
  DEFAULT_TENS_CONFIG_V3,
  computeLiveMarketV3Report,
} from './utils/tensDigitEngineV3';
import { computeComprehensiveStats, getUpcomingLaoDraw, ComprehensiveStats, UpcomingDrawInfo } from './utils/lotteryStats';
import { HISTORICAL_DRAWS, LaoLotteryDraw } from './data/laoLotteryHistory';
import { HANOI_HISTORICAL_DRAWS } from './data/hanoiLotteryHistory';
import { MALAY_HISTORICAL_DRAWS } from './data/malayLotteryHistory';
import { THAI_HISTORICAL_DRAWS } from './data/thaiLotteryHistory';
import { BAAC_HISTORICAL_DRAWS } from './data/baacLotteryHistory';
import { GSB_HISTORICAL_DRAWS } from './data/gsbLotteryHistory';
import { STOCK_HISTORICAL_DRAWS, StockLotteryKey } from './data/stockLotteryHistory';
import {
  LotteryType,
  LOTTERY_CONFIGS,
  MAIN_LOTTERY_TYPES,
  STOCK_LOTTERY_TYPES,
  ALL_LOTTERY_TYPES,
  LiveSyncStatusInfo,
  isStockLottery,
} from './utils/lotteryTypes';

function getBaseDrawsForType(type: LotteryType): LaoLotteryDraw[] {
  if (type === 'hanoi') return HANOI_HISTORICAL_DRAWS;
  if (type === 'malay') return MALAY_HISTORICAL_DRAWS;
  if (type === 'thai') return THAI_HISTORICAL_DRAWS;
  if (type === 'baac') return BAAC_HISTORICAL_DRAWS;
  if (type === 'gsb') return GSB_HISTORICAL_DRAWS;
  if (isStockLottery(type)) return STOCK_HISTORICAL_DRAWS[type as StockLotteryKey] || [];
  return HISTORICAL_DRAWS;
}

function buildAnalysisFromStats(
  statsData: ComprehensiveStats,
  upcomingData: UpcomingDrawInfo,
  lotteryType: LotteryType = 'lao'
): AIAnalysisResult {
  const cfg = LOTTERY_CONFIGS[lotteryType];
  const conv3D = statsData.threeDigitConviction;
  const conv4D = statsData.fourDigitConviction;
  const portfolio15 = conv3D.fifteenSetsPortfolio;
  const single19 = statsData.singleDigit19Door;
  const highlightMain = single19?.primaryPick?.digit ?? String(statsData.recommendedRunDigits?.[0] ?? conv3D.mainPick[0] ?? '0');
  const highlightSecondary = single19?.backupPick?.digit ?? String(statsData.recommendedRunDigits?.[1] ?? conv3D.mainPick[1] ?? '0');
  const thirdRun = String(statsData.recommendedRunDigits?.[2] ?? statsData.hotDigits[2] ?? conv3D.mainPick[2] ?? '0');
  const topList = conv3D.derivedTwoDigits?.topList || [conv3D.derivedTwoDigits.top];
  const bottomList = conv3D.derivedTwoDigits?.bottomList || [conv3D.derivedTwoDigits.bottom];
  const animalMain = conv3D.animalLink;
  const animalBackup = conv3D.animalBackup || conv4D.animalLink;
  const animalLine = cfg.hasAnimals
    ? `\n🐉 นามสัตว์มงคล: ${animalMain.name} (${animalMain.number}) / ${animalBackup.name} (${animalBackup.number})`
    : '';

  return {
    targetDrawDate: upcomingData.drawDate,
    targetDrawDateThai: upcomingData.drawDateThai,
    dayOfWeekThai: upcomingData.dayOfWeekThai,
    highlightMain,
    highlightSecondary,
    runningDigits: [highlightMain, highlightSecondary, thirdRun],
    threeDigitConviction: conv3D,
    fourDigitConviction: conv4D,
    fourDigitsSet: [conv3D.fourDigitJackpot, ...conv4D.supportingPicks],
    threeDigitsDirect: [conv3D.mainPick, ...conv3D.supportingPicks],
    threeDigitsSwap: conv3D.permutations6.filter((x) => x !== conv3D.mainPick),
    twoDigitsTop: topList,
    twoDigitsBottom: bottomList,
    animalPicks: cfg.hasAnimals
      ? [
          { name: animalMain.name, number: animalMain.number, reason: `ตรงกับชุด 2 ตัวบนเด่นประจำ${upcomingData.dayOfWeekThai}` },
          { name: animalBackup.name, number: animalBackup.number, reason: `ตรงกับชุด 2 ตัวล่างกำลัง${upcomingData.dayOfWeekThai}` },
        ]
      : [],
    confidenceScore: conv3D.confidenceScore,
    rationale: conv3D.strategyReason,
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
    facebookPostContent:
      single19.signalAction === 'COOL_DOWN'
        ? `${cfg.flag} ประกาศสถานะ${cfg.name} ประจำ${upcomingData.drawDateThai} ${cfg.flag}\n(Scoring Engine V3 + Circuit Breaker)\n🚦 สถานะ: ${single19.signalActionLabel}\n\n⏸️ ระบบ Circuit Breaker ทำงานอัตโนมัติ: สถานะ PLAY ล่าสุดหลุดติดต่อกันครบ ${single19.circuitBreaker?.consecutivePlayMisses ?? 2} รอบ จึงซ่อนตัวเลขแนะนำชั่วคราว และกำลังจำลองผลเบื้องหลังจนกว่ารอบ PLAY จะกลับมาเข้าเป้าอย่างน้อย 1 รอบจึงจะปลดล็อกตามปกติ\n${cfg.hashtags}`
        : `${cfg.flag} สรุปแนวทาง${cfg.name} ประจำ${upcomingData.drawDateThai} ${cfg.flag}\n(Scoring Engine V3 • ${single19.signalActionLabel})\n\n🔥 【 รูดหน้า (หลักสิบ) บน-ล่าง 】: ⭐ ${highlightMain} ⭐ (1 ตัว ทุน 20฿ / 2 ตัว ทุน 40฿ • จ่าย 90฿/เด้ง)\n🛡️ ตัวกันรอง: ${highlightSecondary}\n\n🎯 เจาะ 2 ตัวบน (5 ชุดคัดพิเศษ): ${topList.slice(0, 5).join(' - ')}\n🎯 เจาะ 2 ตัวล่าง: ${bottomList.slice(0, 4).join(' - ')}\n\n👑 【 ฟันธง 3 ตัวเต็ง เม็ดเดียว 】:  🌟 ${conv3D.mainPick} 🌟\n💎 ชุด 6 กลับ: ${conv3D.permutations6.join(' - ')}\n\n🛡️ 【 พอร์ต 15 ชุด (คัดเฉพาะเลขไม่ซ้ำหลัก) 】:\n🥇 Tier 1 (เม็ดทอง): ${portfolio15.tier1Gold.join(' - ')}\n🥈 Tier 2 (เม็ดเงิน): ${portfolio15.tier2Silver.join(' - ')}\n🥉 Tier 3 (หลักเสริม): ${portfolio15.tier3Shield.join(' - ')}\n\n⭐ ${cfg.fourDigitsLabel} แจ็กพอตเสริม: ${conv3D.fourDigitJackpot}${animalLine}\n\n📌 สนับสนุนการเสี่ยงโชคอย่างมีสติ ข้อมูลนี้คำนวณตามหลักคณิตศาสตร์สถิติและความน่าจะเป็น\n${cfg.hashtags}`,
    generatedAt: new Date().toISOString(),
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'ai' | 'hybrid' | 'facebook' | 'telegram' | 'banner' | 'stats'>('ai');
  const [lotteryType, setLotteryType] = useState<LotteryType>('lao');
  const [draws, setDraws] = useState<LaoLotteryDraw[]>(HISTORICAL_DRAWS);
  const [stats, setStats] = useState<ComprehensiveStats>(() => computeComprehensiveStats(HISTORICAL_DRAWS, new Date(), 'lao'));
  const [upcoming, setUpcoming] = useState<UpcomingDrawInfo>(() => getUpcomingLaoDraw(new Date(), 5, HISTORICAL_DRAWS, 'lao'));
  const [isLoading, setIsLoading] = useState(false);
  const [isSyncingLive, setIsSyncingLive] = useState(false);
  const [syncStatusMap, setSyncStatusMap] = useState<Partial<Record<LotteryType, LiveSyncStatusInfo>>>({});

  const [marketConfigsV3, setMarketConfigsV3] = useState<Partial<Record<LotteryType, TensDigitEngineConfig>>>(() => {
    try {
      const saved = localStorage.getItem('laolotto_v3_market_configs');
      return saved ? (JSON.parse(saved) as Partial<Record<LotteryType, TensDigitEngineConfig>>) : {};
    } catch {
      return {};
    }
  });

  const handleUpdateMarketConfigV3 = (targetType: LotteryType, nextCfg: TensDigitEngineConfig) => {
    setMarketConfigsV3((prev) => {
      const updated = { ...prev, [targetType]: nextCfg };
      try {
        localStorage.setItem('laolotto_v3_market_configs', JSON.stringify(updated));
      } catch {}
      return updated;
    });
    fetch('/api/v3/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lotteryType: targetType, config: nextCfg }),
    }).catch((err) => console.warn('V3 config sync failed:', err));
  };

  const activeMarketConfigV3 = marketConfigsV3[lotteryType] || DEFAULT_TENS_CONFIG_V3;

  const activeMarketV3 = useMemo(
    () =>
      computeLiveMarketV3Report(
        draws,
        lotteryType,
        upcoming.drawDate,
        upcoming.drawDateThai,
        activeMarketConfigV3,
        200
      ),
    [draws, lotteryType, upcoming.drawDate, upcoming.drawDateThai, activeMarketConfigV3]
  );

  const [fbConfig, setFbConfig] = useState<FacebookConfig>({
    pageId: '',
    pageName: 'เพจแนวทางหวยลาว AI มหาเฮง',
    pageAccessToken: '',
    autoPostEnabled: true,
    pauseOnRedZone: true,
    daysAhead: 5,
    postingTime: '09:30',
    includeImageCard: true,
    status: 'disconnected',
  });

  const [posts, setPosts] = useState<ScheduledPost[]>([]);

  // Telegram Group Bot Config & Logs
  const [telegramConfig, setTelegramConfig] = useState<TelegramConfig>({
    enabled: true,
    botToken: '',
    chatId: '',
    topicThreadId: '',
    pinMessage: false,
    disableNotification: false,
    hoursAhead: 2,
    customAlertTime: '18:30',
    earlyAlertTime: '16:30',
    preDrawAlertTime: '18:00',
    enabledLotteries: [...ALL_LOTTERY_TYPES],
    targetTime: '18:30 น.',
    status: 'disconnected',
  });
  const [telegramLogs, setTelegramLogs] = useState<TelegramNotificationLog[]>([]);
  const [telegramSchedulerStatus, setTelegramSchedulerStatus] = useState<TelegramSchedulerStatus | null>(null);

  const refreshTelegramStatus = async () => {
    try {
      const res = await fetch('/api/telegram/status');
      const data = await res.json();
      if (data.success) {
        if (data.schedulerStatus) setTelegramSchedulerStatus(data.schedulerStatus);
        if (data.config) setTelegramConfig(data.config);
        if (data.logs) setTelegramLogs(data.logs);
      }
    } catch (err) {
      console.error('Telegram status refresh error:', err);
    }
  };

  // Initial Global Configs (Facebook & Telegram) + 30s Heartbeat
  useEffect(() => {
    const fetchGlobalConfigs = async () => {
      try {
        const [configRes, postsRes, tgCfgRes, tgLogsRes, v3CfgRes] = await Promise.all([
          fetch('/api/facebook/config'),
          fetch('/api/facebook/posts'),
          fetch('/api/telegram/config'),
          fetch('/api/telegram/logs'),
          fetch('/api/v3/config'),
        ]);
        const configData = await configRes.json();
        if (configData.success) setFbConfig(configData.config);
        const v3Data = await v3CfgRes.json().catch(() => null);
        if (v3Data?.success && v3Data.configs && Object.keys(v3Data.configs).length > 0) {
          setMarketConfigsV3((prev) => ({ ...prev, ...v3Data.configs }));
        }

        const postsData = await postsRes.json();
        if (postsData.success) setPosts(postsData.posts);

        const tgCfgData = await tgCfgRes.json();
        if (tgCfgData.success) {
          if (tgCfgData.config) setTelegramConfig(tgCfgData.config);
          if (tgCfgData.schedulerStatus) setTelegramSchedulerStatus(tgCfgData.schedulerStatus);
        }
        const tgLogsData = await tgLogsRes.json();
        if (tgLogsData.success && tgLogsData.logs) setTelegramLogs(tgLogsData.logs);
      } catch (err) {
        console.error('Initial config load error:', err);
      }
    };

    fetchGlobalConfigs();

    const heartbeatTimer = setInterval(() => {
      refreshTelegramStatus();
    }, 30000);

    return () => clearInterval(heartbeatTimer);
  }, []);

  // Fetch Stats & History whenever active lotteryType changes
  useEffect(() => {
    let cancelled = false;
    const fetchLotteryData = async () => {
      try {
        const [statsRes, historyRes] = await Promise.all([
          fetch(`/api/stats?type=${lotteryType}`),
          fetch(`/api/history?type=${lotteryType}`),
        ]);
        const statsData = await statsRes.json();
        const historyData = await historyRes.json();
        if (cancelled) return;

        if (historyData.success && Array.isArray(historyData.draws)) {
          setDraws(historyData.draws);
          if (historyData.syncStatus) {
            setSyncStatusMap((prev) => ({ ...prev, [lotteryType]: historyData.syncStatus }));
          }
        }

        if (statsData.success && statsData.stats && statsData.upcoming) {
          setStats(statsData.stats);
          setUpcoming(statsData.upcoming);
          setAnalysis(buildAnalysisFromStats(statsData.stats, statsData.upcoming, lotteryType));
          if (statsData.syncStatus) {
            setSyncStatusMap((prev) => ({ ...prev, [lotteryType]: statsData.syncStatus }));
          }
        }
      } catch (err) {
        console.error(`Lottery data load error (${lotteryType}):`, err);
      }
    };

    fetchLotteryData();
    return () => {
      cancelled = true;
    };
  }, [lotteryType]);

  // Initial default analysis built dynamically from stats (zero hardcoded picks)
  const [analysis, setAnalysis] = useState<AIAnalysisResult | null>(() => buildAnalysisFromStats(stats, upcoming, 'lao'));

  // Fast optimistic switcher when changing lottery type
  const handleChangeLotteryType = (nextType: LotteryType) => {
    if (nextType === lotteryType) return;
    const baseDraws = getBaseDrawsForType(nextType);
    const cfg = LOTTERY_CONFIGS[nextType];
    const nextStats = computeComprehensiveStats(baseDraws, new Date(), nextType);
    const nextUpcoming = getUpcomingLaoDraw(new Date(), cfg.defaultDaysAheadPost, baseDraws, nextType);
    setLotteryType(nextType);
    setDraws(baseDraws);
    setStats(nextStats);
    setUpcoming(nextUpcoming);
    setAnalysis(buildAnalysisFromStats(nextStats, nextUpcoming, nextType));
  };

  // Record Latest Draw Handler -> recalculates entire engine for next draw
  const handleRecordDraw = async (payload: RecordDrawPayload) => {
    try {
      const res = await fetch('/api/history/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lotteryType, ...payload }),
      });
      const data = await res.json();
      if (data.success && data.stats && data.upcoming) {
        if (Array.isArray(data.draws)) setDraws(data.draws);
        setStats(data.stats);
        setUpcoming(data.upcoming);
        setAnalysis(buildAnalysisFromStats(data.stats, data.upcoming, lotteryType));
        refreshTelegramStatus();
        return {
          success: true,
          message:
            data.message ||
            `บันทึกผล ${payload.threeDigitsTop} เข้าสมอง AI สำเร็จ — อัปเดตแนวทางงวดถัดไป (${data.upcoming.drawDateThai}) เป็นชุด ${data.stats.threeDigitConviction.mainPick} เรียบร้อย!`,
        };
      }
      return { success: false, error: data.error || 'ไม่สามารถบันทึกผลหวยได้' };
    } catch (err: any) {
      return { success: false, error: err.message || 'เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ' };
    }
  };

  // Live Auto-Sync Handler -> pulls real official results & updates stats/predictions immediately
  const handleSyncLiveResults = async (): Promise<{ success: boolean; message?: string }> => {
    setIsSyncingLive(true);
    try {
      const res = await fetch('/api/history/sync-live', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lotteryType }),
      });
      const data = await res.json();
      if (Array.isArray(data.draws)) setDraws(data.draws);
      if (data.stats && data.upcoming) {
        setStats(data.stats);
        setUpcoming(data.upcoming);
        setAnalysis(buildAnalysisFromStats(data.stats, data.upcoming, lotteryType));
      }
      if (data.syncStatus) {
        setSyncStatusMap((prev) => ({ ...prev, [lotteryType]: data.syncStatus }));
      }
      return {
        success: Boolean(data.success),
        message: data.message || (data.success ? 'ดึงผลจริงสำเร็จ' : 'ยังไม่สามารถดึงผลล่าสุดได้'),
      };
    } catch (err: any) {
      return { success: false, message: err.message || 'เชื่อมต่อระบบดึงผลไม่สำเร็จ' };
    } finally {
      setIsSyncingLive(false);
    }
  };

  // AI Analysis Handler
  const handleRunAnalysis = async (weights: Record<string, number>) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lotteryType,
          targetDate: upcoming.drawDateThai,
          focusDay: upcoming.dayOfWeekThai,
          customWeights: weights,
        }),
      });
      const data = await res.json();
      if (data.success && data.result) {
        setAnalysis(data.result);
      } else {
        console.error('AI analyze failed:', data.error);
      }
    } catch (err: any) {
      console.error('AI analyze connection error:', err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Facebook Config Saver
  const handleSaveConfig = async (newCfg: Partial<FacebookConfig>) => {
    const merged = { ...fbConfig, ...newCfg };
    setFbConfig(merged);
    const res = await fetch('/api/facebook/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(merged),
    });
    const data = await res.json();
    if (data.success) {
      setFbConfig(data.config);
    }
  };

  // Test Facebook Token
  const handleTestToken = async (pageId: string, token: string) => {
    try {
      const res = await fetch('/api/facebook/test-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pageId, pageAccessToken: token }),
      });
      const data = await res.json();
      if (data.success) {
        setFbConfig((prev) => ({
          ...prev,
          status: 'connected',
          pageId,
          pageAccessToken: token,
          pageName: data.data?.name || prev.pageName,
        }));
        return { success: true, message: data.message };
      }
      return { success: false, message: data.error || 'การเชื่อมต่อล้มเหลว' };
    } catch (e: any) {
      return { success: false, message: e.message };
    }
  };

  // Publish Now to Facebook
  const handlePublishNow = async (postId: string, content?: string) => {
    try {
      const res = await fetch('/api/facebook/publish-now', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId, content }),
      });
      const data = await res.json();
      if (data.success) {
        if (data.posts) {
          setPosts(data.posts);
        }
        return {
          success: true,
          message: data.message,
          isSimulated: data.isSimulated,
        };
      }
      return {
        success: false,
        message: data.error || 'โพสต์ไม่สำเร็จ',
      };
    } catch (e: any) {
      return { success: false, message: e.message };
    }
  };

  // Update Post in Queue
  const handleUpdatePost = async (updatedPost: ScheduledPost) => {
    const res = await fetch('/api/facebook/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedPost),
    });
    const data = await res.json();
    if (data.success && data.posts) {
      setPosts(data.posts);
    }
  };

  // Send AI Analysis to 5-day Auto Post Queue
  const handleSendToQueue = async (res: AIAnalysisResult) => {
    const newPost: ScheduledPost = {
      id: `post-${res.targetDrawDate}`,
      drawDate: res.targetDrawDate,
      drawDateThai: res.targetDrawDateThai,
      scheduledTime: `${upcoming.postScheduledDate}T${fbConfig.postingTime || '09:30'}:00`,
      status: 'scheduled',
      content: res.facebookPostContent,
      highlightNumbers: {
        main: res.highlightMain,
        secondary: res.highlightSecondary,
        twoDigits: res.twoDigitsTop.slice(0, 4),
        threeDigits: [
          res.threeDigitConviction?.mainPick || res.threeDigitsDirect[0] || stats.threeDigitConviction.mainPick,
          ...res.threeDigitsDirect
            .filter((x) => x !== (res.threeDigitConviction?.mainPick || stats.threeDigitConviction.mainPick))
            .slice(0, 3),
        ],
        fourDigits: res.fourDigitsSet.slice(0, 3),
      },
    };
    await handleUpdatePost(newPost);
  };

  // Telegram Group Notification Handlers
  const handleSaveTelegramConfig = async (newCfg: Partial<TelegramConfig>) => {
    try {
      const merged = { ...telegramConfig, ...newCfg };
      setTelegramConfig(merged);
      const res = await fetch('/api/telegram/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(merged),
      });
      const data = await res.json();
      if (data.success) {
        if (data.config) setTelegramConfig(data.config);
        if (data.schedulerStatus) setTelegramSchedulerStatus(data.schedulerStatus);
      }
    } catch (err) {
      console.error('Failed to save Telegram config:', err);
    }
  };

  const handleTestTelegramSend = async (
    customMessage?: string,
    options?: {
      botToken?: string;
      chatId?: string;
      topicThreadId?: string;
      pinMessage?: boolean;
      disableNotification?: boolean;
    }
  ) => {
    try {
      const res = await fetch('/api/telegram/test-send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lotteryType,
          customMessage,
          botToken: options?.botToken,
          chatId: options?.chatId,
          topicThreadId: options?.topicThreadId,
          pinMessage: options?.pinMessage,
          disableNotification: options?.disableNotification,
        }),
      });
      const data = await res.json();
      if (data.logs) setTelegramLogs(data.logs);
      if (data.config) setTelegramConfig(data.config);
      if (data.schedulerStatus) setTelegramSchedulerStatus(data.schedulerStatus);
      return data;
    } catch (err: any) {
      return { success: false, message: err.message || 'ส่งข้อความ Telegram ไม่สำเร็จ' };
    }
  };

  const handleDetectTelegramGroups = async (botToken?: string) => {
    try {
      const res = await fetch('/api/telegram/detect-groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ botToken }),
      });
      return await res.json();
    } catch (err: any) {
      return { success: false, error: err.message || 'ไม่สามารถค้นหากลุ่ม Telegram ได้' };
    }
  };

  const handleForceTelegramTrigger = async () => {
    try {
      const res = await fetch(`/api/telegram/cron-trigger?force=true&type=${lotteryType}`, { method: 'POST' });
      const data = await res.json();
      if (data.logs) setTelegramLogs(data.logs);
      if (data.config) setTelegramConfig(data.config);
      if (data.schedulerStatus) setTelegramSchedulerStatus(data.schedulerStatus);
      return data;
    } catch (err: any) {
      return { success: false, triggered: false, reason: err.message || 'เกิดข้อผิดพลาด' };
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-amber-500 selection:text-slate-950">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        fbConnected={fbConfig.status === 'connected'}
        upcomingDateThai={upcoming.drawDateThai}
        lotteryType={lotteryType}
        onChangeLotteryType={handleChangeLotteryType}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {activeTab === 'ai' && (
          <AIAnalysisTab
            lotteryType={lotteryType}
            draws={draws}
            stats={stats}
            upcoming={upcoming}
            analysis={analysis}
            onAnalyze={handleRunAnalysis}
            isLoading={isLoading}
            onSendToQueue={handleSendToQueue}
            onGoToBanner={() => setActiveTab('banner')}
            onRecordDraw={handleRecordDraw}
            onSyncLive={handleSyncLiveResults}
            isSyncingLive={isSyncingLive}
            syncStatus={syncStatusMap[lotteryType] || null}
            marketConfigV3={activeMarketConfigV3}
            onUpdateMarketConfigV3={handleUpdateMarketConfigV3}
            v3Report={activeMarketV3.report}
            v3Backtest={activeMarketV3.backtest200}
          />
        )}

        {activeTab === 'hybrid' && (
          <HybridScoringTab
            lotteryType={lotteryType}
            draws={draws}
            upcoming={upcoming}
            marketConfig={activeMarketConfigV3}
            onUpdateMarketConfig={handleUpdateMarketConfigV3}
          />
        )}

        {activeTab === 'facebook' && (
          <FacebookSchedulerTab
            config={fbConfig}
            posts={posts}
            onSaveConfig={handleSaveConfig}
            onTestToken={handleTestToken}
            onPublishNow={handlePublishNow}
            onUpdatePost={handleUpdatePost}
          />
        )}

        {activeTab === 'telegram' && (
          <TelegramNotifyTab
            lotteryType={lotteryType}
            config={telegramConfig}
            schedulerStatus={telegramSchedulerStatus}
            upcoming={upcoming}
            stats={stats}
            v3Report={activeMarketV3.report}
            logs={telegramLogs}
            onSaveConfig={handleSaveTelegramConfig}
            onTestSend={handleTestTelegramSend}
            onDetectGroups={handleDetectTelegramGroups}
            onRefreshStatus={refreshTelegramStatus}
            onForceTrigger={handleForceTelegramTrigger}
          />
        )}

        {activeTab === 'banner' && (
          <BannerCardStudio
            bannerData={{
              lotteryType,
              drawDateThai: analysis?.targetDrawDateThai || upcoming.drawDateThai,
              highlightMain: stats.singleDigit19Door?.primaryPick?.digit || analysis?.highlightMain || String(stats.recommendedRunDigits?.[0] ?? '0'),
              highlightSecondary: stats.singleDigit19Door?.backupPick?.digit || analysis?.highlightSecondary || String(stats.recommendedRunDigits?.[1] ?? '0'),
              single19HitRate: stats.singleDigit19Door?.hitRatePercent,
              single19Last12Rate: stats.singleDigit19Door?.last12HitRatePercent,
              signalAction: stats.singleDigit19Door?.signalAction,
              signalActionLabel: stats.singleDigit19Door?.signalActionLabel,
              twoDigitsTop: analysis?.twoDigitsTop || stats.threeDigitConviction.derivedTwoDigits.topList,
              twoDigitsBottom: analysis?.twoDigitsBottom || stats.threeDigitConviction.derivedTwoDigits.bottomList,
              threeDigitsDirect: analysis?.threeDigitsDirect || [stats.threeDigitConviction.mainPick, ...stats.threeDigitConviction.supportingPicks],
              fourDigitsSet: analysis?.fourDigitsSet || [stats.threeDigitConviction.fourDigitJackpot, ...stats.fourDigitConviction.supportingPicks],
              main4D: analysis?.threeDigitConviction?.fourDigitJackpot || stats.threeDigitConviction.fourDigitJackpot,
              main3D: analysis?.threeDigitConviction?.mainPick || stats.threeDigitConviction.mainPick,
              permutations6: analysis?.threeDigitConviction?.permutations6 || stats.threeDigitConviction.permutations6,
              wheelingSets: analysis?.threeDigitConviction?.wheeling4Sets || stats.threeDigitConviction.wheeling4Sets,
              portfolio15Sets: analysis?.threeDigitConviction?.wheeling15Sets || stats.threeDigitConviction.wheeling15Sets,
              animalPicks: analysis?.animalPicks || [
                stats.threeDigitConviction.animalLink,
                stats.threeDigitConviction.animalBackup || stats.fourDigitConviction.animalLink,
              ],
              pageName: fbConfig.pageName || LOTTERY_CONFIGS[lotteryType].pageDefaultName,
              v3Report: activeMarketV3.report,
              v3Backtest: activeMarketV3.backtest200,
            }}
          />
        )}

        {activeTab === 'stats' && (
          <StatisticsTab
            lotteryType={lotteryType}
            stats={stats}
            draws={draws}
            onSyncLive={handleSyncLiveResults}
            isSyncingLive={isSyncingLive}
            syncStatus={syncStatusMap[lotteryType] || null}
          />
        )}
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/80 px-6 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>
            LaoLotto AI © 2026 • ระบบวิเคราะห์สถิติ {ALL_LOTTERY_TYPES.length} หวย (หวยหลัก {MAIN_LOTTERY_TYPES.length} / หวยหุ้น {STOCK_LOTTERY_TYPES.length}) & แจ้งเตือน Telegram อัตโนมัติ
          </p>
          <p className="text-slate-600">
            โปรดเสี่ยงโชคอย่างมีสติและรับผิดชอบ ข้อมูลในระบบคำนวณตามหลักสถิติและความน่าจะเป็น
          </p>
        </div>
      </footer>
    </div>
  );
}
