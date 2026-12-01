import { TimeFormat, TimezoneOption, WeekStart } from '@/types/jadwalku';

export const TIMEZONE_OFFSETS: Record<Exclude<TimezoneOption, 'auto'>, number> = {
  WIB: 7,
  WITA: 8,
  WIT: 9,
};

export function getTimezoneLabel(tz: TimezoneOption): string {
  if (tz === 'auto') {
    const offsetHours = -new Date().getTimezoneOffset() / 60;
    if (offsetHours === 7) return 'WIB (UTC+7)';
    if (offsetHours === 8) return 'WITA (UTC+8)';
    if (offsetHours === 9) return 'WIT (UTC+9)';
    return `Lokal (UTC${offsetHours >= 0 ? '+' : ''}${offsetHours})`;
  }
  return `${tz} (UTC+${TIMEZONE_OFFSETS[tz]})`;
}

export function getNowInTimezone(tz: TimezoneOption, now: Date = new Date()): Date {
  if (tz === 'auto') return new Date(now.getTime());
  const targetOffsetMs = TIMEZONE_OFFSETS[tz] * 60 * 60 * 1000;
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60 * 1000;
  return new Date(utcMs + targetOffsetMs);
}

export function formatDateISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateISO(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d, 0, 0, 0, 0);
}

export function addDaysISO(dateStr: string, days: number): string {
  const dt = parseDateISO(dateStr);
  dt.setDate(dt.getDate() + days);
  return formatDateISO(dt);
}

export function timeToMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

export function minutesToTime(totalMinutes: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(totalMinutes)));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatTimeDisplay(timeStr: string, format: TimeFormat = '24h'): string {
  if (!timeStr) return '';
  if (format === '24h') return timeStr;
  const [h, m] = timeStr.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function isWithinQuietHours(
  timeStr: string,
  quietStart: string,
  quietEnd: string
): boolean {
  const cur = timeToMinutes(timeStr);
  const start = timeToMinutes(quietStart);
  const end = timeToMinutes(quietEnd);
  if (start <= end) {
    return cur >= start && cur < end;
  }
  // Overnight quiet hours e.g. 22:00 to 07:00
  return cur >= start || cur < end;
}

const MONTHS_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

const MONTHS_SHORT_ID = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

const DAYS_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const DAYS_SHORT_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export function formatDateIndonesian(dateStr: string, includeDayName = true): string {
  const dt = parseDateISO(dateStr);
  const dayName = DAYS_ID[dt.getDay()];
  const day = dt.getDate();
  const month = MONTHS_ID[dt.getMonth()];
  const year = dt.getFullYear();
  return includeDayName ? `${dayName}, ${day} ${month} ${year}` : `${day} ${month} ${year}`;
}

export function formatDateShortIndonesian(dateStr: string): string {
  const dt = parseDateISO(dateStr);
  return `${dt.getDate()} ${MONTHS_SHORT_ID[dt.getMonth()]}`;
}

export function getDayShortName(dayIndex: number): string {
  return DAYS_SHORT_ID[dayIndex % 7];
}

export function getMonthYearLabel(dateStr: string): string {
  const dt = parseDateISO(dateStr);
  return `${MONTHS_ID[dt.getMonth()]} ${dt.getFullYear()}`;
}

export function getWeekDates(anchorDateStr: string, weekStartsOn: WeekStart = 'monday'): string[] {
  const dt = parseDateISO(anchorDateStr);
  const day = dt.getDay(); // 0 = Sun, 1 = Mon, ...
  const diff = weekStartsOn === 'monday' ? (day === 0 ? -6 : 1 - day) : -day;
  const start = new Date(dt);
  start.setDate(dt.getDate() + diff);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return formatDateISO(d);
  });
}

export function getMonthGridDates(anchorDateStr: string, weekStartsOn: WeekStart = 'monday'): string[] {
  const dt = parseDateISO(anchorDateStr);
  const firstOfMonth = new Date(dt.getFullYear(), dt.getMonth(), 1);
  const firstDay = firstOfMonth.getDay();
  const leading = weekStartsOn === 'monday' ? (firstDay === 0 ? 6 : firstDay - 1) : firstDay;
  const gridStart = new Date(firstOfMonth);
  gridStart.setDate(firstOfMonth.getDate() - leading);
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(gridStart);
    d.setDate(gridStart.getDate() + i);
    return formatDateISO(d);
  });
}
