import { Category, Priority } from '@/types/jadwalku';
import { addDaysISO, formatDateISO, minutesToTime, timeToMinutes } from '@/lib/date-utils';

export interface QuickAddParsed {
  kind: 'event' | 'task';
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  priority: Priority;
  categoryId?: string;
}

const WEEKDAY_MAP: Record<string, number> = {
  minggu: 0,
  ahad: 0,
  senin: 1,
  selasa: 2,
  rabu: 3,
  kamis: 4,
  jumat: 5,
  "jum'at": 5,
  sabtu: 6,
};

export function parseQuickAdd(
  input: string,
  categories: Category[],
  todayISO: string = formatDateISO(new Date())
): QuickAddParsed {
  let text = input.trim();
  let kind: 'event' | 'task' = 'event';
  let date = todayISO;
  let startTime = '09:00';
  let endTime = '10:00';
  let hasExplicitTime = false;
  let location = '';
  let priority: Priority = 'medium';
  let categoryId: string | undefined;

  // Detect explicit task prefix
  if (/^(tugas|todo|\[\s*\])\s*:?\s*/i.test(text)) {
    kind = 'task';
    text = text.replace(/^(tugas|todo|\[\s*\])\s*:?\s*/i, '').trim();
  }

  // Extract priority (!tinggi, !sedang, !rendah)
  const prioMatch = text.match(/!(tinggi|sedang|rendah|high|medium|low)\b/i);
  if (prioMatch) {
    const p = prioMatch[1].toLowerCase();
    if (p === 'tinggi' || p === 'high') priority = 'high';
    else if (p === 'rendah' || p === 'low') priority = 'low';
    else priority = 'medium';
    kind = 'task';
    text = text.replace(prioMatch[0], '').trim();
  }

  // Extract #category tag
  const catMatch = text.match(/#([a-zA-Z0-9_-]+)/);
  if (catMatch) {
    const catName = catMatch[1].toLowerCase();
    const found = categories.find((c) => c.name.toLowerCase() === catName);
    if (found) categoryId = found.id;
    text = text.replace(catMatch[0], '').trim();
  }

  // Extract date keywords: hari ini, besok, lusa, weekdays
  if (/\bhari ini\b/i.test(text)) {
    date = todayISO;
    text = text.replace(/\bhari ini\b/i, '').trim();
  } else if (/\bbesok\b/i.test(text)) {
    date = addDaysISO(todayISO, 1);
    text = text.replace(/\bbesok\b/i, '').trim();
  } else if (/\blusa\b/i.test(text)) {
    date = addDaysISO(todayISO, 2);
    text = text.replace(/\blusa\b/i, '').trim();
  } else {
    const dayPattern = new RegExp(`\\b(${Object.keys(WEEKDAY_MAP).join('|')})\\b`, 'i');
    const dayMatch = text.match(dayPattern);
    if (dayMatch) {
      const targetDay = WEEKDAY_MAP[dayMatch[1].toLowerCase()];
      const [y, m, d] = todayISO.split('-').map(Number);
      const base = new Date(y, m - 1, d);
      const currentDay = base.getDay();
      let delta = targetDay - currentDay;
      if (delta <= 0) delta += 7;
      date = addDaysISO(todayISO, delta);
      text = text.replace(dayMatch[0], '').trim();
    }
  }

  // Extract time range: e.g. 10.00-11.30 or 10:00 - 11:30
  const rangeMatch = text.match(/\b(\d{1,2})[.:](\d{2})\s*[-–]\s*(\d{1,2})[.:](\d{2})\b/);
  if (rangeMatch) {
    const sh = Math.min(23, Number(rangeMatch[1]));
    const sm = Math.min(59, Number(rangeMatch[2]));
    const eh = Math.min(23, Number(rangeMatch[3]));
    const em = Math.min(59, Number(rangeMatch[4]));
    startTime = `${String(sh).padStart(2, '0')}:${String(sm).padStart(2, '0')}`;
    endTime = `${String(eh).padStart(2, '0')}:${String(em).padStart(2, '0')}`;
    if (timeToMinutes(endTime) <= timeToMinutes(startTime)) {
      endTime = minutesToTime(timeToMinutes(startTime) + 60);
    }
    hasExplicitTime = true;
    text = text.replace(rangeMatch[0], '').trim();
  } else {
    // Single time: e.g. jam 10.00, 10.00, 10:00, pukul 14.30
    const singleTimeMatch = text.match(/\b(?:jam|pukul)?\s*(\d{1,2})[.:](\d{2})\b/i);
    if (singleTimeMatch) {
      const sh = Math.min(23, Number(singleTimeMatch[1]));
      const sm = Math.min(59, Number(singleTimeMatch[2]));
      startTime = `${String(sh).padStart(2, '0')}:${String(sm).padStart(2, '0')}`;
      endTime = minutesToTime(timeToMinutes(startTime) + 60);
      hasExplicitTime = true;
      text = text.replace(singleTimeMatch[0], '').trim();
    }
  }

  // Extract location: "di Ruang Rapat" at end
  const locMatch = text.match(/\bdi\s+([^#@!]+)$/i);
  if (locMatch) {
    location = locMatch[1].trim();
    text = text.replace(locMatch[0], '').trim();
  }

  // Clean extra spaces
  const cleanTitle = text.replace(/\s{2,}/g, ' ').trim() || input.trim();

  if (!hasExplicitTime && kind === 'event' && !location) {
    // Keep as event if user didn't specify task prefix, or if they want default 09:00-10:00
  }

  return {
    kind,
    title: cleanTitle,
    date,
    startTime,
    endTime,
    location,
    priority,
    categoryId,
  };
}
