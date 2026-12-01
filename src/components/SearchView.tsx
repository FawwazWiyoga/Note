'use client';

import React, { useMemo, useState } from 'react';
import { Calendar, CheckSquare, FileText, Search } from 'lucide-react';
import { useJadwalKu } from '@/context/JadwalKuContext';
import { formatDateIndonesian, formatTimeDisplay } from '@/lib/date-utils';

function HighlightText({ text, query }: { text: string; query: string }) {
  if (!query.trim()) return <>{text}</>;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === query.toLowerCase() ? (
          <mark
            key={i}
            className="bg-amber-200 dark:bg-amber-500/40 text-slate-900 dark:text-white rounded px-0.5"
          >
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

export function SearchView() {
  const {
    store,
    openEditEventModal,
    openEditTaskModal,
    setSelectedNoteId,
    setActiveTab,
  } = useJadwalKu();
  const [query, setQuery] = useState('');
  const timeFmt = store.user.preferences.timeFormat;

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return { events: [], tasks: [], notes: [] };
    }
    const events = store.events.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q)
    );
    const tasks = store.tasks.filter((t) => t.title.toLowerCase().includes(q));
    const notes = store.notes.filter(
      (n) =>
        !n.trashed &&
        (n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q) ||
          n.tags.some((tag) => tag.toLowerCase().includes(q)))
    );
    return { events, tasks, notes };
  }, [query, store.events, store.tasks, store.notes]);

  const totalCount = results.events.length + results.tasks.length + results.notes.length;

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm">
        <div className="relative">
          <Search className="w-5 h-5 text-indigo-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari acara, tugas, atau catatan..."
            autoFocus
            className="w-full pl-11 pr-4 py-3 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          />
        </div>
        {query.trim() && (
          <p className="text-xs text-slate-500 mt-2 px-1">
            Ditemukan {totalCount} hasil untuk &ldquo;{query}&rdquo;
          </p>
        )}
      </div>

      {!query.trim() ? (
        <div className="text-center py-12 text-slate-500 text-sm">
          Ketik kata kunci untuk mencari di seluruh Acara, Tugas, dan Catatan secara bersamaan.
        </div>
      ) : totalCount === 0 ? (
        <div className="text-center py-12 text-slate-500 text-sm">
          Tidak ada hasil yang cocok dengan kata kunci tersebut.
        </div>
      ) : (
        <div className="space-y-4">
          {results.events.length > 0 && (
            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-indigo-500" /> Acara ({results.events.length})
              </h3>
              {results.events.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => openEditEventModal(ev.id, ev.date)}
                  className="w-full text-left p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 jk-transition"
                >
                  <p className="text-sm font-semibold">
                    <HighlightText text={ev.title} query={query} />
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {formatDateIndonesian(ev.date)} · {formatTimeDisplay(ev.startTime, timeFmt)}–
                    {formatTimeDisplay(ev.endTime, timeFmt)}
                    {ev.location ? ` · ${ev.location}` : ''}
                  </p>
                </button>
              ))}
            </section>
          )}

          {results.tasks.length > 0 && (
            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <CheckSquare className="w-3.5 h-3.5 text-emerald-500" /> Tugas ({results.tasks.length})
              </h3>
              {results.tasks.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => openEditTaskModal(t.id)}
                  className="w-full text-left p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 jk-transition"
                >
                  <p className={`text-sm font-semibold ${t.status === 'done' ? 'line-through text-slate-400' : ''}`}>
                    <HighlightText text={t.title} query={query} />
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {t.dueDate ? formatDateIndonesian(t.dueDate) : 'Tanpa tenggat'} · Status:{' '}
                    {t.status === 'done' ? 'Selesai' : 'Belum selesai'}
                  </p>
                </button>
              ))}
            </section>
          )}

          {results.notes.length > 0 && (
            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-violet-500" /> Catatan ({results.notes.length})
              </h3>
              {results.notes.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    setSelectedNoteId(n.id);
                    setActiveTab('notes');
                  }}
                  className="w-full text-left p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 jk-transition"
                >
                  <p className="text-sm font-semibold">
                    <HighlightText text={n.title} query={query} />
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                    <HighlightText text={n.content} query={query} />
                  </p>
                </button>
              ))}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
