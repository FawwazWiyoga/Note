import { describe, expect, it } from 'vitest';
import {
  expandEventOccurrences,
  detectConflicts,
  validateEventTimes,
  findConflictsForCandidate,
} from '@/lib/schedule-engine';
import { parseQuickAdd } from '@/lib/quick-add';
import { formatTimeDisplay, isWithinQuietHours, getNowInTimezone } from '@/lib/date-utils';
import { Category, EventItem } from '@/types/jadwalku';

const CATEGORIES: Category[] = [
  { id: 'cat-kerja', name: 'Kerja', color: '#6366f1' },
  { id: 'cat-kuliah', name: 'Kuliah', color: '#0ea5e9' },
];

function makeEvent(overrides: Partial<EventItem>): EventItem {
  return {
    id: 'ev-1',
    title: 'Acara',
    date: '2026-12-01',
    startTime: '09:00',
    endTime: '10:00',
    location: '',
    description: '',
    categoryId: 'cat-kerja',
    recurrence: { freq: 'none', interval: 1 },
    reminders: [],
    createdAt: '2026-12-01T00:00:00Z',
    updatedAt: '2026-12-01T00:00:00Z',
    ...overrides,
  };
}

describe('validateEventTimes', () => {
  it('returns error when endTime is earlier than or equal to startTime', () => {
    expect(validateEventTimes('10:00', '09:30')).not.toBeNull();
    expect(validateEventTimes('10:00', '10:00')).not.toBeNull();
  });

  it('returns null when endTime is after startTime', () => {
    expect(validateEventTimes('09:00', '10:30')).toBeNull();
  });
});

describe('expandEventOccurrences & recurrence', () => {
  it('expands daily recurrence with exceptions and overrides', () => {
    const ev = makeEvent({
      date: '2026-12-01',
      recurrence: { freq: 'daily', interval: 1, exceptions: ['2026-12-02'] },
      seriesOverrides: {
        '2026-12-03': { title: 'Standup Khusus' },
      },
    });
    const result = expandEventOccurrences([ev], '2026-12-01', '2026-12-04');
    expect(result.map((o) => o.date)).toEqual(['2026-12-01', '2026-12-03', '2026-12-04']);
    expect(result[1].title).toBe('Standup Khusus');
  });

  it('expands weekly recurrence accurately', () => {
    const ev = makeEvent({
      date: '2026-12-01', // Tuesday
      recurrence: { freq: 'weekly', interval: 1 },
    });
    const result = expandEventOccurrences([ev], '2026-12-01', '2026-12-16');
    expect(result.map((o) => o.date)).toEqual(['2026-12-01', '2026-12-08', '2026-12-15']);
  });
});

describe('detectConflicts & findConflictsForCandidate', () => {
  it('flags overlapping events on the same day', () => {
    const e1 = makeEvent({ id: 'ev-1', startTime: '09:00', endTime: '10:30' });
    const e2 = makeEvent({ id: 'ev-2', startTime: '10:00', endTime: '11:00' });
    const e3 = makeEvent({ id: 'ev-3', startTime: '11:00', endTime: '12:00' });
    const occs = expandEventOccurrences([e1, e2, e3], '2026-12-01', '2026-12-01');
    const flagged = detectConflicts(occs);
    expect(flagged.find((o) => o.eventId === 'ev-1')?.hasConflict).toBe(true);
    expect(flagged.find((o) => o.eventId === 'ev-2')?.hasConflict).toBe(true);
    expect(flagged.find((o) => o.eventId === 'ev-3')?.hasConflict).toBe(false);
  });

  it('finds candidate conflicts while ignoring edited event id', () => {
    const e1 = makeEvent({ id: 'ev-1', startTime: '09:00', endTime: '10:30' });
    const conflicts = findConflictsForCandidate([e1], '2026-12-01', '09:30', '11:00');
    expect(conflicts).toHaveLength(1);
    const noSelfConflict = findConflictsForCandidate([e1], '2026-12-01', '09:30', '11:00', 'ev-1');
    expect(noSelfConflict).toHaveLength(0);
  });
});

describe('parseQuickAdd', () => {
  it('parses Indonesian natural language event with date, time, category, and location', () => {
    const parsed = parseQuickAdd('Rapat tim besok 10.00-11.30 #Kerja di Ruang Meeting', CATEGORIES, '2026-12-01');
    expect(parsed.kind).toBe('event');
    expect(parsed.title).toBe('Rapat tim');
    expect(parsed.date).toBe('2026-12-02');
    expect(parsed.startTime).toBe('10:00');
    expect(parsed.endTime).toBe('11:30');
    expect(parsed.categoryId).toBe('cat-kerja');
    expect(parsed.location).toBe('Ruang Meeting');
  });

  it('parses task prefix and priority', () => {
    const parsed = parseQuickAdd('Tugas: Kumpulkan makalah lusa !tinggi #Kuliah', CATEGORIES, '2026-12-01');
    expect(parsed.kind).toBe('task');
    expect(parsed.title).toBe('Kumpulkan makalah');
    expect(parsed.date).toBe('2026-12-03');
    expect(parsed.priority).toBe('high');
    expect(parsed.categoryId).toBe('cat-kuliah');
  });
});

describe('date-utils timezone & quiet hours', () => {
  it('handles overnight quiet hours', () => {
    expect(isWithinQuietHours('23:00', '22:00', '07:00')).toBe(true);
    expect(isWithinQuietHours('06:30', '22:00', '07:00')).toBe(true);
    expect(isWithinQuietHours('10:00', '22:00', '07:00')).toBe(false);
  });

  it('formats 12h and 24h times', () => {
    expect(formatTimeDisplay('14:30', '24h')).toBe('14:30');
    expect(formatTimeDisplay('14:30', '12h')).toBe('2:30 PM');
  });

  it('computes WIB/WITA/WIT offsets consistently', () => {
    const utcRef = new Date('2026-12-01T00:00:00Z');
    const wib = getNowInTimezone('WIB', utcRef);
    const wita = getNowInTimezone('WITA', utcRef);
    const wit = getNowInTimezone('WIT', utcRef);
    expect(wita.getHours() - wib.getHours()).toBe(1);
    expect(wit.getHours() - wib.getHours()).toBe(2);
  });
});
