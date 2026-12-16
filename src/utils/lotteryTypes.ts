export type LotteryType = 'lao' | 'hanoi' | 'malay' | 'thai' | 'baac' | 'gsb';

export type DayOfWeekEnglish =
  | 'Sunday'
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday';

export interface LotteryTypeConfig {
  id: LotteryType;
  name: string;
  shortName: string;
  flag: string;
  drawDays: number[]; // 0 = Sun ... 6 = Sat
  drawDatesOfMonth?: number[]; // e.g. [1, 16] for Thai/GSB or [16] for BAAC
  drawScheduleLabel: string;
  drawHour: number;
  drawMinute: number;
  drawTimeLabel: string;
  cutoffTotalMin: number; // e.g. 18*60 + 35
  defaultAlertTime: string; // HH:MM
  alertDaysBefore?: number; // 0 = same day (default), 1 = 1 day before draw
  defaultDaysAheadPost: number;
  fullDigitsLabel: string;
  fullDigitsLength: number; // 7 for BAAC/GSB, 6 for Lao/Thai, 5 for Hanoi, 4 for Malay
  fourDigitsLabel: string;
  hasAnimals: boolean;
  accentColor: 'amber' | 'rose' | 'cyan' | 'indigo' | 'emerald' | 'pink';
  pageDefaultName: string;
  hashtags: string;
}

export const LOTTERY_CONFIGS: Record<LotteryType, LotteryTypeConfig> = {
  lao: {
    id: 'lao',
    name: 'หวยลาวพัฒนา',
    shortName: 'หวยลาว',
    flag: '🇱🇦',
    drawDays: [1, 2, 3, 4, 5],
    drawScheduleLabel: 'จันทร์–ศุกร์ (หยุดเสาร์–อาทิตย์)',
    drawHour: 20,
    drawMinute: 30,
    drawTimeLabel: '20:30 น.',
    cutoffTotalMin: 20 * 60 + 35,
    defaultAlertTime: '17:30',
    defaultDaysAheadPost: 5,
    fullDigitsLabel: '6 ตัวเต็ม',
    fullDigitsLength: 6,
    fourDigitsLabel: '4 ตัวพัฒนา',
    hasAnimals: true,
    accentColor: 'amber',
    pageDefaultName: 'เพจแนวทางหวยลาว AI มหาเฮง',
    hashtags: '#หวยลาว #แนวทางหวยลาว #วิ่งรูดหวยลาว #2ตัวบน #15ชุดกันหลุด #หวยพัฒนา #สถิติหวยลาว',
  },
  hanoi: {
    id: 'hanoi',
    name: 'หวยเวียดนามปกติ (ฮานอยปกติ)',
    shortName: 'เวียดนาม/ฮานอย',
    flag: '🇻🇳',
    drawDays: [0, 1, 2, 3, 4, 5, 6],
    drawScheduleLabel: 'ออกรางวัลทุกวัน (จันทร์–อาทิตย์)',
    drawHour: 18,
    drawMinute: 30,
    drawTimeLabel: '18:30 น.',
    cutoffTotalMin: 18 * 60 + 35,
    defaultAlertTime: '16:30',
    defaultDaysAheadPost: 1,
    fullDigitsLabel: '5 ตัวพิเศษ',
    fullDigitsLength: 5,
    fourDigitsLabel: '4 ตัวบน',
    hasAnimals: false,
    accentColor: 'rose',
    pageDefaultName: 'เพจแนวทางหวยเวียดนาม-ฮานอย AI มหาเฮง',
    hashtags: '#หวยเวียดนามปกติ #เวียดนามปกติ #หวยฮานอย #ฮานอยปกติ #แนวทางเวียดนาม #วิ่งรูดฮานอย #15ชุดกันหลุด #สถิติฮานอย',
  },
  malay: {
    id: 'malay',
    name: 'หวยมาเลย์ (Magnum 4D)',
    shortName: 'หวยมาเลย์',
    flag: '🇲🇾',
    drawDays: [0, 3, 6],
    drawScheduleLabel: 'พุธ • เสาร์ • อาทิตย์',
    drawHour: 18,
    drawMinute: 30,
    drawTimeLabel: '18:30 น.',
    cutoffTotalMin: 18 * 60 + 35,
    defaultAlertTime: '16:30',
    defaultDaysAheadPost: 2,
    fullDigitsLabel: '4 ตัวรางวัลที่ 1',
    fullDigitsLength: 4,
    fourDigitsLabel: '4 ตัวตรง',
    hasAnimals: false,
    accentColor: 'cyan',
    pageDefaultName: 'เพจแนวทางหวยมาเลย์ AI มหาเฮง',
    hashtags: '#หวยมาเลย์ #Magnum4D #แนวทางมาเลย์ #วิ่งรูดมาเลย์ #2ตัวบน #15ชุดกันหลุด #สถิติมาเลย์',
  },
  thai: {
    id: 'thai',
    name: 'หวยรัฐบาลไทย (สลากกินแบ่งฯ)',
    shortName: 'หวยไทย',
    flag: '🇹🇭',
    drawDays: [0, 1, 2, 3, 4, 5, 6],
    drawDatesOfMonth: [1, 16],
    drawScheduleLabel: 'ทุกวันที่ 1 และ 16 ของเดือน',
    drawHour: 15,
    drawMinute: 30,
    drawTimeLabel: '15:30 น.',
    cutoffTotalMin: 15 * 60 + 35,
    defaultAlertTime: '18:00',
    alertDaysBefore: 1,
    defaultDaysAheadPost: 5,
    fullDigitsLabel: 'รางวัลที่ 1 (6 ตัว)',
    fullDigitsLength: 6,
    fourDigitsLabel: '4 ตัวท้ายรางวัลที่ 1',
    hasAnimals: false,
    accentColor: 'indigo',
    pageDefaultName: 'เพจแนวทางหวยรัฐบาลไทย AI มหาเฮง',
    hashtags: '#หวยไทย #หวยรัฐบาล #สลากกินแบ่งรัฐบาล #แนวทางหวยไทย #รูด19ประตู #2ตัวบน #2ตัวล่าง',
  },
  baac: {
    id: 'baac',
    name: 'หวย ธ.ก.ส. (สลากออมทรัพย์)',
    shortName: 'หวย ธ.ก.ส.',
    flag: '🌾',
    drawDays: [0, 1, 2, 3, 4, 5, 6],
    drawDatesOfMonth: [16],
    drawScheduleLabel: 'ทุกวันที่ 16 ของเดือน',
    drawHour: 10,
    drawMinute: 30,
    drawTimeLabel: '10:30 น.',
    cutoffTotalMin: 10 * 60 + 35,
    defaultAlertTime: '18:00',
    alertDaysBefore: 1,
    defaultDaysAheadPost: 3,
    fullDigitsLabel: 'รางวัลที่ 1 (ท้าย 6 ตัว)',
    fullDigitsLength: 6,
    fourDigitsLabel: '4 ตัวท้ายรางวัลที่ 1',
    hasAnimals: false,
    accentColor: 'emerald',
    pageDefaultName: 'เพจแนวทางหวย ธ.ก.ส. AI มหาเฮง',
    hashtags: '#หวยธกส #สลากธกส #แนวทางธกส #รูด19ประตู #2ตัวบน #2ตัวล่าง #สถิติธกส',
  },
  gsb: {
    id: 'gsb',
    name: 'สลากออมสินพิเศษ (หวยออมสิน)',
    shortName: 'หวยออมสิน',
    flag: '🏦',
    drawDays: [0, 1, 2, 3, 4, 5, 6],
    drawDatesOfMonth: [1, 16],
    drawScheduleLabel: '10:30 น. (ประกาศผลครบ 11:10 น.) ทุกวันที่ 1 และ 16 ของเดือน',
    drawHour: 10,
    drawMinute: 30,
    drawTimeLabel: '10:30 น.',
    cutoffTotalMin: 10 * 60 + 35,
    defaultAlertTime: '18:00',
    alertDaysBefore: 1,
    defaultDaysAheadPost: 3,
    fullDigitsLabel: 'อันดับ 1 (ท้าย 6 ตัว)',
    fullDigitsLength: 6,
    fourDigitsLabel: '4 ตัวท้ายอันดับ 1',
    hasAnimals: false,
    accentColor: 'pink',
    pageDefaultName: 'เพจแนวทางหวยออมสิน AI มหาเฮง',
    hashtags: '#หวยออมสิน #สลากออมสินพิเศษ #แนวทางออมสิน #รูด19ประตู #2ตัวบน #2ตัวล่าง #สถิติออมสิน',
  },
};

