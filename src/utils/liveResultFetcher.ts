import { LaoLotteryDraw, LAO_ANIMALS } from '../data/laoLotteryHistory';
import { LotteryType, DayOfWeekEnglish } from './lotteryTypes';

const THAI_MONTHS = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม',
];

const SHORT_THAI_MONTHS: Record<string, number> = {
  'ม.ค.': 1,
  'ก.พ.': 2,
  'มี.ค.': 3,
  'เม.ย.': 4,
  'พ.ค.': 5,
  'มิ.ย.': 6,
  'ก.ค.': 7,
  'ส.ค.': 8,
  'ก.ย.': 9,
  'ต.ค.': 10,
  'พ.ย.': 11,
  'ธ.ค.': 12,
};

const WEEKDAY_META: Record<number, { en: DayOfWeekEnglish; th: string; shortTh: string }> = {
  0: { en: 'Sunday', th: 'วันอาทิตย์', shortTh: 'อาทิตย์' },
  1: { en: 'Monday', th: 'วันจันทร์', shortTh: 'จันทร์' },
  2: { en: 'Tuesday', th: 'วันอังคาร', shortTh: 'อังคาร' },
  3: { en: 'Wednesday', th: 'วันพุธ', shortTh: 'พุธ' },
  4: { en: 'Thursday', th: 'วันพฤหัสบดี', shortTh: 'พฤหัสบดี' },
  5: { en: 'Friday', th: 'วันศุกร์', shortTh: 'ศุกร์' },
  6: { en: 'Saturday', th: 'วันเสาร์', shortTh: 'เสาร์' },
};

export interface LiveFetchOutcome {
  lotteryType: LotteryType;
  sourceName: string;
  fetchedDraws: LaoLotteryDraw[];
  ok: boolean;
  error?: string;
}

function getBangkokTodayIso(): string {
  const bkk = new Date(Date.now() + 7 * 60 * 60 * 1000);
  return bkk.toISOString().slice(0, 10);
}

function resolveDateMeta(drawDate: string): {
  drawDateThai: string;
  dayOfWeek: DayOfWeekEnglish;
  dayOfWeekThai: string;
} {
  const [y, m, d] = drawDate.split('-').map((n) => parseInt(n, 10));
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  const meta = WEEKDAY_META[dt.getUTCDay()] || WEEKDAY_META[3];
  return {
    drawDateThai: `${meta.shortTh} ${d} ${THAI_MONTHS[(m || 1) - 1] || 'มกราคม'} ${y + 543}`,
    dayOfWeek: meta.en,
    dayOfWeekThai: meta.th,
  };
}

function lookupAnimalName(twoDigitsTop: string): string | undefined {
  for (const [, a] of Object.entries(LAO_ANIMALS)) {
    if (a.numbers.includes(twoDigitsTop)) {
      return a.name;
    }
  }
  return undefined;
}

async function fetchTextWithTimeout(
  url: string,
  timeoutMs: number = 7000,
  extraHeaders: Record<string, string> = {}
): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'th-TH,th;q=0.9,en;q=0.8',
        ...extraHeaders,
      },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

function getRecentBangkokIsoDates(daysBack: number): string[] {
  const out: string[] = [];
  const baseMs = Date.now() + 7 * 60 * 60 * 1000;
  for (let i = 0; i < daysBack; i++) {
    out.push(new Date(baseMs - i * 86400000).toISOString().slice(0, 10));
  }
  return out;
}

