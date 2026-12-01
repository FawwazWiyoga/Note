'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import {
  AppTab,
  CalendarViewMode,
  Category,
  EventItem,
  JadwalKuStore,
  Notebook,
  NoteItem,
  NoteLink,
  Priority,
  TaskItem,
  UserPreferences,
} from '@/types/jadwalku';
import {
  generateId,
  loadStore,
  resetStore,
  saveStore,
} from '@/lib/storage';
import {
  addDaysISO,
  formatDateIndonesian,
  formatDateISO,
  getNowInTimezone,
  isWithinQuietHours,
  timeToMinutes,
} from '@/lib/date-utils';
import { createDefaultStore } from '@/lib/default-data';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type?: 'info' | 'success' | 'warning' | 'error';
}

interface JadwalKuContextValue {
  store: JadwalKuStore;
  hydrated: boolean;
  isOnline: boolean;
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  calendarView: CalendarViewMode;
  setCalendarView: (view: CalendarViewMode) => void;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  todayISO: string;
  selectedNoteId: string | null;
  setSelectedNoteId: (id: string | null) => void;
  activeCategoryFilter: string | 'all';
  setActiveCategoryFilter: (catId: string | 'all') => void;
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;

  // Modals
  eventModalOpen: boolean;
  editingEventId: string | null;
  editingOccurrenceDate: string | null;
  openNewEventModal: (prefillDate?: string, prefillStart?: string) => void;
  openEditEventModal: (eventId: string, occurrenceDate?: string) => void;
  closeEventModal: () => void;

  taskModalOpen: boolean;
  editingTaskId: string | null;
  openNewTaskModal: (prefillDate?: string) => void;
  openEditTaskModal: (taskId: string) => void;
  closeTaskModal: () => void;

  // Event actions
  saveEvent: (
    data: Omit<EventItem, 'id' | 'createdAt' | 'updatedAt'>,
    editId?: string | null,
    scope?: 'series' | 'single',
    occurrenceDate?: string | null
  ) => void;
  deleteEvent: (
    eventId: string,
    scope?: 'series' | 'single',
    occurrenceDate?: string | null
  ) => void;
  rescheduleEventTime: (eventId: string, newDate: string, newStartTime: string, newEndTime: string) => void;

  // Task actions
  saveTask: (data: Omit<TaskItem, 'id' | 'createdAt' | 'updatedAt'>, editId?: string | null) => TaskItem;
  toggleTaskStatus: (taskId: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  deleteTask: (taskId: string) => void;
  rescheduleTaskToTomorrow: (taskId: string) => void;

  // Category actions
  addCategory: (name: string, color: string) => void;
  deleteCategory: (categoryId: string) => void;

  // Notebook & Note actions
  addNotebook: (name: string, icon: string) => Notebook;
  createNote: (params?: {
    notebookId?: string;
    title?: string;
    content?: string;
    tags?: string[];
    isDailyNote?: boolean;
    dailyDate?: string;
    linkTarget?: { targetType: 'event' | 'task'; targetId: string };
  }) => NoteItem;
  openOrCreateDailyNote: (dateISO: string) => NoteItem;
  createLinkedNoteForEvent: (eventId: string, occurrenceDate?: string) => NoteItem;
  updateNote: (noteId: string, patch: Partial<NoteItem>, saveVersion?: boolean) => void;
  restoreNoteVersion: (noteId: string, versionId: string) => void;
  trashNote: (noteId: string) => void;
  restoreNote: (noteId: string) => void;
  permanentlyDeleteNote: (noteId: string) => void;

  // NoteLink actions
  linkNoteToTarget: (noteId: string, targetType: 'event' | 'task', targetId: string) => void;
  unlinkNoteFromTarget: (linkId: string) => void;
  convertChecklistLineToTask: (lineText: string, noteId: string) => TaskItem;

  // Profile & Preferences
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  updateUserProfile: (patch: { name?: string; email?: string; isGuest?: boolean }) => void;
  resetAllData: () => void;
}

const JadwalKuContext = createContext<JadwalKuContextValue | null>(null);

export function JadwalKuProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<JadwalKuStore>(() => createDefaultStore());
  const [hydrated, setHydrated] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [activeTab, setActiveTab] = useState<AppTab>('today');
  const [calendarView, setCalendarView] = useState<CalendarViewMode>('day');
  const [selectedDate, setSelectedDate] = useState<string>(() => formatDateISO(new Date()));
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string | 'all'>('all');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [editingOccurrenceDate, setEditingOccurrenceDate] = useState<string | null>(null);

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

