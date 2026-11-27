import type { LaoLotteryDraw } from './laoLotteryHistory';

const THAI_MONTHS = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม',
];

const DAY_META: Record<number, { en: LaoLotteryDraw['dayOfWeek']; th: string; shortTh: string }> = {
  0: { en: 'Sunday', th: 'วันอาทิตย์', shortTh: 'อาทิตย์' },
  1: { en: 'Monday', th: 'วันจันทร์', shortTh: 'จันทร์' },
  2: { en: 'Tuesday', th: 'วันอังคาร', shortTh: 'อังคาร' },
  3: { en: 'Wednesday', th: 'วันพุธ', shortTh: 'พุธ' },
  4: { en: 'Thursday', th: 'วันพฤหัสบดี', shortTh: 'พฤหัสบดี' },
  5: { en: 'Friday', th: 'วันศุกร์', shortTh: 'ศุกร์' },
  6: { en: 'Saturday', th: 'วันเสาร์', shortTh: 'เสาร์' },
};

// Baseline real draws for BAAC Savings Lottery (สลากออมทรัพย์ ธ.ก.ส.) 10:30 น. (35 consecutive monthly draws: 2024-01-17 .. 2026-11-16)
// Format: [YYYY-MM-DD, 7-digit Prize 1] -> Top 3 = slice(-3), Top 2 = slice(-2), Bottom 2 = slice(2, 4)
const BAAC_TUPLES: Array<[string, string]> = [
  ['2026-11-16', '6034966'],
  ['2026-10-16', '9221612'],
  ['2026-09-16', '1957762'],
  ['2026-08-16', '2098087'],
  ['2026-07-16', '7168233'],
  ['2026-06-16', '1452574'],
  ['2026-05-16', '6505322'],
  ['2026-04-16', '2785159'],
  ['2026-03-16', '7599628'],
  ['2026-02-16', '4100973'],
  ['2026-01-17', '5389559'],
  ['2025-12-16', '3626923'],
  ['2025-11-16', '8339520'],
  ['2025-10-16', '5430353'],
  ['2025-09-16', '8247090'],
  ['2025-08-16', '5238101'],
  ['2025-07-16', '4212141'],
  ['2025-06-16', '4743958'],
  ['2025-05-16', '1623183'],
  ['2025-04-16', '3138675'],
  ['2025-03-16', '6091621'],
  ['2025-02-16', '7997807'],
  ['2025-01-17', '7005233'],
  ['2024-12-16', '0602349'],
  ['2024-11-16', '8713875'],
  ['2024-10-16', '2062002'],
  ['2024-09-16', '4853401'],
  ['2024-08-16', '2566295'],
  ['2024-07-16', '9006921'],
  ['2024-06-16', '7394953'],
  ['2024-05-16', '1205989'],
  ['2024-04-16', '3918303'],
  ['2024-03-16', '7579356'],
  ['2024-02-16', '4568249'],
  ['2024-01-17', '0990750'],
];

export const BAAC_HISTORICAL_DRAWS: LaoLotteryDraw[] = BAAC_TUPLES.map(([drawDate, prize1]) => {
  const [y, m, d] = drawDate.split('-').map((n) => parseInt(n, 10));
  const dt = new Date(Date.UTC(y, m - 1, d));
  const meta = DAY_META[dt.getUTCDay()] || DAY_META[0];
  return {
    id: `baac-${drawDate}`,
    drawDate,
    drawDateThai: `${meta.shortTh} ${d} ${THAI_MONTHS[m - 1]} ${y + 543}`,
    dayOfWeek: meta.en,
    dayOfWeekThai: meta.th,
    sixDigits: prize1.slice(-6),
    fourDigits: prize1.slice(-4),
    threeDigitsTop: prize1.slice(-3),
    twoDigitsTop: prize1.slice(-2),
    twoDigitsBottom: prize1.slice(2, 4),
  };
});