export async function fetchLiveLaoResults(): Promise<LiveFetchOutcome> {
  const sourceName = 'Sanook ตรวจหวยลาว';
  const todayIso = getBangkokTodayIso();
  try {
    const tagUrl = 'https://www.sanook.com/news/tag/%E0%B8%AB%E0%B8%A7%E0%B8%A2%E0%B8%A5%E0%B8%B2%E0%B8%A7/';
    const tagHtml = await fetchTextWithTimeout(tagUrl, 4500);
    const links = Array.from(
      new Set(
        Array.from(tagHtml.matchAll(/href="(https:\/\/www\.sanook\.com\/news\/\d+\/?)"/g)).map((m) => m[1])
      )
    ).slice(0, 8);

    const parsedByDate = new Map<string, LaoLotteryDraw>();

    const htmlPages = await Promise.all(
      links.map((url) => fetchTextWithTimeout(url, 4500).catch(() => null))
    );

    for (const html of htmlPages) {
      if (!html) continue;
      const txt = html
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ');

      // Strict non-bridging pattern so a pending "xx" block cannot accidentally capture the next historical block
      const re =
        /ผลหวยลาว(?:วันนี้|งวด)?\s*(\d{1,2})\/(\d{1,2})\/(\d{2,4})\s*(?:ออกอะไรบ้าง)?\s*เลข\s*6\s*ตัว\s*[:：]?\s*(\d{6})/g;
      let m: RegExpExecArray | null;
      while ((m = re.exec(txt)) !== null) {
        const dd = m[1].padStart(2, '0');
        const mm = m[2].padStart(2, '0');
        let y = parseInt(m[3], 10);
        if (y < 100) y = 2500 + y - 543;
        else if (y > 2400) y -= 543;
        const iso = `${y}-${mm}-${dd}`;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || iso > todayIso) continue;

        const sixDigits = m[4];
        if (!/^\d{6}$/.test(sixDigits) || parsedByDate.has(iso)) continue;

        const meta = resolveDateMeta(iso);
        const fourDigits = sixDigits.slice(-4);
        const threeDigitsTop = sixDigits.slice(-3);
        const twoDigitsTop = sixDigits.slice(-2);
        const twoDigitsBottom = sixDigits.slice(2, 4);
        const animalName = lookupAnimalName(twoDigitsTop);

        parsedByDate.set(iso, {
          id: `lao-${iso}`,
          drawDate: iso,
          drawDateThai: meta.drawDateThai,
          dayOfWeek: meta.dayOfWeek,
          dayOfWeekThai: meta.dayOfWeekThai,
          sixDigits,
          fourDigits,
          threeDigitsTop,
          twoDigitsTop,
          twoDigitsBottom,
          animalName,
          animalNumber: twoDigitsTop,
        });
      }
    }

    const fetchedDraws = Array.from(parsedByDate.values()).sort((a, b) =>
      b.drawDate.localeCompare(a.drawDate)
    );
    return { lotteryType: 'lao', sourceName, fetchedDraws, ok: fetchedDraws.length > 0 };
  } catch (err: any) {
    return {
      lotteryType: 'lao',
      sourceName,
      fetchedDraws: [],
      ok: false,
      error: err?.message || 'ไม่สามารถเชื่อมต่อแหล่งผลหวยลาวได้',
    };
  }
}