export const ALL_LOTTERY_TYPES: LotteryType[] = ['lao', 'hanoi', 'malay', 'thai', 'baac', 'gsb'];

export function isLotteryDrawOnDate(cfg: LotteryTypeConfig, bangkokUtcDate: Date): boolean {
  if (cfg.drawDatesOfMonth && cfg.drawDatesOfMonth.length > 0) {
    return cfg.drawDatesOfMonth.includes(bangkokUtcDate.getUTCDate());
  }
  return cfg.drawDays.includes(bangkokUtcDate.getUTCDay());
}

export function isLotteryAlertOnDate(cfg: LotteryTypeConfig, bangkokUtcDate: Date): boolean {
  const offsetDays = cfg.alertDaysBefore || 0;
  if (offsetDays <= 0) {
    return isLotteryDrawOnDate(cfg, bangkokUtcDate);
  }
  const targetDrawDate = new Date(bangkokUtcDate.getTime() + offsetDays * 24 * 60 * 60 * 1000);
  return isLotteryDrawOnDate(cfg, targetDrawDate);
}

export interface LiveSyncStatusInfo {
  lotteryType: LotteryType;
  sourceName: string;
  lastCheckedAt: string | null;
  lastSyncedAt: string | null;
  latestLiveDrawDate: string | null;
  latestLiveNumbers: string | null;
  addedCount: number;
  updatedCount: number;
  lastResultSummary: string | null;
  lastError: string | null;
  isSyncing: boolean;
}
