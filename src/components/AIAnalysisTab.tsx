import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Zap,
  TrendingUp,
  Sliders,
  Calendar,
  CheckCircle2,
  Copy,
  Check,
  Send,
  Image as ImageIcon,
  ShieldCheck,
  Layers,
  ArrowRight,
  Info,
  Crown,
  Flame,
  Target,
  BarChart2,
  Cpu,
  Compass,
  BookmarkCheck,
  FilterX,
  Scale,
  Award,
  RotateCw,
  PlusCircle,
  Database,
  Lock,
  PauseCircle,
  ShieldAlert,
} from 'lucide-react';
import { ComprehensiveStats, UpcomingDrawInfo, FourDigitConviction, ThreeDigitConviction, DataSourceItem } from '../utils/lotteryStats';
import { LotteryType, LOTTERY_CONFIGS, LiveSyncStatusInfo } from '../utils/lotteryTypes';
import { LaoLotteryDraw } from '../data/laoLotteryHistory';
import {
  TensDigitEngineConfig,
  TensDigitScoringReport,
  TensDigitBacktestSummary,
  DEFAULT_TENS_CONFIG_V3,
  OVERHEATED_PENALTY,
  autoTuneMarketWeightsV3,
  computeLiveMarketV3Report,
  getEffectiveWeightsV3,
} from '../utils/tensDigitEngineV3';

export interface AIAnalysisResult {
  targetDrawDate: string;
  targetDrawDateThai: string;
  dayOfWeekThai: string;
  highlightMain: string;
  highlightSecondary: string;
  runningDigits: string[];
  threeDigitConviction?: ThreeDigitConviction;
  fourDigitConviction?: FourDigitConviction;
  fourDigitsSet: string[];
  threeDigitsDirect: string[];
  threeDigitsSwap: string[];
  twoDigitsTop: string[];
  twoDigitsBottom: string[];
  animalPicks: Array<{ name: string; number: string; reason: string }>;
  confidenceScore: number;
  rationale: string;
  sourceBreakdown: Record<string, number>;
  facebookPostContent: string;
  generatedAt: string;
}

export interface RecordDrawPayload {
  drawDate: string;
  threeDigitsTop: string;
  fourDigits?: string;
  twoDigitsBottom?: string;
  animalName?: string;
}

interface AIAnalysisTabProps {
  lotteryType?: LotteryType;
  draws?: LaoLotteryDraw[];
  stats: ComprehensiveStats;
  upcoming: UpcomingDrawInfo;
  analysis: AIAnalysisResult | null;
  onAnalyze: (weights: Record<string, number>) => Promise<void>;
  isLoading: boolean;
  onSendToQueue: (analysis: AIAnalysisResult) => void;
  onGoToBanner: () => void;
  onRecordDraw?: (payload: RecordDrawPayload) => Promise<{ success: boolean; message?: string; error?: string }>;
  onSyncLive?: () => Promise<{ success: boolean; message?: string }>;
  isSyncingLive?: boolean;
  syncStatus?: LiveSyncStatusInfo | null;
  marketConfigV3?: TensDigitEngineConfig;
  onUpdateMarketConfigV3?: (lotteryType: LotteryType, nextConfig: TensDigitEngineConfig) => void;
  v3Report?: TensDigitScoringReport;
  v3Backtest?: TensDigitBacktestSummary;
}