export async function fetchLiveHanoiResults(): Promise<LiveFetchOutcome> {
  const sourceName = 'XSKT เวียดนาม/ฮานอยปกติ (Official XSMB)';
  const todayIso = getBangkokTodayIso();
  try {
    const parsedByDate = new Map<string, LaoLotteryDraw>();
    try {
      const rss = await fetchTextWithTimeout('https://xskt.com.vn/rss-feed/mien-bac-xsmb.rss', 4500);
      const itemRe = /<item>([\s\S]*?)<\/item>/g;
      let im: RegExpExecArray | null;

      while ((im = itemRe.exec(rss)) !== null) {
        const block = im[1];
        const linkM = block.match(/ngay-(\d{2})-(\d{2})-(\d{4})/);
        const descM = block.match(/<description>([\s\S]*?)<\/description>/);
        if (!linkM || !descM) continue;

        const iso = `${linkM[3]}-${linkM[2]}-${linkM[1]}`;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || iso > todayIso || parsedByDate.has(iso)) continue;

        const desc = descM[1].replace(/\s+/g, ' ');
        const numM = desc.match(/ĐB:\s*(\d{5})\s*1:\s*(\d{5})/);
        if (!numM) continue;

        const fiveDigits = numM[1];
        const prize1 = numM[2];
        const meta = resolveDateMeta(iso);

        parsedByDate.set(iso, {
          id: `hanoi-${iso}`,
          drawDate: iso,
          drawDateThai: meta.drawDateThai,
          dayOfWeek: meta.dayOfWeek,
          dayOfWeekThai: meta.dayOfWeekThai,
          sixDigits: fiveDigits,
          fourDigits: fiveDigits.slice(-4),
          threeDigitsTop: fiveDigits.slice(-3),
          twoDigitsTop: fiveDigits.slice(-2),
          twoDigitsBottom: prize1.slice(-2),
        });
      }
    } catch {
      // Fall back to official XSMB HTML page if RSS feed fails
    }

    if (parsedByDate.size < 8) {
      const html = await fetchTextWithTimeout('https://xskt.com.vn/xsmb', 4500).catch(() => '');
      if (html) {
        const blocks = html.split(/<table class="result"/i).slice(1);
        for (const b of blocks) {
          const dm = b.match(/ngay\s+(\d{2})-(\d{2})-(\d{4})/i) || b.match(/thu-do\/(\d{2})-(\d{2})-(\d{4})/i);
          const dbm = b.match(/Giải ĐB[\s\S]{0,80}?<em>(\d{5})<\/em>/i);
          const g1m = b.match(/Giải nhất[\s\S]{0,80}?<p>(\d{5})<\/p>/i);
          if (!dm || !dbm || !g1m) continue;
          const iso = `${dm[3]}-${dm[2]}-${dm[1]}`;
          if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || iso > todayIso || parsedByDate.has(iso)) continue;
          const fiveDigits = dbm[1];
          const prize1 = g1m[1];
          const meta = resolveDateMeta(iso);
          parsedByDate.set(iso, {
            id: `hanoi-${iso}`,
            drawDate: iso,
            drawDateThai: meta.drawDateThai,
            dayOfWeek: meta.dayOfWeek,
            dayOfWeekThai: meta.dayOfWeekThai,
            sixDigits: fiveDigits,
            fourDigits: fiveDigits.slice(-4),
            threeDigitsTop: fiveDigits.slice(-3),
            twoDigitsTop: fiveDigits.slice(-2),
            twoDigitsBottom: prize1.slice(-2),
          });
        }
      }
    }

    // Backfill up to 3 missing dates within the last 8 days via XSKT date-specific archive pages
    const recent8 = getRecentBangkokIsoDates(8);
    const missingDates = recent8.filter((iso) => !parsedByDate.has(iso)).slice(0, 3);
    if (missingDates.length > 0) {
      const dayPages = await Promise.all(
        missingDates.map((iso) => {
          const [y, m, d] = iso.split('-');
          return fetchTextWithTimeout(`https://xskt.com.vn/xsmb/ngay-${d}-${m}-${y}`, 4000)
            .then((html) => ({ iso, html }))
            .catch(() => null);
        })
      );
      for (const item of dayPages) {
        if (!item?.html || parsedByDate.has(item.iso)) continue;
        const dbm = item.html.match(/Giải ĐB[\s\S]{0,80}?<em>(\d{5})<\/em>/i);
        const g1m = item.html.match(/Giải nhất[\s\S]{0,80}?<p>(\d{5})<\/p>/i);
        if (!dbm || !g1m) continue;
        const fiveDigits = dbm[1];
        const prize1 = g1m[1];
        const meta = resolveDateMeta(item.iso);
        parsedByDate.set(item.iso, {
          id: `hanoi-${item.iso}`,
          drawDate: item.iso,
          drawDateThai: meta.drawDateThai,
          dayOfWeek: meta.dayOfWeek,
          dayOfWeekThai: meta.dayOfWeekThai,
          sixDigits: fiveDigits,
          fourDigits: fiveDigits.slice(-4),
          threeDigitsTop: fiveDigits.slice(-3),
          twoDigitsTop: fiveDigits.slice(-2),
          twoDigitsBottom: prize1.slice(-2),
        });
      }
    }

    const fetchedDraws = Array.from(parsedByDate.values()).sort((a, b) =>
      b.drawDate.localeCompare(a.drawDate)
    );
    return { lotteryType: 'hanoi', sourceName, fetchedDraws, ok: fetchedDraws.length > 0 };
  } catch (err: any) {
    return {
      lotteryType: 'hanoi',
      sourceName,
      fetchedDraws: [],
      ok: false,
      error: err?.message || 'ไม่สามารถเชื่อมต่อแหล่งผลหวยเวียดนาม/ฮานอยได้',
    };
  }
}

