export type MainLotteryType = 'lao' | 'hanoi' | 'malay' | 'thai' | 'baac' | 'gsb';

export type StockLotteryType =
  | 'stock_nikkei_m'
  | 'stock_china_m'
  | 'stock_hangseng_m'
  | 'stock_taiwan'
  | 'stock_nikkei_a'
  | 'stock_korea'
  | 'stock_china_a'
  | 'stock_hangseng_a'
  | 'stock_singapore'
  | 'stock_thai'
  | 'stock_india'
  | 'stock_egypt'
  | 'stock_russia'
  | 'stock_germany'
  | 'stock_uk'
  | 'stock_dowjones';

export type LotteryType = MainLotteryType | StockLotteryType;

export type DayOfWeekEnglish =
  | 'Sunday'
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday';

export type LotteryAccentColor =
  | 'amber'
  | 'rose'
  | 'cyan'
  | 'indigo'
  | 'emerald'
  | 'pink'
  | 'sky'
  | 'teal'
  | 'orange'
  | 'violet'
  | 'blue'
  | 'red'
  | 'yellow'
  | 'fuchsia';

export interface LotteryTypeConfig {
  id: LotteryType;
  category?: 'main' | 'stock';
  stockSymbol?: string;
  stockSession?: 'morning' | 'afternoon' | 'daily';
  stockCutoffHm?: string; // Local exchange time for morning close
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
  fullDigitsLength: number; // 6 for Lao/Thai/BAAC/GSB/Stock, 5 for Hanoi, 4 for Malay
  fourDigitsLabel: string;
  hasAnimals: boolean;
  accentColor: LotteryAccentColor;
  pageDefaultName: string;
  hashtags: string;
}

