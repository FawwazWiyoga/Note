'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  ArrowUpRight,
  Bold,
  Calendar,
  CheckSquare,
  Code,
  Download,
  Eye,
  FileText,
  FolderPlus,
  Heading,
  History,
  Italic,
  Link2,
  List,
  NotebookPen,
  Pin,
  Plus,
  Printer,
  Quote,
  RotateCcw,
  Search,
  Tag,
  Trash2,
} from 'lucide-react';
import { useJadwalKu } from '@/context/JadwalKuContext';
import { exportNoteAsMarkdown } from '@/lib/storage';
import { formatDateShortIndonesian, formatTimeDisplay } from '@/lib/date-utils';

type NoteFilter = 'all' | 'pinned' | 'archived' | 'trashed';

export function NotesView() {
  const {
    store,
    todayISO,
    selectedNoteId,
    setSelectedNoteId,
    createNote,
    openOrCreateDailyNote,
    updateNote,
    restoreNoteVersion,
    trashNote,
    restoreNote,
    permanentlyDeleteNote,
    addNotebook,
    linkNoteToTarget,
    unlinkNoteFromTarget,
    convertChecklistLineToTask,
    openEditEventModal,
    openEditTaskModal,
    pushToast,
  } = useJadwalKu();

  const [filterMode, setFilterMode] = useState<NoteFilter>('all');
  const [selectedNotebookId, setSelectedNotebookId] = useState<string | 'all'>('all');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [noteQuery, setNoteQuery] = useState('');
  const [editorMode, setEditorMode] = useState<'edit' | 'preview'>('edit');
  const [showHistory, setShowHistory] = useState(false);
  const [showLinkPicker, setShowLinkPicker] = useState(false);
  const [newTagInput, setNewTagInput] = useState('');
  const [newNotebookName, setNewNotebookName] = useState('');
  const [showNewNotebook, setShowNewNotebook] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    store.notes.forEach((n) => {
      if (!n.trashed) n.tags.forEach((t) => set.add(t));
    });
    return Array.from(set).sort();
  }, [store.notes]);

  const filteredNotes = useMemo(() => {
    const q = noteQuery.trim().toLowerCase();
    return store.notes
      .filter((n) => {
        if (filterMode === 'trashed') return n.trashed;
        if (n.trashed) return false;
        if (filterMode === 'archived') return n.archived;
        if (n.archived) return false;
        if (filterMode === 'pinned' && !n.pinned) return false;
        if (selectedNotebookId !== 'all' && n.notebookId !== selectedNotebookId) return false;
        if (selectedTag && !n.tags.includes(selectedTag)) return false;
        if (q) {
          const match =
            n.title.toLowerCase().includes(q) ||
            n.content.toLowerCase().includes(q) ||
            n.tags.some((t) => t.toLowerCase().includes(q));
          if (!match) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.updatedAt.localeCompare(a.updatedAt);
      });
  }, [store.notes, filterMode, selectedNotebookId, selectedTag, noteQuery]);

  const activeNote = useMemo(
    () => store.notes.find((n) => n.id === selectedNoteId) ?? filteredNotes[0] ?? null,
    [store.notes, selectedNoteId, filteredNotes]
  );

  // Auto-save version snapshot periodically when editing
  useEffect(() => {
    if (!activeNote) return;
    setSaveStatus('saving');
    const timer = setTimeout(() => {
      setSaveStatus('saved');
    }, 400);
    return () => clearTimeout(timer);
  }, [activeNote?.title, activeNote?.content]);

  const linkedItems = useMemo(() => {
    if (!activeNote) return [];
    return store.noteLinks
      .filter((l) => l.noteId === activeNote.id)
      .map((link) => {
        if (link.targetType === 'event') {
          const ev = store.events.find((e) => e.id === link.targetId);
          return ev ? { link, kind: 'event' as const, item: ev } : null;
        }
        const task = store.tasks.find((t) => t.id === link.targetId);
        return task ? { link, kind: 'task' as const, item: task } : null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [activeNote, store.noteLinks, store.events, store.tasks]);

  const insertMarkdownSnippet = (prefix: string, suffix = '') => {
    if (!activeNote || !textareaRef.current) return;
    const el = textareaRef.current;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = activeNote.content.slice(start, end);
    const nextContent =
      activeNote.content.slice(0, start) +
      prefix +
      selected +
      suffix +
      activeNote.content.slice(end);
    updateNote(activeNote.id, { content: nextContent });
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + prefix.length, end + prefix.length);
    }, 0);
  };

  const toggleChecklistAtLine = (lineIndex: number) => {
    if (!activeNote) return;
    const lines = activeNote.content.split('\n');
    const line = lines[lineIndex];
    if (!line) return;
    if (/^\s*[-*]\s*\[\s\]/.test(line)) {
      lines[lineIndex] = line.replace(/\[\s\]/, '[x]');
    } else if (/^\s*[-*]\s*\[[xX]\]/.test(line)) {
      lines[lineIndex] = line.replace(/\[[xX]\]/, '[ ]');
    }
    updateNote(activeNote.id, { content: lines.join('\n') });
  };

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeNote || !newTagInput.trim()) return;
    const clean = newTagInput.trim().toLowerCase().replace(/^#/, '');
    if (!activeNote.tags.includes(clean)) {
      updateNote(activeNote.id, { tags: [...activeNote.tags, clean] });
    }
    setNewTagInput('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[70vh]">
      {/* Sidebar Folder & Label (FR-N-04) */}
      <aside className="no-print lg:col-span-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-3.5 space-y-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              createNote({
                notebookId: selectedNotebookId === 'all' ? undefined : selectedNotebookId,
                title: 'Catatan Baru',
                content: '# Catatan Baru\n\n',
              })
            }
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs"
          >
            <Plus className="w-4 h-4" /> Catatan Baru
          </button>
          <button
            type="button"
            onClick={() => openOrCreateDailyNote(todayISO)}
            title="Buka Catatan Harian Hari Ini"
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-indigo-600 dark:text-indigo-400"
          >
            <NotebookPen className="w-4 h-4" />
          </button>
        </div>

        {/* Filter cepat */}
        <div className="space-y-1">
          {(
            [
              { id: 'all', label: 'Semua Catatan', icon: FileText },
              { id: 'pinned', label: 'Disematkan (Pin)', icon: Pin },
              { id: 'archived', label: 'Arsip', icon: Archive },
              { id: 'trashed', label: 'Tempat Sampah', icon: Trash2 },
            ] as { id: NoteFilter; label: string; icon: React.ElementType }[]
          ).map((f) => {
            const Icon = f.icon;
            const active = filterMode === f.id && selectedNotebookId === 'all' && !selectedTag;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setFilterMode(f.id);
                  setSelectedNotebookId('all');
                  setSelectedTag(null);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium jk-transition ${
                  active
                    ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{f.label}</span>
              </button>
            );
          })}
        </div>

        {/* Folder / Buku Catatan */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Folder
            </span>
            <button
              type="button"
              onClick={() => setShowNewNotebook((v) => !v)}
              className="text-slate-400 hover:text-indigo-600"
              title="Tambah Folder"
            >
              <FolderPlus className="w-3.5 h-3.5" />
            </button>
          </div>
          {showNewNotebook && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newNotebookName.trim()) return;
                const nb = addNotebook(newNotebookName.trim(), '📁');
                setSelectedNotebookId(nb.id);
                setNewNotebookName('');
                setShowNewNotebook(false);
              }}
              className="flex gap-1.5"
            >
              <input
                type="text"
                value={newNotebookName}
                onChange={(e) => setNewNotebookName(e.target.value)}
                placeholder="Nama folder..."
                className="flex-1 px-2.5 py-1 text-xs rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
              <button type="submit" className="px-2 py-1 text-xs rounded-lg bg-indigo-600 text-white">
                +
              </button>
            </form>
          )}
          {store.notebooks.map((nb) => {
            const active = selectedNotebookId === nb.id && filterMode === 'all';
            return (
              <button
                key={nb.id}
                type="button"
                onClick={() => {
                  setFilterMode('all');
                  setSelectedNotebookId(nb.id);
                  setSelectedTag(null);
                }}
                className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium jk-transition ${
                  active
                    ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span>{nb.icon}</span>
                <span className="truncate">{nb.name}</span>
              </button>
            );
          })}
        </div>

        {/* Label / Tag */}
        {allTags.length > 0 && (
          <div className="space-y-1.5">
            <span className="px-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Label
            </span>
            <div className="flex flex-wrap gap-1.5">
              {allTags.map((tag) => {
                const active = selectedTag === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      setFilterMode('all');
                      setSelectedTag(active ? null : tag);
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium ${
                      active
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Tag className="w-3 h-3" />#{tag}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </aside>

      {/* Daftar Catatan */}
      <section className="no-print lg:col-span-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-3 space-y-3">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={noteQuery}
            onChange={(e) => setNoteQuery(e.target.value)}
            placeholder="Cari di catatan..."
            className="w-full pl-8 pr-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
          />
        </div>

        <div className="space-y-2 max-h-[60vh] overflow-y-auto">
          {filteredNotes.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-8">
              Tidak ada catatan di tampilan ini.
            </p>
          ) : (
            filteredNotes.map((n) => {
              const isSelected = activeNote?.id === n.id;
              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setSelectedNoteId(n.id)}
                  className={`w-full text-left p-3 rounded-xl border jk-transition space-y-1 ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/30'
                      : 'border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <h3 className="text-xs font-semibold truncate">{n.title || 'Tanpa Judul'}</h3>
                    {n.pinned && <Pin className="w-3 h-3 text-indigo-500 shrink-0" />}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                    {n.content.replace(/[#>*`\-\[\]]/g, '').trim() || 'Catatan kosong...'}
                  </p>
                </button>
              );
            })
          )}
        </div>
      </section>

      {/* Editor Catatan */}
      <section className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 flex flex-col gap-3">
        {!activeNote ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-16">
            <FileText className="w-10 h-10 text-slate-300 dark:text-slate-700 mb-2" />
            <p className="text-sm text-slate-500">Pilih catatan atau buat catatan baru.</p>
          </div>
        ) : (
          <>
            {/* Top Actions */}
            <div className="no-print flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                <span>{saveStatus === 'saving' ? 'Menyimpan...' : 'Tersimpan otomatis'}</span>
                <span>·</span>
                <select
                  value={activeNote.notebookId}
                  onChange={(e) => updateNote(activeNote.id, { notebookId: e.target.value })}
                  className="bg-transparent text-slate-600 dark:text-slate-300 font-medium focus:outline-none"
                >
                  {store.notebooks.map((nb) => (
                    <option key={nb.id} value={nb.id}>
                      {nb.icon} {nb.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setEditorMode(editorMode === 'edit' ? 'preview' : 'edit')}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700"
                  title="Ganti mode Tulis / Pratinjau"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{editorMode === 'edit' ? 'Pratinjau' : 'Edit'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => updateNote(activeNote.id, { pinned: !activeNote.pinned })}
                  title="Sematkan (Pin)"
                  className={`p-1.5 rounded-lg ${
                    activeNote.pinned
                      ? 'bg-indigo-100 dark:bg-indigo-950 text-indigo-600'
                      : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Pin className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateNote(activeNote.id, { archived: !activeNote.archived });
                    pushToast({
                      title: activeNote.archived ? 'Dikeluarkan dari arsip' : 'Catatan diarsipkan',
                      type: 'info',
                    });
                  }}
                  title="Arsipkan"
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Archive className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateNote(activeNote.id, {}, true);
                    setShowHistory((v) => !v);
                  }}
                  title="Riwayat Versi"
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <History className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => exportNoteAsMarkdown(activeNote.title, activeNote.content)}
                  title="Ekspor Markdown (.md)"
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Download className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  title="Cetak / Ekspor PDF"
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Printer className="w-4 h-4" />
                </button>
                {activeNote.trashed ? (
                  <>
                    <button
                      type="button"
                      onClick={() => restoreNote(activeNote.id)}
                      title="Pulihkan"
                      className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => permanentlyDeleteNote(activeNote.id)}
                      title="Hapus Permanen"
                      className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => trashNote(activeNote.id)}
                    title="Pindahkan ke Sampah"
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Riwayat Versi (FR-N-07) */}
            {showHistory && (
              <div className="no-print p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>Riwayat Versi ({activeNote.versions.length})</span>
                  <button
                    type="button"
                    onClick={() => setShowHistory(false)}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    Tutup
                  </button>
                </div>
                {activeNote.versions.length === 0 ? (
                  <p className="text-xs text-slate-500">Belum ada versi tersimpan sebelumnya.</p>
                ) : (
                  <div className="space-y-1 max-h-32 overflow-y-auto">
                    {activeNote.versions.map((v) => (
                      <div
                        key={v.id}
                        className="flex items-center justify-between text-xs p-2 rounded-lg bg-white dark:bg-slate-900"
                      >
                        <span className="truncate">
                          {new Date(v.createdAt).toLocaleString('id-ID')} — {v.title}
                        </span>
                        <button
                          type="button"
                          onClick={() => restoreNoteVersion(activeNote.id, v.id)}
                          className="text-indigo-600 font-medium hover:underline shrink-0 ml-2"
                        >
                          Pulihkan
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Judul */}
            <input
              type="text"
              value={activeNote.title}
              onChange={(e) => updateNote(activeNote.id, { title: e.target.value })}
              placeholder="Judul catatan..."
              className="text-xl font-bold bg-transparent focus:outline-none text-slate-900 dark:text-slate-100"
            />

            {/* Kartu Jadwal Tertaut (7.3) */}
            <div className="no-print flex flex-wrap items-center gap-2">
              {linkedItems.map(({ link, kind, item }) => (
                <div
                  key={link.id}
                  className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/70 dark:border-indigo-900 text-xs"
                >
                  <Calendar className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  <button
                    type="button"
                    onClick={() =>
                      kind === 'event' ? openEditEventModal(item.id) : openEditTaskModal(item.id)
                    }
                    className="font-medium text-indigo-900 dark:text-indigo-200 hover:underline inline-flex items-center gap-1"
                  >
                    <span>
                      {item.title}
                      {'date' in item
                        ? ` (${formatDateShortIndonesian(item.date)} ${formatTimeDisplay(
                            item.startTime,
                            store.user.preferences.timeFormat
                          )})`
                        : item.dueDate
                        ? ` (${formatDateShortIndonesian(item.dueDate)})`
                        : ''}
                    </span>
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => unlinkNoteFromTarget(link.id)}
                    className="text-slate-400 hover:text-rose-500"
                    title="Lepas tautan"
                  >
                    ×
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setShowLinkPicker((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-medium border border-dashed border-slate-300 dark:border-slate-700 text-slate-500 hover:text-indigo-600 hover:border-indigo-400"
              >
                <Link2 className="w-3.5 h-3.5" /> Tautkan ke Jadwal
              </button>
            </div>

            {showLinkPicker && (
              <div className="no-print p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
                <p className="text-xs font-semibold">Pilih Acara atau Tugas untuk Ditautkan</p>
                <div className="max-h-36 overflow-y-auto space-y-1">
                  {store.events.map((ev) => (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => {
                        linkNoteToTarget(activeNote.id, 'event', ev.id);
                        setShowLinkPicker(false);
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs hover:bg-white dark:hover:bg-slate-900 flex justify-between"
                    >
                      <span>📅 {ev.title}</span>
                      <span className="text-slate-400">{ev.date}</span>
                    </button>
                  ))}
                  {store.tasks.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        linkNoteToTarget(activeNote.id, 'task', t.id);
                        setShowLinkPicker(false);
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs hover:bg-white dark:hover:bg-slate-900 flex justify-between"
                    >
                      <span>✓ {t.title}</span>
                      <span className="text-slate-400">{t.dueDate || 'Tanpa tenggat'}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Tags */}
            <div className="no-print flex flex-wrap items-center gap-1.5">
              {activeNote.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                >
                  #{tag}
                  <button
                    type="button"
                    onClick={() =>
                      updateNote(activeNote.id, {
                        tags: activeNote.tags.filter((t) => t !== tag),
                      })
                    }
                    className="hover:text-rose-500"
                  >
                    ×
                  </button>
                </span>
              ))}
              <form onSubmit={handleAddTag} className="inline-flex">
                <input
                  type="text"
                  value={newTagInput}
                  onChange={(e) => setNewTagInput(e.target.value)}
                  placeholder="+ label"
                  className="w-20 px-2 py-0.5 text-[11px] rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none"
                />
              </form>
            </div>

            {/* Formatting Toolbar (FR-N-02) */}
            {editorMode === 'edit' && (
              <div className="no-print flex flex-wrap items-center gap-1 p-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => insertMarkdownSnippet('## ')}
                  title="Judul"
                  className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                >
                  <Heading className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => insertMarkdownSnippet('**', '**')}
                  title="Tebal"
                  className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                >
                  <Bold className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => insertMarkdownSnippet('*', '*')}
                  title="Miring"
                  className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                >
                  <Italic className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => insertMarkdownSnippet('- ')}
                  title="Daftar berpoin"
                  className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => insertMarkdownSnippet('- [ ] ')}
                  title="Checklist"
                  className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                >
                  <CheckSquare className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => insertMarkdownSnippet('> ')}
                  title="Kutipan"
                  className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                >
                  <Quote className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => insertMarkdownSnippet('`', '`')}
                  title="Kode"
                  className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                >
                  <Code className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Editor or Interactive Markdown Preview */}
            {editorMode === 'edit' ? (
              <textarea
                ref={textareaRef}
                value={activeNote.content}
                onChange={(e) => updateNote(activeNote.id, { content: e.target.value })}
                placeholder="Mulai menulis... Mendukung Markdown (# judul, - poin, - [ ] checklist, > kutipan)"
                className="flex-1 min-h-[340px] w-full resize-none bg-transparent text-sm leading-relaxed focus:outline-none text-slate-800 dark:text-slate-200 font-mono"
              />
            ) : (
              <div className="flex-1 min-h-[340px] space-y-2 text-sm leading-relaxed">
                {activeNote.content.split('\n').map((line, idx) => {
                  if (/^\s*[-*]\s*\[([ xX])\]/.test(line)) {
                    const checked = /^\s*[-*]\s*\[[xX]\]/.test(line);
                    const text = line.replace(/^\s*[-*]\s*\[[ xX]\]\s*/, '');
                    return (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-2 py-1 px-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 group"
                      >
                        <label className="flex items-center gap-2 cursor-pointer flex-1">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleChecklistAtLine(idx)}
                            className="rounded border-slate-300 text-indigo-600"
                          />
                          <span className={checked ? 'line-through text-slate-400' : ''}>{text}</span>
                        </label>
                        {!checked && text.trim() && (
                          <button
                            type="button"
                            onClick={() => convertChecklistLineToTask(line, activeNote.id)}
                            className="no-print opacity-0 group-hover:opacity-100 text-[11px] px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 font-medium jk-transition"
                          >
                            + Jadikan Tugas
                          </button>
                        )}
                      </div>
                    );
                  }
                  if (line.startsWith('# ')) {
                    return (
                      <h1 key={idx} className="text-lg font-bold pt-2">
                        {line.slice(2)}
                      </h1>
                    );
                  }
                  if (line.startsWith('## ')) {
                    return (
                      <h2 key={idx} className="text-base font-semibold pt-1.5">
                        {line.slice(3)}
                      </h2>
                    );
                  }
                  if (line.startsWith('> ')) {
                    return (
                      <blockquote
                        key={idx}
                        className="border-l-4 border-indigo-400 pl-3 italic text-slate-600 dark:text-slate-300"
                      >
                        {line.slice(2)}
                      </blockquote>
                    );
                  }
                  if (line.startsWith('- ')) {
                    return (
                      <li key={idx} className="ml-5 list-disc">
                        {line.slice(2)}
                      </li>
                    );
                  }
                  return (
                    <p key={idx} className="min-h-[1rem]">
                      {line}
                    </p>
                  );
                })}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