  const firedRemindersRef = useRef<Set<string>>(new Set());

  const todayISO = formatDateISO(getNowInTimezone(store.user.preferences.timezone));

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = generateId('toast');
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Load from localStorage on mount + register Service Worker
  useEffect(() => {
    const loaded = loadStore();
    setStore(loaded);
    const initialToday = formatDateISO(getNowInTimezone(loaded.user.preferences.timezone));
    setSelectedDate(initialToday);
    if (loaded.notes.length > 0) {
      const firstActive = loaded.notes.find((n) => !n.trashed && !n.archived);
      if (firstActive) setSelectedNoteId(firstActive.id);
    }
    setHydrated(true);

    setIsOnline(typeof navigator !== 'undefined' ? navigator.onLine : true);
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Persist to localStorage on store change
  useEffect(() => {
    if (hydrated) {
      saveStore(store);
    }
  }, [store, hydrated]);

  // Apply theme (light/dark/auto)
  useEffect(() => {
    const theme = store.user.preferences.theme;
    const root = document.documentElement;
    const apply = (isDark: boolean) => {
      root.classList.toggle('dark', isDark);
    };
    if (theme === 'dark') {
      apply(true);
    } else if (theme === 'light') {
      apply(false);
    } else {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      apply(mq.matches);
      const handler = (e: MediaQueryListEvent) => apply(e.matches);
      mq.addEventListener('change', handler);
      return () => mq.removeEventListener('change', handler);
    }
  }, [store.user.preferences.theme]);

  // Reminder ticker (FR-S-06 + Quiet Hours FR-A-04)
  useEffect(() => {
    if (!hydrated || !store.user.preferences.notificationsEnabled) return;
    const checkReminders = () => {
      const now = getNowInTimezone(store.user.preferences.timezone);
      const nowDate = formatDateISO(now);
      const nowHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const nowMin = timeToMinutes(nowHHMM);

      if (
        store.user.preferences.quietHoursEnabled &&
        isWithinQuietHours(
          nowHHMM,
          store.user.preferences.quietHoursStart,
          store.user.preferences.quietHoursEnd
        )
      ) {
        return;
      }

      for (const ev of store.events) {
        if (ev.date !== nowDate) continue;
        const evMin = timeToMinutes(ev.startTime);
        for (const rem of ev.reminders) {
          const triggerMin = evMin - rem.offsetMinutes;
          const key = `${ev.id}-${nowDate}-${rem.id}`;
          if (Math.abs(nowMin - triggerMin) <= 1 && !firedRemindersRef.current.has(key)) {
            firedRemindersRef.current.add(key);
            pushToast({
              title: `Pengingat: ${ev.title}`,
              description: `Mulai pukul ${ev.startTime}${ev.location ? ` di ${ev.location}` : ''}`,
              type: 'info',
            });
            if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
              new Notification(`JadwalKu: ${ev.title}`, {
                body: `Mulai pukul ${ev.startTime}`,
              });
            }
          }
        }
      }
    };
    checkReminders();
    const interval = setInterval(checkReminders, 30000);
    return () => clearInterval(interval);
  }, [hydrated, store.events, store.user.preferences, pushToast]);

  const openNewEventModal = useCallback(
    (prefillDate?: string, prefillStart?: string) => {
      setEditingEventId(null);
      setEditingOccurrenceDate(prefillStart ? `${prefillDate ?? selectedDate}|${prefillStart}` : prefillDate ?? selectedDate);
      setEventModalOpen(true);
    },
    [selectedDate]
  );

  const openEditEventModal = useCallback((eventId: string, occurrenceDate?: string) => {
    setEditingEventId(eventId);
    setEditingOccurrenceDate(occurrenceDate ?? null);
    setEventModalOpen(true);
  }, []);

  const closeEventModal = useCallback(() => {
    setEventModalOpen(false);
    setEditingEventId(null);
    setEditingOccurrenceDate(null);
  }, []);

  const openNewTaskModal = useCallback((prefillDate?: string) => {
    setEditingTaskId(null);
    if (prefillDate) setSelectedDate(prefillDate);
    setTaskModalOpen(true);
  }, []);

  const openEditTaskModal = useCallback((taskId: string) => {
    setEditingTaskId(taskId);
    setTaskModalOpen(true);
  }, []);

  const closeTaskModal = useCallback(() => {
    setTaskModalOpen(false);
    setEditingTaskId(null);
  }, []);

  const saveEvent = useCallback(
    (
      data: Omit<EventItem, 'id' | 'createdAt' | 'updatedAt'>,
      editId?: string | null,
      scope: 'series' | 'single' = 'series',
      occurrenceDate?: string | null
    ) => {
      const now = new Date().toISOString();
      setStore((prev) => {
        if (!editId) {
          const newEvent: EventItem = {
            ...data,
            id: generateId('ev'),
            createdAt: now,
            updatedAt: now,
          };
          return { ...prev, events: [...prev.events, newEvent] };
        }
        return {
          ...prev,
          events: prev.events.map((ev) => {
            if (ev.id !== editId) return ev;
            if (scope === 'single' && occurrenceDate) {
              return {
                ...ev,
                seriesOverrides: {
                  ...(ev.seriesOverrides ?? {}),
                  [occurrenceDate]: {
                    title: data.title,
                    startTime: data.startTime,
                    endTime: data.endTime,
                    location: data.location,
                    description: data.description,
                    categoryId: data.categoryId,
                  },
                },
                updatedAt: now,
              };
            }
            return {
              ...ev,
              ...data,
              updatedAt: now,
            };
          }),
        };
      });
      pushToast({
        title: editId ? 'Acara diperbarui' : 'Acara ditambahkan',
        description: data.title,
        type: 'success',
      });
    },
    [pushToast]
  );

  const deleteEvent = useCallback(
    (eventId: string, scope: 'series' | 'single' = 'series', occurrenceDate?: string | null) => {
      setStore((prev) => {
        if (scope === 'single' && occurrenceDate) {
          return {
            ...prev,
            events: prev.events.map((ev) =>
              ev.id === eventId
                ? {
                    ...ev,
                    recurrence: {
                      ...ev.recurrence,
                      exceptions: [...(ev.recurrence.exceptions ?? []), occurrenceDate],
                    },
                  }
                : ev
            ),
          };
        }
        return {
          ...prev,
          events: prev.events.filter((ev) => ev.id !== eventId),
          noteLinks: prev.noteLinks.filter(
            (l) => !(l.targetType === 'event' && l.targetId === eventId)
          ),
        };
      });
      pushToast({ title: 'Acara dihapus', type: 'info' });
    },
    [pushToast]
  );

  const rescheduleEventTime = useCallback(
    (eventId: string, newDate: string, newStartTime: string, newEndTime: string) => {
      const now = new Date().toISOString();
      setStore((prev) => ({
        ...prev,
        events: prev.events.map((ev) =>
          ev.id === eventId
            ? { ...ev, date: newDate, startTime: newStartTime, endTime: newEndTime, updatedAt: now }
            : ev
        ),
      }));
      pushToast({
        title: 'Jadwal dipindahkan',
        description: `${newDate} · ${newStartTime}–${newEndTime}`,
        type: 'success',
      });
    },
    [pushToast]
  );

  const saveTask = useCallback(
    (data: Omit<TaskItem, 'id' | 'createdAt' | 'updatedAt'>, editId?: string | null): TaskItem => {
      const now = new Date().toISOString();
      let createdOrUpdated: TaskItem = {
        ...data,
        id: editId ?? generateId('task'),
        createdAt: now,
        updatedAt: now,
      };
      setStore((prev) => {
        if (!editId) {
          return { ...prev, tasks: [...prev.tasks, createdOrUpdated] };
        }
        return {
          ...prev,
          tasks: prev.tasks.map((t) => {
            if (t.id !== editId) return t;
            createdOrUpdated = { ...t, ...data, updatedAt: now };
            return createdOrUpdated;
          }),
        };
      });
      pushToast({
        title: editId ? 'Tugas diperbarui' : 'Tugas ditambahkan',
        description: data.title,
        type: 'success',
      });
      return createdOrUpdated;
    },
    [pushToast]
  );

  const toggleTaskStatus = useCallback((taskId: string) => {
    const now = new Date().toISOString();
    setStore((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => {
        if (t.id !== taskId) return t;
        const nextStatus = t.status === 'done' ? 'todo' : 'done';
        return {
          ...t,
          status: nextStatus,
          completedAt: nextStatus === 'done' ? now : undefined,
          updatedAt: now,
        };
      }),
    }));
  }, []);

  const toggleSubtask = useCallback((taskId: string, subtaskId: string) => {
    const now = new Date().toISOString();
    setStore((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => {
        if (t.id !== taskId) return t;
        return {
          ...t,
          subtasks: t.subtasks.map((s) => (s.id === subtaskId ? { ...s, done: !s.done } : s)),
          updatedAt: now,
        };
      }),
    }));
  }, []);

  const deleteTask = useCallback(
    (taskId: string) => {
      setStore((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== taskId),
        noteLinks: prev.noteLinks.filter(
          (l) => !(l.targetType === 'task' && l.targetId === taskId)
        ),
      }));
      pushToast({ title: 'Tugas dihapus', type: 'info' });
    },
    [pushToast]
  );

  const rescheduleTaskToTomorrow = useCallback(
    (taskId: string) => {
      const tomorrow = addDaysISO(todayISO, 1);
      const now = new Date().toISOString();
      setStore((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId ? { ...t, dueDate: tomorrow, updatedAt: now } : t
        ),
      }));
      pushToast({
        title: 'Tugas dijadwalkan ulang',
        description: `Dipindahkan ke besok (${formatDateIndonesian(tomorrow, false)})`,
        type: 'success',
      });
    },
    [todayISO, pushToast]
  );

  const addCategory = useCallback((name: string, color: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const cat: Category = { id: generateId('cat'), name: trimmed, color };
    setStore((prev) => ({ ...prev, categories: [...prev.categories, cat] }));
  }, []);

  const deleteCategory = useCallback((categoryId: string) => {
    setStore((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== categoryId),
    }));
  }, []);

  const addNotebook = useCallback((name: string, icon: string): Notebook => {
    const nb: Notebook = { id: generateId('nb'), name: name.trim() || 'Folder Baru', icon: icon || '📁' };
    setStore((prev) => ({ ...prev, notebooks: [...prev.notebooks, nb] }));
    return nb;
  }, []);

  const createNote = useCallback(
    (params?: {
      notebookId?: string;
      title?: string;
      content?: string;
      tags?: string[];
      isDailyNote?: boolean;
      dailyDate?: string;
      linkTarget?: { targetType: 'event' | 'task'; targetId: string };
    }): NoteItem => {
      const now = new Date().toISOString();
      const newNote: NoteItem = {
        id: generateId('note'),
        notebookId: params?.notebookId ?? store.notebooks[0]?.id ?? 'nb-umum',
        title: params?.title ?? 'Catatan Tanpa Judul',
        content: params?.content ?? '',
        tags: params?.tags ?? [],
        pinned: false,
        archived: false,
        trashed: false,
        isDailyNote: params?.isDailyNote,
        dailyDate: params?.dailyDate,
        versions: [],
        createdAt: now,
        updatedAt: now,
      };
      setStore((prev) => {
        const nextLinks: NoteLink[] = params?.linkTarget
          ? [
              ...prev.noteLinks,
              {
                id: generateId('link'),
                noteId: newNote.id,
                targetType: params.linkTarget.targetType,
                targetId: params.linkTarget.targetId,
              },
            ]
          : prev.noteLinks;
        return {
          ...prev,
          notes: [newNote, ...prev.notes],
          noteLinks: nextLinks,
        };
      });
      setSelectedNoteId(newNote.id);
      return newNote;
    },
    [store.notebooks]
  );

  const openOrCreateDailyNote = useCallback(
    (dateISO: string): NoteItem => {
      const existing = store.notes.find(
        (n) => !n.trashed && n.isDailyNote && n.dailyDate === dateISO
      );
      if (existing) {
        setSelectedNoteId(existing.id);
        setActiveTab('notes');
        return existing;
      }
      const created = createNote({
        notebookId: store.notebooks.find((nb) => nb.id === 'nb-harian')?.id ?? store.notebooks[0]?.id,
        title: `Catatan Harian — ${formatDateIndonesian(dateISO)}`,
        content: `# ${formatDateIndonesian(dateISO)}\n\n## Fokus Hari Ini\n- [ ] \n\n## Catatan & Pikiran\n`,
        tags: ['harian'],
        isDailyNote: true,
        dailyDate: dateISO,
      });
      setActiveTab('notes');
      return created;
    },
    [store.notes, store.notebooks, createNote]
  );

  const createLinkedNoteForEvent = useCallback(
    (eventId: string): NoteItem => {
      const existingLink = store.noteLinks.find(
        (l) => l.targetType === 'event' && l.targetId === eventId
      );
      if (existingLink) {
        const existingNote = store.notes.find((n) => n.id === existingLink.noteId && !n.trashed);
        if (existingNote) {
          setSelectedNoteId(existingNote.id);
          setActiveTab('notes');
          return existingNote;
        }
      }
      const ev = store.events.find((e) => e.id === eventId);
      const title = ev ? `Notulen: ${ev.title}` : 'Catatan Acara';
      const content = ev
        ? `# ${ev.title}\n\n**Waktu:** ${formatDateIndonesian(ev.date)} · ${ev.startTime}–${ev.endTime}\n${ev.location ? `**Lokasi:** ${ev.location}\n` : ''}\n## Poin Pembahasan\n- \n\n## Tindak Lanjut\n- [ ] `
        : '# Catatan Acara\n\n';
      const created = createNote({
        notebookId: store.notebooks.find((nb) => nb.id === 'nb-rapat')?.id ?? store.notebooks[0]?.id,
        title,
        content,
        tags: ['acara'],
        linkTarget: { targetType: 'event', targetId: eventId },
      });
      setActiveTab('notes');
      pushToast({ title: 'Catatan tertaut dibuat', description: title, type: 'success' });
      return created;
    },
    [store.noteLinks, store.notes, store.events, store.notebooks, createNote, pushToast]
  );

  const updateNote = useCallback(
    (noteId: string, patch: Partial<NoteItem>, saveVersion = false) => {
      const now = new Date().toISOString();
      setStore((prev) => ({
        ...prev,
        notes: prev.notes.map((n) => {
          if (n.id !== noteId) return n;
          let versions = n.versions;
          if (saveVersion) {
            const latest = versions[0];
            if (!latest || latest.content !== n.content || latest.title !== n.title) {
              versions = [
                {
                  id: generateId('ver'),
                  title: n.title,
                  content: n.content,
                  createdAt: now,
                },
                ...versions,
              ].slice(0, 20);
            }
          }
          return { ...n, ...patch, versions, updatedAt: now };
        }),
      }));
    },
    []
  );

  const restoreNoteVersion = useCallback(
    (noteId: string, versionId: string) => {
      const now = new Date().toISOString();
      setStore((prev) => ({
        ...prev,
        notes: prev.notes.map((n) => {
          if (n.id !== noteId) return n;
          const ver = n.versions.find((v) => v.id === versionId);
          if (!ver) return n;
          return {
            ...n,
            title: ver.title,
            content: ver.content,
            updatedAt: now,
          };
        }),
      }));
      pushToast({ title: 'Versi catatan dipulihkan', type: 'success' });
    },
    [pushToast]
  );

  const trashNote = useCallback(
    (noteId: string) => {
      updateNote(noteId, { trashed: true, pinned: false });
      pushToast({ title: 'Catatan dipindahkan ke tempat sampah', type: 'info' });
    },
    [updateNote, pushToast]
  );

  const restoreNote = useCallback(
    (noteId: string) => {
      updateNote(noteId, { trashed: false });
      pushToast({ title: 'Catatan dipulihkan', type: 'success' });
    },
    [updateNote, pushToast]
  );

  const permanentlyDeleteNote = useCallback((noteId: string) => {
    setStore((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== noteId),
      noteLinks: prev.noteLinks.filter((l) => l.noteId !== noteId),
    }));
  }, []);

  const linkNoteToTarget = useCallback(
    (noteId: string, targetType: 'event' | 'task', targetId: string) => {
      setStore((prev) => {
        const exists = prev.noteLinks.some(
          (l) => l.noteId === noteId && l.targetType === targetType && l.targetId === targetId
        );
        if (exists) return prev;
        return {
          ...prev,
          noteLinks: [
            ...prev.noteLinks,
            { id: generateId('link'), noteId, targetType, targetId },
          ],
        };
      });
      pushToast({ title: 'Tautan berhasil ditambahkan', type: 'success' });
    },
    [pushToast]
  );

  const unlinkNoteFromTarget = useCallback((linkId: string) => {
    setStore((prev) => ({
      ...prev,
      noteLinks: prev.noteLinks.filter((l) => l.id !== linkId),
    }));
  }, []);

  const convertChecklistLineToTask = useCallback(
    (lineText: string, noteId: string): TaskItem => {
      const cleanTitle = lineText
        .replace(/^\s*[-*]\s*\[[ xX]?\]\s*/, '')
        .trim() || 'Tindak lanjut catatan';
      const task = saveTask({
        title: cleanTitle,
        dueDate: todayISO,
        dueTime: '',
        priority: 'medium' as Priority,
        status: 'todo',
        subtasks: [],
        categoryId: store.categories[0]?.id ?? 'cat-kerja',
        reminders: [],
      });
      linkNoteToTarget(noteId, 'task', task.id);
      return task;
    },
    [saveTask, todayISO, store.categories, linkNoteToTarget]
  );

  const updatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setStore((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        preferences: { ...prev.user.preferences, ...patch },
      },
    }));
  }, []);

  const updateUserProfile = useCallback(
    (patch: { name?: string; email?: string; isGuest?: boolean }) => {
      setStore((prev) => {
        const nextName = patch.name ?? prev.user.name;
        const initials = nextName
          .split(' ')
          .filter(Boolean)
          .slice(0, 2)
          .map((w) => w[0].toUpperCase())
          .join('') || 'JK';
        return {
          ...prev,
          user: {
            ...prev.user,
            ...patch,
            avatarInitials: initials,
          },
        };
      });
      pushToast({ title: 'Profil diperbarui', type: 'success' });
    },
    [pushToast]
  );

  const resetAllData = useCallback(() => {
    const fresh = resetStore();
    setStore(fresh);
    setSelectedDate(formatDateISO(getNowInTimezone(fresh.user.preferences.timezone)));
    setSelectedNoteId(fresh.notes[0]?.id ?? null);
    pushToast({ title: 'Data berhasil diatur ulang ke contoh awal', type: 'info' });
  }, [pushToast]);

  return (
    <JadwalKuContext.Provider
      value={{
        store,
        hydrated,
        isOnline,
        activeTab,
        setActiveTab,
        calendarView,
        setCalendarView,
        selectedDate,
        setSelectedDate,
        todayISO,
        selectedNoteId,
        setSelectedNoteId,
        activeCategoryFilter,
        setActiveCategoryFilter,
        toasts,
        pushToast,
        dismissToast,
        eventModalOpen,
        editingEventId,
        editingOccurrenceDate,
        openNewEventModal,
        openEditEventModal,
        closeEventModal,
        taskModalOpen,
        editingTaskId,
        openNewTaskModal,
        openEditTaskModal,
        closeTaskModal,
        saveEvent,
        deleteEvent,
        rescheduleEventTime,
        saveTask,
        toggleTaskStatus,
        toggleSubtask,
        deleteTask,
        rescheduleTaskToTomorrow,
        addCategory,
        deleteCategory,
        addNotebook,
        createNote,
        openOrCreateDailyNote,
        createLinkedNoteForEvent,
        updateNote,
        restoreNoteVersion,
        trashNote,
        restoreNote,
        permanentlyDeleteNote,
        linkNoteToTarget,
        unlinkNoteFromTarget,
        convertChecklistLineToTask,
        updatePreferences,
        updateUserProfile,
        resetAllData,
      }}
    >
      {children}
    </JadwalKuContext.Provider>
  );
}

export function useJadwalKu(): JadwalKuContextValue {
  const ctx = useContext(JadwalKuContext);
  if (!ctx) throw new Error('useJadwalKu must be used inside JadwalKuProvider');
  return ctx;
}
