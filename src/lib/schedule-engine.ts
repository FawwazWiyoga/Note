import { EventItem, EventOccurrence } from '@/types/jadwalku';
import { formatDateISO, parseDateISO, timeToMinutes } from '@/lib/date-utils';

export function validateEventTimes(startTime: string, endTime: string): string | null {
  if (!startTime || !endTime) {
    return 'Jam mulai dan jam selesai wajib diisi.';
  }
  const startMin = timeToMinutes(startTime);
  const endMin = timeToMinutes(endTime);
  if (endMin <= startMin) {
    return 'Jam selesai harus lebih lambat dari jam mulai.';
  }
  return null;
}

function matchesRecurrenceOnDate(event: EventItem, targetDateStr: string): boolean {
  if (targetDateStr < event.date) return false;
  if (event.recurrence.until && targetDateStr > event.recurrence.until) return false;
  if (event.recurrence.exceptions?.includes(targetDateStr)) return false;

  if (event.recurrence.freq === 'none') {
    return targetDateStr === event.date;
  }

  const start = parseDateISO(event.date);
  const target = parseDateISO(targetDateStr);
  const interval = Math.max(1, event.recurrence.interval || 1);

  if (event.recurrence.freq === 'daily') {
    const diffDays = Math.round((target.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays >= 0 && diffDays % interval === 0;
  }

  if (event.recurrence.freq === 'weekly') {
    if (start.getDay() !== target.getDay()) return false;
    const diffDays = Math.round((target.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    const diffWeeks = Math.round(diffDays / 7);
    return diffWeeks >= 0 && diffWeeks % interval === 0;
  }

  if (event.recurrence.freq === 'monthly') {
    if (start.getDate() !== target.getDate()) return false;
    const monthsDiff =
      (target.getFullYear() - start.getFullYear()) * 12 + (target.getMonth() - start.getMonth());
    return monthsDiff >= 0 && monthsDiff % interval === 0;
  }

  if (event.recurrence.freq === 'yearly') {
    if (start.getDate() !== target.getDate() || start.getMonth() !== target.getMonth()) return false;
    const yearsDiff = target.getFullYear() - start.getFullYear();
    return yearsDiff >= 0 && yearsDiff % interval === 0;
  }

  return false;
}

export function expandEventOccurrences(
  events: EventItem[],
  rangeStartISO: string,
  rangeEndISO: string
): EventOccurrence[] {
  const start = parseDateISO(rangeStartISO);
  const end = parseDateISO(rangeEndISO);
  const occurrences: EventOccurrence[] = [];

  const cursor = new Date(start);
  while (cursor <= end) {
    const dateISO = formatDateISO(cursor);
    for (const ev of events) {
      if (matchesRecurrenceOnDate(ev, dateISO)) {
        const override = ev.seriesOverrides?.[dateISO];
        occurrences.push({
          occurrenceId: `${ev.id}::${dateISO}`,
          eventId: ev.id,
          date: dateISO,
          title: override?.title ?? ev.title,
          startTime: override?.startTime ?? ev.startTime,
          endTime: override?.endTime ?? ev.endTime,
          location: override?.location ?? ev.location,
          description: override?.description ?? ev.description,
          categoryId: override?.categoryId ?? ev.categoryId,
          isRecurring: ev.recurrence.freq !== 'none',
          recurrence: ev.recurrence,
          reminders: ev.reminders,
        });
      }
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  occurrences.sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return timeToMinutes(a.startTime) - timeToMinutes(b.startTime);
  });

  return detectConflicts(occurrences);
}

export function detectConflicts(occurrences: EventOccurrence[]): EventOccurrence[] {
  const byDate = new Map<string, EventOccurrence[]>();
  for (const occ of occurrences) {
    const list = byDate.get(occ.date) ?? [];
    list.push({ ...occ, hasConflict: false });
    byDate.set(occ.date, list);
  }

  const result: EventOccurrence[] = [];
  for (const [, dayList] of byDate) {
    for (let i = 0; i < dayList.length; i++) {
      const aStart = timeToMinutes(dayList[i].startTime);
      const aEnd = timeToMinutes(dayList[i].endTime);
      for (let j = i + 1; j < dayList.length; j++) {
        const bStart = timeToMinutes(dayList[j].startTime);
        const bEnd = timeToMinutes(dayList[j].endTime);
        if (aStart < bEnd && bStart < aEnd) {
          dayList[i].hasConflict = true;
          dayList[j].hasConflict = true;
        }
      }
    }
    result.push(...dayList);
  }

  return result.sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return timeToMinutes(a.startTime) - timeToMinutes(b.startTime);
  });
}

export function findConflictsForCandidate(
  events: EventItem[],
  date: string,
  startTime: string,
  endTime: string,
  ignoreEventId?: string
): EventOccurrence[] {
  const dayOccurrences = expandEventOccurrences(events, date, date).filter(
    (occ) => occ.eventId !== ignoreEventId
  );
  const candStart = timeToMinutes(startTime);
  const candEnd = timeToMinutes(endTime);
  return dayOccurrences.filter((occ) => {
    const oStart = timeToMinutes(occ.startTime);
    const oEnd = timeToMinutes(occ.endTime);
    return candStart < oEnd && oStart < candEnd;
  });
}
