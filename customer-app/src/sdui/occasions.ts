/**
 * Occasion calendar — maps any date to the festival/observance poster that
 * should headline the home carousel that day.
 *
 * The poster art lives in festivalPosters.ts (one design per `id`); this file
 * is just the *when*. Fixed-date occasions resolve exactly; movable ones use an
 * nth-weekday rule (Mother's/Father's/Friendship Day) or a per-year table for
 * lunar festivals (Diwali, Holi, Eid, …). Lunar dates are best-effort and easy
 * to top up year by year — add the year to the `table`.
 *
 * `lead`  = days BEFORE the date the poster starts showing (build-up).
 * `hold`  = days AFTER the date it keeps showing (multi-day festivals).
 */

type Spec =
  | { kind: 'fixed'; m: number; d: number }
  | { kind: 'nth'; m: number; dow: number; n: number }        // nth weekday of month
  | { kind: 'table'; dates: Record<string, string>; fallback: string } // 'MM-DD'
  | { kind: 'weekend' };

export type Occasion = {
  id: string;        // matches a key in FEST_POSTERS
  name: string;
  tag: string;       // small pill text on the injected banner
  title: string;     // banner headline (for a11y / fallback)
  searchQuery?: string;
  spec: Spec;
  lead?: number;
  hold?: number;
};

export const OCCASIONS: Occasion[] = [
  { id: 'new-year', name: "New Year", tag: 'NEW YEAR SALE', title: 'Happy New Year', spec: { kind: 'fixed', m: 1, d: 1 }, lead: 4, hold: 1 },
  { id: 'sankranti', name: 'Makar Sankranti / Pongal', tag: 'PONGAL SPECIAL', title: 'Happy Sankranti', spec: { kind: 'fixed', m: 1, d: 14 }, lead: 3, hold: 1 },
  { id: 'republic-day', name: 'Republic Day', tag: 'REPUBLIC DAY', title: 'Happy Republic Day', spec: { kind: 'fixed', m: 1, d: 26 }, lead: 4 },
  { id: 'valentines', name: "Valentine's Day", tag: "VALENTINE'S WEEK", title: 'Valentine specials', spec: { kind: 'fixed', m: 2, d: 14 }, lead: 6 },
  { id: 'womens-day', name: "Women's Day", tag: "WOMEN'S DAY", title: "Women's Day", spec: { kind: 'fixed', m: 3, d: 8 }, lead: 2 },
  { id: 'holi', name: 'Holi', tag: 'HOLI HAI', title: 'Happy Holi', spec: { kind: 'table', dates: { '2026': '03-04', '2027': '03-22' }, fallback: '03-14' }, lead: 4, hold: 1 },
  { id: 'april-fool', name: "April Fool's Day", tag: 'APRIL FOOL', title: 'No-joke prices', spec: { kind: 'fixed', m: 4, d: 1 } },
  { id: 'baisakhi', name: 'Baisakhi', tag: 'BAISAKHI', title: 'Happy Baisakhi', spec: { kind: 'fixed', m: 4, d: 13 }, lead: 2 },
  { id: 'eid-fitr', name: 'Eid al-Fitr', tag: 'EID MUBARAK', title: 'Eid Mubarak', spec: { kind: 'table', dates: { '2026': '03-20', '2027': '03-10' }, fallback: '04-10' }, lead: 3, hold: 1 },
  { id: 'akshaya-tritiya', name: 'Akshaya Tritiya', tag: 'AKSHAYA TRITIYA', title: 'Shubh Akshaya Tritiya', spec: { kind: 'table', dates: { '2026': '04-19', '2027': '05-08' }, fallback: '04-30' }, lead: 2 },
  { id: 'mothers-day', name: "Mother's Day", tag: "MOTHER'S DAY", title: "Mother's Day", spec: { kind: 'nth', m: 5, dow: 0, n: 2 }, lead: 4 },
  { id: 'fathers-day', name: "Father's Day", tag: "FATHER'S DAY", title: "Father's Day", spec: { kind: 'nth', m: 6, dow: 0, n: 3 }, lead: 4 },
  { id: 'yoga-day', name: 'Yoga Day', tag: 'YOGA DAY', title: 'Healthy & happy', spec: { kind: 'fixed', m: 6, d: 21 }, lead: 2 },
  { id: 'eid-adha', name: 'Eid al-Adha', tag: 'BAKRID', title: 'Eid Mubarak', spec: { kind: 'table', dates: { '2026': '05-27', '2027': '05-17' }, fallback: '06-07' }, lead: 3, hold: 1 },
  { id: 'friendship-day', name: 'Friendship Day', tag: 'FRIENDSHIP DAY', title: 'Dosti + bachat', spec: { kind: 'nth', m: 8, dow: 0, n: 1 }, lead: 3 },
  { id: 'raksha-bandhan', name: 'Raksha Bandhan', tag: 'RAKHI SPECIAL', title: 'Happy Raksha Bandhan', spec: { kind: 'table', dates: { '2026': '08-28', '2027': '08-17' }, fallback: '08-19' }, lead: 4, hold: 1 },
  { id: 'independence-day', name: 'Independence Day', tag: 'INDEPENDENCE DAY', title: 'Happy Independence Day', spec: { kind: 'fixed', m: 8, d: 15 }, lead: 4 },
  { id: 'janmashtami', name: 'Janmashtami', tag: 'JANMASHTAMI', title: 'Happy Janmashtami', spec: { kind: 'table', dates: { '2026': '09-04', '2027': '08-25' }, fallback: '08-26' }, lead: 3, hold: 1 },
  { id: 'ganesh-chaturthi', name: 'Ganesh Chaturthi', tag: 'GANESH UTSAV', title: 'Ganpati Bappa Morya', spec: { kind: 'table', dates: { '2026': '09-14', '2027': '09-04' }, fallback: '09-07' }, lead: 3, hold: 3 },
  { id: 'onam', name: 'Onam', tag: 'ONAM', title: 'Happy Onam', spec: { kind: 'table', dates: { '2026': '08-26', '2027': '09-14' }, fallback: '09-08' }, lead: 4, hold: 2 },
  { id: 'navratri', name: 'Navratri', tag: 'NAVRATRI', title: 'Happy Navratri', spec: { kind: 'table', dates: { '2026': '10-11', '2027': '09-30' }, fallback: '10-03' }, lead: 3, hold: 4 },
  { id: 'gandhi-jayanti', name: 'Gandhi Jayanti', tag: 'GANDHI JAYANTI', title: 'Gandhi Jayanti', spec: { kind: 'fixed', m: 10, d: 2 }, lead: 2 },
  { id: 'dussehra', name: 'Dussehra', tag: 'DUSSEHRA', title: 'Happy Dussehra', spec: { kind: 'table', dates: { '2026': '10-20', '2027': '10-09' }, fallback: '10-12' }, lead: 3 },
  { id: 'karwa-chauth', name: 'Karwa Chauth', tag: 'KARWA CHAUTH', title: 'Happy Karwa Chauth', spec: { kind: 'table', dates: { '2026': '10-29', '2027': '10-18' }, fallback: '10-20' }, lead: 3 },
  { id: 'dhanteras', name: 'Dhanteras', tag: 'DHANTERAS', title: 'Shubh Dhanteras', spec: { kind: 'table', dates: { '2026': '11-07', '2027': '10-27' }, fallback: '10-29' }, lead: 2 },
  { id: 'diwali', name: 'Diwali', tag: 'HAPPY DIWALI', title: 'Happy Diwali', spec: { kind: 'table', dates: { '2026': '11-08', '2027': '10-29' }, fallback: '10-31' }, lead: 5, hold: 2 },
  { id: 'bhai-dooj', name: 'Bhai Dooj', tag: 'BHAI DOOJ', title: 'Happy Bhai Dooj', spec: { kind: 'table', dates: { '2026': '11-10', '2027': '10-31' }, fallback: '11-03' }, lead: 1 },
  { id: 'childrens-day', name: "Children's Day", tag: "CHILDREN'S DAY", title: 'Big treats', spec: { kind: 'fixed', m: 11, d: 14 }, lead: 2 },
  { id: 'christmas', name: 'Christmas', tag: 'MERRY CHRISTMAS', title: 'Merry Christmas', spec: { kind: 'fixed', m: 12, d: 25 }, lead: 6, hold: 1 },
  // Lowest priority — fills weekends when no festival is live.
  { id: 'weekend-bachat', name: 'Weekend Bachat', tag: 'WEEKEND BACHAT', title: 'Weekend Bachat', spec: { kind: 'weekend' } },
];