function parseMagnumDrawsFromText(txt: string, todayIso: string, parsedByDate: Map<string, LaoLotteryDraw>) {
  const magnumPatterns = [
    /Magnum 4D\s+(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s+(\d{2})-(\d{2})-(\d{4})[\s\S]{0,180}?1st Prize\s+(\d{4})\s+2nd Prize\s+(\d{4})/gi,
    /Magnum 4D\s+(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s+(\d{2})-(\d{2})-(\d{4})\s+\d+\/\d+\s+(\d{4})\s+(\d{4})\s+\d{4}/gi,
  ];
  for (const re of magnumPatterns) {
    let m: RegExpExecArray | null;
    while ((m = re.exec(txt)) !== null) {
      const iso = `${m[3]}-${m[2]}-${m[1]}`;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || iso > todayIso || parsedByDate.has(iso)) continue;
      const prize1 = m[4];
      const prize2 = m[5];
      const meta = resolveDateMeta(iso);
      parsedByDate.set(iso, {
        id: `malay-${iso}`,
        drawDate: iso,
        drawDateThai: meta.drawDateThai,
        dayOfWeek: meta.dayOfWeek,
        dayOfWeekThai: meta.dayOfWeekThai,
        sixDigits: prize1,
        fourDigits: prize1,
        threeDigitsTop: prize1.slice(-3),
        twoDigitsTop: prize1.slice(-2),
        twoDigitsBottom: prize2.slice(-2),
      });
    }
  }
}

export async function fetchLiveMalayResults(): Promise<LiveFetchOutcome> {
  const sourceName = '4D88 Magnum 4D Live';
  const todayIso = getBangkokTodayIso();
  try {
    const html = await fetchTextWithTimeout('https://www.4d88.com/', 4500);
    const cleanHtml = (raw: string) =>
      raw
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/&nbsp;/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ');

    const parsedByDate = new Map<string, LaoLotteryDraw>();
    parseMagnumDrawsFromText(cleanHtml(html), todayIso, parsedByDate);

    // Recover up to 3 recent Wed/Sat/Sun draws via app.4d88.asia history endpoint so missed draws never create gaps
    const recentMalayDates = getRecentBangkokIsoDates(10)
      .filter((iso) => {
        const dow = new Date(`${iso}T00:00:00Z`).getUTCDay();
        return (dow === 0 || dow === 3 || dow === 6) && !parsedByDate.has(iso);
      })
      .slice(0, 3);

    if (recentMalayDates.length > 0) {
      const histPages = await Promise.all(
        recentMalayDates.map((iso) =>
          fetchTextWithTimeout(`https://app.4d88.asia/history/date?d=${iso}&mode=web`, 4000).catch(() => '')
        )
      );
      for (const hPage of histPages) {
        if (!hPage) continue;
        parseMagnumDrawsFromText(cleanHtml(hPage), todayIso, parsedByDate);
      }
    }

    const fetchedDraws = Array.from(parsedByDate.values()).sort((a, b) =>
      b.drawDate.localeCompare(a.drawDate)
    );
    if (fetchedDraws.length === 0) {
      return { lotteryType: 'malay', sourceName, fetchedDraws: [], ok: false, error: 'ผล Magnum 4D ยังไม่ออกหรือกำลังรออัปเดต' };
    }

    return { lotteryType: 'malay', sourceName, fetchedDraws, ok: true };
  } catch (err: any) {
    return {
      lotteryType: 'malay',
      sourceName,
      fetchedDraws: [],
      ok: false,
      error: err?.message || 'ไม่สามารถเชื่อมต่อแหล่งผลหวยมาเลย์ได้',
    };
  }
}

export async function fetchLiveThaiResults(): Promise<LiveFetchOutcome> {
  const sourceName = 'Sanook ตรวจสลากกินแบ่งรัฐบาล';
  const todayIso = getBangkokTodayIso();
  try {
    const archiveHtml = await fetchTextWithTimeout('https://news.sanook.com/lotto/archive/', 4500);
    const checkUrls = Array.from(
      new Set(
        Array.from(archiveHtml.matchAll(/https:\/\/news\.sanook\.com\/lotto\/check\/(\d{8})\//g)).map((m) => m[0])
      )
    ).slice(0, 3);

    const htmlPages = await Promise.all(
      checkUrls.map((url) => fetchTextWithTimeout(url, 4500).catch(() => null))
    );

    const parsedByDate = new Map<string, LaoLotteryDraw>();
    for (let i = 0; i < checkUrls.length; i++) {
      const html = htmlPages[i];
      if (!html) continue;
      const dm = checkUrls[i].match(/\/check\/(\d{2})(\d{2})(\d{4})\//);
      if (!dm) continue;
      const adYear = parseInt(dm[3], 10) > 2400 ? parseInt(dm[3], 10) - 543 : parseInt(dm[3], 10);
      const iso = `${adYear}-${dm[2]}-${dm[1]}`;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || iso > todayIso || parsedByDate.has(iso)) continue;

      const clean = html
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ');

      const p1 = clean.match(/รางวัลที่\s*1\s*(?:รางวัลละ\s*[0-9,]+\s*บาท)?\s*(\d{6})/);
      const b2 = clean.match(/เลขท้าย\s*2\s*ตัว\s*(?:1\s*รางวัลๆละ\s*[0-9,]+\s*บาท)?\s*(\d{2})/);
      if (!p1 || !b2) continue;

      const sixDigits = p1[1];
      const twoDigitsBottom = b2[1];
      const meta = resolveDateMeta(iso);

      parsedByDate.set(iso, {
        id: `thai-${iso}`,
        drawDate: iso,
        drawDateThai: meta.drawDateThai,
        dayOfWeek: meta.dayOfWeek,
        dayOfWeekThai: meta.dayOfWeekThai,
        sixDigits,
        fourDigits: sixDigits.slice(-4),
        threeDigitsTop: sixDigits.slice(-3),
        twoDigitsTop: sixDigits.slice(-2),
        twoDigitsBottom,
      });
    }

    const fetchedDraws = Array.from(parsedByDate.values()).sort((a, b) =>
      b.drawDate.localeCompare(a.drawDate)
    );
    return {
      lotteryType: 'thai',
      sourceName,
      fetchedDraws,
      ok: fetchedDraws.length > 0,
      error: fetchedDraws.length === 0 ? 'ยังไม่มีผลหวยไทยงวดใหม่จาก Sanook' : undefined,
    };
  } catch (err: any) {
    return {
      lotteryType: 'thai',
      sourceName,
      fetchedDraws: [],
      ok: false,
      error: err?.message || 'ไม่สามารถเชื่อมต่อแหล่งผลหวยไทยได้',
    };
  }
}

export async function fetchLiveBaacResults(): Promise<LiveFetchOutcome> {
  const sourceName = 'BAAC ธ.ก.ส. Official';
  const todayIso = getBangkokTodayIso();
  try {
    const html = await fetchTextWithTimeout('https://www.baac.or.th/salak/content-lotto.php', 6000);
    const normalized = html.replace(/\\"/g, '"');

    let prize1 = '';
    let iso = '';

    const prizeMatch = normalized.match(/"prizeSummary"\s*:\s*(\[[^\]]*\])/);
    const dateOptMatch = normalized.match(/"drawDateOptions"\s*:\s*(\[[^\]]*\])/);
    if (prizeMatch) {
      try {
        const prizeSummary = JSON.parse(prizeMatch[1]) as Array<{ id?: string; number?: string; label?: string }>;
        const prize1Item = prizeSummary.find((p) => p.id === '1' || (p.label && p.label.includes('รางวัลที่ 1')));
        prize1 = (prize1Item?.number || '').replace(/\D/g, '');
      } catch {
        // fallback regex below
      }
    }
    if (dateOptMatch) {
      try {
        const drawDateOptions = JSON.parse(dateOptMatch[1]) as Array<{ label?: string; value?: string }>;
        const latestOpt = drawDateOptions.find((o) => o.value && /^\d{4}-\d{2}-\d{2}$/.test(o.value));
        iso = latestOpt?.value || '';
      } catch {
        // fallback regex below
      }
    }

    if (!prize1) {
      const m1 = normalized.match(/"prizeSummary"[\s\S]{0,200}?"id":"1","number":"(\d{7})"/);
      if (m1) prize1 = m1[1];
    }
    if (!iso) {
      const m2 = normalized.match(/"drawDateOptions"[\s\S]{0,160}?"value":"(\d{4}-\d{2}-\d{2})"/);
      if (m2) iso = m2[1];
    }

    if (!iso || iso > todayIso || prize1.length !== 7) {
      return {
        lotteryType: 'baac',
        sourceName,
        fetchedDraws: [],
        ok: false,
        error: 'ผลรางวัลสลาก ธ.ก.ส. ล่าสุดยังไม่ครบถ้วน',
      };
    }

    const meta = resolveDateMeta(iso);
    const draw: LaoLotteryDraw = {
      id: `baac-${iso}`,
      drawDate: iso,
      drawDateThai: meta.drawDateThai,
      dayOfWeek: meta.dayOfWeek,
      dayOfWeekThai: meta.dayOfWeekThai,
      sixDigits: prize1.slice(-6),
      fourDigits: prize1.slice(-4),
      threeDigitsTop: prize1.slice(-3),
      twoDigitsTop: prize1.slice(-2),
      twoDigitsBottom: prize1.slice(2, 4),
    };

    return { lotteryType: 'baac', sourceName, fetchedDraws: [draw], ok: true };
  } catch (err: any) {
    return {
      lotteryType: 'baac',
      sourceName,
      fetchedDraws: [],
      ok: false,
      error: err?.message || 'ไม่สามารถเชื่อมต่อเว็บไซต์ ธ.ก.ส. ได้',
    };
  }
}

export async function fetchLiveGsbResults(): Promise<LiveFetchOutcome> {
  const sourceName = 'กรุงเทพธุรกิจ / ผลสลากออมสินพิเศษ';
  const todayIso = getBangkokTodayIso();
  try {
    const tagUrl = 'https://www.bangkokbiznews.com/tags/%E0%B8%AB%E0%B8%A7%E0%B8%A2%E0%B8%AD%E0%B8%AD%E0%B8%A1%E0%B8%AA%E0%B8%B4%E0%B8%99';
    const tagHtml = await fetchTextWithTimeout(tagUrl, 4500, { Referer: 'https://www.google.com/' }).catch(() => '');
    const nextM = tagHtml.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
    if (!nextM) {
      return {
        lotteryType: 'gsb',
        sourceName,
        fetchedDraws: [],
        ok: false,
        error: 'แหล่งข้อมูลผลสลากออมสินพิเศษติดการป้องกันชั่วคราว (จะอัปเดตอัตโนมัติในรอบถัดไป)',
      };
    }

    const tagData = JSON.parse(nextM[1]);
    const articles: Array<{ title?: string; link?: string; published_at?: string }> =
      tagData?.props?.pageProps?.articles || [];

    // Strict filter: only "สลากออมสินพิเศษ" / morning 10:30 GSB draw — strictly exclude afternoon / round-2 / Thai gov lottery articles
    const afternoonOrOtherRegex = /(รอบสอง|รอบบ่าย|ภาคบ่าย|ช่วงบ่าย|14[.:]00|สลากกินแบ่งรัฐบาล|หวยรัฐบาล|ลอตเตอรี่รัฐบาล)/i;
    const candidateUrls = articles
      .filter((a) => {
        if (!a.link) return false;
        const title = a.title || '';
        return /(ออมสิน|สลากออมสินพิเศษ)/.test(title) && !afternoonOrOtherRegex.test(title);
      })
      .slice(0, 4)
      .map((a) => (a.link!.startsWith('http') ? a.link! : `https://www.bangkokbiznews.com${a.link}`));

    const pages = await Promise.all(
      candidateUrls.map((u) => fetchTextWithTimeout(u, 4500).catch(() => null))
    );

    const parsedByDate = new Map<string, LaoLotteryDraw>();
    for (const html of pages) {
      if (!html) continue;
      const artM = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
      const artJson = artM ? JSON.parse(artM[1])?.props?.pageProps?.article : null;
      const title = String(artJson?.title || '');
      if (afternoonOrOtherRegex.test(title)) continue;

      const rawBody = String(artJson?.detail || html)
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/gi, ' ')
        .replace(/\s+/g, ' ');

      // Require explicit "สลากออมสินพิเศษ" marker in title or cleaned article body
      if (!/สลากออมสินพิเศษ/.test(title) && !/สลากออมสินพิเศษ/.test(rawBody)) {
        continue;
      }

      // Anchor inside "ผลสลากออมสินพิเศษ" / "สลากออมสินพิเศษ" section so afternoon draws never bleed in
      const specialIdx = rawBody.search(/ผลสลากออมสินพิเศษ|สลากออมสินพิเศษ/);
      const sectionBody = specialIdx >= 0 ? rawBody.slice(specialIdx) : rawBody;

      // Support both contiguous 7-digit ("6476250") and space-grouped 7-digit ("6 476 250")
      const r1 = sectionBody.match(/อันดับที่\s*1[\s\S]{0,180}?(?<!\d)(\d(?:\s?\d){6})(?!\d)/);
      const r2 = sectionBody.match(/อันดับที่\s*2[\s\S]{0,180}?(?<!\d)(\d(?:\s?\d){6})(?!\d)/);
      if (!r1 || !r2) continue;

      const rank1 = r1[1].replace(/\s+/g, '');
      const rank2 = r2[1].replace(/\s+/g, '');
      if (!/^\d{7}$/.test(rank1) || !/^\d{7}$/.test(rank2)) continue;

      let iso = '';
      const slashM = title.match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
      const thMonthM = title.match(/(\d{1,2})\s+(ม\.ค\.|ก\.พ\.|มี\.ค\.|เม\.ย\.|พ\.ค\.|มิ\.ย\.|ก\.ค\.|ส\.ค\.|ก\.ย\.|ต\.ค\.|พ\.ย\.|ธ\.ค\.)\s*(\d{2,4})/);
      if (slashM) {
        const dd = slashM[1].padStart(2, '0');
        const mm = slashM[2].padStart(2, '0');
        let y = parseInt(slashM[3], 10);
        if (y < 100) y = 2500 + y - 543;
        else if (y > 2400) y -= 543;
        iso = `${y}-${mm}-${dd}`;
      } else if (thMonthM && SHORT_THAI_MONTHS[thMonthM[2]]) {
        const dd = thMonthM[1].padStart(2, '0');
        const mm = String(SHORT_THAI_MONTHS[thMonthM[2]]).padStart(2, '0');
        let y = parseInt(thMonthM[3], 10);
        if (y < 100) y = 2500 + y - 543;
        else if (y > 2400) y -= 543;
        iso = `${y}-${mm}-${dd}`;
      } else if (artJson?.published_at) {
        iso = String(artJson.published_at).slice(0, 10);
      }

      if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || iso > todayIso || parsedByDate.has(iso)) continue;

      const meta = resolveDateMeta(iso);
      parsedByDate.set(iso, {
        id: `gsb-${iso}`,
        drawDate: iso,
        drawDateThai: meta.drawDateThai,
        dayOfWeek: meta.dayOfWeek,
        dayOfWeekThai: meta.dayOfWeekThai,
        sixDigits: rank1.slice(-6),
        fourDigits: rank1.slice(-4),
        threeDigitsTop: rank1.slice(-3),
        twoDigitsTop: rank1.slice(-2),
        twoDigitsBottom: rank2.slice(-2),
      });
    }

    const fetchedDraws = Array.from(parsedByDate.values()).sort((a, b) =>
      b.drawDate.localeCompare(a.drawDate)
    );
    return {
      lotteryType: 'gsb',
      sourceName,
      fetchedDraws,
      ok: fetchedDraws.length > 0,
      error: fetchedDraws.length === 0 ? 'ผลสลากออมสินพิเศษงวดใหม่ยังไม่ออกหรือกำลังรออัปเดต (ประกาศผลครบ 11:10 น.)' : undefined,
    };
  } catch (err: any) {
    return {
      lotteryType: 'gsb',
      sourceName,
      fetchedDraws: [],
      ok: false,
      error: err?.message || 'ไม่สามารถเชื่อมต่อแหล่งผลสลากออมสินพิเศษได้',
    };
  }
}

export async function fetchLiveResultsByType(type: LotteryType): Promise<LiveFetchOutcome> {
  if (type === 'hanoi') return fetchLiveHanoiResults();
  if (type === 'malay') return fetchLiveMalayResults();
  if (type === 'thai') return fetchLiveThaiResults();
  if (type === 'baac') return fetchLiveBaacResults();
  if (type === 'gsb') return fetchLiveGsbResults();
  return fetchLiveLaoResults();
}
