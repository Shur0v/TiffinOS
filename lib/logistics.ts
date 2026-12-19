import { DeliveryStop, MealType } from '@/types/ecosystem';

/** Convert HH:mm 24-hour string into total minutes from midnight. */
export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

/** Format HH:mm 24-hour string to friendly 12-hour format (e.g. 9:00 AM). */
export function formatTime12h(hhmm: string): string {
  const [hRaw, mRaw] = hhmm.split(':').map(Number);
  if (Number.isNaN(hRaw) || Number.isNaN(mRaw)) return hhmm;
  const suffix = hRaw >= 12 ? 'PM' : 'AM';
  const h = hRaw % 12 === 0 ? 12 : hRaw % 12;
  const m = String(mRaw).padStart(2, '0');
  return `${h}:${m} ${suffix}`;
}

/** Evaluate whether a meal slot for a given date is past the vendor cutoff. */
export function isMealLocked(
  dateStr: string,
  todayStr: string,
  meal: MealType,
  simulatedTime: string,
  lunchCutoff: string,
  dinnerCutoff: string
): boolean {
  if (dateStr < todayStr) return true;
  if (dateStr > todayStr) return false;
  const cutoff = meal === 'lunch' ? lunchCutoff : dinnerCutoff;
  return timeToMinutes(simulatedTime) >= timeToMinutes(cutoff);
}

/** Format number in Bangladeshi Taka with Indian/Bangladeshi digit grouping. */
export function formatBDT(amount: number, showSign = false): string {
  const abs = Math.abs(Math.round(amount));
  const formatted = new Intl.NumberFormat('en-IN').format(abs);
  const sign = amount < 0 ? '-' : showSign && amount > 0 ? '+' : '';
  return `${sign}৳${formatted}`;
}

/** Return exact list of day strings (YYYY-MM-DD) for a given YYYY-MM month (28–31 rows). */
export function getMonthDays(ym: string): {
  date: string;
  dayNum: number;
  weekdayShort: string;
  weekdayBn: string;
  monthShort: string;
  monthBn: string;
  isWeekend: boolean;
}[] {
  const [yearStr, monthStr] = ym.split('-');
  const year = Number(yearStr);
  const monthIndex = Number(monthStr) - 1;
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

  const weekdaysEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const weekdaysBn = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহ', 'শুক্র', 'শনি'];
  const monthsEn = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  const monthsBn = [
    'জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
    'জুলাই', 'আগস্ট', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে',
  ];

  const rows = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const dt = new Date(year, monthIndex, d);
    const dow = dt.getDay();
    const date = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    rows.push({
      date,
      dayNum: d,
      weekdayShort: weekdaysEn[dow],
      weekdayBn: weekdaysBn[dow],
      monthShort: monthsEn[monthIndex],
      monthBn: monthsBn[monthIndex],
      // Bangladesh weekend is Friday & Saturday
      isWeekend: dow === 5 || dow === 6,
    });
  }
  return rows;
}

/** Calculate approximate Dhaka road distance (km) from normalized map coordinates (0–100). */
export function calcCoordDistanceKm(
  a: { x: number; y: number },
  b: { x: number; y: number }
): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  // Scale 100 units ~= 14 km across central Dhaka + 1.28 road winding factor
  return Math.sqrt(dx * dx + dy * dy) * 0.14 * 1.28;
}

/** Total sequential route distance starting from depot. */
export function calcTotalRouteDistance(
  depot: { x: number; y: number },
  stops: DeliveryStop[]
): number {
  if (stops.length === 0) return 0;
  let total = 0;
  let curr = depot;
  for (const s of stops) {
    total += calcCoordDistanceKm(curr, s);
    curr = s;
  }
  return Number(total.toFixed(1));
}

/** Deterministic Nearest-Neighbor shortest-route optimizer (VRP-inspired greedy order). */
export function optimizeStopsNearestNeighbor(
  depot: { x: number; y: number },
  stops: DeliveryStop[]
): {
  ordered: DeliveryStop[];
  naiveKm: number;
  optimizedKm: number;
  savedKm: number;
  savedPercent: number;
} {
  const naiveKm = calcTotalRouteDistance(depot, stops);
  const remaining = [...stops];
  const ordered: DeliveryStop[] = [];
  let curr = depot;
  let elapsedMinutes = 12;

  while (remaining.length > 0) {
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < remaining.length; i++) {
      const d = calcCoordDistanceKm(curr, remaining[i]);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    const [next] = remaining.splice(bestIdx, 1);
    elapsedMinutes += Math.max(4, Math.round(bestDist * 4.2));
    ordered.push({
      ...next,
      sequence: ordered.length + 1,
      etaMinutes: elapsedMinutes,
    });
    curr = next;
  }

  const optimizedKm = calcTotalRouteDistance(depot, ordered);
  const savedKm = Math.max(0, Number((naiveKm - optimizedKm).toFixed(1)));
  const savedPercent =
    naiveKm > 0 ? Math.max(0, Math.round((savedKm / naiveKm) * 100)) : 0;

  return { ordered, naiveKm, optimizedKm, savedKm, savedPercent };
}

/** Trigger a real browser CSV file download without any external server call. */
export function downloadCSV(filename: string, headers: string[], rows: (string | number)[][]) {
  const escape = (val: string | number) => {
    const str = String(val ?? '');
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent = [
    headers.map(escape).join(','),
    ...rows.map((r) => r.map(escape).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
