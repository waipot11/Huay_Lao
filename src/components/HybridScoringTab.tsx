import React, { useMemo, useState } from 'react';
import {
  Activity,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Calendar,
  Sliders,
  Sparkles,
  Lock,
  TrendingUp,
  TrendingDown,
  Zap,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  CheckCircle2,
  BarChart3,
  Layers,
  EyeOff,
} from 'lucide-react';
import { LaoLotteryDraw } from '../data/laoLotteryHistory';
import { UpcomingDrawInfo } from '../utils/lotteryStats';
import { LotteryType, LOTTERY_CONFIGS } from '../utils/lotteryTypes';
import {
  TensDigitEngineConfig,
  DEFAULT_TENS_CONFIG_V3,
  OVERHEATED_PENALTY,
  AutoTuneResultV3,
  computeLiveMarketV3Report,
  computeABDayFactorComparison,
  autoTuneMarketWeightsV3,
  DayFactorMode,
  getEffectiveWeightsV3,
} from '../utils/tensDigitEngineV3';

interface HybridScoringTabProps {
  lotteryType: LotteryType;
  draws: LaoLotteryDraw[];
  upcoming: UpcomingDrawInfo;
  marketConfig: TensDigitEngineConfig;
  onUpdateMarketConfig: (lotteryType: LotteryType, nextConfig: TensDigitEngineConfig) => void;
}

