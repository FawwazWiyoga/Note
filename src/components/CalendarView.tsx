'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  FileText,
  Plus,
} from 'lucide-react';
import { useJadwalKu } from '@/context/JadwalKuContext';
import { CalendarViewMode } from '@/types/jadwalku';
import {
  addDaysISO,
  formatDateIndonesian,
  formatDateShortIndonesian,
  formatTimeDisplay,
  getDayShortName,
  getMonthGridDates,
  getMonthYearLabel,
  getWeekDates,
  minutesToTime,
  parseDateISO,
  timeToMinutes,
} from '@/lib/date-utils';
import { expandEventOccurrences } from '@/lib/schedule-engine';

const HOURS = Array.from({ length: 17 }, (_, i) => i + 6); // 06:00 - 22:00

export function CalendarView() {
  const {
    store,
    calendarView,
    setCalendarView,
    selectedDate,
    setSelectedDate,
    todayISO,
    activeCategoryFilter,
    openNewEventModal,
    openEditEventModal,
    rescheduleEventTime,
  } = useJadwalKu();

  const [dragEventId, setDragEventId] = useState<string | null>(null);
  const timeFmt = store.user.preferences.timeFormat;
  const weekStart = store.user.preferences.weekStartsOn;

  const { rangeStart, rangeEnd } = useMemo(() => {
    if (calendarView === 'day') {
      return { rangeStart: selectedDate, rangeEnd: selectedDate };
    }
    if (calendarView === 'week') {
      const days = getWeekDates(selectedDate, weekStart);
      return { rangeStart: days[0], rangeEnd: days[6] };
    }
    if (calendarView === 'month') {
      const grid = getMonthGridDates(selectedDate, weekStart);
      return { rangeStart: grid[0], rangeEnd: grid[grid.length - 1] };
    }
    return { rangeStart: selectedDate, rangeEnd: addDaysISO(selectedDate, 13) };
  }, [calendarView, selectedDate, weekStart]);

  const occurrences = useMemo(() => {
    const all = expandEventOccurrences(store.events, rangeStart, rangeEnd);
    if (activeCategoryFilter === 'all') return all;
    return all.filter((o) => o.categoryId === activeCategoryFilter);
  }, [store.events, rangeStart, rangeEnd, activeCategoryFilter]);

  const hasLinkedNote = (eventId: string) =>
    store.noteLinks.some((l) => l.targetType === 'event' && l.targetId === eventId);

  const getCategory = (id: string) => store.categories.find((c) => c.id === id);

  const navigatePeriod = (dir: -1 | 1) => {
    if (calendarView === 'day') setSelectedDate(addDaysISO(selectedDate, dir));
    else if (calendarView === 'week') setSelectedDate(addDaysISO(selectedDate, dir * 7));
    else if (calendarView === 'month') {
      const dt = parseDateISO(selectedDate);
      dt.setMonth(dt.getMonth() + dir);
      setSelectedDate(
        `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-01`
      );
    } else {
      setSelectedDate(addDaysISO(selectedDate, dir * 14));
    }
  };

  const periodLabel = useMemo(() => {
    if (calendarView === 'day') return formatDateIndonesian(selectedDate);
    if (calendarView === 'week') {
      const days = getWeekDates(selectedDate, weekStart);
      return `${formatDateShortIndonesian(days[0])} – ${formatDateShortIndonesian(days[6])}`;
    }
    if (calendarView === 'month') return getMonthYearLabel(selectedDate);
    return `Agenda 14 Hari (${formatDateShortIndonesian(selectedDate)})`;
  }, [calendarView, selectedDate, weekStart]);

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-3.5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigatePeriod(-1)}
            className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Sebelumnya"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setSelectedDate(todayISO)}
            className="px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700"
          >
            Hari Ini
          </button>
          <button
            type="button"
            onClick={() => navigatePeriod(1)}
            className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Berikutnya"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <h2 className="text-sm sm:text-base font-semibold ml-1 truncate">{periodLabel}</h2>
        </div>

        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl self-start sm:self-auto">
          {(
            [
              { id: 'day', label: 'Hari' },
              { id: 'week', label: 'Minggu' },
              { id: 'month', label: 'Bulan' },
              { id: 'agenda', label: 'Agenda' },
            ] as { id: CalendarViewMode; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCalendarView(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium jk-transition ${
                calendarView === tab.id
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tampilan HARI (FR-S-03, FR-S-08) */}
      {calendarView === 'day' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs text-slate-500">
              Klik slot jam untuk menambah acara, atau seret acara ke jam lain.
            </p>
            <button
              type="button"
              onClick={() => openNewEventModal(selectedDate)}
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              <Plus className="w-3.5 h-3.5" /> Acara Baru
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {HOURS.map((hour) => {
              const hourStr = `${String(hour).padStart(2, '0')}:00`;
              const slotEvents = occurrences.filter((o) => {
                const startH = Math.floor(timeToMinutes(o.startTime) / 60);
                return startH === hour;
              });

              return (
                <div
                  key={hour}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (!dragEventId) return;
                    const ev = store.events.find((x) => x.id === dragEventId);
                    if (!ev) return;
                    const dur = Math.max(30, timeToMinutes(ev.endTime) - timeToMinutes(ev.startTime));
                    const newStart = hourStr;
                    const newEnd = minutesToTime(timeToMinutes(newStart) + dur);
                    rescheduleEventTime(ev.id, selectedDate, newStart, newEnd);
                    setDragEventId(null);
                  }}
                  className="flex min-h-[60px] group"
                >
                  <div className="w-16 shrink-0 py-2 text-xs font-medium text-slate-400">
                    {formatTimeDisplay(hourStr, timeFmt)}
                  </div>
                  <div
                    onClick={() => openNewEventModal(selectedDate, hourStr)}
                    className="flex-1 py-1.5 px-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer space-y-1.5"
                  >
                    {slotEvents.map((occ) => {
                      const cat = getCategory(occ.categoryId);
                      const linked = hasLinkedNote(occ.eventId);
                      return (
                        <div
                          key={occ.occurrenceId}
                          draggable
                          onDragStart={() => setDragEventId(occ.eventId)}
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditEventModal(occ.eventId, occ.date);
                          }}
                          className="p-2.5 rounded-xl border-l-4 shadow-xs bg-slate-50 dark:bg-slate-800 hover:shadow-sm jk-transition flex items-center justify-between gap-2"
                          style={{ borderLeftColor: cat?.color ?? '#6366f1' }}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                                {formatTimeDisplay(occ.startTime, timeFmt)}–
                                {formatTimeDisplay(occ.endTime, timeFmt)}
                              </span>
                              {occ.hasConflict && (
                                <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
                                  <AlertTriangle className="w-3 h-3" /> Bentrok
                                </span>
                              )}
                            </div>
                            <p className="text-sm font-medium truncate">{occ.title}</p>
                          </div>
                          {linked && (
                            <span title="Memiliki catatan tertaut" className="text-indigo-500 shrink-0">
                              <FileText className="w-4 h-4" />
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tampilan MINGGU */}
      {calendarView === 'week' && (
        <div className="grid grid-cols-1 md:grid-cols-7 gap-2.5">
          {getWeekDates(selectedDate, weekStart).map((d) => {
            const dayOccs = occurrences.filter((o) => o.date === d);
            const dt = parseDateISO(d);
            const isToday = d === todayISO;
            return (
              <div
                key={d}
                className={`bg-white dark:bg-slate-900 rounded-2xl border p-3 min-h-[180px] flex flex-col gap-2 ${
                  isToday
                    ? 'border-indigo-500 ring-1 ring-indigo-500/30'
                    : 'border-slate-200/80 dark:border-slate-800'
                }`}
              >
                <div
                  onClick={() => {
                    setSelectedDate(d);
                    setCalendarView('day');
                  }}
                  className="flex items-center justify-between cursor-pointer pb-1.5 border-b border-slate-100 dark:border-slate-800"
                >
                  <span className="text-xs font-medium text-slate-500">
                    {getDayShortName(dt.getDay())}
                  </span>
                  <span
                    className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center ${
                      isToday ? 'bg-indigo-600 text-white' : 'text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {dt.getDate()}
                  </span>
                </div>

                <div className="space-y-1.5 flex-1">
                  {dayOccs.map((occ) => {
                    const cat = getCategory(occ.categoryId);
                    return (
                      <button
                        key={occ.occurrenceId}
                        type="button"
                        onClick={() => openEditEventModal(occ.eventId, occ.date)}
                        className="w-full text-left p-2 rounded-lg text-xs border-l-2 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/80 jk-transition"
                        style={{ borderLeftColor: cat?.color ?? '#6366f1' }}
                      >
                        <p className="font-semibold text-[11px] text-indigo-600 dark:text-indigo-400">
                          {formatTimeDisplay(occ.startTime, timeFmt)}
                        </p>
                        <p className="font-medium truncate">{occ.title}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tampilan BULAN */}
      {calendarView === 'month' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-3 sm:p-4 shadow-sm">
          <div className="grid grid-cols-7 gap-1 mb-2 text-center text-xs font-semibold text-slate-500">
            {(weekStart === 'monday' ? [1, 2, 3, 4, 5, 6, 0] : [0, 1, 2, 3, 4, 5, 6]).map((dIdx) => (
              <div key={dIdx} className="py-1">
                {getDayShortName(dIdx)}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {getMonthGridDates(selectedDate, weekStart).map((d) => {
              const dt = parseDateISO(d);
              const anchorMonth = parseDateISO(selectedDate).getMonth();
              const isCurrentMonth = dt.getMonth() === anchorMonth;
              const isToday = d === todayISO;
              const isSelected = d === selectedDate;
              const dayOccs = occurrences.filter((o) => o.date === d);

              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    setSelectedDate(d);
                    setCalendarView('day');
                  }}
                  className={`min-h-[72px] sm:min-h-[88px] p-1.5 rounded-xl border text-left flex flex-col gap-1 jk-transition ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/30'
                      : 'border-slate-100 dark:border-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  } ${!isCurrentMonth ? 'opacity-40' : ''}`}
                >
                  <span
                    className={`w-6 h-6 rounded-full text-xs font-semibold flex items-center justify-center ${
                      isToday ? 'bg-indigo-600 text-white' : ''
                    }`}
                  >
                    {dt.getDate()}
                  </span>
                  <div className="space-y-0.5 w-full overflow-hidden">
                    {dayOccs.slice(0, 2).map((occ) => {
                      const cat = getCategory(occ.categoryId);
                      return (
                        <div
                          key={occ.occurrenceId}
                          className="text-[10px] px-1.5 py-0.5 rounded truncate font-medium"
                          style={{
                            backgroundColor: `${cat?.color ?? '#6366f1'}20`,
                            color: cat?.color ?? '#6366f1',
                          }}
                        >
                          {occ.title}
                        </div>
                      );
                    })}
                    {dayOccs.length > 2 && (
                      <div className="text-[10px] text-slate-400 px-1">
                        +{dayOccs.length - 2} lainnya
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Tampilan AGENDA */}
      {calendarView === 'agenda' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm space-y-3">
          {occurrences.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-8">
              Tidak ada acara terjadwal dalam 14 hari ke depan.
            </p>
          ) : (
            occurrences.map((occ) => {
              const cat = getCategory(occ.categoryId);
              return (
                <div
                  key={occ.occurrenceId}
                  onClick={() => openEditEventModal(occ.eventId, occ.date)}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer jk-transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-1.5 h-10 rounded-full shrink-0"
                      style={{ backgroundColor: cat?.color ?? '#6366f1' }}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-500">
                        {formatDateIndonesian(occ.date)} · {formatTimeDisplay(occ.startTime, timeFmt)}–
                        {formatTimeDisplay(occ.endTime, timeFmt)}
                      </p>
                      <p className="text-sm font-semibold truncate">{occ.title}</p>
                    </div>
                  </div>
                  {hasLinkedNote(occ.eventId) && (
                    <FileText className="w-4 h-4 text-indigo-500 shrink-0" />
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
