'use client';

import React, { useMemo, useState } from 'react';
import { CalendarPlus, CheckSquare, FileText, Sparkles, CornerDownLeft } from 'lucide-react';
import { useJadwalKu } from '@/context/JadwalKuContext';
import { parseQuickAdd } from '@/lib/quick-add';
import { formatDateShortIndonesian, formatTimeDisplay } from '@/lib/date-utils';

export function QuickAddBar() {
  const {
    store,
    todayISO,
    saveEvent,
    saveTask,
    openNewEventModal,
    openNewTaskModal,
    createNote,
    setActiveTab,
    pushToast,
  } = useJadwalKu();
  const [input, setInput] = useState('');

  const parsed = useMemo(() => {
    if (!input.trim()) return null;
    return parseQuickAdd(input, store.categories, todayISO);
  }, [input, store.categories, todayISO]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parsed) return;

    const fallbackCat = store.categories[0]?.id ?? 'cat-kerja';
    if (parsed.kind === 'task') {
      saveTask({
        title: parsed.title,
        dueDate: parsed.date,
        dueTime: '',
        priority: parsed.priority,
        status: 'todo',
        subtasks: [],
        categoryId: parsed.categoryId ?? fallbackCat,
        reminders: [],
      });
    } else {
      saveEvent({
        title: parsed.title,
        date: parsed.date,
        startTime: parsed.startTime,
        endTime: parsed.endTime,
        location: parsed.location,
        description: '',
        categoryId: parsed.categoryId ?? fallbackCat,
        recurrence: { freq: 'none', interval: 1 },
        reminders: [{ id: 'rem-qa', offsetMinutes: 10, channel: 'push' }],
      });
    }
    setInput('');
  };

  return (
    <div className="no-print bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-3 shadow-sm">
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
        <div className="relative flex-1">
          <Sparkles className="w-4 h-4 text-indigo-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder='Quick add: "Rapat tim besok 10.00 #Kerja" atau "Tugas: Kirim laporan !tinggi"'
            aria-label="Quick add jadwal atau tugas"
            className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 jk-transition"
          />
          {input.trim() && (
            <button
              type="submit"
              title="Simpan cepat (Enter)"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 jk-transition"
            >
              <CornerDownLeft className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => openNewEventModal()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm jk-transition"
          >
            <CalendarPlus className="w-3.5 h-3.5" />
            <span>Acara</span>
          </button>
          <button
            type="button"
            onClick={() => openNewTaskModal()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 jk-transition"
          >
            <CheckSquare className="w-3.5 h-3.5" />
            <span>Tugas</span>
          </button>
          <button
            type="button"
            onClick={() => {
              createNote({ title: 'Catatan Baru', content: '# Catatan Baru\n\n' });
              setActiveTab('notes');
              pushToast({ title: 'Catatan baru dibuat', type: 'success' });
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 jk-transition"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Catatan</span>
          </button>
        </div>
      </form>

      {parsed && (
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300 px-1">
          <span className="px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-medium">
            {parsed.kind === 'task' ? '✓ Tugas' : '📅 Acara'}
          </span>
          <span className="font-medium text-slate-800 dark:text-slate-100">{parsed.title}</span>
          <span>· {formatDateShortIndonesian(parsed.date)}</span>
          {parsed.kind === 'event' && (
            <span>
              · {formatTimeDisplay(parsed.startTime, store.user.preferences.timeFormat)}–
              {formatTimeDisplay(parsed.endTime, store.user.preferences.timeFormat)}
            </span>
          )}
          {parsed.location && <span>· 📍 {parsed.location}</span>}
          {parsed.categoryId && (
            <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800">
              #{store.categories.find((c) => c.id === parsed.categoryId)?.name}
            </span>
          )}
          {parsed.kind === 'task' && (
            <span className="px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300">
              Prioritas: {parsed.priority === 'high' ? 'Tinggi' : parsed.priority === 'low' ? 'Rendah' : 'Sedang'}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