export const HybridScoringTab: React.FC<HybridScoringTabProps> = ({
  lotteryType,
  draws,
  upcoming,
  marketConfig,
  onUpdateMarketConfig,
}) => {
  const cfg = LOTTERY_CONFIGS[lotteryType];

  const [targetDateIso, setTargetDateIso] = useState<string>(upcoming.drawDate);
  const [selectedDigit, setSelectedDigit] = useState<number | null>(null);
  const [showLog, setShowLog] = useState<boolean>(true);
  const [showTuneDetails, setShowTuneDetails] = useState<boolean>(false);
  const [isTuning, setIsTuning] = useState<boolean>(false);
  const [tuneResultMap, setTuneResultMap] = useState<Partial<Record<LotteryType, AutoTuneResultV3>>>({});
  const [lastTuneBanner, setLastTuneBanner] = useState<string | null>(null);

  // Sync date picker when switching lottery market / upcoming draw changes
  React.useEffect(() => {
    setTargetDateIso(upcoming.drawDate);
    setSelectedDigit(null);
    setLastTuneBanner(null);
  }, [lotteryType, upcoming.drawDate]);

  const effectiveConfig = marketConfig || DEFAULT_TENS_CONFIG_V3;

  // Strictly isolated per-market live evaluation + 200-draw walk-forward backtest
  const liveData = useMemo(
    () =>
      computeLiveMarketV3Report(
        draws,
        lotteryType,
        targetDateIso || upcoming.drawDate,
        upcoming.drawDateThai,
        effectiveConfig,
        200
      ),
    [draws, lotteryType, targetDateIso, upcoming.drawDate, upcoming.drawDateThai, effectiveConfig]
  );

  const abComparison = useMemo(
    () => computeABDayFactorComparison(draws, effectiveConfig, 200),
    [draws, effectiveConfig]
  );

  const { report, backtest200 } = liveData;
  const effWeights = getEffectiveWeightsV3(effectiveConfig);
  const activeTuneResult = tuneResultMap[lotteryType] || null;
  const isMasked = report.shouldMaskNumbers;

  const handleToggleDayFactor = () => {
    onUpdateMarketConfig(lotteryType, {
      ...effectiveConfig,
      dayFactorEnabled: !effectiveConfig.dayFactorEnabled,
    });
  };

  const handleChangeDayMode = (mode: DayFactorMode) => {
    onUpdateMarketConfig(lotteryType, {
      ...effectiveConfig,
      dayFactorEnabled: true,
      dayFactorMode: mode,
    });
  };

  const handleToggleAdaptiveCalibration = () => {
    const currentlyEnabled = effectiveConfig.adaptiveCalibrationEnabled !== false;
    onUpdateMarketConfig(lotteryType, {
      ...effectiveConfig,
      adaptiveCalibrationEnabled: !currentlyEnabled,
    });
  };

  const handleToggleStrictTrueGreen = () => {
    const currentlyEnabled = effectiveConfig.strictTrueGreenEnabled !== false;
    onUpdateMarketConfig(lotteryType, {
      ...effectiveConfig,
      strictTrueGreenEnabled: !currentlyEnabled,
    });
  };

  const handleResetWeights = () => {
    onUpdateMarketConfig(lotteryType, {
      ...DEFAULT_TENS_CONFIG_V3,
      weights: { ...DEFAULT_TENS_CONFIG_V3.weights },
      adaptiveCalibrationEnabled: true,
      strictTrueGreenEnabled: true,
    });
    setLastTuneBanner(`รีเซ็ตน้ำหนักของ ${cfg.shortName} กลับเป็นค่ามาตรฐาน V3 (40 / 30 / 20 / 10) และเปิด True-Green Gate + Adaptive Calibration แล้ว`);
  };

  const handleAutoTune = () => {
    setIsTuning(true);
    setLastTuneBanner(null);
    // Use microtask so spinner paints cleanly
    setTimeout(() => {
      try {
        const result = autoTuneMarketWeightsV3(draws, effectiveConfig, 200);
        setTuneResultMap((prev) => ({ ...prev, [lotteryType]: result }));
        setShowTuneDetails(true);
        const bestW = result.bestPreset.weights;
        onUpdateMarketConfig(lotteryType, {
          ...effectiveConfig,
          weights: { ...bestW },
          dayFactorEnabled: bestW.w4 > 0 ? effectiveConfig.dayFactorEnabled : false,
        });
        setLastTuneBanner(
          `ปรับจูนน้ำหนัก ${cfg.shortName} สำเร็จ! เลือก "${result.bestPreset.label}" (กำไรสุทธิ ${
            result.bestOutcome.netProfitBaht >= 0 ? '+' : ''
          }${result.bestOutcome.netProfitBaht.toLocaleString()} บาท | Hit Rate ${result.bestOutcome.hitRatePercent}% บนข้อมูล ${result.testedDraws} งวด)`
        );
      } finally {
        setIsTuning(false);
      }
    }, 30);
  };

  const inspectedItem =
    !isMasked && selectedDigit !== null
      ? report.scores.find((s) => s.digit === selectedDigit) || report.top1
      : !isMasked
      ? report.top1
      : null;

  const zoneContainerStyle =
    report.riskZone === 'RED'
      ? 'bg-gradient-to-br from-rose-950/90 via-slate-950 to-slate-900 border-2 border-rose-500/60 shadow-rose-950/40'
      : report.riskZone === 'YELLOW'
      ? 'bg-gradient-to-br from-amber-950/80 via-slate-950 to-slate-900 border-2 border-amber-500/55 shadow-amber-950/30'
      : 'bg-gradient-to-br from-emerald-950/80 via-slate-950 to-slate-900 border-2 border-emerald-500/55 shadow-emerald-950/30';

  const thresholdPct = Math.round(report.greenThreshold * 100);
  const profitPct = Math.round(report.singleProfitThreshold * 100);
  const isAdaptiveEnabled = effectiveConfig.adaptiveCalibrationEnabled !== false;
  const isStrictTrueGreen = effectiveConfig.strictTrueGreenEnabled !== false;
  const trueGreenGate = report.trueGreenGate;
  const calibration = report.adaptiveCalibration;
  const zoneAudit = backtest200.zoneAudit;

  return (
    <div className="space-y-6">
      {/* Header & Controls Bar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-400">
                <Activity className="w-5 h-5" />
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                Scoring Engine V3 — เจาะหลักสิบ (0–9) & 3-Zone Risk Gate
              </h1>
              <span className="px-2.5 py-0.5 rounded-lg bg-slate-800 border border-slate-700 text-[11px] font-mono text-amber-300 font-semibold">
                {cfg.flag} {cfg.shortName} (แยกตลาด 100%)
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400">
              ฐานข้อมูลเฉพาะตำแหน่งหลักสิบ บน–ล่าง {report.totalHistoryUsed} งวดล่าสุด
              {report.latestTensPair && (
                <>
                  {' '}• ผลล่าสุด <span className="font-mono text-slate-200">{report.latestTop2}</span> /{' '}
                  <span className="font-mono text-slate-200">{report.latestBot2}</span> → หลักสิบ{' '}
                  <span className="font-mono text-amber-300 font-bold">
                    [{report.latestTensPair[0]}, {report.latestTensPair[1]}]
                  </span>
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Next Draw Date Picker */}
            <label className="flex items-center gap-2 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200">
              <Calendar className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="text-slate-400 whitespace-nowrap">วันที่งวดถัดไป:</span>
              <input
                type="date"
                value={targetDateIso}
                onChange={(e) => setTargetDateIso(e.target.value)}
                className="bg-transparent text-amber-300 font-mono font-semibold focus:outline-none cursor-pointer"
              />
            </label>

            <button
              type="button"
              onClick={handleAutoTune}
              disabled={isTuning}
              className="px-4 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 shadow-lg shadow-amber-500/20 flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
            >
              <Zap className={`w-3.5 h-3.5 ${isTuning ? 'animate-pulse' : ''}`} />
              <span>{isTuning ? 'กำลังจูน 15 รูปแบบ...' : 'Auto-Tune Market Weights'}</span>
            </button>

            <button
              type="button"
              onClick={handleResetWeights}
              title="รีเซ็ตน้ำหนักเป็นค่ามาตรฐาน V3"
              className="px-3 py-2 text-xs font-medium rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-300 flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">รีเซ็ต</span>
            </button>
          </div>
        </div>

        {/* Weight Strip + Day-of-Week Factor Controls + Twin Guard Pill */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-3 pt-3 border-t border-slate-800">
          {/* Active Effective Weights */}
          <div className="xl:col-span-5 bg-slate-950/90 border border-slate-800 rounded-2xl p-3.5 space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-bold text-slate-300 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-amber-400" />
                น้ำหนักสุทธิของตลาด {cfg.shortName} (รวม 100%)
              </span>
              {!effectiveConfig.dayFactorEnabled && (
                <span className="text-[10px] font-mono text-sky-300">กระจาย W4 → W1/W2/W3 อัตโนมัติ</span>
              )}
            </div>
            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                { key: 'W1', label: 'Momentum', val: effWeights.w1, color: 'text-amber-300 border-amber-500/30 bg-amber-500/10' },
                { key: 'W2', label: 'Gap Cycle', val: effWeights.w2, color: 'text-emerald-300 border-emerald-500/30 bg-emerald-500/10' },
                { key: 'W3', label: 'Markov 10×10', val: effWeights.w3, color: 'text-cyan-300 border-cyan-500/30 bg-cyan-500/10' },
                { key: 'W4', label: 'กำลังวัน', val: effWeights.w4, color: effectiveConfig.dayFactorEnabled ? 'text-purple-300 border-purple-500/30 bg-purple-500/10' : 'text-slate-500 border-slate-800 bg-slate-900' },
              ].map((w) => (
                <div key={w.key} className={`rounded-xl border px-2 py-1.5 ${w.color}`}>
                  <div className="text-[10px] font-mono opacity-80">{w.key}</div>
                  <div className="text-sm font-black font-mono">{Math.round(w.val * 100)}%</div>
                  <div className="text-[9px] truncate opacity-80">{w.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Day-of-Week Factor Toggle & 2 Modes */}
          <div className="xl:col-span-4 bg-slate-950/90 border border-slate-800 rounded-2xl p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-slate-300">
                ตัวคูณประจำวัน: <span className="text-amber-300">{report.dayProfile.dayThai}</span> (กำลังวัน {report.dayProfile.kamlangWan})
              </span>
              <button
                type="button"
                onClick={handleToggleDayFactor}
                className={`px-2.5 py-0.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                  effectiveConfig.dayFactorEnabled
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
              >
                {effectiveConfig.dayFactorEnabled ? 'เปิดอยู่' : 'ปิดอยู่'}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => handleChangeDayMode('empirical')}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border transition-all cursor-pointer ${
                  effectiveConfig.dayFactorEnabled && effectiveConfig.dayFactorMode === 'empirical'
                    ? 'bg-purple-500/20 text-purple-200 border-purple-400/50'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
              >
                โหมด A: สถิติจริงตามวัน
              </button>
              <button
                type="button"
                onClick={() => handleChangeDayMode('traditional')}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border transition-all cursor-pointer ${
                  effectiveConfig.dayFactorEnabled && effectiveConfig.dayFactorMode === 'traditional'
                    ? 'bg-amber-500/20 text-amber-200 border-amber-400/50'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
              >
                โหมด B: เลขกำลังวันตำรา
              </button>
            </div>
            <div className="text-[10px] text-slate-400 font-mono">
              ชุดกำลังวัน {report.dayProfile.dayThai}: [{report.dayProfile.auspiciousDigits.join(', ')}]
            </div>
          </div>

          {/* Twin / Double Anomaly Guard */}
          <div
            className={`xl:col-span-3 rounded-2xl border p-3.5 flex flex-col justify-between ${
              report.twinGuard.isActive
                ? 'bg-orange-950/50 border-orange-500/50 text-orange-100'
                : 'bg-slate-950/90 border-slate-800 text-slate-300'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-orange-400" />
                Twin / Double Guard
              </span>
              <span
                className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold ${
                  report.twinGuard.isActive ? 'bg-orange-500/30 text-orange-200' : 'bg-slate-800 text-emerald-300'
                }`}
              >
                {report.twinGuard.isActive ? 'ACTIVE (+0.05)' : 'ปกติ'}
              </span>
            </div>
            <div className="text-xs mt-1.5">
              เบิ้ลใน 10 งวดล่าสุด:{' '}
              <strong className={`font-mono ${report.twinGuard.isActive ? 'text-orange-300' : 'text-emerald-300'}`}>
                {report.twinGuard.doubleCount}
              </strong>{' '}
              / 20 ตำแหน่ง (เกณฑ์ &gt; 3)
            </div>
            <div className="text-[10px] text-slate-400 mt-1 truncate">
              เกณฑ์โซนเขียวรอบนี้: <strong className="font-mono text-white">{report.greenThreshold.toFixed(2)}</strong>
              {report.twinGuard.doubleExamples.length > 0 && ` • พบ: ${report.twinGuard.doubleExamples.slice(0, 3).join(', ')}`}
            </div>
          </div>
        </div>

        {/* Anti-Inversion Controls Strip: Overheated Penalty (-0.12) & Adaptive Zone Calibration */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-1">
          <div
            className={`rounded-2xl border p-3 flex flex-wrap items-center justify-between gap-2 text-xs ${
              report.overheatedDigits.length > 0
                ? 'bg-rose-950/35 border-rose-500/40 text-rose-100'
                : 'bg-slate-950/90 border-slate-800 text-slate-300'
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-rose-500/20 border border-rose-500/35 text-rose-300 text-[10px] font-mono font-bold">
                Overheated -{OVERHEATED_PENALTY.toFixed(2)}
              </span>
              <span className="text-[11px] text-slate-300">
                หักคะแนนหลักสิบที่ออกติดกัน 2 งวดล่าสุด:
              </span>
            </div>
            <div className="font-mono text-xs font-bold">
              {report.overheatedDigits.length > 0 ? (
                <span className="text-rose-300">
                  พบ [{report.overheatedDigits.join(', ')}] → -{OVERHEATED_PENALTY.toFixed(2)}
                </span>
              ) : (
                <span className="text-emerald-300">ไม่มีเลขเข้าเงื่อนไขพักตัว</span>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={handleToggleStrictTrueGreen}
                className={`px-2.5 py-0.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                  isStrictTrueGreen
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
              >
                True-Green Gate: {isStrictTrueGreen ? 'เปิด (เขียวจริง)' : 'ปิด'}
              </button>
              <button
                type="button"
                onClick={handleToggleAdaptiveCalibration}
                className={`px-2.5 py-0.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                  isAdaptiveEnabled
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
              >
                Adaptive Calibration: {isAdaptiveEnabled ? 'เปิด' : 'ปิด'}
              </button>
              <span className="text-[11px] font-mono text-slate-300">
                Green ≥ <strong className="text-emerald-300">{backtest200.greenThresholdUsed.toFixed(2)}</strong>
                {isStrictTrueGreen ? (
                  <>
                    {' '}• โหมด <strong className="text-emerald-300">DUAL_SAFE (2 ตัว 40฿)</strong>
                  </>
                ) : (
                  <>
                    {' '}• Single ≥ <strong className="text-amber-300">{backtest200.singleProfitThresholdUsed.toFixed(2)}</strong>
                  </>
                )}
              </span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border ${
                  trueGreenGate.allPassed
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                    : 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                }`}
              >
                Gate {trueGreenGate.passedCount}/{trueGreenGate.totalCount} {trueGreenGate.allPassed ? '✓ เขียวจริง' : '⚠ พัก WATCH'}
              </span>
              {calibration && isAdaptiveEnabled && (
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border ${
                    calibration.meetsMin5PercentRule
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                      : 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                  }`}
                >
                  {calibration.meetsMin5PercentRule
                    ? `Edge +${calibration.edgeOverYellowPercent.toFixed(1)}%`
                    : `Edge ${calibration.edgeOverYellowPercent >= 0 ? '+' : ''}${calibration.edgeOverYellowPercent.toFixed(1)}%`}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Auto-Tune Feedback Banner */}
        {lastTuneBanner && (
          <div className="bg-emerald-950/60 border border-emerald-500/40 text-emerald-200 rounded-xl px-4 py-2.5 text-xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{lastTuneBanner}</span>
            </div>
            {activeTuneResult && (
              <button
                type="button"
                onClick={() => setShowTuneDetails((v) => !v)}
                className="text-[11px] font-bold underline whitespace-nowrap cursor-pointer"
              >
                {showTuneDetails ? 'ซ่อนตาราง 15 รูปแบบ' : 'ดูผลทั้ง 15 รูปแบบ'}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Auto-Tune 15 Presets Comparison Table (Collapsible) */}
      {activeTuneResult && showTuneDetails && (
        <div className="bg-slate-900/90 border border-amber-500/30 rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-amber-300 flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              ผล Grid Search 15 รูปแบบน้ำหนัก ({cfg.shortName} • ย้อนหลัง {activeTuneResult.testedDraws} งวด)
            </h3>
            <button
              type="button"
              onClick={() => setShowTuneDetails(false)}
              className="text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              ซ่อน
            </button>
          </div>
          <div className="overflow-x-auto max-h-72">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="sticky top-0 bg-slate-950 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2 px-3">อันดับ</th>
                  <th className="py-2 px-3">รูปแบบน้ำหนัก (W1/W2/W3/W4)</th>
                  <th className="py-2 px-3 text-right">รอบ PLAY</th>
                  <th className="py-2 px-3 text-right">Hit Rate</th>
                  <th className="py-2 px-3 text-right">หลุดติดสูงสุด</th>
                  <th className="py-2 px-3 text-right">CB Triggers</th>
                  <th className="py-2 px-3 text-right">Net Profit (฿)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {activeTuneResult.allOutcomes.map((o, idx) => (
                  <tr
                    key={o.preset.id}
                    className={idx === 0 ? 'bg-amber-500/10 text-amber-100 font-semibold' : 'text-slate-300 hover:bg-slate-800/40'}
                  >
                    <td className="py-2 px-3 font-mono">{idx === 0 ? '🏆 #1' : `#${idx + 1}`}</td>
                    <td className="py-2 px-3">{o.preset.label}</td>
                    <td className="py-2 px-3 text-right font-mono">{o.playRounds}</td>
                    <td className="py-2 px-3 text-right font-mono">{o.hitRatePercent}%</td>
                    <td className="py-2 px-3 text-right font-mono">{o.maxConsecutiveMisses}</td>
                    <td className="py-2 px-3 text-right font-mono">{o.circuitBreakerTriggers}</td>
                    <td
                      className={`py-2 px-3 text-right font-mono font-bold ${
                        o.netProfitBaht >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {o.netProfitBaht >= 0 ? '+' : ''}
                      {o.netProfitBaht.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3-ZONE RISK HERO PANEL (RED / YELLOW / GREEN) */}
      <div className={`rounded-3xl p-6 sm:p-7 shadow-2xl ${zoneContainerStyle}`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex items-center gap-2.5 flex-wrap">
              {report.riskZone === 'RED' ? (
                <ShieldAlert className="w-7 h-7 text-rose-400 shrink-0" />
              ) : report.riskZone === 'YELLOW' ? (
                <AlertTriangle className="w-7 h-7 text-amber-400 shrink-0" />
              ) : (
                <ShieldCheck className="w-7 h-7 text-emerald-400 shrink-0" />
              )}
              <h2 className="text-xl sm:text-2xl font-black text-white">{report.riskLabel}</h2>
            </div>

            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{report.riskReason}</p>

            <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-mono">
              <span className="px-2.5 py-1 rounded-lg bg-slate-950/70 border border-slate-700 text-slate-200">
                ความมั่นใจ (S1):{' '}
                <strong className={report.riskZone === 'GREEN' ? 'text-emerald-300' : 'text-amber-300'}>
                  {isMasked ? 'ซ่อนชั่วคราว' : `${report.top1.finalScore.toFixed(3)} (${report.confidencePercent}%)`}
                </strong>
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-950/70 border border-slate-700 text-slate-300">
                เกณฑ์โซนเขียว: <strong className="text-white">{report.greenThreshold.toFixed(2)}</strong>
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-950/70 border border-slate-700 text-slate-300">
                Spread (1–5): <strong className="text-white">{report.top5Spread.toFixed(3)}</strong>
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-950/70 border border-slate-700 text-slate-300">
                รอบ PLAY หลุดติดกัน:{' '}
                <strong
                  className={
                    report.circuitState.consecutivePlayMisses >= 2
                      ? 'text-rose-400'
                      : report.circuitState.consecutivePlayMisses === 1
                      ? 'text-amber-300'
                      : 'text-emerald-300'
                  }
                >
                  {report.circuitState.consecutivePlayMisses}/2 รอบ
                </strong>
              </span>
            </div>
          </div>

          {/* Right Action / Masked Panel */}
          {isMasked ? (
            <div className="bg-slate-950/90 border border-slate-700/80 rounded-2xl p-5 min-w-[260px] text-center space-y-2.5 shrink-0">
              <div className="w-12 h-12 rounded-2xl mx-auto bg-slate-900 border border-slate-700 flex items-center justify-center">
                <EyeOff className="w-6 h-6 text-slate-400" />
              </div>
              <div className="text-sm font-black text-white flex items-center justify-center gap-1.5">
                <Lock className="w-4 h-4 text-rose-400" />
                <span>ซ่อนตัวเลขแนะนำ 100%</span>
              </div>
              <div className="text-[11px] text-slate-400 leading-relaxed">
                {report.riskZone === 'RED'
                  ? 'ระบบ Shadow Simulation กำลังจำลองผลเบื้องหลัง และจะปลดล็อกเมื่อกลับมาเข้าเป้าอย่างน้อย 1 รอบ'
                  : 'ไม่นับรอบนี้เป็นรอบ PLAY เพื่อรักษาหน้าตักในช่วงสัญญาณก้ำกึ่ง'}
              </div>
            </div>
          ) : (
            <div className="bg-slate-950/90 border border-emerald-500/40 rounded-2xl p-5 min-w-[280px] text-center space-y-3 shrink-0 shadow-xl">
              <div className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider">
                {report.betPlan.strategyLabel}
              </div>
              <div className="flex items-center justify-center gap-3">
                {report.betPlan.recommendedDigits.map((d, i) => (
                  <div
                    key={d}
                    className={`w-16 h-16 rounded-2xl flex flex-col items-center justify-center font-mono border-2 shadow-lg ${
                      i === 0
                        ? 'bg-gradient-to-br from-amber-400 to-yellow-500 text-slate-950 border-yellow-200'
                        : 'bg-gradient-to-br from-emerald-500 to-teal-500 text-slate-950 border-emerald-200'
                    }`}
                  >
                    <span className="text-3xl font-black leading-none">{d}</span>
                    <span className="text-[9px] font-bold opacity-80">{i === 0 ? 'TOP 1' : 'TOP 2'}</span>
                  </div>
                ))}
              </div>
              <div className="text-xs text-slate-300 font-mono">
                ทุนรอบนี้: <strong className="text-amber-300">{report.betPlan.costBaht} บาท</strong> • อัตราจ่ายเด้งละ 90 บ.
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 0-9 Tens-Digit Score Chart (Masked when YELLOW / RED) */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-amber-400" />
              กราฟคะแนนหลักสิบ 0–9 (Min-Max Scale 0.000 – 1.000)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {isMasked
                ? 'กราฟถูกเบลอและซ่อนตัวเลขชั่วคราวตามกฎ Number Masking (โซนเหลือง / โซนแดง)'
                : 'คลิกที่แท่งเลขโดดเพื่อดูองค์ประกอบคะแนนทั้ง 4 ปัจจัยอย่างละเอียด'}
            </p>
          </div>
          {!isMasked && (
            <div className="flex items-center gap-3 text-[11px] text-slate-400">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-amber-400 inline-block" /> Top 1
              </span>
              {report.betPlan.mode === 'DUAL_SAFE' && (
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-emerald-400 inline-block" /> Top 2
                </span>
              )}
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-slate-600 inline-block" /> อื่นๆ
              </span>
            </div>
          )}
        </div>

        <div className="relative bg-slate-950 border border-slate-800 rounded-2xl p-4 pt-8 pb-4 overflow-hidden">
          {isMasked ? (
            <div className="h-52 flex flex-col items-center justify-center text-center gap-2 select-none">
              <Lock className="w-8 h-8 text-slate-500" />
              <div className="text-sm font-bold text-slate-300">ซ่อนอันดับคะแนนหลักสิบชั่วคราว</div>
              <div className="text-xs text-slate-500 max-w-md">
                {report.riskZone === 'RED'
                  ? 'ติดเงื่อนไข Circuit Breaker — ระบบจะแสดงกราฟอีกครั้งเมื่อรอบจำลองกลับมาเข้าเป้า'
                  : 'คะแนนไม่ผ่านเกณฑ์ความมั่นใจโซนเขียว — งดแสดงอันดับตัวเลขในรอบนี้'}
              </div>
            </div>
          ) : (
            <div className="relative h-60 flex items-end justify-between gap-2 sm:gap-3 pt-4 pb-7">
              {/* Green Zone Threshold dashed line */}
              <div
                className="absolute left-0 right-0 border-t-2 border-dashed border-emerald-500/70 pointer-events-none z-10 flex justify-end"
                style={{ bottom: `calc(1.75rem + ${thresholdPct * 0.8}%)` }}
              >
                <span className="bg-emerald-950/90 text-emerald-300 text-[10px] font-mono px-1.5 py-0.5 rounded -mt-5 border border-emerald-500/40">
                  เกณฑ์โซนเขียว {report.greenThreshold.toFixed(2)}
                </span>
              </div>

              {/* Single Profit Threshold dashed line (dynamic calibrated) */}
              <div
                className="absolute left-0 right-0 border-t border-dashed border-amber-400/50 pointer-events-none z-10 flex justify-start"
                style={{ bottom: `calc(1.75rem + ${profitPct * 0.8}%)` }}
              >
                <span className="bg-amber-950/90 text-amber-300 text-[10px] font-mono px-1.5 py-0.5 rounded -mt-5 border border-amber-500/30">
                  โหมดเน้นกำไร {report.singleProfitThreshold.toFixed(2)}
                </span>
              </div>

              {report.scores.map((item) => {
                const isPickedTop1 = item.isTop1;
                const isPickedTop2 = item.isTop2 && report.betPlan.mode === 'DUAL_SAFE';
                const isSelected = inspectedItem?.digit === item.digit;
                const heightPct = Math.max(4, Math.round(item.finalScore * 100 * 0.8));

                const barColor = isPickedTop1
                  ? 'bg-gradient-to-t from-amber-600 to-yellow-300'
                  : isPickedTop2
                  ? 'bg-gradient-to-t from-emerald-600 to-teal-300'
                  : item.isOverheated
                  ? 'bg-gradient-to-t from-rose-900 to-rose-500/80'
                  : 'bg-gradient-to-t from-slate-800 to-slate-600 hover:to-slate-500';

                return (
                  <button
                    key={item.digit}
                    type="button"
                    onClick={() => setSelectedDigit(item.digit)}
                    className={`flex-1 h-full flex flex-col items-center justify-end group cursor-pointer focus:outline-none ${
                      isSelected ? 'scale-[1.03]' : ''
                    } transition-transform`}
                  >
                    {item.isOverheated && (
                      <span className="text-[9px] font-mono font-bold text-rose-300 bg-rose-950/90 border border-rose-500/40 rounded px-1 leading-tight mb-0.5">
                        -{OVERHEATED_PENALTY.toFixed(2)}
                      </span>
                    )}
                    <span
                      className={`text-[10px] font-mono mb-1 ${
                        isPickedTop1
                          ? 'text-amber-300 font-bold'
                          : isPickedTop2
                          ? 'text-emerald-300 font-bold'
                          : item.isOverheated
                          ? 'text-rose-300'
                          : 'text-slate-400'
                      }`}
                    >
                      {item.finalScore.toFixed(2)}
                    </span>
                    <div
                      className={`w-full max-w-[44px] rounded-t-lg transition-all ${barColor} ${
                        isSelected ? 'ring-2 ring-white/70' : ''
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                    <span
                      className={`mt-2 text-xs font-mono font-bold ${
                        isPickedTop1
                          ? 'text-amber-300'
                          : isPickedTop2
                          ? 'text-emerald-300'
                          : item.isOverheated
                          ? 'text-rose-300'
                          : 'text-slate-300'
                      }`}
                    >
                      {item.digit}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Inspected Digit 4-Factor Breakdown */}
        {inspectedItem && !isMasked && (
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 grid grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
            <div className="col-span-2 lg:col-span-1 flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-400/50 text-amber-300 flex items-center justify-center text-2xl font-black font-mono">
                {inspectedItem.digit}
              </div>
              <div>
                <div className="font-bold text-white">หลักสิบ {inspectedItem.digit}x (อันดับ #{inspectedItem.rank})</div>
                <div className="text-[11px] font-mono text-amber-300">Final: {inspectedItem.finalScore.toFixed(3)}</div>
                {inspectedItem.isOverheated && (
                  <div className="text-[10px] font-mono font-bold text-rose-300 mt-0.5">
                    Overheated Penalty: {inspectedItem.overheatedPenalty.toFixed(2)}
                  </div>
                )}
              </div>
            </div>
            <div className="bg-slate-900 rounded-xl p-2.5 border border-slate-800">
              <div className="text-[10px] text-slate-400">W1 Momentum (30 งวด ×2.5)</div>
              <div className="text-sm font-bold font-mono text-amber-300">{inspectedItem.w1MomentumScore.toFixed(3)}</div>
              <div className="text-[10px] text-slate-400">30 งวดล่าสุด {inspectedItem.recent30Hits} ครั้ง</div>
            </div>
            <div className="bg-slate-900 rounded-xl p-2.5 border border-slate-800">
              <div className="text-[10px] text-slate-400">W2 Gap Reversion</div>
              <div className="text-sm font-bold font-mono text-emerald-300">{inspectedItem.w2GapReversionScore.toFixed(3)}</div>
              <div className="text-[10px] text-slate-400">
                ค้าง {inspectedItem.currentGap} / เฉลี่ย {inspectedItem.avgGap} (×{inspectedItem.gapRatio})
              </div>
            </div>
            <div className="bg-slate-900 rounded-xl p-2.5 border border-slate-800">
              <div className="text-[10px] text-slate-400">W3 Markov 10×10</div>
              <div className="text-sm font-bold font-mono text-cyan-300">{inspectedItem.w3MarkovScore.toFixed(3)}</div>
              <div className="text-[10px] text-slate-400">โอกาสตาม {inspectedItem.transitionFromLatestProb}%</div>
            </div>
            <div className="bg-slate-900 rounded-xl p-2.5 border border-slate-800">
              <div className="text-[10px] text-slate-400">
                W4 {effectiveConfig.dayFactorMode === 'empirical' ? 'สถิติจริงตามวัน' : 'กำลังวันตำรา'}
              </div>
              <div className="text-sm font-bold font-mono text-purple-300">
                {effectiveConfig.dayFactorEnabled ? inspectedItem.w4DayFactorScore.toFixed(3) : 'OFF'}
              </div>
              <div className="text-[10px] text-slate-400">
                วัน{report.dayProfile.dayThai.replace('วัน', '')}: {inspectedItem.empiricalDayRate}%
                {inspectedItem.isTraditionalPowerDigit ? ' • กำลังวัน' : ''}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 200-Draw Walk-Forward Backtest Summary + A/B Day-Factor Comparison */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-black text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-400" />
              Walk-Forward Backtest ย้อนหลัง {backtest200.testedDraws} งวด (Zero Lookahead Bias)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              จำลอง Dynamic Bet Sizing + Circuit Breaker ครบทุกเงื่อนไข (แทง 1 บ./ตัว • จ่ายเด้งละ 90 บ. • ข้ามงวดโซนเหลือง/แดง)
            </p>
          </div>
          <div className="text-[11px] font-mono text-slate-400 bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-xl">
            🟢 PLAY: <strong className="text-emerald-300">{backtest200.playRounds}</strong> •{' '}
            🟡 WATCH: <strong className="text-amber-300">{backtest200.yellowRounds}</strong> •{' '}
            🔴 RED: <strong className="text-rose-300">{backtest200.redRounds}</strong>
          </div>
        </div>

        {/* 4 Core KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-1">
            <div className="text-[11px] text-slate-400 font-semibold">Hit Rate (รอบ PLAY)</div>
            <div className="text-2xl sm:text-3xl font-black font-mono text-emerald-400">
              {backtest200.hitRatePercent}%
            </div>
            <div className="text-[11px] text-slate-500 font-mono">
              เข้าเป้า {backtest200.hitRounds} / {backtest200.playRounds} รอบ PLAY
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-1">
            <div className="text-[11px] text-slate-400 font-semibold flex items-center gap-1">
              {backtest200.netProfitBaht >= 0 ? (
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5 text-rose-400" />
              )}
              Net Profit / Loss (บาท)
            </div>
            <div
              className={`text-2xl sm:text-3xl font-black font-mono ${
                backtest200.netProfitBaht >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {backtest200.netProfitBaht >= 0 ? '+' : ''}
              {backtest200.netProfitBaht.toLocaleString()} ฿
            </div>
            <div className="text-[11px] text-slate-500 font-mono">
              ทุน {backtest200.totalCostBaht.toLocaleString()} • จ่าย {backtest200.totalPayoutBaht.toLocaleString()} (ROI {backtest200.roiPercent}%)
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-1">
            <div className="text-[11px] text-slate-400 font-semibold">Max Consecutive Misses</div>
            <div className="text-2xl sm:text-3xl font-black font-mono text-amber-400">
              {backtest200.maxConsecutiveMisses} งวด
            </div>
            <div className="text-[11px] text-slate-500 font-mono">
              เน้นกำไร (20บ.): {backtest200.singleProfitRounds} • เน้นชัวร์ (40บ.): {backtest200.dualSafeRounds}
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-1">
            <div className="text-[11px] text-slate-400 font-semibold">Circuit Breaker Triggers</div>
            <div className="text-2xl sm:text-3xl font-black font-mono text-rose-400">
              {backtest200.circuitBreakerTriggers} ครั้ง
            </div>
            <div className="text-[11px] text-slate-500 font-mono">
              ช่วยเซฟทุนจำลอง ~{backtest200.estimatedCapitalSavedBaht.toLocaleString()} ฿
            </div>
          </div>
        </div>

        {/* Zone Accuracy Audit Table (Anti-Inversion Verification) */}
        <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-white">
                ตารางเปรียบเทียบความแม่นยำรายโซน (Zone Accuracy Audit — {backtest200.testedDraws} งวด)
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                ตรวจสอบ Anti-Inversion เทียบผลเข้าเป้าจริงของโซนเขียว กับผลจำลอง Shadow Test ของโซนเหลืองและโซนแดง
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
              {zoneAudit.antiInversionPassed ? '✓ ผ่านเกณฑ์ ≥ +5%' : '⚠ ยังต่ำกว่า +5%'}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="bg-slate-900/90 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">โซนสัญญาณ</th>
                  <th className="py-2.5 px-3 text-right">จำนวนรอบทั้งหมด</th>
                  <th className="py-2.5 px-3 text-right">รอบที่เข้าเป้า</th>
                  <th className="py-2.5 px-3 text-right">% Hit Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 font-mono">
                {[zoneAudit.green, zoneAudit.yellow, zoneAudit.red].map((z) => {
                  const rowStyle =
                    z.zone === 'GREEN'
                      ? 'bg-emerald-950/25 text-emerald-100'
                      : z.zone === 'YELLOW'
                      ? 'bg-amber-950/20 text-amber-100'
                      : 'bg-rose-950/20 text-rose-100';
                  const rateColor =
                    z.zone === 'GREEN'
                      ? 'text-emerald-300'
                      : z.zone === 'YELLOW'
                      ? 'text-amber-300'
                      : 'text-rose-300';
                  const badgeEmoji = z.zone === 'GREEN' ? '🟢' : z.zone === 'YELLOW' ? '🟡' : '🔴';

                  return (
                    <tr key={z.zone} className={rowStyle}>
                      <td className="py-2.5 px-3 font-sans font-bold">
                        {badgeEmoji} {z.label}
                      </td>
                      <td className="py-2.5 px-3 text-right">{z.totalRounds} รอบ</td>
                      <td className="py-2.5 px-3 text-right">{z.hitRounds} รอบ</td>
                      <td className={`py-2.5 px-3 text-right font-black text-sm ${rateColor}`}>
                        {z.hitRatePercent.toFixed(1)}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="text-[10px] text-slate-400 font-mono flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-800/60">
            <span>
              เกณฑ์ที่ใช้วัดผล: Green Base <strong className="text-emerald-300">{backtest200.greenThresholdUsed.toFixed(2)}</strong>
              {isStrictTrueGreen ? (
                <> • กลยุทธ์หลัก <strong className="text-emerald-300">DUAL_SAFE (2 ตัว 40฿)</strong></>
              ) : (
                <> • Single Profit <strong className="text-amber-300">{backtest200.singleProfitThresholdUsed.toFixed(2)}</strong></>
              )}
              {calibration?.enabled ? ` (Adaptive 0.72–0.86 • ทดสอบ ${calibration.candidatesTested} ค่า, ผ่าน +5%: ${calibration.qualifyingCount} ค่า)` : ' (Fixed 0.76)'}
            </span>
            <span>Overheated Penalty: -{OVERHEATED_PENALTY.toFixed(2)} เมื่อหลักสิบออกติดกัน 2 งวด</span>
          </div>

          <div className="pt-2 border-t border-slate-800/60 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-slate-200">
                ด่านคัดกรองเขียวจริง (True-Green Gate — ผ่าน {trueGreenGate.passedCount}/{trueGreenGate.totalCount} ข้อ)
              </span>
              {trueGreenGate.downgradedFromGreen && (
                <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] font-bold">
                  ปรับลดจาก GREEN → WATCH เพื่อกันเขียวหลอก
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {trueGreenGate.checks.map((ck) => (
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

        {/* A/B Day-Factor Comparison */}
        <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs sm:text-sm font-bold text-white">
              A/B Comparison: เปิด vs ปิด สูตรกำลังวัน ({effectiveConfig.dayFactorMode === 'empirical' ? 'โหมด A สถิติจริง' : 'โหมด B ตำรากำลังวัน'})
            </h3>
            <span
              className={`text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-lg border ${
                abComparison.winner === 'ON'
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  : abComparison.winner === 'OFF'
                  ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                  : 'bg-slate-800 text-slate-300 border-slate-700'
              }`}
            >
              {abComparison.winner === 'ON'
                ? `เปิดสูตรกำลังวันดีกว่า (+${abComparison.profitDiffBaht} ฿)`
                : abComparison.winner === 'OFF'
                ? `ปิดสูตรกำลังวันดีกว่า (+${Math.abs(abComparison.profitDiffBaht)} ฿)`
                : 'ผลลัพธ์เท่ากัน'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div
              className={`rounded-xl border p-3.5 flex items-center justify-between ${
                abComparison.winner === 'ON'
                  ? 'bg-emerald-950/35 border-emerald-500/45'
                  : 'bg-slate-900/70 border-slate-800'
              }`}
            >
              <div>
                <div className="font-bold text-white">🟢 เปิดสูตรกำลังวัน (W4 ON)</div>
                <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                  PLAY {abComparison.withDayFactor.playRounds} • CB {abComparison.withDayFactor.circuitBreakerTriggers} ครั้ง • หลุดติด {abComparison.withDayFactor.maxConsecutiveMisses}
                </div>
              </div>
              <div className="text-right font-mono">
                <div className="text-sm font-black text-emerald-300">{abComparison.withDayFactor.hitRatePercent}%</div>
                <div className={`text-xs font-bold ${abComparison.withDayFactor.netProfitBaht >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {abComparison.withDayFactor.netProfitBaht >= 0 ? '+' : ''}
                  {abComparison.withDayFactor.netProfitBaht.toLocaleString()} ฿
                </div>
              </div>
            </div>

            <div
              className={`rounded-xl border p-3.5 flex items-center justify-between ${
                abComparison.winner === 'OFF'
                  ? 'bg-sky-950/35 border-sky-500/45'
                  : 'bg-slate-900/70 border-slate-800'
              }`}
            >
              <div>
                <div className="font-bold text-white">⚪ ปิดสูตรกำลังวัน (กระจาย W4)</div>
                <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                  PLAY {abComparison.withoutDayFactor.playRounds} • CB {abComparison.withoutDayFactor.circuitBreakerTriggers} ครั้ง • หลุดติด {abComparison.withoutDayFactor.maxConsecutiveMisses}
                </div>
              </div>
              <div className="text-right font-mono">
                <div className="text-sm font-black text-sky-300">{abComparison.withoutDayFactor.hitRatePercent}%</div>
                <div className={`text-xs font-bold ${abComparison.withoutDayFactor.netProfitBaht >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {abComparison.withoutDayFactor.netProfitBaht >= 0 ? '+' : ''}
                  {abComparison.withoutDayFactor.netProfitBaht.toLocaleString()} ฿
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Collapsible History Log Table */}
        <div className="border border-slate-800 rounded-2xl overflow-hidden">
          <button
            type="button"
            onClick={() => setShowLog((v) => !v)}
            className="w-full px-4 py-3 bg-slate-950 hover:bg-slate-900 flex items-center justify-between text-xs font-bold text-slate-200 cursor-pointer"
          >
            <span>ประวัติจำลอง Backtest รายงวด ({backtest200.historyLog.length} งวด • เรียงล่าสุดก่อน)</span>
            {showLog ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
          </button>

          {showLog && (
            <div className="overflow-x-auto max-h-96 bg-slate-950/60">
              <table className="w-full text-[11px] text-left border-collapse">
                <thead className="sticky top-0 bg-slate-950 text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-2.5 px-3">งวด</th>
                    <th className="py-2.5 px-2 text-center">ผลจริง (สิบ)</th>
                    <th className="py-2.5 px-2 text-center">โซน</th>
                    <th className="py-2.5 px-2 text-center">S1</th>
                    <th className="py-2.5 px-2 text-center">Twin</th>
                    <th className="py-2.5 px-2 text-center">กลยุทธ์</th>
                    <th className="py-2.5 px-2 text-right">ทุน</th>
                    <th className="py-2.5 px-2 text-right">ได้/เสีย</th>
                    <th className="py-2.5 px-2 text-right">สะสม</th>
                    <th className="py-2.5 px-3 text-right">สถานะ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {backtest200.historyLog.map((row) => (
                    <tr
                      key={row.drawDate}
                      className={
                        row.riskZone === 'GREEN' && row.isHit
                          ? 'bg-emerald-950/25 hover:bg-emerald-950/40'
                          : row.riskZone === 'RED'
                          ? 'bg-rose-950/15 hover:bg-rose-950/25'
                          : 'hover:bg-slate-900/50'
                      }
                    >
                      <td className="py-2 px-3 font-sans text-slate-200 whitespace-nowrap">
                        {row.drawDateThai}
                        <span className="block text-[10px] text-slate-500 font-mono">ฝึก {row.historyUsed} งวด</span>
                      </td>
                      <td className="py-2 px-2 text-center text-white font-bold">
                        {row.actualTop2}/{row.actualBot2}
                        <span className="block text-[10px] text-amber-300">
                          [{row.actualTopTens}, {row.actualBotTens}]
                        </span>
                      </td>
                      <td className="py-2 px-2 text-center">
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
                      <td className="py-2 px-2 text-center text-slate-300">{row.top1Score.toFixed(2)}</td>
                      <td className="py-2 px-2 text-center">
                        <span className={row.twinGuardActive ? 'text-orange-300 font-bold' : 'text-slate-500'}>
                          {row.twinDoubleCount}
                          {row.twinGuardActive ? '*' : ''}
                        </span>
                      </td>
                      <td className="py-2 px-2 text-center text-slate-200">
                        {row.isPlayRound
                          ? `รูด ${row.betDigits.join(',')}`
                          : row.riskZone === 'RED'
                          ? 'Shadow'
                          : 'ข้าม'}
                      </td>
                      <td className="py-2 px-2 text-right text-slate-400">{row.costBaht > 0 ? `${row.costBaht}` : '-'}</td>
                      <td
                        className={`py-2 px-2 text-right font-bold ${
                          row.netProfitBaht > 0
                            ? 'text-emerald-400'
                            : row.netProfitBaht < 0
                            ? 'text-rose-400'
                            : 'text-slate-500'
                        }`}
                      >
                        {row.isPlayRound ? `${row.netProfitBaht >= 0 ? '+' : ''}${row.netProfitBaht}` : '-'}
                      </td>
                      <td
                        className={`py-2 px-2 text-right font-bold ${
                          row.cumulativeProfitBaht >= 0 ? 'text-emerald-300' : 'text-rose-300'
                        }`}
                      >
                        {row.cumulativeProfitBaht >= 0 ? '+' : ''}
                        {row.cumulativeProfitBaht}
                      </td>
                      <td className="py-2 px-3 text-right whitespace-nowrap">
                        {row.triggeredRedHere ? (
                          <span className="text-rose-300 font-bold">เข้า CB 🔴</span>
                        ) : row.unlockedRedHere ? (
                          <span className="text-sky-300 font-bold">ปลดล็อก 🔓</span>
                        ) : row.isPlayRound ? (
                          row.isHit ? (
                            <span className="text-emerald-300 font-bold">เข้า {row.hitsCount} เด้ง</span>
                          ) : (
                            <span className="text-rose-400">หลุด ({row.consecutivePlayMissesAfter}/2)</span>
                          )
                        ) : row.riskZone === 'RED' ? (
                          row.isShadowHit ? (
                            <span className="text-sky-300 font-semibold">Shadow เข้า</span>
                          ) : (
                            <span className="text-slate-400">จำลองไม่เข้า</span>
                          )
                        ) : row.isShadowHit ? (
                          <span className="text-amber-200 font-semibold">WATCH (เข้า)</span>
                        ) : (
                          <span className="text-amber-300/80">WATCH</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
