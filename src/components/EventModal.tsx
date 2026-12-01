'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  FileText,
  MapPin,
  Repeat,
  Trash2,
  X,
} from 'lucide-react';
import { useJadwalKu } from '@/context/JadwalKuContext';
import { RecurrenceFreq, ReminderConfig } from '@/types/jadwalku';
import { findConflictsForCandidate, validateEventTimes } from '@/lib/schedule-engine';
import { minutesToTime, timeToMinutes } from '@/lib/date-utils';
import { generateId } from '@/lib/storage';

const REMINDER_OPTIONS = [
  { label: '10 menit sebelumnya', offsetMinutes: 10 },
  { label: '30 menit sebelumnya', offsetMinutes: 30 },
  { label: '1 jam sebelumnya', offsetMinutes: 60 },
  { label: '1 hari sebelumnya', offsetMinutes: 1440 },
];

export function EventModal() {
  const {
    store,
    eventModalOpen,
    editingEventId,
    editingOccurrenceDate,
    selectedDate,
    closeEventModal,
    saveEvent,
    deleteEvent,
    createLinkedNoteForEvent,
    setSelectedNoteId,
    setActiveTab,
  } = useJadwalKu();

  const existingEvent = useMemo(
    () => (editingEventId ? store.events.find((e) => e.id === editingEventId) ?? null : null),
    [editingEventId, store.events]
  );

  const [title, setTitle] = useState('');
  const [date, setDate] = useState(selectedDate);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState(store.categories[0]?.id ?? 'cat-kerja');
  const [freq, setFreq] = useState<RecurrenceFreq>('none');
  const [interval, setInterval] = useState(1);
  const [until, setUntil] = useState('');
  const [reminders, setReminders] = useState<ReminderConfig[]>([
    { id: 'rem-init', offsetMinutes: 10, channel: 'push' },
  ]);
  const [editScope, setEditScope] = useState<'series' | 'single'>('series');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!eventModalOpen) return;
    setError(null);
    if (existingEvent) {
      const occDate = editingOccurrenceDate && !editingOccurrenceDate.includes('|')
        ? editingOccurrenceDate
        : existingEvent.date;
      const override = existingEvent.seriesOverrides?.[occDate];
      setTitle(override?.title ?? existingEvent.title);
      setDate(occDate);
      setStartTime(override?.startTime ?? existingEvent.startTime);
      setEndTime(override?.endTime ?? existingEvent.endTime);
      setLocation(override?.location ?? existingEvent.location);
      setDescription(override?.description ?? existingEvent.description);
      setCategoryId(override?.categoryId ?? existingEvent.categoryId);
      setFreq(existingEvent.recurrence.freq);
      setInterval(existingEvent.recurrence.interval || 1);
      setUntil(existingEvent.recurrence.until ?? '');
      setReminders(existingEvent.reminders);
      setEditScope(existingEvent.recurrence.freq !== 'none' ? 'single' : 'series');
    } else {
      let preDate = selectedDate;
      let preStart = '09:00';
      if (editingOccurrenceDate) {
        const [d, s] = editingOccurrenceDate.split('|');
        if (d) preDate = d;
        if (s) preStart = s;
      }
      setTitle('');
      setDate(preDate);
      setStartTime(preStart);
      setEndTime(minutesToTime(timeToMinutes(preStart) + 60));
      setLocation('');
      setDescription('');
      setCategoryId(store.categories[0]?.id ?? 'cat-kerja');
      setFreq('none');
      setInterval(1);
      setUntil('');
      setReminders([{ id: generateId('rem'), offsetMinutes: 10, channel: 'push' }]);
      setEditScope('series');
    }
  }, [eventModalOpen, existingEvent, editingOccurrenceDate, selectedDate, store.categories]);

  const timeError = validateEventTimes(startTime, endTime);
  const conflicts = useMemo(() => {
    if (!eventModalOpen || timeError) return [];
    return findConflictsForCandidate(
      store.events,
      date,
      startTime,
      endTime,
      editingEventId ?? undefined
    );
  }, [eventModalOpen, timeError, store.events, date, startTime, endTime, editingEventId]);

  const linkedNotes = useMemo(() => {
    if (!existingEvent) return [];
    const noteIds = store.noteLinks
      .filter((l) => l.targetType === 'event' && l.targetId === existingEvent.id)
      .map((l) => l.noteId);
    return store.notes.filter((n) => noteIds.includes(n.id) && !n.trashed);
  }, [existingEvent, store.noteLinks, store.notes]);

  if (!eventModalOpen) return null;

  const toggleReminder = (offsetMinutes: number) => {
    setReminders((prev) => {
      const exists = prev.some((r) => r.offsetMinutes === offsetMinutes);
      if (exists) return prev.filter((r) => r.offsetMinutes !== offsetMinutes);
      return [...prev, { id: generateId('rem'), offsetMinutes, channel: 'push' }];
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Judul acara wajib diisi.');
      return;
    }
    const tErr = validateEventTimes(startTime, endTime);
    if (tErr) {
      setError(tErr);
      return;
    }
    saveEvent(
      {
        title: title.trim(),
        date,
        startTime,
        endTime,
        location: location.trim(),
        description: description.trim(),
        categoryId,
        recurrence: {
          freq,
          interval: Math.max(1, interval),
          until: until || undefined,
          exceptions: existingEvent?.recurrence.exceptions,
        },
        reminders,
        seriesOverrides: existingEvent?.seriesOverrides,
      },
      editingEventId,
      editScope,
      editingOccurrenceDate
    );
    closeEventModal();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-modal-title"
    >
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 id="event-modal-title" className="text-lg font-semibold">
            {existingEvent ? 'Edit Acara' : 'Buat Acara Baru'}
          </h2>
          <button
            type="button"
            onClick={closeEventModal}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Tutup modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-sm">
            {error}
          </div>
        )}

        {conflicts.length > 0 && (
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-xs flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <div>
              <p className="font-semibold">Peringatan Bentrok Jadwal</p>
              <p>
                Bertumpuk dengan: {conflicts.map((c) => `${c.title} (${c.startTime}–${c.endTime})`).join(', ')}
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Judul Acara *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Rapat Review Desain"
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              autoFocus
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Tanggal
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Jam Mulai
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Jam Selesai
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Kategori
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              >
                {store.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> Lokasi
                </span>
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Ruang rapat / tautan Meet"
                className="w-full px-3 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Deskripsi
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Agenda atau catatan singkat acara..."
              className="w-full px-3 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            />
          </div>

          {/* Pengulangan (FR-S-05) */}
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <Repeat className="w-3.5 h-3.5 text-indigo-500" />
              <span>Pengulangan</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <select
                value={freq}
                onChange={(e) => setFreq(e.target.value as RecurrenceFreq)}
                className="px-2.5 py-1.5 text-xs rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
              >
                <option value="none">Tidak berulang</option>
                <option value="daily">Harian</option>
                <option value="weekly">Mingguan</option>
                <option value="monthly">Bulanan</option>
                <option value="yearly">Tahunan</option>
              </select>
              {freq !== 'none' && (
                <>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={interval}
                    onChange={(e) => setInterval(Number(e.target.value) || 1)}
                    title="Setiap berapa interval"
                    className="px-2.5 py-1.5 text-xs rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                    placeholder="Interval"
                  />
                  <input
                    type="date"
                    value={until}
                    onChange={(e) => setUntil(e.target.value)}
                    title="Berakhir pada tanggal (opsional)"
                    className="px-2.5 py-1.5 text-xs rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                  />
                </>
              )}
            </div>
            {existingEvent && existingEvent.recurrence.freq !== 'none' && (
              <div className="flex items-center gap-4 pt-1 text-xs">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="editScope"
                    checked={editScope === 'single'}
                    onChange={() => setEditScope('single')}
                  />
                  <span>Hanya tanggal ini</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="editScope"
                    checked={editScope === 'series'}
                    onChange={() => setEditScope('series')}
                  />
                  <span>Seluruh seri</span>
                </label>
              </div>
            )}
          </div>

          {/* Pengingat (FR-S-06) */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400">
              <Bell className="w-3.5 h-3.5 text-indigo-500" />
              <span>Pengingat</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {REMINDER_OPTIONS.map((opt) => {
                const active = reminders.some((r) => r.offsetMinutes === opt.offsetMinutes);
                return (
                  <button
                    key={opt.offsetMinutes}
                    type="button"
                    onClick={() => toggleReminder(opt.offsetMinutes)}
                    className={`px-2.5 py-1 rounded-lg text-xs border jk-transition ${
                      active
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Integrasi Catatan (7.3) */}
          {existingEvent && (
            <div className="p-3 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/70 dark:border-indigo-900 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-indigo-900 dark:text-indigo-200 inline-flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" /> Catatan Tertaut ({linkedNotes.length})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    createLinkedNoteForEvent(existingEvent.id, editingOccurrenceDate ?? undefined);
                    closeEventModal();
                  }}
                  className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  + Tambah Catatan
                </button>
              </div>
              {linkedNotes.length > 0 && (
                <div className="space-y-1">
                  {linkedNotes.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        setSelectedNoteId(n.id);
                        setActiveTab('notes');
                        closeEventModal();
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-indigo-400 border border-slate-200 dark:border-slate-700 truncate"
                    >
                      📝 {n.title}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
            {existingEvent ? (
              <button
                type="button"
                onClick={() => {
                  deleteEvent(existingEvent.id, editScope, editingOccurrenceDate);
                  closeEventModal();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
              >
                <Trash2 className="w-4 h-4" /> Hapus
              </button>
            ) : (
              <div />
            )}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={closeEventModal}
                className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm"
              >
                Simpan Acara
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