export const LOTTERY_CONFIGS: Record<LotteryType, LotteryTypeConfig> = {
  lao: {
    id: 'lao',
    category: 'main',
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
    hashtags: '#หวยลาว #แนวทางหวยลาว #วิ่งรูดหวยลาว #2ตัวบน #หวยพัฒนา #สถิติหวยลาว',
  },
  hanoi: {
    id: 'hanoi',
    category: 'main',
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
    hashtags: '#หวยเวียดนามปกติ #เวียดนามปกติ #หวยฮานอย #ฮานอยปกติ #แนวทางเวียดนาม #วิ่งรูดฮานอย #สถิติฮานอย',
  },
  malay: {
    id: 'malay',
    category: 'main',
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
    hashtags: '#หวยมาเลย์ #Magnum4D #แนวทางมาเลย์ #วิ่งรูดมาเลย์ #2ตัวบน #สถิติมาเลย์',
  },
  thai: {
    id: 'thai',
    category: 'main',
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
    category: 'main',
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
    category: 'main',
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

  // === หวยหุ้น 16 ประเภท (ดัชนีตลาดหลักทรัพย์จริง) ===
  stock_nikkei_m: {
    id: 'stock_nikkei_m',
    category: 'stock',
    stockSymbol: '^N225',
    stockSession: 'morning',
    stockCutoffHm: '11:30',
    name: 'หวยหุ้นนิเคอิเช้า (Nikkei 225)',
    shortName: 'นิเคอิเช้า',
    flag: '🇯🇵',
    drawDays: [1, 2, 3, 4, 5],
    drawScheduleLabel: 'จันทร์–ศุกร์ (ปิดรอบเช้าญี่ปุ่น 11:30 JST)',
    drawHour: 9,
    drawMinute: 30,
    drawTimeLabel: '09:30 น.',
    cutoffTotalMin: 9 * 60 + 35,
    defaultAlertTime: '08:30',
    defaultDaysAheadPost: 1,
    fullDigitsLabel: 'ดัชนีปิด (ท้าย 6 หลัก)',
    fullDigitsLength: 6,
    fourDigitsLabel: '4 ตัวบนดัชนี',
    hasAnimals: false,
    accentColor: 'red',
    pageDefaultName: 'เพจแนวทางหวยหุ้นนิเคอิ AI มหาเฮง',
    hashtags: '#หวยหุ้นนิเคอิ #นิเคอิเช้า #แนวทางนิเคอิ #หวยหุ้น #สถิติหวยหุ้น',
  },
  stock_china_m: {
    id: 'stock_china_m',
    category: 'stock',
    stockSymbol: '399001.SZ',
    stockSession: 'morning',
    stockCutoffHm: '11:30',
    name: 'หวยหุ้นจีนเช้า (Shenzhen SZSE)',
    shortName: 'จีนเช้า',
    flag: '🇨🇳',
    drawDays: [1, 2, 3, 4, 5],
    drawScheduleLabel: 'จันทร์–ศุกร์ (ปิดรอบเช้าจีน 11:30 CST)',
    drawHour: 10,
    drawMinute: 30,
    drawTimeLabel: '10:30 น.',
    cutoffTotalMin: 10 * 60 + 35,
    defaultAlertTime: '09:30',
    defaultDaysAheadPost: 1,
    fullDigitsLabel: 'ดัชนีปิด (ท้าย 6 หลัก)',
    fullDigitsLength: 6,
    fourDigitsLabel: '4 ตัวบนดัชนี',
    hasAnimals: false,
    accentColor: 'orange',
    pageDefaultName: 'เพจแนวทางหวยหุ้นจีน AI มหาเฮง',
    hashtags: '#หวยหุ้นจีน #จีนเช้า #แนวทางหุ้นจีน #หวยหุ้น #สถิติหวยหุ้น',
  },
  stock_hangseng_m: {
    id: 'stock_hangseng_m',
    category: 'stock',
    stockSymbol: '^HSI',
    stockSession: 'morning',
    stockCutoffHm: '12:00',
    name: 'หวยหุ้นฮั่งเส็งเช้า (Hang Seng)',
    shortName: 'ฮั่งเส็งเช้า',
    flag: '🇭🇰',
    drawDays: [1, 2, 3, 4, 5],
    drawScheduleLabel: 'จันทร์–ศุกร์ (ปิดรอบเช้าฮ่องกง 12:00 HKT)',
    drawHour: 11,
    drawMinute: 0,
    drawTimeLabel: '11:00 น.',
    cutoffTotalMin: 11 * 60 + 5,
    defaultAlertTime: '10:00',
    defaultDaysAheadPost: 1,
    fullDigitsLabel: 'ดัชนีปิด (ท้าย 6 หลัก)',
    fullDigitsLength: 6,
    fourDigitsLabel: '4 ตัวบนดัชนี',
    hasAnimals: false,
    accentColor: 'fuchsia',
    pageDefaultName: 'เพจแนวทางหวยหุ้นฮั่งเส็ง AI มหาเฮง',
    hashtags: '#หวยหุ้นฮั่งเส็ง #ฮั่งเส็งเช้า #แนวทางฮั่งเส็ง #หวยหุ้น #สถิติหวยหุ้น',
  },
  stock_taiwan: {
    id: 'stock_taiwan',
    category: 'stock',
    stockSymbol: '^TWII',
    stockSession: 'daily',
    name: 'หวยหุ้นไต้หวัน (TAIEX)',
    shortName: 'ไต้หวัน',
    flag: '🇹🇼',
    drawDays: [1, 2, 3, 4, 5],
    drawScheduleLabel: 'จันทร์–ศุกร์ (ปิดตลาดไต้หวัน 13:30 TST)',
    drawHour: 12,
    drawMinute: 30,
    drawTimeLabel: '12:30 น.',
    cutoffTotalMin: 12 * 60 + 35,
    defaultAlertTime: '11:30',
    defaultDaysAheadPost: 1,
    fullDigitsLabel: 'ดัชนีปิด (ท้าย 6 หลัก)',
    fullDigitsLength: 6,
    fourDigitsLabel: '4 ตัวบนดัชนี',
    hasAnimals: false,
    accentColor: 'sky',
    pageDefaultName: 'เพจแนวทางหวยหุ้นไต้หวัน AI มหาเฮง',
    hashtags: '#หวยหุ้นไต้หวัน #หุ้นไต้หวัน #แนวทางไต้หวัน #หวยหุ้น #สถิติหวยหุ้น',
  },
  stock_nikkei_a: {
    id: 'stock_nikkei_a',
    category: 'stock',
    stockSymbol: '^N225',
    stockSession: 'afternoon',
    name: 'หวยหุ้นนิเคอิบ่าย (Nikkei 225)',
    shortName: 'นิเคอิบ่าย',
    flag: '🇯🇵',
    drawDays: [1, 2, 3, 4, 5],
    drawScheduleLabel: 'จันทร์–ศุกร์ (ปิดตลาดญี่ปุ่น 15:00/15:30 JST)',
    drawHour: 13,
    drawMinute: 0,
    drawTimeLabel: '13:00 น.',
    cutoffTotalMin: 13 * 60 + 5,
    defaultAlertTime: '12:00',
    defaultDaysAheadPost: 1,
    fullDigitsLabel: 'ดัชนีปิด (ท้าย 6 หลัก)',
    fullDigitsLength: 6,
    fourDigitsLabel: '4 ตัวบนดัชนี',
    hasAnimals: false,
    accentColor: 'red',
    pageDefaultName: 'เพจแนวทางหวยหุ้นนิเคอิ AI มหาเฮง',
    hashtags: '#หวยหุ้นนิเคอิ #นิเคอิบ่าย #แนวทางนิเคอิ #หวยหุ้น #สถิติหวยหุ้น',
  },
  stock_korea: {
    id: 'stock_korea',
    category: 'stock',
    stockSymbol: '^KS11',
    stockSession: 'daily',
    name: 'หวยหุ้นเกาหลี (KOSPI)',
    shortName: 'เกาหลี',
    flag: '🇰🇷',
    drawDays: [1, 2, 3, 4, 5],
    drawScheduleLabel: 'จันทร์–ศุกร์ (ปิดตลาดเกาหลี 15:30 KST)',
    drawHour: 13,
    drawMinute: 30,
    drawTimeLabel: '13:30 น.',
    cutoffTotalMin: 13 * 60 + 35,
    defaultAlertTime: '12:30',
    defaultDaysAheadPost: 1,
    fullDigitsLabel: 'ดัชนีปิด (ท้าย 6 หลัก)',
    fullDigitsLength: 6,
    fourDigitsLabel: '4 ตัวบนดัชนี',
    hasAnimals: false,
    accentColor: 'blue',
    pageDefaultName: 'เพจแนวทางหวยหุ้นเกาหลี AI มหาเฮง',
    hashtags: '#หวยหุ้นเกาหลี #หุ้นเกาหลี #แนวทางเกาหลี #หวยหุ้น #สถิติหวยหุ้น',
  },
  stock_china_a: {
    id: 'stock_china_a',
    category: 'stock',
    stockSymbol: '399001.SZ',
    stockSession: 'afternoon',
    name: 'หวยหุ้นจีนบ่าย (Shenzhen SZSE)',
    shortName: 'จีนบ่าย',
    flag: '🇨🇳',
    drawDays: [1, 2, 3, 4, 5],
    drawScheduleLabel: 'จันทร์–ศุกร์ (ปิดตลาดจีน 15:00 CST)',
    drawHour: 14,
    drawMinute: 0,
    drawTimeLabel: '14:00 น.',
    cutoffTotalMin: 14 * 60 + 5,
    defaultAlertTime: '13:00',
    defaultDaysAheadPost: 1,
    fullDigitsLabel: 'ดัชนีปิด (ท้าย 6 หลัก)',
    fullDigitsLength: 6,
    fourDigitsLabel: '4 ตัวบนดัชนี',
    hasAnimals: false,
    accentColor: 'orange',
    pageDefaultName: 'เพจแนวทางหวยหุ้นจีน AI มหาเฮง',
    hashtags: '#หวยหุ้นจีน #จีนบ่าย #แนวทางหุ้นจีน #หวยหุ้น #สถิติหวยหุ้น',
  },
  stock_hangseng_a: {
    id: 'stock_hangseng_a',
    category: 'stock',
    stockSymbol: '^HSI',
    stockSession: 'afternoon',
    name: 'หวยหุ้นฮั่งเส็งบ่าย (Hang Seng)',
    shortName: 'ฮั่งเส็งบ่าย',
    flag: '🇭🇰',
    drawDays: [1, 2, 3, 4, 5],
    drawScheduleLabel: 'จันทร์–ศุกร์ (ปิดตลาดฮ่องกง 16:00 HKT)',
    drawHour: 15,
    drawMinute: 0,
    drawTimeLabel: '15:00 น.',
    cutoffTotalMin: 15 * 60 + 5,
    defaultAlertTime: '14:00',
    defaultDaysAheadPost: 1,
    fullDigitsLabel: 'ดัชนีปิด (ท้าย 6 หลัก)',
    fullDigitsLength: 6,
    fourDigitsLabel: '4 ตัวบนดัชนี',
    hasAnimals: false,
    accentColor: 'fuchsia',
    pageDefaultName: 'เพจแนวทางหวยหุ้นฮั่งเส็ง AI มหาเฮง',
    hashtags: '#หวยหุ้นฮั่งเส็ง #ฮั่งเส็งบ่าย #แนวทางฮั่งเส็ง #หวยหุ้น #สถิติหวยหุ้น',
  },
  stock_singapore: {
    id: 'stock_singapore',
    category: 'stock',
    stockSymbol: '^STI',
    stockSession: 'daily',
    name: 'หวยหุ้นสิงคโปร์ (STI)',
    shortName: 'สิงคโปร์',
    flag: '🇸🇬',
    drawDays: [1, 2, 3, 4, 5],
    drawScheduleLabel: 'จันทร์–ศุกร์ (ปิดตลาดสิงคโปร์ 17:00 SGT)',
    drawHour: 16,
    drawMinute: 30,
    drawTimeLabel: '16:30 น.',
    cutoffTotalMin: 16 * 60 + 35,
    defaultAlertTime: '15:30',
    defaultDaysAheadPost: 1,
    fullDigitsLabel: 'ดัชนีปิด (ท้าย 6 หลัก)',
    fullDigitsLength: 6,
    fourDigitsLabel: '4 ตัวบนดัชนี',
    hasAnimals: false,
    accentColor: 'teal',
    pageDefaultName: 'เพจแนวทางหวยหุ้นสิงคโปร์ AI มหาเฮง',
    hashtags: '#หวยหุ้นสิงคโปร์ #หุ้นสิงคโปร์ #แนวทางสิงคโปร์ #หวยหุ้น #สถิติหวยหุ้น',
  },
  stock_thai: {
    id: 'stock_thai',
    category: 'stock',
    stockSymbol: '^SET.BK',
    stockSession: 'daily',
    name: 'หวยหุ้นไทยเย็น (SET Index)',
    shortName: 'หุ้นไทย',
    flag: '🇹🇭',
    drawDays: [1, 2, 3, 4, 5],
    drawScheduleLabel: 'จันทร์–ศุกร์ (ปิดตลาดหลักทรัพย์ไทย ~16:40 น.)',
    drawHour: 16,
    drawMinute: 40,
    drawTimeLabel: '16:40 น.',
    cutoffTotalMin: 16 * 60 + 45,
    defaultAlertTime: '15:40',
    defaultDaysAheadPost: 1,
    fullDigitsLabel: 'ดัชนี SET (ท้าย 6 หลัก)',
    fullDigitsLength: 6,
    fourDigitsLabel: '4 ตัวบนดัชนี',
    hasAnimals: false,
    accentColor: 'indigo',
    pageDefaultName: 'เพจแนวทางหวยหุ้นไทย AI มหาเฮง',
    hashtags: '#หวยหุ้นไทย #หุ้นไทยเย็น #SETIndex #แนวทางหุ้นไทย #หวยหุ้น #สถิติหวยหุ้น',
  },
  stock_india: {
    id: 'stock_india',
    category: 'stock',
    stockSymbol: '^BSESN',
    stockSession: 'daily',
    name: 'หวยหุ้นอินเดีย (BSE Sensex)',
    shortName: 'อินเดีย',
    flag: '🇮🇳',
    drawDays: [1, 2, 3, 4, 5],
    drawScheduleLabel: 'จันทร์–ศุกร์ (ปิดตลาดอินเดีย 15:30 IST)',
    drawHour: 17,
    drawMinute: 30,
    drawTimeLabel: '17:30 น.',
    cutoffTotalMin: 17 * 60 + 35,
    defaultAlertTime: '16:30',
    defaultDaysAheadPost: 1,
    fullDigitsLabel: 'ดัชนีปิด (ท้าย 6 หลัก)',
    fullDigitsLength: 6,
    fourDigitsLabel: '4 ตัวบนดัชนี',
    hasAnimals: false,
    accentColor: 'yellow',
    pageDefaultName: 'เพจแนวทางหวยหุ้นอินเดีย AI มหาเฮง',
    hashtags: '#หวยหุ้นอินเดีย #หุ้นอินเดีย #แนวทางอินเดีย #หวยหุ้น #สถิติหวยหุ้น',
  },
  stock_egypt: {
    id: 'stock_egypt',
    category: 'stock',
    stockSymbol: '^CASE30',
    stockSession: 'daily',
    name: 'หวยหุ้นอียิปต์ (EGX 30)',
    shortName: 'อียิปต์',
    flag: '🇪🇬',
    drawDays: [0, 1, 2, 3, 4],
    drawScheduleLabel: 'อาทิตย์–พฤหัสบดี (หยุดศุกร์–เสาร์)',
    drawHour: 20,
    drawMinute: 0,
    drawTimeLabel: '20:00 น.',
    cutoffTotalMin: 20 * 60 + 5,
    defaultAlertTime: '18:30',
    defaultDaysAheadPost: 1,
    fullDigitsLabel: 'ดัชนีปิด (ท้าย 6 หลัก)',
    fullDigitsLength: 6,
    fourDigitsLabel: '4 ตัวบนดัชนี',
    hasAnimals: false,
    accentColor: 'amber',
    pageDefaultName: 'เพจแนวทางหวยหุ้นอียิปต์ AI มหาเฮง',
    hashtags: '#หวยหุ้นอียิปต์ #หุ้นอียิปต์ #EGX30 #แนวทางอียิปต์ #หวยหุ้น #สถิติหวยหุ้น',
  },
  stock_russia: {
    id: 'stock_russia',
    category: 'stock',
    stockSymbol: 'IMOEX',
    stockSession: 'daily',
    name: 'หวยหุ้นรัสเซีย (MOEX Russia)',
    shortName: 'รัสเซีย',
    flag: '🇷🇺',
    drawDays: [1, 2, 3, 4, 5],
    drawScheduleLabel: 'จันทร์–ศุกร์ (ปิดรอบหลักมอสโก ~22:45 น.)',
    drawHour: 22,
    drawMinute: 45,
    drawTimeLabel: '22:45 น.',
    cutoffTotalMin: 22 * 60 + 50,
    defaultAlertTime: '21:45',
    defaultDaysAheadPost: 1,
    fullDigitsLabel: 'ดัชนี IMOEX (ท้าย 6 หลัก)',
    fullDigitsLength: 6,
    fourDigitsLabel: '4 ตัวบนดัชนี',
    hasAnimals: false,
    accentColor: 'violet',
    pageDefaultName: 'เพจแนวทางหวยหุ้นรัสเซีย AI มหาเฮง',
    hashtags: '#หวยหุ้นรัสเซีย #หุ้นรัสเซีย #IMOEX #แนวทางรัสเซีย #หวยหุ้น #สถิติหวยหุ้น',
  },
  stock_germany: {
    id: 'stock_germany',
    category: 'stock',
    stockSymbol: '^GDAXI',
    stockSession: 'daily',
    name: 'หวยหุ้นเยอรมัน (DAX)',
    shortName: 'เยอรมัน',
    flag: '🇩🇪',
    drawDays: [1, 2, 3, 4, 5],
    drawScheduleLabel: 'จันทร์–ศุกร์ (ปิดตลาดแฟรงก์เฟิร์ต ~23:00 น.)',
    drawHour: 23,
    drawMinute: 0,
    drawTimeLabel: '23:00 น.',
    cutoffTotalMin: 23 * 60 + 5,
    defaultAlertTime: '18:30',
    defaultDaysAheadPost: 1,
    fullDigitsLabel: 'ดัชนี DAX (ท้าย 6 หลัก)',
    fullDigitsLength: 6,
    fourDigitsLabel: '4 ตัวบนดัชนี',
    hasAnimals: false,
    accentColor: 'emerald',
    pageDefaultName: 'เพจแนวทางหวยหุ้นเยอรมัน AI มหาเฮง',
    hashtags: '#หวยหุ้นเยอรมัน #หุ้นเยอรมัน #DAX #แนวทางเยอรมัน #หวยหุ้น #สถิติหวยหุ้น',
  },
  stock_uk: {
    id: 'stock_uk',
    category: 'stock',
    stockSymbol: '^FTSE',
    stockSession: 'daily',
    name: 'หวยหุ้นอังกฤษ (FTSE 100)',
    shortName: 'อังกฤษ',
    flag: '🇬🇧',
    drawDays: [1, 2, 3, 4, 5],
    drawScheduleLabel: 'จันทร์–ศุกร์ (ปิดตลาดลอนดอน ~23:00/23:30 น.)',
    drawHour: 23,
    drawMinute: 0,
    drawTimeLabel: '23:00 น.',
    cutoffTotalMin: 23 * 60 + 5,
    defaultAlertTime: '18:30',
    defaultDaysAheadPost: 1,
    fullDigitsLabel: 'ดัชนี FTSE (ท้าย 6 หลัก)',
    fullDigitsLength: 6,
    fourDigitsLabel: '4 ตัวบนดัชนี',
    hasAnimals: false,
    accentColor: 'blue',
    pageDefaultName: 'เพจแนวทางหวยหุ้นอังกฤษ AI มหาเฮง',
    hashtags: '#หวยหุ้นอังกฤษ #หุ้นอังกฤษ #FTSE100 #แนวทางอังกฤษ #หวยหุ้น #สถิติหวยหุ้น',
  },
  stock_dowjones: {
    id: 'stock_dowjones',
    category: 'stock',
    stockSymbol: '^DJI',
    stockSession: 'daily',
    name: 'หวยหุ้นดาวโจนส์ (Dow Jones)',
    shortName: 'ดาวโจนส์',
    flag: '🇺🇸',
    drawDays: [1, 2, 3, 4, 5],
    drawScheduleLabel: 'จันทร์–ศุกร์ (ปิดตลาดสหรัฐ ~03:00–04:00 น. ตามเวลาไทย)',
    drawHour: 4,
    drawMinute: 0,
    drawTimeLabel: '04:00 น.',
    cutoffTotalMin: 4 * 60 + 5,
    defaultAlertTime: '18:30',
    defaultDaysAheadPost: 1,
    fullDigitsLabel: 'ดัชนี DJI (ท้าย 6 หลัก)',
    fullDigitsLength: 6,
    fourDigitsLabel: '4 ตัวบนดัชนี',
    hasAnimals: false,
    accentColor: 'violet',
    pageDefaultName: 'เพจแนวทางหวยหุ้นดาวโจนส์ AI มหาเฮง',
    hashtags: '#หวยหุ้นดาวโจนส์ #หุ้นดาวโจนส์ #DowJones #แนวทางดาวโจนส์ #หวยหุ้น #สถิติหวยหุ้น',
  },
};

export const MAIN_LOTTERY_TYPES: MainLotteryType[] = ['lao', 'hanoi', 'malay', 'thai', 'baac', 'gsb'];

export const STOCK_LOTTERY_TYPES: StockLotteryType[] = [
  'stock_nikkei_m',
  'stock_china_m',
  'stock_hangseng_m',
  'stock_taiwan',
  'stock_nikkei_a',
  'stock_korea',
  'stock_china_a',
  'stock_hangseng_a',
  'stock_singapore',
  'stock_thai',
  'stock_india',
  'stock_egypt',
  'stock_russia',
  'stock_germany',
  'stock_uk',
  'stock_dowjones',
];

export const ALL_LOTTERY_TYPES: LotteryType[] = [...MAIN_LOTTERY_TYPES, ...STOCK_LOTTERY_TYPES];

export function isStockLottery(type: LotteryType): type is StockLotteryType {
  return LOTTERY_CONFIGS[type]?.category === 'stock';
}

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
