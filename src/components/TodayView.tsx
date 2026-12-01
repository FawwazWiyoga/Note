'use client';

import React, { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  FileText,
  MapPin,
  NotebookPen,
  Plus,
} from 'lucide-react';
import { useJadwalKu } from '@/context/JadwalKuContext';
import {
  formatDateIndonesian,
  formatTimeDisplay,
  getNowInTimezone,
  getTimezoneLabel,
  timeToMinutes,
} from '@/lib/date-utils';
import { expandEventOccurrences } from '@/lib/schedule-engine';

export function TodayView() {
  const {
    store,
    todayISO,
    activeCategoryFilter,
    setActiveCategoryFilter,
    openNewEventModal,
    openEditEventModal,
    openNewTaskModal,
    openEditTaskModal,
    toggleTaskStatus,
    toggleSubtask,
    rescheduleTaskToTomorrow,
    createLinkedNoteForEvent,
    openOrCreateDailyNote,
    setActiveTab,
    setSelectedNoteId,
  } = useJadwalKu();

  const timeFmt = store.user.preferences.timeFormat;

  const todayOccurrences = useMemo(() => {
    const list = expandEventOccurrences(store.events, todayISO, todayISO);
    if (activeCategoryFilter === 'all') return list;
    return list.filter((o) => o.categoryId === activeCategoryFilter);
  }, [store.events, todayISO, activeCategoryFilter]);

  const nowMinutes = useMemo(() => {
    const now = getNowInTimezone(store.user.preferences.timezone);
    return now.getHours() * 60 + now.getMinutes();
  }, [store.user.preferences.timezone]);

  const nextEvent = useMemo(() => {
    return todayOccurrences.find((ev) => timeToMinutes(ev.endTime) > nowMinutes) ?? null;
  }, [todayOccurrences, nowMinutes]);

  const { todayTasks, overdueTasks } = useMemo(() => {
    const filtered = store.tasks.filter((t) =>
      activeCategoryFilter === 'all' ? true : t.categoryId === activeCategoryFilter
    );
    const overdue = filtered.filter(
      (t) => t.status === 'todo' && t.dueDate && t.dueDate < todayISO
    );
    const today = filtered
      .filter((t) => t.dueDate === todayISO || (!t.dueDate && t.status === 'todo'))
      .sort((a, b) => {
        if (a.status !== b.status) return a.status === 'todo' ? -1 : 1;
        const order = { high: 0, medium: 1, low: 2 };
        return order[a.priority] - order[b.priority];
      });
    return { todayTasks: today, overdueTasks: overdue };
  }, [store.tasks, todayISO, activeCategoryFilter]);

  const remainingTaskCount = todayTasks.filter((t) => t.status === 'todo').length;

  const getCategory = (id: string) => store.categories.find((c) => c.id === id);

  const getLinkedNoteForEvent = (eventId: string) => {
    const link = store.noteLinks.find((l) => l.targetType === 'event' && l.targetId === eventId);
    if (!link) return null;
    return store.notes.find((n) => n.id === link.noteId && !n.trashed) ?? null;
  };

  return (
    <div className="space-y-5">
      {/* Header & Ringkasan Hari Ini (FR-S-11) */}
      <div className="bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-600 text-white rounded-2xl p-5 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-indigo-100 text-xs font-medium uppercase tracking-wider">
              Ringkasan Hari Ini · {getTimezoneLabel(store.user.preferences.timezone)}
            </p>
            <h1 className="text-xl sm:text-2xl font-bold mt-1">
              {formatDateIndonesian(todayISO)}
            </h1>
            <p className="text-indigo-100 text-sm mt-1">
              Halo, {store.user.name.split(' ')[0]}! Satu ruang tenang untuk hari Anda.
            </p>
          </div>

          <button
            type="button"
            onClick={() => openOrCreateDailyNote(todayISO)}
            className="inline-flex items-center gap-2 self-start md:self-auto px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-xs text-sm font-medium jk-transition"
          >
            <NotebookPen className="w-4 h-4" />
            <span>Catatan Harian</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5">
          <div className="bg-white/12 backdrop-blur-xs rounded-xl p-3.5">
            <p className="text-xs text-indigo-100">Acara Hari Ini</p>
            <p className="text-2xl font-bold mt-0.5">{todayOccurrences.length}</p>
          </div>
          <div className="bg-white/12 backdrop-blur-xs rounded-xl p-3.5">
            <p className="text-xs text-indigo-100">Tugas Tersisa</p>
            <p className="text-2xl font-bold mt-0.5">{remainingTaskCount}</p>
          </div>
          <div className="bg-white/12 backdrop-blur-xs rounded-xl p-3.5">
            <p className="text-xs text-indigo-100">Acara Berikutnya</p>
            {nextEvent ? (
              <p className="text-sm font-semibold mt-1 truncate">
                {formatTimeDisplay(nextEvent.startTime, timeFmt)} · {nextEvent.title}
              </p>
            ) : (
              <p className="text-sm text-indigo-100 mt-1">Tidak ada acara tersisa</p>
            )}
          </div>
        </div>
      </div>

      {/* Category Filter Pills (FR-S-07) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setActiveCategoryFilter('all')}
          className={`px-3 py-1.5 rounded-full text-xs font-medium shrink-0 jk-transition ${
            activeCategoryFilter === 'all'
              ? 'bg-indigo-600 text-white'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
          }`}
        >
          Semua Kategori
        </button>
        {store.categories.map((cat) => {
          const active = activeCategoryFilter === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategoryFilter(active ? 'all' : cat.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium shrink-0 jk-transition border ${
                active
                  ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: cat.color }}
              />
              {cat.name}
            </button>
          );
        })}
      </div>

      {/* Main Two-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Timeline Acara Hari Ini */}
        <section className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-500" />
              <span>Jadwal Hari Ini</span>
            </h2>
            <button
              type="button"
              onClick={() => openNewEventModal(todayISO)}
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Acara
            </button>
          </div>

          {todayOccurrences.length === 0 ? (
            <div className="text-center py-10 px-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-dashed border-slate-200 dark:border-slate-700">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Belum ada jadwal hari ini. Mulai rencanakan?
              </p>
              <button
                type="button"
                onClick={() => openNewEventModal(todayISO)}
                className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-700"
              >
                <Plus className="w-3.5 h-3.5" /> Buat Acara Pertama
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {todayOccurrences.map((occ) => {
                const cat = getCategory(occ.categoryId);
                const linkedNote = getLinkedNoteForEvent(occ.eventId);
                return (
                  <div
                    key={occ.occurrenceId}
                    className="group relative flex items-stretch gap-3 p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 hover:bg-slate-100/80 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60 jk-transition"
                  >
                    <div
                      className="w-1 rounded-full shrink-0"
                      style={{ backgroundColor: cat?.color ?? '#6366f1' }}
                    />
                    <div
                      className="flex-1 min-w-0 cursor-pointer"
                      onClick={() => openEditEventModal(occ.eventId, occ.date)}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatTimeDisplay(occ.startTime, timeFmt)} –{' '}
                          {formatTimeDisplay(occ.endTime, timeFmt)}
                        </span>
                        {cat && (
                          <span
                            className="text-[11px] px-2 py-0.5 rounded-full font-medium"
                            style={{
                              backgroundColor: `${cat.color}18`,
                              color: cat.color,
                            }}
                          >
                            {cat.name}
                          </span>
                        )}
                        {occ.hasConflict && (
                          <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 font-medium">
                            <AlertTriangle className="w-3 h-3" /> Bentrok
                          </span>
                        )}
                      </div>

                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1 truncate">
                        {occ.title}
                      </h3>

                      {occ.location && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {occ.location}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {linkedNote ? (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedNoteId(linkedNote.id);
                            setActiveTab('notes');
                          }}
                          title={`Buka catatan: ${linkedNote.title}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 jk-transition"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Catatan</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => createLinkedNoteForEvent(occ.eventId, occ.date)}
                          title="Tambah Catatan untuk acara ini"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:text-indigo-600 hover:bg-white dark:hover:bg-slate-700 jk-transition"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">+ Catatan</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Tugas Prioritas & Terlambat */}
        <section className="lg:col-span-5 space-y-4">
          {overdueTasks.length > 0 && (
            <div className="bg-amber-50/70 dark:bg-amber-950/25 rounded-2xl border border-amber-200 dark:border-amber-900/60 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                  Tugas Terlewat ({overdueTasks.length})
                </h2>
              </div>
              <div className="space-y-2">
                {overdueTasks.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-amber-200/70 dark:border-amber-900/50"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <button
                        type="button"
                        onClick={() => toggleTaskStatus(t.id)}
                        className="text-slate-400 hover:text-indigo-600 shrink-0"
                        aria-label={`Tandai ${t.title} selesai`}
                      >
                        <Circle className="w-4 h-4" />
                      </button>
                      <span className="text-xs font-medium truncate">{t.title}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => rescheduleTaskToTomorrow(t.id)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200 hover:bg-amber-200 shrink-0"
                    >
                      <span>Besok</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Tugas Hari Ini</h2>
              <button
                type="button"
                onClick={() => openNewTaskModal(todayISO)}
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                <Plus className="w-3.5 h-3.5" /> Tambah Tugas
              </button>
            </div>

            {todayTasks.length === 0 ? (
              <div className="text-center py-8 px-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-dashed border-slate-200 dark:border-slate-700">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Belum ada tugas untuk hari ini.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {todayTasks.map((task) => {
                  const isDone = task.status === 'done';
                  const cat = getCategory(task.categoryId);
                  const prioBadge =
                    task.priority === 'high'
                      ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-300'
                      : task.priority === 'low'
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                      : 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300';

                  return (
                    <div
                      key={task.id}
                      className={`p-3 rounded-xl border jk-transition ${
                        isDone
                          ? 'bg-slate-50/50 dark:bg-slate-800/20 border-slate-200/50 dark:border-slate-800 opacity-70'
                          : 'bg-slate-50/80 dark:bg-slate-800/50 border-slate-200/70 dark:border-slate-700/60'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <button
                          type="button"
                          onClick={() => toggleTaskStatus(task.id)}
                          className="mt-0.5 text-indigo-600 dark:text-indigo-400 shrink-0 jk-transition"
                          aria-label={`Tandai ${task.title} selesai`}
                        >
                          {isDone ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                          ) : (
                            <Circle className="w-5 h-5 text-slate-400 hover:text-indigo-500" />
                          )}
                        </button>
                        <div
                          className="flex-1 min-w-0 cursor-pointer"
                          onClick={() => openEditTaskModal(task.id)}
                        >
                          <p
                            className={`text-sm font-medium ${
                              isDone ? 'line-through text-slate-400' : 'text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            {task.title}
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5 mt-1">
                            <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${prioBadge}`}>
                              {task.priority === 'high'
                                ? 'Tinggi'
                                : task.priority === 'low'
                                ? 'Rendah'
                                : 'Sedang'}
                            </span>
                            {task.dueTime && (
                              <span className="text-[11px] text-slate-500">
                                ⏰ {formatTimeDisplay(task.dueTime, timeFmt)}
                              </span>
                            )}
                            {cat && (
                              <span
                                className="text-[11px] px-2 py-0.5 rounded-full"
                                style={{ backgroundColor: `${cat.color}18`, color: cat.color }}
                              >
                                {cat.name}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {task.subtasks.length > 0 && (
                        <div className="mt-2 pl-7 space-y-1">
                          {task.subtasks.map((sub) => (
                            <label
                              key={sub.id}
                              className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={sub.done}
                                onChange={() => toggleSubtask(task.id, sub.id)}
                                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                              />
                              <span className={sub.done ? 'line-through text-slate-400' : ''}>
                                {sub.title}
                              </span>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