export const AIAnalysisTab: React.FC<AIAnalysisTabProps> = ({
  lotteryType = 'lao',
  draws = [],
  stats,
  upcoming,
  analysis,
  onAnalyze,
  isLoading,
  onSendToQueue,
  onGoToBanner,
  onRecordDraw,
  onSyncLive,
  isSyncingLive = false,
  syncStatus = null,
  marketConfigV3,
  onUpdateMarketConfigV3,
  v3Report: externalV3Report,
  v3Backtest: externalV3Backtest,
}) => {
  const cfg = LOTTERY_CONFIGS[lotteryType];
  const [copied, setCopied] = useState(false);
  const [queuedAlert, setQueuedAlert] = useState(false);
  const [selectedSourceTab, setSelectedSourceTab] = useState<'all' | 'astro' | 'stats' | 'ai'>('all');
  const [analysisStep, setAnalysisStep] = useState(0);

  const [copiedPerms3D, setCopiedPerms3D] = useState(false);
  const [copiedWheel4, setCopiedWheel4] = useState(false);
  const [copiedWheel5, setCopiedWheel5] = useState(false);
  const [copiedWheel15, setCopiedWheel15] = useState(false);
  const [betPerSet, setBetPerSet] = useState<number>(10);
  const [playStyle, setPlayStyle] = useState<'straightAndTod' | 'straightOnly' | 'sixDoorsGold'>('straightAndTod');
  const [convictionMode, setConvictionMode] = useState<'single3D' | 'portfolio15' | 'perms6' | 'wheel4' | 'wheel5' | 'jackpot4D'>('portfolio15');

  // Record Latest Draw Form State
  const [showRecordForm, setShowRecordForm] = useState(false);
  const [recordDate, setRecordDate] = useState(() => upcoming.drawDate || new Date().toISOString().slice(0, 10));
  const [record3D, setRecord3D] = useState('');
  const [record4D, setRecord4D] = useState('');
  const [record2Bottom, setRecord2Bottom] = useState('');
  const [recordAnimal, setRecordAnimal] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordFeedback, setRecordFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [liveSyncFeedback, setLiveSyncFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showAll35SingleAudits, setShowAll35SingleAudits] = useState(false);

  const [isAutoTuningV3, setIsAutoTuningV3] = useState(false);
  const [tuneFeedbackV3, setTuneFeedbackV3] = useState<string | null>(null);

  useEffect(() => {
    setRecordDate(upcoming.drawDate || new Date().toISOString().slice(0, 10));
    setRecordFeedback(null);
    setLiveSyncFeedback(null);
    setTuneFeedbackV3(null);
  }, [lotteryType, upcoming.drawDate]);

  // Active Scoring Engine V3 (Per-Market 200-Draw Walk-Forward Backtest & Adaptive Thresholds)
  const effectiveCfgV3 = marketConfigV3 || DEFAULT_TENS_CONFIG_V3;
  const fallbackLiveV3 = React.useMemo(() => {
    if (externalV3Report && externalV3Backtest) return null;
    return computeLiveMarketV3Report(draws, lotteryType, upcoming.drawDate, upcoming.drawDateThai, effectiveCfgV3, 200);
  }, [externalV3Report, externalV3Backtest, draws, lotteryType, upcoming.drawDate, upcoming.drawDateThai, effectiveCfgV3]);

  const v3Report = externalV3Report || fallbackLiveV3!.report;
  const v3Backtest = externalV3Backtest || fallbackLiveV3!.backtest200;
  const zoneAudit = v3Backtest.zoneAudit;
  const effWeightsV3 = getEffectiveWeightsV3(effectiveCfgV3);

  const handleToggleDayFactorV3 = () => {
    if (!onUpdateMarketConfigV3) return;
    onUpdateMarketConfigV3(lotteryType, {
      ...effectiveCfgV3,
      dayFactorEnabled: !effectiveCfgV3.dayFactorEnabled,
    });
  };

  const handleQuickAutoTuneV3 = () => {
    if (!onUpdateMarketConfigV3 || draws.length < 20) return;
    setIsAutoTuningV3(true);
    setTuneFeedbackV3(null);
    setTimeout(() => {
      try {
        const result = autoTuneMarketWeightsV3(draws, effectiveCfgV3, 200);
        const bestW = result.bestPreset.weights;
        onUpdateMarketConfigV3(lotteryType, {
          ...effectiveCfgV3,
          weights: { ...bestW },
          dayFactorEnabled: bestW.w4 > 0 ? effectiveCfgV3.dayFactorEnabled : false,
        });
        setTuneFeedbackV3(
          `ปรับจูน ${cfg.shortName} สำเร็จ: ใช้ "${result.bestPreset.label}" (กำไร ${result.bestOutcome.netProfitBaht >= 0 ? '+' : ''}${result.bestOutcome.netProfitBaht.toLocaleString()}฿ • Hit Rate ${result.bestOutcome.hitRatePercent}% จาก ${result.testedDraws} งวด)`
        );
      } finally {
        setIsAutoTuningV3(false);
      }
    }, 25);
  };

  // Legacy secondary helpers (for 3D/4D/15-set sections)
  const single19 = stats.singleDigit19Door;
  const isMaskedV3 = v3Report.shouldMaskNumbers;
  const isCoolDown = v3Report.riskZone === 'RED' || v3Report.riskZone === 'YELLOW';
  const circuitBreaker = single19.circuitBreaker;
  const betDigitsV3 = v3Report.betPlan.recommendedDigits;
  const dynamicBetLabel =
    v3Report.betPlan.digitCount === 1
      ? 'รูดหน้า (หลักสิบ) บน-ล่าง • 1 ตัว ทุน 20฿'
      : v3Report.betPlan.digitCount === 2
      ? 'รูดหน้า (หลักสิบ) บน-ล่าง • 2 ตัว ทุน 40฿'
      : 'รูดหน้า (หลักสิบ) บน-ล่าง • พักดูเชิง (ซ่อนตัวเลข)';

  // Active 3-Digit Prime Conviction (เต็งๆ เม็ดเดียว)
  const threeConviction = analysis?.threeDigitConviction || stats.threeDigitConviction;
  const main3D = threeConviction.mainPick;
  const digits3D = main3D.split('');

  // 15-Set Master Portfolio (No Doubles / Distinct Digits Only)
  const portfolio15 = threeConviction.fifteenSetsPortfolio || stats.threeDigitConviction.fifteenSetsPortfolio;

  // Secondary 4-Digit Jackpot (ตัวเสริม)
  const conviction4D = analysis?.fourDigitConviction || stats.fourDigitConviction;
  const main4D = conviction4D.mainPick || threeConviction.fourDigitJackpot;
  const highlightMain = !isMaskedV3 && betDigitsV3[0] !== undefined ? String(betDigitsV3[0]) : String(v3Report.top1.digit);
  const highlightSecondary = !isMaskedV3 && betDigitsV3[1] !== undefined ? String(betDigitsV3[1]) : String(v3Report.top2.digit);
  const runningPair = isMaskedV3 ? [] : betDigitsV3.map(String);
  const topPairsList = analysis?.twoDigitsTop || threeConviction.derivedTwoDigits.topList || [threeConviction.derivedTwoDigits.top];
  const bottomPairsList = analysis?.twoDigitsBottom || threeConviction.derivedTwoDigits.bottomList || [threeConviction.derivedTwoDigits.bottom];
  const animalMain = analysis?.animalPicks?.[0] || { name: threeConviction.animalLink.name, number: threeConviction.animalLink.number };
  const animalBackup = analysis?.animalPicks?.[1] || threeConviction.animalBackup || { name: conviction4D.animalLink.name, number: conviction4D.animalLink.number };
  const lastReview = conviction4D.lastDrawReview;
  const autopsy = conviction4D.systemAutopsy;
  const backtest = stats.backtestReport;

  const coolDownFbPostText = `${cfg.flag} ประกาศสถานะ${cfg.name} ประจำ${upcoming.drawDateThai} ${cfg.flag}\n(Scoring Engine V3 • รูดหน้า (หลักสิบ) บน-ล่าง)\n🚦 สถานะ Signal Gate: ${v3Report.riskLabel}\n\n${
    v3Report.riskZone === 'RED'
      ? `⏸️ ระบบ Circuit Breaker ทำงานอัตโนมัติ: รอบ PLAY ล่าสุดหลุดติดต่อกันครบ ${v3Report.circuitState.consecutivePlayMisses}/2 รอบ จึงซ่อนตัวเลขแนะนำชั่วคราว และกำลังจำลองผลเบื้องหลังจนกว่ารอบจำลองจะกลับมาเข้าเป้าอย่างน้อย 1 รอบ`
      : '🟡 สัญญาณอยู่ในโซนเหลือง (WATCH): ค่าความมั่นใจยังไม่ผ่านเกณฑ์โซนเขียว จึงงดแสดงตัวเลขในรอบนี้เพื่อรักษาหน้าตัก'
  }\n\n📊 Backtest ${v3Backtest.testedDraws} งวด (เฉพาะรอบ PLAY): เข้า ${v3Backtest.hitRatePercent}% (${v3Backtest.hitRounds}/${v3Backtest.playRounds}) | กำไรสุทธิ ${v3Backtest.netProfitBaht >= 0 ? '+' : ''}${v3Backtest.netProfitBaht.toLocaleString()}฿\n📌 พักดูเชิง ถนอมเงินต้น เพื่อรอจังหวะสถิติที่แม่นยำที่สุด\n${cfg.hashtags}`;

  const defaultFbPostText = isMaskedV3
    ? coolDownFbPostText
    : `${cfg.flag} สรุปแนวทาง${cfg.name} ประจำ${upcoming.drawDateThai} ${cfg.flag}\n(Scoring Engine V3 • รูดหน้า (หลักสิบ) บน-ล่าง)\n📌 สัญญาณรอบนี้: ${v3Report.riskLabel}\n📊 Backtest ${v3Backtest.testedDraws} งวด (PLAY): ${v3Backtest.hitRatePercent}% (${v3Backtest.hitRounds}/${v3Backtest.playRounds}) | กำไรสุทธิ ${v3Backtest.netProfitBaht >= 0 ? '+' : ''}${v3Backtest.netProfitBaht.toLocaleString()}฿ | Max Miss ${v3Backtest.maxConsecutiveMisses} งวด\n\n🔥 【 ${dynamicBetLabel} 】:  ⭐ ${betDigitsV3.join(' - ')} ⭐ (อัตราจ่าย 90฿/เด้ง)\n\n🎯 เจาะ 2 ตัวบน: ${topPairsList.slice(0, 5).join(' - ')}\n🎯 เจาะ 2 ตัวล่าง: ${bottomPairsList.slice(0, 4).join(' - ')}\n\n👑 【 ฟันธง 3 ตัวเต็ง เม็ดเดียว 】:  🌟 ${main3D} 🌟\n💎 ชุด 6 กลับ: ${threeConviction.permutations6.join(' - ')}\n\n🛡️ 【 พอร์ต 15 ชุด (คัดเฉพาะเลขไม่ซ้ำหลัก) 】:\n🥇 Tier 1 (เม็ดทอง): ${portfolio15.tier1Gold.join(' - ')}\n🥈 Tier 2 (เม็ดเงิน): ${portfolio15.tier2Silver.join(' - ')}\n🥉 Tier 3 (แกนเสริม): ${portfolio15.tier3Shield.join(' - ')}\n\n⭐ ${cfg.fourDigitsLabel} แจ็กพอตเสริม: ${main4D}${
        cfg.hasAnimals
          ? `\n\n🐉 นามสัตว์มงคล: ${animalMain.name} (${animalMain.number}) / ${animalBackup.name} (${animalBackup.number})`
          : ''
      }\n\n📌 สนับสนุนการเสี่ยงโชคอย่างมีสติ ข้อมูลนี้คำนวณตามหลักคณิตศาสตร์สถิติและความน่าจะเป็น\n${cfg.hashtags}`;

  const effectiveFbPostText = isMaskedV3 ? coolDownFbPostText : analysis?.facebookPostContent || defaultFbPostText;

  const handleCopyPermutations3D = () => {
    if (isCoolDown || !threeConviction?.permutations6) return;
    navigator.clipboard.writeText(threeConviction.permutations6.join(' - '));
    setCopiedPerms3D(true);
    setTimeout(() => setCopiedPerms3D(false), 2000);
  };

  const handleCopyWheel4 = () => {
    if (isCoolDown || !threeConviction?.wheeling4Sets) return;
    navigator.clipboard.writeText(threeConviction.wheeling4Sets.join(' - '));
    setCopiedWheel4(true);
    setTimeout(() => setCopiedWheel4(false), 2000);
  };

  const handleCopyWheel5 = () => {
    if (isCoolDown || !threeConviction?.wheeling5Sets) return;
    navigator.clipboard.writeText(threeConviction.wheeling5Sets.join(' - '));
    setCopiedWheel5(true);
    setTimeout(() => setCopiedWheel5(false), 2000);
  };

  const handleCopyWheel15 = () => {
    if (isCoolDown) return;
    const sets = portfolio15.all15Sets || [];
    navigator.clipboard.writeText(sets.join(' - '));
    setCopiedWheel15(true);
    setTimeout(() => setCopiedWheel15(false), 2000);
  };

  const handleRunAnalysis = async () => {
    // Show visual step progress for mobile users
    setAnalysisStep(1);
    const t1 = setTimeout(() => setAnalysisStep(2), 600);
    const t2 = setTimeout(() => setAnalysisStep(3), 1300);

    try {
      await onAnalyze({
        historical: 15,
        dayOfWeek: 12,
        kamlangWan: 10,
        animal: 10,
        flowMomentum: 10,
        killNumbers: 8,
        crossPosition: 10,
        sumRange: 8,
        expertConsensus: 7,
        aiDeep: 10,
      });
      setAnalysisStep(4);
      setTimeout(() => setAnalysisStep(0), 1500);
    } catch {
      setAnalysisStep(0);
    } finally {
      clearTimeout(t1);
      clearTimeout(t2);
    }
  };

  const handleCopyPost = () => {
    if (!effectiveFbPostText) return;
    navigator.clipboard.writeText(effectiveFbPostText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleQueueClick = () => {
    if (!analysis) return;
    onSendToQueue(isCoolDown ? { ...analysis, facebookPostContent: coolDownFbPostText } : analysis);
    setQueuedAlert(true);
    setTimeout(() => setQueuedAlert(false), 3000);
  };

  const handleSubmitRecordDraw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onRecordDraw) return;
    const clean3D = record3D.replace(/\D/g, '');
    if (clean3D.length !== 3) {
      setRecordFeedback({ type: 'error', text: 'กรุณากรอกผลเลขท้าย 3 ตัวบนให้ครบ 3 หลัก (เช่น 900)' });
      return;
    }
    setIsRecording(true);
    setRecordFeedback(null);
    try {
      const res = await onRecordDraw({
        drawDate: recordDate,
        threeDigitsTop: clean3D,
        fourDigits: record4D.replace(/\D/g, '') || undefined,
        twoDigitsBottom: record2Bottom.replace(/\D/g, '') || undefined,
        animalName: recordAnimal.trim() || undefined,
      });
      if (res.success) {
        setRecordFeedback({
          type: 'success',
          text: res.message || `บันทึกผล ${clean3D} เข้าสมอง AI และคำนวณแนวทางงวดใหม่เรียบร้อยแล้ว!`,
        });
        setRecord3D('');
        setRecord4D('');
        setRecord2Bottom('');
        setRecordAnimal('');
      } else {
        setRecordFeedback({ type: 'error', text: res.error || 'ไม่สามารถบันทึกผลหวยได้' });
      }
    } catch (err: any) {
      setRecordFeedback({ type: 'error', text: err.message || 'เกิดข้อผิดพลาดในการบันทึก' });
    } finally {
      setIsRecording(false);
    }
  };

  const handleTriggerLiveSync = async () => {
    if (!onSyncLive || isSyncingLive) return;
    setLiveSyncFeedback(null);
    const res = await onSyncLive();
    setLiveSyncFeedback({
      type: res.success ? 'success' : 'error',
      text: res.message || (res.success ? 'อัปเดตผลจริงล่าสุดเรียบร้อย' : 'ยังไม่สามารถดึงผลใหม่ได้'),
    });
  };

  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-3xl border border-amber-500/40 bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950/40 p-6 sm:p-8 shadow-2xl">
        <div
          className="absolute inset-0 opacity-15 pointer-events-none bg-cover bg-center"
          style={{ backgroundImage: "url('/src/assets/images/hero_lao_lottery_culture_1794031366691.jpg')" }}
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-semibold">
              <Crown className="w-3.5 h-3.5 text-amber-400" />
              <span>{cfg.flag} Scoring Engine V3 (รูดหน้า หลักสิบ บน-ล่าง + Signal Gate) • {cfg.name} ({cfg.drawTimeLabel})</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-tight">
              รูดหน้า (หลักสิบ) บน-ล่าง{cfg.shortName} & ชุดเจาะ 2 ตัว / 3 ตัวครบ
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              ระบบปรับขนาดเงินทุนอัตโนมัติ (<strong>รูด 1 ตัว ทุน 20฿</strong> / <strong>รูด 2 ตัว ทุน 40฿</strong> • อัตราจ่าย 90฿/เด้ง)
              พร้อม <strong>Overheated Penalty (-{OVERHEATED_PENALTY.toFixed(2)})</strong>,{' '}
              <strong>Adaptive Zone Calibration</strong> และผลตรวจจริง{' '}
              <strong>Backtest {v3Backtest.testedDraws} งวด: PLAY Hit Rate {v3Backtest.hitRatePercent}% ({v3Backtest.hitRounds}/{v3Backtest.playRounds})</strong> •{' '}
              กำไรสุทธิ{' '}
              <strong className={v3Backtest.netProfitBaht >= 0 ? 'text-emerald-300' : 'text-rose-300'}>
                {v3Backtest.netProfitBaht >= 0 ? '+' : ''}{v3Backtest.netProfitBaht.toLocaleString()}฿
              </strong>{' '}
              • Max Miss <strong>{v3Backtest.maxConsecutiveMisses} งวด</strong>
            </p>

            <div className="flex items-center gap-3 text-xs text-slate-300 pt-1 flex-wrap">
              <div className="flex items-center gap-1.5 bg-slate-900/90 px-3 py-1.5 rounded-lg border border-slate-800">
                <Calendar className="w-4 h-4 text-amber-400" />
                <span>งวดที่กำลังจะมาถึง:</span>
                <span className="font-bold text-amber-300 font-mono-tabular">
                  {upcoming.drawDateThai}
                </span>
              </div>

              <div className="flex items-center gap-1.5 bg-slate-900/90 px-3 py-1.5 rounded-lg border border-slate-800">
                <Flame className="w-4 h-4 text-emerald-400" />
                <span>เวลาออกรางวัล:</span>
                <span className="font-bold text-emerald-300 font-mono-tabular">
                  {cfg.drawTimeLabel} ({stats.totalDraws} งวด)
                </span>
              </div>

              {syncStatus && (
                <div className="flex items-center gap-1.5 bg-cyan-950/60 px-3 py-1.5 rounded-lg border border-cyan-500/30 text-cyan-200">
                  <RotateCw className={`w-3.5 h-3.5 text-cyan-400 ${isSyncingLive ? 'animate-spin' : ''}`} />
                  <span>ผลจริงอัตโนมัติ ({syncStatus.sourceName}):</span>
                  <span className="font-semibold text-cyan-300 font-mono-tabular">
                    {syncStatus.lastSyncedAt
                      ? `อัปเดต ${new Date(syncStatus.lastSyncedAt).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })} น.`
                      : 'รอตรวจสอบหลังผลออก'}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap items-stretch lg:items-center gap-2.5 shrink-0">
            {onSyncLive && (
              <button
                type="button"
                onClick={handleTriggerLiveSync}
                disabled={isSyncingLive}
                className="px-4 py-3.5 text-xs sm:text-sm font-bold text-cyan-200 bg-cyan-950/80 hover:bg-cyan-900/90 border border-cyan-500/50 rounded-2xl transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                <RotateCw className={`w-4 h-4 text-cyan-400 ${isSyncingLive ? 'animate-spin' : ''}`} />
                <span>{isSyncingLive ? 'กำลังดึงผลจริง...' : 'ดึงผลจริงอัตโนมัติ'}</span>
              </button>
            )}
            {onRecordDraw && (
              <button
                type="button"
                onClick={() => setShowRecordForm((v) => !v)}
                className="px-4 py-3.5 text-xs sm:text-sm font-bold text-emerald-200 bg-emerald-950/80 hover:bg-emerald-900/90 border border-emerald-500/50 rounded-2xl transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <PlusCircle className="w-4 h-4 text-emerald-400" />
                <span>{showRecordForm ? 'ซ่อนฟอร์มกรอกเอง' : 'บันทึกผลเอง'}</span>
              </button>
            )}
            <button
              onClick={handleRunAnalysis}
              disabled={isLoading}
              className="px-5 py-3.5 text-sm font-extrabold text-slate-950 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-300 hover:from-amber-300 hover:to-yellow-200 rounded-2xl shadow-xl shadow-amber-500/30 transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              <Zap className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              <span>
                {isLoading
                  ? analysisStep === 1
                    ? '1/3 กำลังรวม 10 แหล่งสถิติ...'
                    : analysisStep === 2
                    ? '2/3 กำลังตัดเลขดับ & คำนวณมหาทักษา...'
                    : analysisStep === 3
                    ? '3/3 AI กำลังฟันธง 3 ตัว...'
                    : 'กำลังประมวลผลวิเคราะห์ AI...'
                  : 'คำนวณ & อัปเดตแนวทางงวดใหม่'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {liveSyncFeedback && (
        <div
          className={`p-3.5 rounded-2xl border text-xs sm:text-sm flex items-center justify-between gap-3 ${
            liveSyncFeedback.type === 'success'
              ? 'bg-cyan-950/60 border-cyan-500/50 text-cyan-100'
              : 'bg-amber-950/60 border-amber-500/50 text-amber-100'
          }`}
        >
          <div className="flex items-center gap-2">
            <RotateCw className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>{liveSyncFeedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setLiveSyncFeedback(null)}
            className="text-xs text-slate-400 hover:text-white px-2 py-0.5 cursor-pointer"
          >
            ปิด
          </button>
        </div>
      )}

      {/* ======================================================== */}
      {/* 📝 IN-APP DRAW RECORDER: บันทึกผลหวยงวดล่าสุดเข้าสมอง AI     */}
      {/* ======================================================== */}
      {showRecordForm && onRecordDraw && (
        <form
          onSubmit={handleSubmitRecordDraw}
          className="rounded-3xl border border-emerald-500/40 bg-slate-900/95 p-5 sm:p-6 shadow-xl space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2.5">
              <Database className="w-5 h-5 text-emerald-400" />
              <div>
                <h3 className="text-sm sm:text-base font-bold text-white">
                  {cfg.flag} บันทึกผล{cfg.name}ล่าสุดเข้าฐานข้อมูล AI (ไม่ต้องแก้โค้ด)
                </h3>
                <p className="text-xs text-slate-400">
                  เมื่อ{cfg.shortName}ออกแล้ว กรอกเลขท้าย 3 ตัวบน ระบบจะบันทึกเข้าสถิติ เปลี่ยนวันงวดถัดไป และคำนวณเลขชุดใหม่ทันที
                </p>
              </div>
            </div>
          </div>

          <div className={`grid grid-cols-1 sm:grid-cols-2 ${cfg.hasAnimals ? 'lg:grid-cols-5' : 'lg:grid-cols-4'} gap-3 text-xs`}>
            <div className="space-y-1">
              <label className="text-slate-300 font-semibold block">วันที่ออกรางวัล *</label>
              <input
                type="date"
                value={recordDate}
                onChange={(e) => setRecordDate(e.target.value)}
                required
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono focus:outline-none focus:border-emerald-400"
              />
            </div>

            <div className="space-y-1">
              <label className="text-amber-300 font-semibold block">เลขท้าย 3 ตัวบน *</label>
              <input
                type="text"
                maxLength={3}
                placeholder="เช่น 900"
                value={record3D}
                onChange={(e) => setRecord3D(e.target.value.replace(/\D/g, '').slice(0, 3))}
                required
                className="w-full bg-slate-950 border border-amber-500/50 rounded-xl px-3 py-2 text-amber-300 font-mono font-bold text-base focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="space-y-1">
              <label className="text-slate-300 font-semibold block">{cfg.fourDigitsLabel} (ไม่บังคับ)</label>
              <input
                type="text"
                maxLength={4}
                placeholder="เช่น 2193"
                value={record4D}
                onChange={(e) => setRecord4D(e.target.value.replace(/\D/g, '').slice(0, 4))}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono focus:outline-none focus:border-emerald-400"
              />
            </div>

            <div className="space-y-1">
              <label className="text-slate-300 font-semibold block">2 ตัวล่าง (ไม่บังคับ)</label>
              <input
                type="text"
                maxLength={2}
                placeholder="เช่น 21"
                value={record2Bottom}
                onChange={(e) => setRecord2Bottom(e.target.value.replace(/\D/g, '').slice(0, 2))}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono focus:outline-none focus:border-emerald-400"
              />
            </div>

            {cfg.hasAnimals && (
              <div className="space-y-1">
                <label className="text-slate-300 font-semibold block">นามสัตว์ (ไม่บังคับ)</label>
                <input
                  type="text"
                  placeholder="เช่น ตะขาบ"
                  value={recordAnimal}
                  onChange={(e) => setRecordAnimal(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-400"
                />
              </div>
            )}
          </div>

          {recordFeedback && (
            <div
              className={`p-3 rounded-xl border text-xs ${
                recordFeedback.type === 'success'
                  ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-200'
                  : 'bg-rose-950/70 border-rose-500/50 text-rose-200'
              }`}
            >
              {recordFeedback.text}
            </div>
          )}

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowRecordForm(false)}
              className="px-4 py-2 text-xs text-slate-400 hover:text-white rounded-xl border border-slate-800 cursor-pointer"
            >
              ปิด
            </button>
            <button
              type="submit"
              disabled={isRecording}
              className="px-5 py-2.5 text-xs sm:text-sm font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-xl transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isRecording ? 'กำลังบันทึก & คำนวณใหม่...' : 'บันทึกผล & อัปเดตสูตร AI'}</span>
            </button>
          </div>
        </form>
      )}

      {/* ======================================================== */}
      {/* 📱 MOBILE CONTROL BAR: Auto-Tune (200 งวด) & Day Factor   */}
      {/* ======================================================== */}
      <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-3.5 sm:p-4 shadow-lg space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center justify-between sm:justify-start gap-2.5">
            <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-amber-400" />
              <span>ควบคุมด่วน V3 ({cfg.shortName})</span>
            </span>
            <span className="text-[10px] font-mono text-slate-400 bg-slate-950 border border-slate-800 px-2 py-0.5 rounded-lg">
              W {Math.round(effWeightsV3.w1 * 100)}/{Math.round(effWeightsV3.w2 * 100)}/{Math.round(effWeightsV3.w3 * 100)}/{Math.round(effWeightsV3.w4 * 100)}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:flex sm:items-center gap-2">
            {/* Easy-tap Toggle: สูตรกำลังวัน */}
            <button
              type="button"
              onClick={handleToggleDayFactorV3}
              disabled={!onUpdateMarketConfigV3}
              className={`w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-between sm:justify-center gap-3 transition-all cursor-pointer disabled:opacity-50 ${
                effectiveCfgV3.dayFactorEnabled
                  ? 'bg-purple-950/60 border-purple-400/50 text-purple-100'
                  : 'bg-slate-950 border-slate-700 text-slate-300'
              }`}
            >
              <span>สูตรกำลังวัน ({v3Report.dayProfile.dayThai.replace('วัน', '')})</span>
              <span
                className={`inline-flex items-center w-11 h-6 rounded-full p-0.5 transition-colors ${
                  effectiveCfgV3.dayFactorEnabled ? 'bg-emerald-500 justify-end' : 'bg-slate-700 justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow" />
              </span>
            </button>

            {/* Easy-tap Button: Auto-Tune Market Weights (200 draws) */}
            <button
              type="button"
              onClick={handleQuickAutoTuneV3}
              disabled={isAutoTuningV3 || !onUpdateMarketConfigV3 || draws.length < 20}
              className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 text-xs font-black shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              <Zap className={`w-4 h-4 ${isAutoTuningV3 ? 'animate-pulse' : ''}`} />
              <span>{isAutoTuningV3 ? 'กำลังจูน 15 รูปแบบ...' : 'Auto-Tune น้ำหนักตลาดนี้ (200 งวด)'}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-slate-400 pt-1 border-t border-slate-800/80">
          <span>
            เกณฑ์โซนเขียว: <strong className="text-emerald-300">{v3Backtest.greenThresholdUsed.toFixed(2)}</strong> • โหมดเน้นกำไร:{' '}
            <strong className="text-amber-300">{v3Backtest.singleProfitThresholdUsed.toFixed(2)}</strong>
          </span>
          {v3Report.overheatedDigits.length > 0 ? (
            <span className="text-rose-300 font-bold">
              Overheated (-{OVERHEATED_PENALTY.toFixed(2)}): [{v3Report.overheatedDigits.join(', ')}]
            </span>
          ) : (
            <span className="text-emerald-300">ไม่มีเลขติด Overheated (-{OVERHEATED_PENALTY.toFixed(2)})</span>
          )}
        </div>

        {tuneFeedbackV3 && (
          <div className="rounded-xl bg-emerald-950/60 border border-emerald-500/40 px-3 py-2 text-[11px] text-emerald-200 flex items-center justify-between gap-2">
            <span>{tuneFeedbackV3}</span>
            <button type="button" onClick={() => setTuneFeedbackV3(null)} className="text-emerald-300 underline cursor-pointer shrink-0">
              ปิด
            </button>
          </div>
        )}
      </div>

      {/* ======================================================== */}
      {/* 🔥 V3 PRIMARY FOCUS: รูดหน้า (หลักสิบ) บน-ล่าง + Signal Gate */}
      {/* ======================================================== */}
      <div
        className={`relative overflow-hidden rounded-3xl border-2 p-5 sm:p-8 shadow-2xl space-y-6 ${
          v3Report.riskZone === 'RED'
            ? 'border-rose-500/70 bg-gradient-to-br from-rose-950/50 via-slate-900 to-slate-950'
            : v3Report.riskZone === 'YELLOW'
            ? 'border-amber-500/60 bg-gradient-to-br from-amber-950/40 via-slate-900 to-slate-950'
            : 'border-emerald-400/70 bg-gradient-to-br from-emerald-950/55 via-slate-900 to-slate-950'
        }`}
      >
        <div
          className={`flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b pb-5 ${
            v3Report.riskZone === 'RED'
              ? 'border-rose-500/30'
              : v3Report.riskZone === 'YELLOW'
              ? 'border-amber-500/30'
              : 'border-emerald-500/30'
          }`}
        >
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/50 text-xs font-black flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span>รูดหน้า (หลักสิบ) บน-ล่าง • ปรับขนาดทุนอัตโนมัติ</span>
              </span>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold border ${
                  v3Report.riskZone === 'GREEN'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/60'
                    : v3Report.riskZone === 'YELLOW'
                    ? 'bg-amber-400/20 text-amber-300 border-amber-400/60'
                    : 'bg-rose-500/20 text-rose-300 border-rose-400/70'
                }`}
              >
                {v3Report.riskLabel}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold border bg-slate-950 text-amber-300 border-slate-700 font-mono">
                {v3Report.betPlan.digitCount === 1
                  ? 'รูด 1 ตัว • ทุน 20฿'
                  : v3Report.betPlan.digitCount === 2
                  ? 'รูด 2 ตัว • ทุน 40฿'
                  : 'ซ่อนเลข • งดลงทุน'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              {cfg.flag} รูดหน้า (หลักสิบ) บน-ล่าง ประจำ{upcoming.drawDateThai}
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
              {v3Report.riskReason}
            </p>
          </div>

          {/* Dynamic Cost & Breakeven Box (20฿ / 40฿ -> 90฿ payout) */}
          <div className="flex items-center gap-3 shrink-0 bg-slate-950/90 border border-emerald-500/40 rounded-2xl px-4 py-3">
            <div className="text-left sm:text-right space-y-0.5">
              <div className="text-[11px] text-slate-400">เกณฑ์ต้นทุน & จุดคุ้มทุน (อัตราจ่าย 90฿/เด้ง)</div>
              <div className="text-xs font-bold text-emerald-300 font-mono-tabular">
                1 ตัว ทุน 20฿ (คุ้มทุน 22.2%) • 2 ตัว ทุน 40฿ (คุ้มทุน 44.4%)
              </div>
              <div className="text-xs sm:text-sm font-black text-amber-300 font-mono-tabular">
                Backtest {v3Backtest.testedDraws} งวด • PLAY Hit Rate {v3Backtest.hitRatePercent}%
              </div>
            </div>
          </div>
        </div>

        {/* Signal Gate Callout Banner */}
        <div
          className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            v3Report.riskZone === 'GREEN'
              ? 'bg-emerald-950/50 border-emerald-500/50 text-emerald-100'
              : v3Report.riskZone === 'YELLOW'
              ? 'bg-amber-950/50 border-amber-500/50 text-amber-100'
              : 'bg-rose-950/55 border-rose-500/60 text-rose-100'
          }`}
        >
          <div className="space-y-1.5">
            <div className="text-xs sm:text-sm font-black flex items-center gap-2 flex-wrap">
              {isMaskedV3 && <PauseCircle className="w-4 h-4 text-amber-300 shrink-0" />}
              <span>สถานะ Signal Gate ประจำงวด:</span>
              <span>{v3Report.riskLabel}</span>
            </div>
            <p className="text-xs opacity-90 leading-relaxed">
              {v3Report.riskZone === 'GREEN'
                ? v3Report.betPlan.digitCount === 1
                  ? `โหมดเน้นกำไร: รูดหน้า (หลักสิบ) บน-ล่าง 1 ตัว (${v3Report.betPlan.recommendedDigits.join(', ')}) ทุน 20฿ • ถูก 1 เด้งกำไร +70฿ / 2 เด้งกำไร +160฿`
                  : `โหมดเน้นชัวร์: รูดหน้า (หลักสิบ) บน-ล่าง 2 ตัว (${v3Report.betPlan.recommendedDigits.join(', ')}) ทุน 40฿ • ถูก 1 เด้งกำไร +50฿ / 2 เด้งกำไร +140฿`
                : v3Report.riskZone === 'RED'
                ? 'ระบบ Circuit Breaker ทำงาน: ซ่อนตัวเลขแนะนำชั่วคราว และกำลังจำลองผลเบื้องหลัง (Shadow Simulation) จนกว่ารอบจำลองจะกลับมาเข้าเป้าอย่างน้อย 1 รอบ'
                : 'โซนเหลือง (WATCH): คะแนนยังไม่ผ่านเกณฑ์โซนเขียว จึงซ่อนตัวเลขแนะนำในรอบนี้และไม่นับเป็นรอบ PLAY'}
            </p>
          </div>
          <div className="shrink-0 text-right font-mono-tabular text-xs bg-slate-950/75 border border-white/10 rounded-xl px-3.5 py-2">
            <div className="text-slate-400 text-[10px]">
              {v3Report.riskZone === 'RED' ? 'รอบ PLAY หลุดติดกัน' : 'สถิติเฉพาะรอบ PLAY (200 งวด)'}
            </div>
            <div className={`font-black text-sm ${v3Report.riskZone === 'RED' ? 'text-rose-300' : 'text-white'}`}>
              {v3Report.riskZone === 'RED'
                ? `${v3Report.circuitState.consecutivePlayMisses}/2 รอบ`
                : `${v3Backtest.hitRounds}/${v3Backtest.playRounds} (${v3Backtest.hitRatePercent}%)`}
            </div>
          </div>
        </div>

        {/* Zone Accuracy Audit Table (Green vs Yellow vs Red) right under Signal Gate */}
        <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-white">
                ตาราง Audit รายโซนสี — เปรียบเทียบความแม่นยำ (Backtest {v3Backtest.testedDraws} งวด)
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                ตรวจสอบ % การเข้าเป้าจริงของโซนเขียว เทียบกับผลจำลอง Shadow Test ของโซนเหลืองและโซนแดง
              </p>
            </div>
            <span
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono font-bold ${
                zoneAudit.antiInversionPassed
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
              }`}
            >
              Green − Yellow = {zoneAudit.greenMinusYellowPercent >= 0 ? '+' : ''}
              {zoneAudit.greenMinusYellowPercent.toFixed(1)}%{' '}
              {zoneAudit.antiInversionPassed ? '✓ ผ่านเกณฑ์ ≥ +5%' : '⚠ ต่ำกว่า +5%'}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="bg-slate-900/90 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2 px-3">โซนสัญญาณ</th>
                  <th className="py-2 px-3 text-right">จำนวนรอบ</th>
                  <th className="py-2 px-3 text-right">เข้าเป้า</th>
                  <th className="py-2 px-3 text-right">% Hit Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 font-mono">
                {[zoneAudit.green, zoneAudit.yellow, zoneAudit.red].map((z) => {
                  const rowCls =
                    z.zone === 'GREEN'
                      ? 'bg-emerald-950/25 text-emerald-100'
                      : z.zone === 'YELLOW'
                      ? 'bg-amber-950/20 text-amber-100'
                      : 'bg-rose-950/20 text-rose-100';
                  const rateCls =
                    z.zone === 'GREEN'
                      ? 'text-emerald-300'
                      : z.zone === 'YELLOW'
                      ? 'text-amber-300'
                      : 'text-rose-300';
                  const emoji = z.zone === 'GREEN' ? '🟢' : z.zone === 'YELLOW' ? '🟡' : '🔴';

                  return (
                    <tr key={z.zone} className={rowCls}>
                      <td className="py-2.5 px-3 font-sans font-bold">
                        {emoji} {z.label}
                      </td>
                      <td className="py-2.5 px-3 text-right">{z.totalRounds} รอบ</td>
                      <td className="py-2.5 px-3 text-right">{z.hitRounds} รอบ</td>
                      <td className={`py-2.5 px-3 text-right font-black text-sm ${rateCls}`}>
                        {z.hitRatePercent.toFixed(1)}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="pt-2 border-t border-slate-800/60 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-slate-200">
                ด่านคัดกรองเขียวจริง (True-Green Gate — ผ่าน {v3Report.trueGreenGate.passedCount}/{v3Report.trueGreenGate.totalCount} ข้อ)
              </span>
              {v3Report.trueGreenGate.downgradedFromGreen && (
                <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] font-bold">
                  ปรับลดจาก GREEN → WATCH เพื่อกันเขียวหลอก
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {v3Report.trueGreenGate.checks.map((ck) => (
                <div
                  key={ck.id}
                  className={`rounded-xl border px-2.5 py-2 text-[11px] flex items-center justify-between gap-2 ${
                    ck.passed
                      ? 'bg-emerald-950/25 border-emerald-500/30 text-emerald-200'
                      : 'bg-rose-950/20 border-rose-500/30 text-rose-200'
                  }`}
                >
                  <span className="font-semibold truncate">
                    {ck.passed ? '✓' : '✗'} {ck.label}
                  </span>
                  <span className="font-mono text-[10px] shrink-0 opacity-90">{ck.detail}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Hero Digit Box + Real 200-Draw Backtest KPIs & Log */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {isMaskedV3 ? (
            <div className="lg:col-span-4 bg-gradient-to-b from-rose-500/10 via-slate-950 to-slate-950 border-2 border-slate-700 rounded-3xl p-6 flex flex-col items-center justify-between text-center shadow-xl">
              <span className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-rose-400" />
                <span>{v3Report.riskZone === 'RED' ? 'CIRCUIT BREAKER ACTIVE' : 'YELLOW WATCH ZONE'}</span>
              </span>

              <div className="my-4 w-28 h-28 sm:w-32 sm:h-32 rounded-3xl bg-slate-900 border-2 border-slate-700 text-slate-300 font-black flex flex-col items-center justify-center shadow-2xl">
                <Lock className="w-10 h-10 mb-1 text-amber-400" />
                <span className="text-[11px] font-bold tracking-wide text-slate-300">ซ่อนชั่วคราว</span>
              </div>

              <div className="w-full space-y-2 text-xs">
                <div className="flex items-center justify-between bg-slate-900/90 border border-slate-800 rounded-xl px-3 py-2">
                  <span className="text-slate-400">สถานะรอบปัจจุบัน:</span>
                  <span className={`font-black ${v3Report.riskZone === 'RED' ? 'text-rose-300' : 'text-amber-300'}`}>
                    {v3Report.riskZone === 'RED' ? 'COOL-DOWN' : 'WATCH'}
                  </span>
                </div>
                <div className="flex items-center justify-between bg-slate-900/90 border border-slate-800 rounded-xl px-3 py-2">
                  <span className="text-slate-400">PLAY หลุดติดต่อกัน:</span>
                  <span className="font-black font-mono text-rose-400">
                    {v3Report.circuitState.consecutivePlayMisses} / 2 รอบ
                  </span>
                </div>
                <div className="flex items-center justify-between bg-slate-900/90 border border-slate-800 rounded-xl px-3 py-2">
                  <span className="text-slate-400">เงื่อนไขปลดล็อก:</span>
                  <span className="font-black text-emerald-300">เข้าเกณฑ์เขียว / จำลองเข้า ≥ 1</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="lg:col-span-4 bg-gradient-to-b from-amber-500/20 via-slate-950 to-slate-950 border-2 border-amber-400 rounded-3xl p-6 flex flex-col items-center justify-between text-center shadow-xl shadow-amber-500/10">
              <span className="text-xs font-black tracking-wider text-amber-300">
                ⭐ {dynamicBetLabel}
              </span>

              <div className="my-4 flex items-center justify-center gap-3">
                {betDigitsV3.map((digit, i) => (
                  <div
                    key={digit}
                    className={`w-24 h-24 sm:w-28 sm:h-28 rounded-3xl font-black text-5xl sm:text-6xl flex flex-col items-center justify-center shadow-2xl font-mono-tabular ${
                      i === 0
                        ? 'bg-gradient-to-tr from-amber-500 via-yellow-300 to-amber-200 text-slate-950 shadow-amber-500/40'
                        : 'bg-gradient-to-tr from-emerald-500 via-teal-300 to-emerald-200 text-slate-950 shadow-emerald-500/30'
                    }`}
                  >
                    <span className="leading-none">{digit}</span>
                    <span className="text-[10px] font-bold opacity-80 mt-0.5">{i === 0 ? 'TOP 1' : 'TOP 2'}</span>
                  </div>
                ))}
              </div>

              <div className="w-full space-y-2 text-xs">
                <div className="flex items-center justify-between bg-slate-900/90 border border-slate-800 rounded-xl px-3 py-2">
                  <span className="text-slate-400">ความมั่นใจ (S1):</span>
                  <span className="font-black text-amber-300 font-mono">
                    {v3Report.top1.finalScore.toFixed(3)} ({v3Report.confidencePercent}%)
                  </span>
                </div>
                <div className="flex items-center justify-between bg-slate-900/90 border border-slate-800 rounded-xl px-3 py-2">
                  <span className="text-slate-400">ต้นทุนรอบนี้:</span>
                  <span className="font-black text-emerald-300 font-mono">
                    {v3Report.betPlan.costBaht}฿ ({v3Report.betPlan.digitCount} ตัว • จ่าย 90฿)
                  </span>
                </div>
                <div className="flex items-center justify-between bg-slate-900/90 border border-slate-800 rounded-xl px-3 py-2">
                  <span className="text-slate-400">จุดคุ้มทุน:</span>
                  <span className="font-black text-cyan-300 font-mono">
                    {v3Report.betPlan.digitCount === 1 ? '22.2% (+70฿/เด้ง)' : '44.4% (+50฿/เด้ง)'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Right 8 cols: Real 200-Draw Backtest KPIs + Ranked 0-9 + History Log */}
          <div className="lg:col-span-8 flex flex-col justify-between gap-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-slate-950/90 border border-emerald-500/40 rounded-2xl p-4 space-y-1">
                <span className="text-[11px] text-emerald-300/80 block">Hit Rate (รอบ PLAY)</span>
                <div className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono-tabular">
                  {v3Backtest.hitRatePercent}%
                </div>
                <span className="text-[11px] text-slate-400 block font-mono">
                  {v3Backtest.hitRounds} / {v3Backtest.playRounds} รอบ PLAY
                </span>
              </div>

              <div className="bg-slate-950/90 border border-amber-500/40 rounded-2xl p-4 space-y-1">
                <span className="text-[11px] text-amber-300/80 block">กำไร/ขาดทุนสุทธิ ({v3Backtest.testedDraws} งวด)</span>
                <div
                  className={`text-2xl sm:text-3xl font-black font-mono-tabular ${
                    v3Backtest.netProfitBaht >= 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {v3Backtest.netProfitBaht >= 0 ? '+' : ''}
                  {v3Backtest.netProfitBaht.toLocaleString()}฿
                </div>
                <span className="text-[11px] text-slate-400 block font-mono">
                  ROI {v3Backtest.roiPercent >= 0 ? '+' : ''}{v3Backtest.roiPercent}%
                </span>
              </div>

              <div className="bg-slate-950/90 border border-sky-500/40 rounded-2xl p-4 space-y-1">
                <span className="text-[11px] text-sky-300/80 block">หลุดติดสูงสุด (Max Miss)</span>
                <div
                  className={`text-2xl sm:text-3xl font-black font-mono-tabular ${
                    v3Backtest.maxConsecutiveMisses <= 3 ? 'text-sky-300' : 'text-amber-300'
                  }`}
                >
                  {v3Backtest.maxConsecutiveMisses} งวด
                </div>
                <span className="text-[11px] text-slate-400 block font-mono">
                  20฿: {v3Backtest.singleProfitRounds} • 40฿: {v3Backtest.dualSafeRounds}
                </span>
              </div>

              <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 space-y-1">
                <span className="text-[11px] text-slate-400 block">Circuit Breaker</span>
                <div className="text-2xl sm:text-3xl font-black font-mono-tabular text-rose-400">
                  {v3Backtest.circuitBreakerTriggers} ครั้ง
                </div>
                <span className="text-[11px] text-slate-400 block font-mono">
                  เซฟทุน ~{v3Backtest.estimatedCapitalSavedBaht.toLocaleString()}฿
                </span>
              </div>
            </div>

            {/* Top 5 Candidate Ranks (masked when YELLOW / RED) */}
            {isMaskedV3 ? (
              <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 text-center space-y-1.5">
                <div className="text-xs font-bold text-slate-300 flex items-center justify-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-amber-400" />
                  <span>ซ่อนอันดับหลักสิบ 0–9 ชั่วคราวตามกฎ Number Masking</span>
                </div>
                <p className="text-[11px] text-slate-400">
                  {v3Report.riskZone === 'RED'
                    ? 'ติด Circuit Breaker — ระบบกำลังจำลองผลเบื้องหลังจนกว่ารอบจำลองจะกลับมาเข้าเป้า'
                    : 'คะแนนอยู่ในโซนเหลือง (WATCH) — รอรอบที่ความมั่นใจผ่านเกณฑ์โซนเขียว'}
                </p>
              </div>
            ) : (
              <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <Target className="w-4 h-4 text-emerald-400" />
                    <span>จัดอันดับหลักสิบ (0–9) รูดหน้า บน-ล่าง ({upcoming.drawDateThai})</span>
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono">
                    Green ≥ {v3Backtest.greenThresholdUsed.toFixed(2)} • Single ≥ {v3Backtest.singleProfitThresholdUsed.toFixed(2)}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {v3Report.ranked.slice(0, 5).map((cand, idx) => (
                    <div
                      key={cand.digit}
                      className={`rounded-xl p-3 border text-center space-y-1 ${
                        idx === 0
                          ? 'bg-amber-500/20 border-amber-400 shadow-md'
                          : idx === 1 && v3Report.betPlan.digitCount === 2
                          ? 'bg-emerald-950/40 border-emerald-500/40'
                          : cand.isOverheated
                          ? 'bg-rose-950/35 border-rose-500/40'
                          : 'bg-slate-900 border-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px]">
                        <span className={idx === 0 ? 'text-amber-300 font-black' : 'text-slate-400'}>#{idx + 1}</span>
                        <span className="font-mono text-slate-300">{cand.finalScore.toFixed(2)}</span>
                      </div>
                      <div
                        className={`text-2xl font-black font-mono ${
                          idx === 0 ? 'text-amber-300' : cand.isOverheated ? 'text-rose-300' : 'text-white'
                        }`}
                      >
                        {cand.digit}
                      </div>
                      <div className="text-[10px] text-slate-400 leading-tight">
                        {cand.isOverheated ? `⚠ พัก (-${OVERHEATED_PENALTY.toFixed(2)})` : `ค้าง ${cand.currentGap} งวด`}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 200-Draw Walk-Forward Verification Table */}
            <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                  <BarChart2 className="w-4 h-4 text-emerald-400" />
                  <span>หลักฐานตรวจจริง Backtest {v3Backtest.historyLog.length} งวด (รูดหน้า บน-ล่าง • 20฿/40฿ → 90฿/เด้ง)</span>
                </span>
                {v3Backtest.historyLog.length > 8 && (
                  <button
                    type="button"
                    onClick={() => setShowAll35SingleAudits((v) => !v)}
                    className="px-3 py-1 text-[11px] font-bold text-cyan-300 bg-cyan-950/60 hover:bg-cyan-900/70 border border-cyan-500/40 rounded-lg cursor-pointer"
                  >
                    {showAll35SingleAudits ? 'ย่อเหลือ 8 งวดล่าสุด' : `ดูครบทั้ง ${v3Backtest.historyLog.length} งวด`}
                  </button>
                )}
              </div>

              <div className="overflow-x-auto max-h-72 overflow-y-auto">
                <table className="w-full text-[11px] text-left border-collapse">
                  <thead className="sticky top-0 bg-slate-950">
                    <tr className="text-slate-400 border-b border-slate-800">
                      <th className="py-1.5 pr-3">งวด</th>
                      <th className="py-1.5 pr-2">โซน</th>
                      <th className="py-1.5 pr-2">รูดหน้า</th>
                      <th className="py-1.5 pr-2">ผลจริง (สิบ)</th>
                      <th className="py-1.5 pr-2 text-right">ทุน</th>
                      <th className="py-1.5 pr-2">ผลตรวจ</th>
                      <th className="py-1.5 text-right">กำไร/ขาดทุน</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    {(showAll35SingleAudits ? v3Backtest.historyLog : v3Backtest.historyLog.slice(0, 8)).map((row) => (
                      <tr key={row.drawDate} className="text-slate-300">
                        <td className="py-1.5 pr-3 font-sans whitespace-nowrap">{row.drawDateThai}</td>
                        <td className="py-1.5 pr-2">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              row.riskZone === 'GREEN'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : row.riskZone === 'YELLOW'
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-rose-500/20 text-rose-300'
                            }`}
                          >
                            {row.riskZone}
                          </span>
                        </td>
                        <td className="py-1.5 pr-2 font-black text-amber-300">
                          {row.isPlayRound ? row.betDigits.join(',') : '-'}
                        </td>
                        <td className="py-1.5 pr-2 text-slate-200">
                          {row.actualTop2}/{row.actualBot2}{' '}
                          <span className="text-amber-300/90">[{row.actualTopTens},{row.actualBotTens}]</span>
                        </td>
                        <td className="py-1.5 pr-2 text-right text-slate-400">
                          {row.costBaht > 0 ? `${row.costBaht}฿` : '-'}
                        </td>
                        <td className="py-1.5 pr-2 font-sans whitespace-nowrap">
                          {row.isPlayRound ? (
                            row.isHit ? (
                              <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                                เข้า {row.hitsCount} เด้ง
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded bg-slate-900 text-rose-400">หลุด</span>
                            )
                          ) : row.isShadowHit ? (
                            <span className="px-2 py-0.5 rounded bg-sky-500/15 text-sky-300">Shadow เข้า</span>
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-slate-900 text-slate-500">พัก/ข้าม</span>
                          )}
                        </td>
                        <td
                          className={`py-1.5 font-bold text-right ${
                            row.netProfitBaht > 0
                              ? 'text-emerald-400'
                              : row.netProfitBaht < 0
                              ? 'text-rose-400'
                              : 'text-slate-500'
                          }`}
                        >
                          {row.isPlayRound ? `${row.netProfitBaht >= 0 ? '+' : ''}${row.netProfitBaht}฿` : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <div className="text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-800/80">
          <span>📌 เลข 2 ตัวบน-ล่าง และชุด 3 ตัวเต็ง-โต๊ด / พอร์ต 15 ชุดด้านล่างแสดงผลครบทุกส่วน</span>
          <span className="text-emerald-300 font-semibold">
            รูดหน้า (หลักสิบ) บน-ล่าง: 1 ตัว ทุน 20฿ (คุ้มทุน 22.2% • +70฿/เด้ง) | 2 ตัว ทุน 40฿ (คุ้มทุน 44.4% • +50฿/เด้ง) • จ่าย 90฿
          </span>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 🔍 POST-MORTEM LAB: รายงานผ่าตัดระบบ & ชันสูตรผลงวดล่าสุดจริง */}
      {/* ======================================================== */}
      <div className="rounded-3xl border-2 border-red-500/50 bg-gradient-to-br from-red-950/40 via-slate-900 to-slate-950 p-6 shadow-2xl space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-red-500/30 pb-4">
          <div className="flex items-center gap-3">
            <span className="p-3 rounded-2xl bg-red-500/20 text-red-400 border border-red-500/40 shadow-inner">
              <ShieldCheck className="w-6 h-6" />
            </span>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base sm:text-lg font-black text-white tracking-tight">
                  {autopsy.title}
                </h3>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-red-500/30 text-red-300 font-bold border border-red-500/40">
                  ชันสูตรผลล่าสุด: {lastReview.actualThreeDigits}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                {autopsy.subtitle} — เป้าหมายถัดไป: <strong className="text-amber-300">{upcoming.drawDateThai}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-emerald-400 bg-emerald-950/70 border border-emerald-600/80 px-3.5 py-1.5 rounded-xl font-bold flex items-center gap-1.5 shadow-sm">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Engine V6.0 • วิ่ง/รูด {backtest.run2Rate}% | ล่าง V6.0 {backtest.twoBot8Rate}%</span>
            </span>
          </div>
        </div>

        {/* Walk-Forward Out-of-Sample Backtest Scoreboard (V6.0) */}
        <div className="bg-slate-950/90 border border-emerald-500/40 rounded-2xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
              <BarChart2 className="w-4 h-4 text-emerald-400" />
              <span>ผลทดสอบความแม่นยำย้อนหลังจริงแบบ Walk-Forward ({backtest.testedDraws} งวดล่าสุด — ไม่แอบดูเฉลย)</span>
            </span>
            <span className="text-[11px] font-mono text-slate-400">
              Engine V6.0 • 2 บน Top8 {backtest.twoTop8Rate}% • 2 ล่าง Top8 {backtest.twoBot8Rate}% • โต๊ด15 {backtest.toad15Rate}%
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <div className="bg-emerald-950/40 border border-emerald-500/30 rounded-xl p-3">
              <div className="text-[11px] text-emerald-200/80">วิ่ง / รูด 2 ตัว ({highlightMain}, {highlightSecondary})</div>
              <div className="text-lg sm:text-xl font-black text-emerald-400 font-mono">
                {backtest.run2Rate}%
              </div>
              <div className="text-[11px] text-slate-400">
                เข้า {backtest.run2Hits}/{backtest.testedDraws} งวด (V2 เดิม {backtest.v2BaselineRun2Rate}%)
              </div>
            </div>

            <div className="bg-sky-950/40 border border-sky-500/30 rounded-xl p-3">
              <div className="text-[11px] text-sky-200/80">2 ตัวล่าง V5 (8 ชุด / 4 ชุด)</div>
              <div className="text-lg sm:text-xl font-black text-sky-400 font-mono">
                {backtest.twoBot8Rate}%
              </div>
              <div className="text-[11px] text-slate-400">
                เข้า {backtest.twoBot8Hits}/{backtest.testedDraws} (Top4 {backtest.twoBot4Rate}% • 12งวด {backtest.last12Bot8Hits}/12)
              </div>
            </div>

            <div className="bg-amber-950/40 border border-amber-500/30 rounded-xl p-3">
              <div className="text-[11px] text-amber-200/80">2 บน (5ชุด) / พอร์ต 15 ชุดโต๊ด</div>
              <div className="text-lg sm:text-xl font-black text-amber-400 font-mono">
                {backtest.twoTop5Rate}% / {backtest.toad15Rate}%
              </div>
              <div className="text-[11px] text-slate-400">
                บน {backtest.twoTop5Hits}/{backtest.testedDraws} • โต๊ด15 {backtest.toad15Hits}/{backtest.testedDraws} (12งวด {backtest.last12Toad15Hits}/12)
              </div>
            </div>

            <div className="bg-purple-950/40 border border-purple-500/30 rounded-xl p-3">
              <div className="text-[11px] text-purple-200/80">วิ่งกัน 3 ตัว ({runningPair.join(', ')})</div>
              <div className="text-lg sm:text-xl font-black text-purple-400 font-mono">
                {backtest.run3Rate}%
              </div>
              <div className="text-[11px] text-slate-400">
                เข้า {backtest.run3Hits}/{backtest.testedDraws} งวด (3ตรง {backtest.direct15Hits} งวด)
              </div>
            </div>
          </div>

          {/* Last 6 Draws Audit Strip */}
          {backtest.recentAudits.length > 0 && (
            <div className="pt-1 overflow-x-auto">
              <table className="w-full text-[11px] text-left border-collapse">
                <thead>
                  <tr className="text-slate-400 border-b border-slate-800">
                    <th className="py-1.5 pr-3">งวด</th>
                    <th className="py-1.5 pr-3">ผลจริง 3 ตัว</th>
                    <th className="py-1.5 pr-3">V5 วางวิ่ง/รูด</th>
                    <th className="py-1.5 pr-3">V5 วาง 2 ตัวบน (5 ชุด)</th>
                    <th className="py-1.5">ผลทดสอบย้อนหลัง</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {backtest.recentAudits.map((row) => (
                    <tr key={row.drawDate} className="text-slate-300">
                      <td className="py-1.5 pr-3 whitespace-nowrap">{row.drawDateThai}</td>
                      <td className="py-1.5 pr-3 font-mono font-bold text-white">{row.actual3D}</td>
                      <td className="py-1.5 pr-3 font-mono text-amber-300">{row.predictedRun2.join(' / ')}</td>
                      <td className="py-1.5 pr-3 font-mono text-slate-400">{row.predictedTop5.join(', ')}</td>
                      <td className="py-1.5 whitespace-nowrap">
                        {row.hit15Direct ? (
                          <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">เข้า 3 ตัวตรง!</span>
                        ) : row.hit2Top5 ? (
                          <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">เข้า 2 ตัวบน + วิ่ง!</span>
                        ) : row.hit15Toad ? (
                          <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 font-bold">เข้าโต๊ด 15 ชุด!</span>
                        ) : row.hitRun2 ? (
                          <span className="px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-400 border border-emerald-700/60">เข้าวิ่ง/รูด</span>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-slate-900 text-slate-500">หลุดรอบนี้</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Latest Draw Honest Audit + Historical Comparison */}
        <div className="bg-slate-950/90 border border-amber-500/40 p-4 rounded-2xl space-y-2.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
            <span className="font-bold text-amber-300">
              📌 ชันสูตรผลงวดล่าสุด ({lastReview.drawDateThai})
            </span>
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-white bg-slate-900 px-2.5 py-0.5 rounded border border-slate-800">
                3 ตัวบน: {lastReview.actualThreeDigits} | 2 ตัวบน: {lastReview.actualTwoDigitsTop}
              </span>
              {cfg.hasAnimals && (
                <span className="font-mono text-slate-300 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                  นามสัตว์: {lastReview.actualAnimal}
                </span>
              )}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            <div className="space-y-1">
              <span className="text-emerald-400 font-bold block">✔️ จุดที่เข้าตรง:</span>
              <ul className="list-disc list-inside text-slate-300 space-y-0.5">
                {lastReview.hits.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            </div>
            <div className="space-y-1">
              <span className="text-rose-400 font-bold block">❌ จุดที่หลุด & บทเรียนสำคัญ:</span>
              <ul className="list-disc list-inside text-rose-200/90 space-y-0.5">
                {lastReview.misses.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>
          </div>
          <p className="text-[11px] text-amber-200/90 bg-amber-950/40 border border-amber-500/20 rounded-xl p-2.5">
            💡 <strong>การปรับจูนอัตโนมัติ:</strong> {lastReview.aiCalibrationNote}
          </p>
        </div>

        {/* Missed History Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          {autopsy.missedHistory.map((item, idx) => (
            <div key={idx} className="bg-slate-950/90 border border-red-500/30 p-3.5 rounded-2xl space-y-2">
              <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                <span className="font-bold text-red-300">{item.drawDateThai}</span>
                <span className="font-mono font-bold text-white bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                  ออก: {item.actual4D}
                </span>
              </div>
              <p className="text-slate-300">
                🎯 <strong>วางไว้:</strong> <span className="font-mono text-amber-300">{item.predicted4D}</span> •{' '}
                <span className="text-rose-300">{item.missedParts}</span>
              </p>
              <p className="text-[11px] text-slate-400 leading-relaxed">{item.diagnosis}</p>
            </div>
          ))}
        </div>

        {/* Surgical Repairs Cards */}
        <div className="pt-2">
          <div className="text-xs font-bold text-amber-300 uppercase tracking-wider mb-2.5 flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400" />
            <span>การผ่าตัดแก้ไขจุดบอดเชิงโครงสร้าง (Surgical Repairs V5):</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            {autopsy.blindSpots.map((bs, idx) => (
              <div key={idx} className="bg-slate-900/90 border border-amber-500/30 p-3.5 rounded-xl space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-red-400">จุดบอดที่ {idx + 1}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded border ${
                      bs.severity === 'CRITICAL'
                        ? 'bg-red-950/80 text-red-300 border-red-800'
                        : 'bg-amber-950/80 text-amber-300 border-amber-800'
                    }`}
                  >
                    {bs.severity}
                  </span>
                </div>
                <h5 className="font-bold text-white text-xs">{bs.title}</h5>
                <p className="text-[11px] text-slate-400 leading-tight">
                  <strong>สาเหตุ:</strong> {bs.cause}
                </p>
                <div className="text-[11px] text-emerald-400 bg-emerald-950/30 p-1.5 rounded border border-emerald-900/40">
                  ✔️ <strong>วิธีแก้:</strong> {bs.fixApplied}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3 Strict Guidelines */}
        <div className="p-3.5 bg-gradient-to-r from-amber-500/15 via-slate-900 to-slate-900 border border-amber-500/30 rounded-2xl text-xs space-y-1 text-slate-200">
          <div className="font-bold text-amber-300 flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-amber-400" />
            <span>3 กฎเหล็กบริหารความเสี่ยงประจำงวด (Risk Mitigation Protocol):</span>
          </div>
          {autopsy.guaranteedRules.map((rule, idx) => (
            <p key={idx} className="text-[11px] text-slate-300">
              {idx + 1}. {rule}
            </p>
          ))}
        </div>
      </div>

      {/* ======================================================== */}
      {/* 👑 GRAND 3-DIGIT PRIME CONVICTION HERO SHOWCASE (3 ตัวเต็ง เม็ดเดียว) */}
      {/* ======================================================== */}
      <div className="relative overflow-hidden rounded-3xl border-2 border-amber-500/70 bg-gradient-to-b from-amber-950/45 via-slate-900 to-slate-950 p-6 sm:p-8 shadow-2xl space-y-6">
        {/* Glow Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-amber-500/30 pb-5">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-500 via-yellow-300 to-amber-200 text-slate-950 flex items-center justify-center font-black shadow-lg shadow-amber-500/35">
              <Crown className="w-6 h-6 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg sm:text-2xl font-black text-white tracking-tight">
                  ฟันธง 3 ตัวเต็ง เม็ดเดียว & ชุด 6 ประตูการันตี
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold font-mono">
                  Backtest วิ่ง/รูด {backtest.run2Rate}% | โต๊ด {backtest.toad15Rate}%
                </span>
              </div>
              <p className="text-xs text-amber-200/90 mt-1">
                🎯 <strong>ความน่าจะเป็น 1 ใน 1,000</strong> (ถูกรางวัลง่ายและแม่นยำกว่า 4 ตัวถึง 10 เท่า!) งวด{upcoming.drawDateThai}
              </p>
            </div>
          </div>

          {!isCoolDown && (
            <div className="flex items-center gap-1.5 p-1 bg-slate-950 border border-slate-800 rounded-xl overflow-x-auto max-w-full">
              <button
                onClick={() => setConvictionMode('portfolio15')}
                className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap flex items-center gap-1.5 ${
                  convictionMode === 'portfolio15'
                    ? 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 shadow-md font-black ring-1 ring-amber-300'
                    : 'bg-amber-500/10 text-amber-300 border border-amber-500/30 hover:bg-amber-500/20'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-amber-950" />
                <span>🛡️ พอร์ต 15 ชุดเต็ง (สูตรทองคำกันหลุด)</span>
                <span className="px-1.5 py-0.5 bg-amber-950 text-amber-200 text-[10px] rounded-full font-bold">แนะนำ</span>
              </button>
              <button
                onClick={() => setConvictionMode('single3D')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                  convictionMode === 'single3D'
                    ? 'bg-amber-400 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                3 ตัวเต็งเม็ดเดียว ({main3D})
              </button>
              <button
                onClick={() => setConvictionMode('perms6')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                  convictionMode === 'perms6'
                    ? 'bg-amber-400 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                ชุด 6 กลับ (6 ประตูเต็ง-โต๊ด)
              </button>
              <button
                onClick={() => setConvictionMode('wheel4')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                  convictionMode === 'wheel4'
                    ? 'bg-amber-400 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                ตารางวิน 4 ตัว (4 ชุดตรง-โต๊ด)
              </button>
              <button
                onClick={() => setConvictionMode('wheel5')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                  convictionMode === 'wheel5'
                    ? 'bg-amber-400 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                ตารางวิน 5 ตัว (10 ชุด)
              </button>
              <button
                onClick={() => setConvictionMode('jackpot4D')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                  convictionMode === 'jackpot4D'
                    ? 'bg-amber-400 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                ชุด 4 ตัวแจ็กพอตเสริม ({main4D})
              </button>
            </div>
          )}
        </div>

        {isCoolDown ? (
          <div className="bg-orange-950/35 border border-orange-500/50 rounded-2xl p-6 sm:p-8 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-orange-500/20 border border-orange-400/50 flex items-center justify-center text-orange-300">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="text-base sm:text-lg font-black text-orange-200">
              {single19.signalActionLabel}
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed">
              ระบบ Circuit Breaker ทำการซ่อนชุดเลขแนะนำ 3 ตัว พอร์ต 15 ชุด ชุด 4 ตัว และ 2 ตัวบน-ล่างของงวดนี้ไว้ชั่วคราว เนื่องจากสถานะ PLAY ล่าสุดหลุดติดต่อกันครบ {circuitBreaker?.consecutivePlayMisses ?? 2} รอบ โดยระบบจะจำลองผลเบื้องหลังจนกว่ารอบ PLAY จะกลับมาเข้าเป้าอย่างน้อย 1 รอบจึงจะปลดล็อกให้กลับมาแสดงผลตามปกติ
            </p>
          </div>
        ) : (
        <>
        {/* View Mode: 15-Set Master Portfolio (พอร์ต 15 ชุดเต็งสูตรทองคำกันหลุด) */}
        {convictionMode === 'portfolio15' && (
          <div className="space-y-6">
            {/* Direct Answer & Mathematical Probability Banner */}
            <div className="bg-gradient-to-br from-amber-950/70 via-slate-950 to-slate-900 border-2 border-amber-500/50 rounded-3xl p-5 sm:p-6 shadow-2xl relative overflow-hidden">
              <div className="absolute -top-12 -right-12 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
              
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-amber-500/30 pb-4">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-full text-xs font-bold mb-2">
                    <ShieldCheck className="w-4 h-4 text-amber-400" />
                    <span>ตอบข้อสงสัย: 4 ชุด vs 15 ชุด แบบไหนได้เปรียบกว่า?</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black text-white">
                    🛡️ พอร์ต 15 ชุด V6.0: คัดเฉพาะเลข 3 ตัวไม่ซ้ำหลัก (No Doubles)
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed max-w-3xl">
                    ระบบคัดกรองเฉพาะเลข 3 ตัวที่แต่ละหลักไม่ซ้ำกันทั้งหมด 15 ชุด (จากแกน{' '}
                    <strong className="text-amber-300 font-mono">{threeConviction.wheeling6Digits.join(' - ')}</strong>) โดยตัดเลขเบิ้ล/เลขหามออกทั้งหมด เพื่อโฟกัสเฉพาะชุดที่มีโอกาสออกรางวัลสูงสุด
                  </p>
                </div>

                <button
                  onClick={handleCopyWheel15}
                  className="px-4 py-2.5 bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 text-slate-950 font-black text-xs sm:text-sm rounded-xl flex items-center gap-2 shadow-lg shadow-amber-500/25 transition-all self-start lg:self-auto shrink-0"
                >
                  {copiedWheel15 ? <Check className="w-4 h-4 text-emerald-950" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedWheel15 ? 'คัดลอกครบทั้ง 15 ชุดแล้ว!' : '📋 คัดลอกทั้ง 15 ชุด (พร้อมส่งแทง)'}</span>
                </button>
              </div>

              {/* Mathematical Comparison Cards: 4 Sets vs 10 Sets vs 15 Sets */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-4">
                <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      แบบ 4 ชุดเต็ง
                    </span>
                    <span className="text-lg font-bold text-slate-200 block">ครอบคลุมแกน 4 ตัว</span>
                    <p className="text-[11px] text-slate-400 mt-1">
                      เหมาะสำหรับคนงบน้อยมาก แต่ครอบคลุมน้อยกว่าเมื่อมีเลขแทรกจากอันดับรอง
                    </p>
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-500">โอกาสตรง-โต๊ด (ทางทฤษฎี):</span>
                    <span className="text-amber-400 font-bold">2.4% (24/1,000)</span>
                  </div>
                </div>

                <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] font-bold text-blue-400 uppercase tracking-wider block mb-1">
                      แบบ 10 ชุด (วิน 5 ตัว)
                    </span>
                    <span className="text-lg font-bold text-slate-200 block">ครอบคลุมแกน 5 ตัว</span>
                    <p className="text-[11px] text-slate-400 mt-1">
                      ปิดช่องโหว่เลขแกน 5 อันดับแรกได้ 60 ประตูโต๊ดแบบไม่ซ้ำหลัก
                    </p>
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-500">โอกาสตรง-โต๊ด (ทางทฤษฎี):</span>
                    <span className="text-blue-400 font-bold">6.0% (60/1,000)</span>
                  </div>
                </div>

                <div className="bg-amber-500/15 border-2 border-amber-400 rounded-2xl p-4 flex flex-col justify-between shadow-lg shadow-amber-500/10">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-black text-amber-300 uppercase tracking-wider block mb-1">
                        👑 พอร์ต 15 ชุด (Hybrid V5)
                      </span>
                      <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 rounded text-[10px] font-bold">
                        สมดุลสูงสุด
                      </span>
                    </div>
                    <span className="text-lg font-black text-white block">15 ชุดแกนหลัก (ไม่ซ้ำหลักทุกชุด)</span>
                    <p className="text-[11px] text-amber-100/90 mt-1">
                      ครอบคลุมเลขแกน 5–6 ตัว ({threeConviction.wheeling5Digits.join('-')}) คัดเฉพาะเลข 3 ตัวไม่เบิ้ล/ไม่ตอง
                    </p>
                  </div>
                  <div className="mt-3 pt-3 border-t border-amber-500/30 flex items-center justify-between text-xs font-mono">
                    <span className="text-amber-200">ประตูครอบคลุม:</span>
                    <span className="text-emerald-400 font-black">15 ชุด (No Doubles)</span>
                  </div>
                </div>
              </div>

              {/* Question & Answer Box: Do we need to Reverse (กลับ) or Tod (โต๊ด)? */}
              <div className="mt-5 p-4 sm:p-5 bg-gradient-to-r from-amber-950/80 via-slate-950 to-slate-900 border-2 border-amber-500/40 rounded-2xl space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center font-black text-sm">
                    ?
                  </div>
                  <h4 className="text-sm sm:text-base font-black text-amber-300">
                    คำถามสำคัญ: ชุด 15 ชุดนี้ต้อง "กลับ" หรือ "โต๊ด" ด้วยหรือไม่?
                  </h4>
                </div>

                <div className="text-xs sm:text-sm text-slate-200 leading-relaxed space-y-2">
                  <p>
                    <strong className="text-amber-400 font-bold">คำตอบชัดเจน:</strong> <strong>"จำเป็นอย่างยิ่งครับ!"</strong> เพื่อปิดประตูหลุดสลับตำแหน่ง:
                  </p>
                  <ul className="space-y-1.5 list-disc list-inside text-xs text-slate-300 pl-1">
                    <li>
                      <span className="text-rose-300 font-bold">หากเล่น "เต็งตรงเพียวๆ":</span> เลขทั้ง 3 ตัวต้องออกเรียงหลักตรงเป๊ะ เช่น แทง{' '}
                      <code className="text-amber-300 font-mono">{main3D}</code> หากผลออกสลับตำแหน่งเช่น{' '}
                      <code className="text-slate-100 font-mono">{threeConviction.permutations6[1] || main3D}</code> จะไม่ได้เงิน
                    </li>
                    <li>
                      <span className="text-emerald-400 font-bold">สูตรแนะนำที่ได้เปรียบที่สุด:</span> แทงแบบ <strong>"เต็งควบโต๊ด (เช่น เต็ง 10 x โต๊ด 10)"</strong> รวมชุดละ 20 บาท (15 ชุด = 300 บาท)
                      <span className="block text-[11px] text-amber-200/90 pl-4 mt-0.5">
                        • <strong>ถ้าออกตรงเป๊ะ:</strong> ได้เต็ง 8,500 + โต๊ด 1,400 = <strong>9,900 บาท</strong> (กำไร +9,600 บาท)
                        <br />
                        • <strong>ถ้าออกสลับตำแหน่ง (โต๊ด):</strong> ยังได้ 1,400 บาท (หักทุน 300 ➡️ <strong>เหลือกำไร +1,100 บาท ไม่ขาดทุน!)</strong>
                      </span>
                    </li>
                    <li>
                      <span className="text-cyan-300 font-bold">สูตรเม็ดทอง 6 กลับ:</span> นำ <strong>3 ชุดแรก (Tier 1 เม็ดทอง: {(portfolio15.tier1Gold || []).join(', ')})</strong> ไปกด{' '}
                      <strong>"ชุด 6 กลับ"</strong> ส่วนชุดรองที่เหลือแทงเต็ง-โต๊ดตามงบ
                    </li>
                  </ul>
                </div>
              </div>

              {/* Interactive ROI & Budget Calculator with PlayStyle Mode */}
              <div className="mt-4 p-4 bg-slate-950/90 border border-slate-800 rounded-2xl space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <Scale className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-bold text-amber-300">
                      เครื่องคำนวณผลตอบแทนสด: เลือกรูปแบบการแทง (Play Style)
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[11px] text-slate-400">งบต่อชุด:</span>
                    {[5, 10, 20, 50, 100].map((amount) => (
                      <button
                        key={amount}
                        onClick={() => setBetPerSet(amount)}
                        className={`px-2.5 py-1 text-xs font-bold font-mono rounded-lg transition-colors ${
                          betPerSet === amount
                            ? 'bg-amber-400 text-slate-950 font-black'
                            : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
                        }`}
                      >
                        {amount} บ.
                      </button>
                    ))}
                  </div>
                </div>

                {/* Style Toggle */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    onClick={() => setPlayStyle('straightAndTod')}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      playStyle === 'straightAndTod'
                        ? 'bg-amber-500/20 border-amber-400 text-white shadow-sm'
                        : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold">1. เต็งควบโต๊ด (แนะนำที่สุด)</span>
                      {playStyle === 'straightAndTod' && <span className="text-[10px] bg-amber-400 text-slate-950 px-1.5 py-0.2 rounded font-black">เลือกอยู่</span>}
                    </div>
                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      เต็ง {betPerSet} + โต๊ด {betPerSet} (ชุดละ {betPerSet * 2} บ.)
                    </span>
                  </button>

                  <button
                    onClick={() => setPlayStyle('straightOnly')}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      playStyle === 'straightOnly'
                        ? 'bg-amber-500/20 border-amber-400 text-white shadow-sm'
                        : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold">2. เต็งตรงเพียวๆ</span>
                      {playStyle === 'straightOnly' && <span className="text-[10px] bg-amber-400 text-slate-950 px-1.5 py-0.2 rounded font-black">เลือกอยู่</span>}
                    </div>
                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      เต็งตรง {betPerSet} บ. (ใช้งบน้อยสุด แต่ไม่กันสลับ)
                    </span>
                  </button>

                  <button
                    onClick={() => setPlayStyle('sixDoorsGold')}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      playStyle === 'sixDoorsGold'
                        ? 'bg-amber-500/20 border-amber-400 text-white shadow-sm'
                        : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold">3. เม็ดทอง 6 กลับ + ที่เหลือตรง</span>
                      {playStyle === 'sixDoorsGold' && <span className="text-[10px] bg-amber-400 text-slate-950 px-1.5 py-0.2 rounded font-black">เลือกอยู่</span>}
                    </div>
                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      3 ชุดทองคูณ 6 ประตู (18 บิล) + 12 ชุดรองตรง
                    </span>
                  </button>
                </div>

                {(() => {
                  let totalCost = 0;
                  let directPayout = 0;
                  let directProfit = 0;
                  let todPayout = 0;
                  let todProfit = 0;

                  if (playStyle === 'straightAndTod') {
                    totalCost = betPerSet * 2 * 15;
                    directPayout = (betPerSet * 850) + (betPerSet * 140);
                    directProfit = directPayout - totalCost;
                    todPayout = betPerSet * 140;
                    todProfit = todPayout - totalCost;
                  } else if (playStyle === 'straightOnly') {
                    totalCost = betPerSet * 15;
                    directPayout = betPerSet * 850;
                    directProfit = directPayout - totalCost;
                    todPayout = 0;
                    todProfit = -totalCost;
                  } else {
                    // sixDoorsGold: 3 sets * 6 = 18 straight, 12 sets * 1 = 12 straight => total 30 bets
                    totalCost = (3 * 6 * betPerSet) + (12 * betPerSet);
                    directPayout = betPerSet * 850;
                    directProfit = directPayout - totalCost;
                    todPayout = betPerSet * 850; // because 6-doors guarantees direct straight!
                    todProfit = directProfit;
                  }

                  return (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-center">
                      <div className="p-2.5 bg-slate-900/80 rounded-xl border border-slate-800">
                        <span className="text-[11px] text-slate-400 block mb-0.5">เงินลงทุนรวม</span>
                        <span className="text-base sm:text-lg font-black text-rose-300 font-mono">
                          {totalCost.toLocaleString()} บาท
                        </span>
                      </div>

                      <div className="p-2.5 bg-slate-900/80 rounded-xl border border-slate-800">
                        <span className="text-[11px] text-slate-400 block mb-0.5">
                          {playStyle === 'straightAndTod' ? 'รางวัลเมื่อออกตรง (เต็ง+โต๊ด)' : 'รางวัลเมื่อออกตรง'}
                        </span>
                        <span className="text-base sm:text-lg font-black text-amber-300 font-mono">
                          {directPayout.toLocaleString()} บาท
                        </span>
                      </div>

                      <div className="p-2.5 bg-slate-900/80 rounded-xl border border-slate-800">
                        <span className="text-[11px] text-slate-400 block mb-0.5">
                          {playStyle === 'straightAndTod' ? 'กำไรกรณีออกตรง' : 'กำไรสุทธิ'}
                        </span>
                        <span className="text-base sm:text-lg font-black text-emerald-400 font-mono">
                          +{directProfit.toLocaleString()} บาท
                        </span>
                      </div>

                      <div className="p-2.5 bg-slate-900/80 rounded-xl border border-slate-800">
                        <span className="text-[11px] text-slate-400 block mb-0.5">
                          {playStyle === 'straightAndTod' ? 'กำไรกรณีออกสลับหลัก (โต๊ด)' : playStyle === 'sixDoorsGold' ? 'การันตีตรงทุกประตู' : 'ความเสี่ยงสลับหลัก'}
                        </span>
                        <span className={`text-base sm:text-lg font-black font-mono ${
                          todProfit > 0 ? 'text-cyan-300' : 'text-rose-400'
                        }`}>
                          {todProfit > 0 ? `+${todProfit.toLocaleString()} บาท` : 'หลุดหากสลับหลัก'}
                        </span>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* The 15 Numbers Breakdown across 3 Tiers */}
            <div className="space-y-4">
              {/* Tier 1: Gold Master (3 Sets) */}
              <div className="bg-slate-950 border border-amber-500/40 rounded-2xl p-4 sm:p-5 shadow-lg">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-amber-500 text-slate-950 font-black text-xs flex items-center justify-center">
                      1
                    </span>
                    <h4 className="text-sm sm:text-base font-bold text-amber-300">
                      🥇 Tier 1: ชุดเน้นหนัก เม็ดทอง (3 ชุดเต็งหัวกะทิ)
                    </h4>
                    <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full font-bold">
                      แนะนำลง 40-50% ของงบ
                    </span>
                  </div>

                  <span className="text-xs text-slate-400">คัดจากหลักร้อย-สิบ-หน่วยที่มีคะแนนสถิติสูงสุด</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {portfolio15.tier1Gold.map((set, idx) => (
                    <div
                      key={set}
                      className="bg-gradient-to-tr from-amber-500/20 to-yellow-500/10 border-2 border-amber-400 rounded-2xl p-4 text-center hover:scale-105 transition-all shadow-md group cursor-pointer"
                      onClick={() => {
                        navigator.clipboard.writeText(set);
                      }}
                    >
                      <span className="text-[11px] text-amber-300 font-semibold block mb-1">
                        {idx === 0 ? '👑 เต็งเอก เม็ดเดียว' : `เต็งทอง ชุดที่ ${idx + 1}`}
                      </span>
                      <span className="text-3xl font-black font-mono-tabular tracking-widest text-amber-300 group-hover:text-white transition-colors">
                        {set}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tier 2: Silver Support (4 Sets) */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-lg">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-slate-700 text-slate-200 font-black text-xs flex items-center justify-center">
                      2
                    </span>
                    <h4 className="text-sm sm:text-base font-bold text-slate-200">
                      🥈 Tier 2: ชุดเต็งรอง เม็ดเงิน (4 ชุดหลักประจำ{upcoming.dayOfWeekThai})
                    </h4>
                    <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full font-bold">
                      แนะนำลง 30% ของงบ
                    </span>
                  </div>

                  <span className="text-xs text-slate-400">สอดคล้องกับเลขเด่น {highlightMain} และเลขรอง {highlightSecondary}</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {portfolio15.tier2Silver.map((set, idx) => (
                    <div
                      key={set}
                      className="bg-slate-900 border border-slate-700 rounded-xl p-3 text-center hover:border-amber-400 transition-all cursor-pointer group"
                      onClick={() => {
                        navigator.clipboard.writeText(set);
                      }}
                    >
                      <span className="text-[10px] text-slate-400 block mb-0.5">เต็งรอง {idx + 1}</span>
                      <span className="text-2xl font-black font-mono-tabular tracking-wider text-slate-100 group-hover:text-amber-300 transition-colors">
                        {set}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tier 3: Shield Protection + 5 Double/Twin Shield Sets (8 Sets) */}
              <div className="bg-slate-950 border border-cyan-500/30 rounded-2xl p-4 sm:p-5 shadow-lg">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3 mb-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="w-6 h-6 rounded-lg bg-cyan-900 text-cyan-300 font-black text-xs flex items-center justify-center">
                      3
                    </span>
                    <h4 className="text-sm sm:text-base font-bold text-cyan-300">
                      🥉 Tier 3: ชุดแกนหลักเสริม 8 ชุด (คัดเฉพาะเลขไม่เบิ้ล)
                    </h4>
                    <span className="text-[10px] bg-cyan-950 text-cyan-300 border border-cyan-800 px-2 py-0.5 rounded-full font-bold">
                      แนะนำลง 25% ของงบ
                    </span>
                  </div>

                  <span className="text-xs text-slate-400">เลข 3 ตัวไม่ซ้ำหลักทุกรายการ</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
                  {portfolio15.tier3Shield.map((set, idx) => (
                    <div
                      key={set}
                      className="rounded-xl p-2.5 text-center transition-all cursor-pointer group border bg-slate-900/60 border-slate-800 hover:border-cyan-400"
                      onClick={() => {
                        navigator.clipboard.writeText(set);
                      }}
                    >
                      <span className="text-[9px] block mb-0.5 font-bold text-slate-500">
                        แกนเสริม {idx + 1}
                      </span>
                      <span className="text-lg font-bold font-mono-tabular transition-colors text-slate-300 group-hover:text-cyan-300">
                        {set}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* View Mode 1: Single 3-Digit Prime Pick */}
        {convictionMode === 'single3D' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-300">
              <span className="font-semibold text-amber-300 flex items-center gap-1.5">
                <Target className="w-4 h-4 text-amber-400" />
                <span>โครงสร้างเลข 3 ตัวตรงเต็งๆ (ร้อย - สิบ - หน่วย):</span>
              </span>
              <span className="text-[11px] text-emerald-400 bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-800">
                ⭐ ผลรวม 3 ตัว: {threeConviction.totalSum} (สมดุลทองคำ)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
              {[
                {
                  pos: 'หลักร้อย',
                  digit: digits3D[0] || '-',
                  reason: threeConviction.positionBreakdown.hundreds.reason,
                  gradient: 'from-amber-500 via-yellow-400 to-amber-300',
                  badge: `👑 แกนนำ (${upcoming.dayOfWeekThai})`,
                },
                {
                  pos: 'หลักสิบ',
                  digit: digits3D[1] || '-',
                  reason: threeConviction.positionBreakdown.tens.reason,
                  gradient: 'from-yellow-400 via-amber-300 to-yellow-200',
                  badge: `🔥 แกนสิบ-สมดุล`,
                },
                {
                  pos: 'หลักหน่วย',
                  digit: digits3D[2] || '-',
                  reason: threeConviction.positionBreakdown.units.reason,
                  gradient: 'from-amber-600 via-yellow-400 to-amber-400',
                  badge: `⚡ ปิดท้ายตัวตัด`,
                },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="bg-slate-950/90 border-2 border-amber-500/40 rounded-3xl p-5 flex flex-col items-center text-center space-y-3 hover:border-amber-400 transition-all shadow-xl hover:shadow-amber-500/20"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xs font-bold text-amber-300 tracking-wider">{item.pos}</span>
                    <span className="text-[10px] bg-slate-900 text-slate-300 border border-slate-800 px-2 py-0.5 rounded-full">
                      {item.badge}
                    </span>
                  </div>

                  <div
                    className={`w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-tr ${item.gradient} text-slate-950 font-black text-6xl sm:text-7xl flex items-center justify-center shadow-xl shadow-amber-500/30 font-mono-tabular tracking-tight`}
                  >
                    {item.digit}
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed pt-1">
                    {item.reason}
                  </p>
                </div>
              ))}
            </div>

            <div className="p-4 bg-gradient-to-r from-amber-500/20 via-slate-900 to-slate-950 border border-amber-500/40 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-0.5">
                <span className="text-amber-300 font-bold text-sm block">
                  👑 สูตรฟันธง 3 ตัวเต็งเม็ดเดียว: <strong className="text-white text-base font-mono underline decoration-amber-400 underline-offset-4">{main3D}</strong>
                </span>
                <p className="text-slate-300 text-[11px]">
                  แนะนำเล่น <strong>3 ตัวตรง + 3 ตัวโต๊ด</strong> หรือเปิด <strong>ชุด 6 กลับ (6 ประตู)</strong> เพื่อป้องกันเลขสลับตำแหน่ง
                </p>
              </div>

              <button
                onClick={handleCopyPermutations3D}
                className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl flex items-center gap-2 transition-all self-start sm:self-auto shadow-md"
              >
                {copiedPerms3D ? <Check className="w-4 h-4 text-emerald-950" /> : <Copy className="w-4 h-4" />}
                <span>{copiedPerms3D ? 'คัดลอก 6 กลับแล้ว' : 'คัดลอกชุด 6 กลับ'}</span>
              </button>
            </div>
          </div>
        )}

        {/* View Mode 2: 6 Permutations (ชุด 6 กลับ 6 ประตูเต็ง-โต๊ด) */}
        {convictionMode === 'perms6' && (
          <div className="space-y-4 bg-slate-950/90 border border-amber-500/40 p-5 sm:p-6 rounded-2xl shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h4 className="text-base font-bold text-amber-300 flex items-center gap-2">
                  <RotateCw className="w-4 h-4 text-amber-400" />
                  <span>ชุด 6 กลับ (6 ประตูเต็ง-โต๊ด กันสลับหลัก)</span>
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  สลับตำแหน่งทั้งหมดของเลขเต็ง <strong className="text-white font-mono">{main3D}</strong> เพื่อปิดประตูหลุดสลับหลัก
                </p>
              </div>

              <button
                onClick={handleCopyPermutations3D}
                className="px-3.5 py-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg flex items-center gap-1.5 transition-colors self-start sm:self-auto"
              >
                {copiedPerms3D ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedPerms3D ? 'คัดลอกครบ 6 ประตูแล้ว' : 'คัดลอกครบ 6 ประตู'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 pt-1">
              {threeConviction.permutations6.map((perm, idx) => (
                <div
                  key={perm}
                  className={`p-4 rounded-2xl border text-center transition-all ${
                    idx === 0
                      ? 'bg-amber-500/25 border-amber-400 shadow-lg shadow-amber-500/20'
                      : 'bg-slate-900 border-slate-800 hover:border-amber-500/40'
                  }`}
                >
                  <span className="text-[10px] text-slate-400 block mb-1">
                    {idx === 0 ? '👑 ตัวเอกตรง' : `ประตูที่ ${idx + 1}`}
                  </span>
                  <span className={`text-2xl font-black font-mono-tabular tracking-wider ${
                    idx === 0 ? 'text-amber-300' : 'text-slate-100'
                  }`}>
                    {perm}
                  </span>
                </div>
              ))}
            </div>

            <div className="text-[11px] text-emerald-400 bg-emerald-950/40 p-3 rounded-xl border border-emerald-900/50 leading-relaxed">
              🛡️ <strong>หลักประกันตำแหน่ง:</strong> เมื่อเล่นชุด 6 กลับ หากผล 3 ตัวออกเลข{' '}
              <strong className="font-mono">{digits3D.join(', ')}</strong> ในตำแหน่งใดก็ตาม คุณจะถูกรางวัล 3 ตัวตรงทันที
            </div>
          </div>
        )}

        {/* View Mode 3: Wheeling Matrix 4 Digits (4 Sets) */}
        {convictionMode === 'wheel4' && (
          <div className="space-y-4 bg-slate-950/90 border border-amber-500/40 p-5 sm:p-6 rounded-2xl shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h4 className="text-base font-bold text-amber-300 flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-400" />
                  <span>สูตรตารางวิน 4 ตัวเข้า 3 ตัว (4 ชุดตรง-โต๊ด ประหยัดงบ)</span>
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  คัด 4 เลขเด่นหัวกะทิ: <strong className="text-white font-mono">{threeConviction.wheeling4Digits.join(' - ')}</strong> จับวิน 3 ตัวได้ 4 ชุด
                </p>
              </div>

              <button
                onClick={handleCopyWheel4}
                className="px-3.5 py-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg flex items-center gap-1.5 transition-colors self-start sm:self-auto"
              >
                {copiedWheel4 ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedWheel4 ? 'คัดลอกทั้ง 4 ชุดแล้ว' : 'คัดลอกทั้ง 4 ชุด'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              {threeConviction.wheeling4Sets.map((set, idx) => (
                <div
                  key={set}
                  className={`p-4 rounded-2xl border text-center transition-all ${
                    idx === 0
                      ? 'bg-amber-500/25 border-amber-400 shadow-lg'
                      : 'bg-slate-900 border-slate-800 hover:border-amber-500/40'
                  }`}
                >
                  <span className="text-[11px] text-slate-400 block mb-1">
                    {idx === 0 ? '👑 ชุดฟันธงเอก' : `ชุดวินที่ ${idx + 1}`}
                  </span>
                  <span className={`text-2xl font-black font-mono-tabular tracking-wider ${
                    idx === 0 ? 'text-amber-300' : 'text-slate-100'
                  }`}>
                    {set}
                  </span>
                </div>
              ))}
            </div>

            <div className="text-[11px] text-emerald-400 bg-emerald-950/40 p-3 rounded-xl border border-emerald-900/50">
              💡 <strong>ข้อดีของวิน 4 ตัว:</strong> ใช้งบน้อยเพียง 4 ชุด หากเลข 3 ตัวท้ายไม่เบิ้ลและออกในกลุ่ม ({threeConviction.wheeling4Digits.join(', ')}) จะถูกรางวัลตรงหรือโต๊ดทันที
            </div>
          </div>
        )}

        {/* View Mode 4: Wheeling Matrix 5 Digits (10 Sets) */}
        {convictionMode === 'wheel5' && (
          <div className="space-y-4 bg-slate-950/90 border border-amber-500/40 p-5 sm:p-6 rounded-2xl shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h4 className="text-base font-bold text-amber-300 flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-400" />
                  <span>สูตรตารางวิน 5 ตัวเข้า 3 ตัว (10 ชุดแกนหลัก)</span>
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  คัด 5 เลขเด่น: <strong className="text-white font-mono">{threeConviction.wheeling5Digits.join(' - ')}</strong> จับวิน 3 ตัวได้ 10 ชุด
                </p>
              </div>

              <button
                onClick={handleCopyWheel5}
                className="px-3.5 py-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg flex items-center gap-1.5 transition-colors self-start sm:self-auto"
              >
                {copiedWheel5 ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedWheel5 ? 'คัดลอกทั้ง 10 ชุดแล้ว' : 'คัดลอกทั้ง 10 ชุด'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-1">
              {threeConviction.wheeling5Sets.map((set, idx) => (
                <div
                  key={set}
                  className={`p-3 rounded-xl border text-center transition-all ${
                    idx === 0
                      ? 'bg-amber-500/20 border-amber-400 shadow-md'
                      : 'bg-slate-900 border-slate-800 hover:border-amber-500/40'
                  }`}
                >
                  <span className="text-[10px] text-slate-400 block mb-0.5">
                    {idx === 0 ? '👑 เม็ดเอก' : `ชุดที่ ${idx + 1}`}
                  </span>
                  <span className={`text-xl font-black font-mono-tabular tracking-wider ${
                    idx === 0 ? 'text-amber-300' : 'text-slate-200'
                  }`}>
                    {set}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* View Mode 5: 4-Digit Jackpot (ชุด 4 ตัวแจ็กพอตเสริม) */}
        {convictionMode === 'jackpot4D' && (
          <div className="space-y-4 bg-slate-950/90 border border-amber-500/40 p-5 sm:p-6 rounded-2xl shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h4 className="text-base font-bold text-amber-300 flex items-center gap-2">
                  <Crown className="w-4 h-4 text-amber-400" />
                  <span>ชุด 4 ตัวพัฒนา (แจ็กพอตเสริมสำหรับผู้ที่ต้องการลุ้นรางวัลใหญ่)</span>
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  นำหลักพัน ({conviction4D.positionBreakdown.thousands.digit}) ค้ำหน้าชุด 3 ตัวเต็ง {main3D} ได้ชุด 4 ตัวพัฒนา{' '}
                  <strong className="text-white font-mono">{main4D}</strong>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-1">
              {[
                { name: '4 ตัวฟันธงแจ็กพอต', val: main4D, desc: `หลักพัน ${main4D[0]} ค้ำหน้า ${main3D}` },
                ...(threeConviction.fourDigitJackpotSupporting || conviction4D.supportingPicks || [])
                  .slice(0, 3)
                  .map((val, i) => ({
                    name: `4 ตัวเด่นรอง ${i + 1}`,
                    val,
                    desc: `ชุดรองจากโมเดล 10 มิติ (${upcoming.dayOfWeekThai})`,
                  })),
              ].map((item, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-2xl border text-center transition-all ${
                    idx === 0
                      ? 'bg-amber-500/25 border-amber-400 shadow-lg'
                      : 'bg-slate-900 border-slate-800'
                  }`}
                >
                  <span className="text-[11px] text-slate-400 block mb-1">{item.name}</span>
                  <div className={`text-2xl font-black font-mono-tabular tracking-wider ${
                    idx === 0 ? 'text-amber-300' : 'text-slate-100'
                  }`}>
                    {item.val}
                  </div>
                  <span className="text-[10px] text-slate-400 block mt-1">{item.desc}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Decomposition & Supporting Picks Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {/* Supporting 3-Digit Picks */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-2">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              <span>3 ตัวเต็งรอง 4 ชุด</span>
            </span>
            <div className="flex flex-wrap gap-2 pt-1">
              {threeConviction.supportingPicks.map((pick) => (
                <span
                  key={pick}
                  className="px-3 py-1.5 bg-slate-900 border border-amber-500/30 text-amber-300 font-bold text-base rounded-xl font-mono-tabular shadow-sm"
                >
                  {pick}
                </span>
              ))}
            </div>
            <p className="text-[11px] text-slate-400">ชุดตัวเลขสำรองครอบคลุมรอบการออกของ{upcoming.dayOfWeekThai}</p>
          </div>

          {/* 2-Digit Top & Bottom */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-2">
            <span className="text-xs font-bold text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-blue-400" />
              <span>เจาะ 2 ตัวบน & 2 ตัวล่าง</span>
            </span>
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
              <div className="flex items-center gap-1.5 bg-emerald-500/15 px-3 py-1.5 rounded-lg border border-emerald-500/30">
                <span className="text-slate-300">2 ตัวบนเต็ง:</span>
                <span className="text-emerald-300 font-black text-sm font-mono-tabular">
                  {threeConviction.derivedTwoDigits.top} (กัน {threeConviction.derivedTwoDigits.top.split('').reverse().join('')})
                </span>
              </div>
              <div className="flex items-center gap-1.5 bg-purple-500/15 px-3 py-1.5 rounded-lg border border-purple-500/30">
                <span className="text-slate-300">2 ตัวล่างเต็ง:</span>
                <span className="text-purple-300 font-black text-sm font-mono-tabular">
                  {threeConviction.derivedTwoDigits.bottom} (กัน {threeConviction.derivedTwoDigits.bottom.split('').reverse().join('')})
                </span>
              </div>
            </div>
            <p className="text-[11px] text-slate-400">
              2 ตัวบนจากเอนจิน 3 ตัว V5 ({main3D}) • 2 ตัวล่างคำนวณแยกจากสถิติ 2 ตัวล่างตรง (Backtest {backtest.twoBot8Rate}%)
            </p>
          </div>

          {/* Statistical Validation & Animal Link */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-2">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5 text-emerald-400" />
              <span>{cfg.hasAnimals ? 'รูดหน้า (หลักสิบ) บน-ล่าง & นามสัตว์' : 'รูดหน้า (หลักสิบ) บน-ล่าง & Backtest 200 งวด'}</span>
            </span>
            <div className="space-y-1.5 pt-1 text-xs text-slate-300">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">รูดหน้า (หลักสิบ) บน-ล่าง:</span>
                <span className="font-bold text-amber-300 font-mono-tabular">
                  {isMaskedV3 ? 'ซ่อนชั่วคราว' : `เด่น ${highlightMain} (${v3Report.betPlan.digitCount === 1 ? '20฿' : `รอง ${highlightSecondary} • 40฿`})`}
                </span>
              </div>
              {cfg.hasAnimals ? (
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">นามสัตว์มงคล:</span>
                  <span className="font-bold text-sky-300">
                    {animalMain.name} ({animalMain.number}) / {animalBackup.name} ({animalBackup.number})
                  </span>
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">อัตราเข้า Backtest:</span>
                  <span className="font-bold text-emerald-300 font-mono">
                    {backtest.run2Rate}% ({backtest.run2Hits}/{backtest.testedDraws} งวด)
                  </span>
                </div>
              )}
            </div>
            <p className="text-[11px] text-slate-400">เล่นวิ่ง/รูดคุ้มกันทุนอันดับแรกเพื่อลดความเสี่ยง</p>
          </div>
        </div>
        </>
        )}
      </div>

      {/* ======================================================== */}
      {/* 10 DEEP DATA SOURCES EXPLORER (ความละเอียดข้อมูล 10 แหล่ง) */}
      {/* ======================================================== */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-amber-400" />
              <h3 className="text-base font-bold text-white">
                ความละเอียดข้อมูล 10 แหล่งคำนวณ (10-Source Intelligence Grid)
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              ตรวจสอบว่าแต่ละแหล่งข้อมูลคำนวณได้เลขอะไร และมีน้ำหนักการตัดสินใจเท่าใด
            </p>
          </div>

          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setSelectedSourceTab('all')}
              className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${
                selectedSourceTab === 'all' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              ทั้งหมด (10 แหล่ง)
            </button>
            <button
              onClick={() => setSelectedSourceTab('stats')}
              className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${
                selectedSourceTab === 'stats' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              สถิติ & ความถี่
            </button>
            <button
              onClick={() => setSelectedSourceTab('astro')}
              className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${
                selectedSourceTab === 'astro' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {cfg.hasAnimals ? 'กำลังวัน & นามสัตว์' : 'กำลังวันมหาทักษา'}
            </button>
            <button
              onClick={() => setSelectedSourceTab('ai')}
              className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${
                selectedSourceTab === 'ai' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              AI & สหสัมพันธ์
            </button>
          </div>
        </div>

        {/* 10 Sources Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {stats.dataSources.map((ds) => (
            <div
              key={ds.id}
              className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 hover:border-amber-500/40 transition-all space-y-2.5 flex flex-col justify-between"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-amber-400 font-bold uppercase tracking-wider">
                    {ds.category}
                  </span>
                  <span className="text-slate-400 font-mono-tabular font-medium">
                    น้ำหนัก {ds.weight}%
                  </span>
                </div>
                <h4 className="text-xs font-semibold text-white line-clamp-1">{ds.name}</h4>
                <p className="text-[11px] text-slate-400 leading-snug line-clamp-2">
                  {ds.description}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-800/60 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">ผลสกัด:</span>
                  <span className={`font-bold font-mono-tabular ${isCoolDown ? 'text-orange-300' : 'text-amber-300'}`}>
                    {isCoolDown ? '⏸️ ซ่อนชั่วคราว' : ds.extractedDigits.join(', ')}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">ความแม่นยำ:</span>
                  <span className="text-emerald-400 font-bold font-mono-tabular">
                    {ds.confidence}%
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Queued notification */}
      {queuedAlert && (
        <div className="p-4 rounded-xl bg-emerald-950/90 border border-emerald-700 text-emerald-200 text-xs flex items-center justify-between shadow-xl">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              ส่งแนวทางงวด {analysis?.targetDrawDateThai || upcoming.drawDateThai} พร้อมชุดฟันธง 4 ตัว เข้าสู่ระบบคิวโพสต์ล่วงหน้า 5 วันเรียบร้อยแล้ว!
            </span>
          </div>
          <span className="text-emerald-400 font-bold font-mono-tabular">5-Day Auto Queue</span>
        </div>
      )}

      {/* ======================================================== */}
      {/* SECONDARY NUMBERS & COMPREHENSIVE SETS */}
      {/* ======================================================== */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Box 1: เด่น & รอง & วิ่ง/รูด */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-amber-400" />
                <span>เลขเด่น - รอง ประจำงวด</span>
              </span>
              <span className="text-[11px] text-slate-400">{upcoming.dayOfWeekThai}</span>
            </div>

            {isCoolDown ? (
              <div className="mt-5 p-4 rounded-xl bg-orange-950/30 border border-orange-500/40 text-center space-y-1">
                <Lock className="w-5 h-5 mx-auto text-orange-400" />
                <div className="text-xs font-bold text-orange-200">ซ่อนตัวเลขแนะนำชั่วคราว</div>
                <div className="text-[11px] text-slate-400">COOL-DOWN (พักดูเชิง - หลุดติดกัน 2 รอบ)</div>
              </div>
            ) : (
              <div className="mt-5 flex items-center justify-center gap-6">
                <div className="flex flex-col items-center">
                  <span className="text-xs text-amber-200/80 mb-1 font-medium">เด่นตัวเดียว</span>
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-600 to-yellow-400 text-slate-950 font-black text-3xl flex items-center justify-center shadow-lg shadow-amber-500/30 font-mono-tabular">
                    {analysis?.highlightMain || stats.recommendedRunDigits?.[0] || stats.hotDigits[0] || '5'}
                  </div>
                </div>

                <div className="flex flex-col items-center">
                  <span className="text-xs text-blue-200/80 mb-1 font-medium">เลขรอง</span>
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-sky-400 text-slate-950 font-black text-3xl flex items-center justify-center shadow-lg shadow-blue-500/30 font-mono-tabular">
                    {analysis?.highlightSecondary || stats.recommendedRunDigits?.[1] || stats.hotDigits[1] || '7'}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="mt-5 pt-3 border-t border-slate-800 text-center">
            <span className="text-xs text-slate-400">
              รูดหน้า (หลักสิบ) บน-ล่าง:{' '}
              <strong className={`${isMaskedV3 ? 'text-orange-300' : 'text-white'} font-mono-tabular`}>
                {isMaskedV3 ? '⏸️ ซ่อนชั่วคราว' : `${runningPair.join(' - ')} (${v3Report.betPlan.costBaht}฿)`}
              </strong>
            </span>
          </div>
        </div>

        {/* Box 2: 3 ตัวตรง-โต๊ด */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-3">
          <span className="text-xs font-bold text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
            <Target className="w-4 h-4 text-blue-400" />
            <span>เจาะ 3 ตัวตรง - โต๊ด</span>
          </span>

          {isCoolDown ? (
            <div className="p-4 rounded-xl bg-orange-950/30 border border-orange-500/40 text-center space-y-1 mt-2">
              <Lock className="w-5 h-5 mx-auto text-orange-400" />
              <div className="text-xs font-bold text-orange-200">ซ่อนชุด 3 ตัวชั่วคราว</div>
              <div className="text-[11px] text-slate-400">รอผลจำลองรอบ PLAY เข้าเป้า ≥ 1 รอบเพื่อปลดล็อก</div>
            </div>
          ) : (
            <div className="space-y-3 pt-1">
              <div>
                <span className="text-xs text-slate-400">3 ตัวตรงเน้นๆ:</span>
                <div className="flex flex-wrap gap-2 mt-1">
                  {(analysis?.threeDigitsDirect || [main3D, ...threeConviction.supportingPicks]).map((num) => (
                    <span
                      key={num}
                      className="px-3 py-1 bg-slate-950 border border-slate-800 text-slate-200 font-bold text-sm rounded-lg font-mono-tabular"
                    >
                      {num}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-xs text-slate-400">3 ตัวโต๊ดกันพลาด:</span>
                <div className="flex flex-wrap gap-2 mt-1">
                  {(analysis?.threeDigitsSwap || threeConviction.permutations6.filter((x) => x !== main3D)).map((num) => (
                    <span
                      key={num}
                      className="px-2.5 py-0.5 bg-slate-950/60 border border-slate-800 text-slate-400 font-medium text-xs rounded font-mono-tabular"
                    >
                      {num}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Box 3: 2 ตัวบน - ล่าง */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-3">
          <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-emerald-400" />
            <span>เจาะ 2 ตัวบน - ล่าง</span>
          </span>

          {isCoolDown ? (
            <div className="p-4 rounded-xl bg-orange-950/30 border border-orange-500/40 text-center space-y-1 mt-2">
              <Lock className="w-5 h-5 mx-auto text-orange-400" />
              <div className="text-xs font-bold text-orange-200">ซ่อนชุด 2 ตัวบน-ล่างชั่วคราว</div>
              <div className="text-[11px] text-slate-400">อยู่ระหว่างโหมดพักดูเชิง (COOL-DOWN)</div>
            </div>
          ) : (
            <div className="space-y-3 pt-1">
              <div>
                <span className="text-xs text-slate-400">2 ตัวบน:</span>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {topPairsList.map((num) => (
                    <span
                      key={num}
                      className="px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-bold text-sm rounded-lg font-mono-tabular"
                    >
                      {num}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-xs text-slate-400">2 ตัวล่าง:</span>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {bottomPairsList.map((num) => (
                    <span
                      key={num}
                      className="px-2.5 py-1 bg-purple-500/10 border border-purple-500/30 text-purple-300 font-bold text-sm rounded-lg font-mono-tabular"
                    >
                      {num}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Rationale Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-2">
        <h3 className="text-xs font-bold text-white flex items-center gap-2">
          <Info className="w-4 h-4 text-blue-400" />
          <span>บทวิเคราะห์สรุปความแม่นยำจากทั้ง 10 แหล่งข้อมูล</span>
        </h3>
        <p className="text-xs text-slate-300 leading-relaxed">
          {isCoolDown ? threeConviction.strategyReason : analysis?.rationale || threeConviction.strategyReason}
        </p>
      </div>

      {/* Facebook Post Generator Box (Ready for 5-day Advance Post) */}
      <div className="bg-gradient-to-r from-blue-950/30 via-slate-900 to-slate-900 border border-blue-500/40 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Send className="w-4 h-4 text-blue-400" />
              <span>ข้อความโพสต์ Facebook (เน้น 3 ตัวเต็ง & พอร์ต 15 ชุด Hybrid ล่วงหน้า 5 วัน)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              จัดรูปแบบพร้อมโพสต์ขึ้นแฟนเพจ Facebook เพื่อให้ผู้ติดตามได้เตรียมตัวก่อนหวยออก 5 วัน
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={handleCopyPost}
              className="px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl transition-colors flex items-center gap-1.5"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'คัดลอกเรียบร้อย' : 'คัดลอกข้อความ'}</span>
            </button>

            <button
              onClick={onGoToBanner}
              className="px-3.5 py-2 text-xs font-medium text-purple-300 hover:text-purple-200 bg-purple-950/60 hover:bg-purple-900/60 border border-purple-800/80 rounded-xl transition-colors flex items-center gap-1.5"
            >
              <ImageIcon className="w-3.5 h-3.5 text-purple-400" />
              <span>สร้างภาพการ์ดแบนเนอร์ HD</span>
            </button>

            <button
              onClick={handleQueueClick}
              className="px-4 py-2 text-xs font-semibold text-slate-950 bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 rounded-xl transition-all shadow-sm flex items-center gap-1.5"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>ส่งเข้าคิวโพสต์ล่วงหน้า 5 วัน</span>
            </button>
          </div>
        </div>

        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs text-slate-200 font-mono whitespace-pre-wrap leading-relaxed max-h-72 overflow-y-auto">
          {effectiveFbPostText}
        </div>
      </div>
    </div>
  );
};