const MS = 86400000;
const atNoon = (y: number, m: number, d: number) => new Date(y, m - 1, d, 12).getTime();

/** nth (1-based) weekday `dow` (0=Sun) of month `m` in year `y` → day-of-month. */
function nthWeekday(y: number, m: number, dow: number, n: number): number {
  const first = new Date(y, m - 1, 1).getDay();
  return 1 + ((dow - first + 7) % 7) + (n - 1) * 7;
}

/** Concrete timestamp (noon) of an occasion in a given year, or null. */
function occasionDate(o: Occasion, year: number): number | null {
  const s = o.spec;
  if (s.kind === 'fixed') return atNoon(year, s.m, s.d);
  if (s.kind === 'nth') return atNoon(year, s.m, nthWeekday(year, s.m, s.dow, s.n));
  if (s.kind === 'table') {
    const md = (s.dates[String(year)] || s.fallback).split('-');
    return atNoon(year, Number(md[0]), Number(md[1]));
  }
  return null; // weekend handled separately
}

/** The occasion whose window contains `date`, picking the nearest if several. */
export function resolveOccasion(date: Date = new Date()): Occasion | null {
  const today = atNoon(date.getFullYear(), date.getMonth() + 1, date.getDate());
  const y = date.getFullYear();
  let best: Occasion | null = null;
  let bestDist = Infinity;

  for (const o of OCCASIONS) {
    if (o.spec.kind === 'weekend') continue;
    // check this year and the next (covers Dec→Jan lead windows)
    for (const yr of [y, y + 1, y - 1]) {
      const t = occasionDate(o, yr);
      if (t == null) continue;
      const lead = (o.lead ?? 5) * MS;
      const hold = (o.hold ?? 0) * MS;
      if (today >= t - lead && today <= t + hold) {
        const dist = Math.abs(today - t);
        if (dist < bestDist) { best = o; bestDist = dist; }
      }
    }
  }
  if (best) return best;

  // Fallback: weekend filler (Sat=6, Sun=0)
  const dow = date.getDay();
  if (dow === 0 || dow === 6) return OCCASIONS.find(o => o.id === 'weekend-bachat') ?? null;
  return null;
}

/** A carousel-ready banner for today's occasion, or null on an ordinary day. */
export function todaysFestivalBanner(date: Date = new Date()):
  | { tag: string; title: string; festId: string; searchQuery?: string }
  | null {
  const o = resolveOccasion(date);
  if (!o) return null;
  return { tag: o.tag, title: o.title, festId: o.id, searchQuery: o.searchQuery };
}
