'use client';

import React from 'react';
import {
  Calendar,
  FileText,
  Home,
  Moon,
  Search,
  Sun,
  User,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { useJadwalKu } from '@/context/JadwalKuContext';
import { AppTab } from '@/types/jadwalku';
import { QuickAddBar } from '@/components/QuickAddBar';
import { TodayView } from '@/components/TodayView';
import { CalendarView } from '@/components/CalendarView';
import { NotesView } from '@/components/NotesView';
import { SearchView } from '@/components/SearchView';
import { ProfileView } from '@/components/ProfileView';
import { EventModal } from '@/components/EventModal';
import { TaskModal } from '@/components/TaskModal';

const NAV_ITEMS: { id: AppTab; label: string; icon: React.ElementType }[] = [
  { id: 'today', label: 'Hari Ini', icon: Home },
  { id: 'calendar', label: 'Kalender', icon: Calendar },
  { id: 'notes', label: 'Catatan', icon: FileText },
  { id: 'search', label: 'Cari', icon: Search },
  { id: 'profile', label: 'Profil', icon: User },
];

export function AppShell() {
  const {
    store,
    hydrated,
    isOnline,
    activeTab,
    setActiveTab,
    toasts,
    dismissToast,
    updatePreferences,
  } = useJadwalKu();

  const toggleQuickTheme = () => {
    const next = store.user.preferences.theme === 'dark' ? 'light' : 'dark';
    updatePreferences({ theme: next });
  };

  if (!hydrated) {
    return (
      <div className="min-h-screen p-6 max-w-6xl mx-auto space-y-4 animate-pulse">
        <div className="h-14 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        <div className="h-40 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-64 rounded-2xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-64 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 dark:bg-slate-950">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden md:flex md:w-60 md:flex-col md:fixed md:inset-y-0 bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800 p-4 justify-between">
        <div className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center font-bold shadow-sm">
                J
              </div>
              <div>
                <h1 className="text-base font-bold tracking-tight leading-none">JadwalKu</h1>
                <p className="text-[11px] text-slate-400 mt-0.5">Jadwal & Catatan</p>
              </div>
            </div>
            <button
              type="button"
              onClick={toggleQuickTheme}
              className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Ganti tema"
            >
              {store.user.preferences.theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
          </div>

          <nav className="space-y-1" aria-label="Navigasi utama">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium jk-transition ${
                    active
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 px-2 text-xs text-slate-500">
            {isOnline ? (
              <>
                <Wifi className="w-3.5 h-3.5 text-emerald-500" />
                <span>Online · Tersimpan lokal</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5 text-amber-500" />
                <span>Mode Offline Aktif</span>
              </>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 md:pl-60 flex flex-col min-h-screen pb-20 md:pb-8">
        {/* Mobile Top Bar */}
        <header className="no-print md:hidden flex items-center justify-between px-4 py-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center font-bold text-sm">
              J
            </div>
            <span className="font-bold text-base">JadwalKu</span>
          </div>
          <div className="flex items-center gap-2">
            {!isOnline && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-amber-100 text-amber-800">
                <WifiOff className="w-3 h-3" /> Offline
              </span>
            )}
            <button
              type="button"
              onClick={toggleQuickTheme}
              className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Ganti tema"
            >
              {store.user.preferences.theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto p-4 sm:p-6 space-y-5">
          {(activeTab === 'today' || activeTab === 'calendar') && <QuickAddBar />}

          {activeTab === 'today' && <TodayView />}
          {activeTab === 'calendar' && <CalendarView />}
          {activeTab === 'notes' && <NotesView />}
          {activeTab === 'search' && <SearchView />}
          {activeTab === 'profile' && <ProfileView />}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        className="no-print md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border-t border-slate-200 dark:border-slate-800 grid grid-cols-5"
        aria-label="Navigasi seluler"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-2.5 text-[11px] font-medium jk-transition ${
                active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Modals */}
      <EventModal />
      <TaskModal />

      {/* Toasts */}
      <div className="no-print fixed bottom-20 md:bottom-5 right-4 z-50 space-y-2 max-w-xs w-full pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex items-start justify-between gap-2 p-3.5 rounded-2xl bg-slate-900 dark:bg-slate-800 text-white shadow-xl border border-slate-700/60 jk-transition"
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold">{t.title}</p>
              {t.description && <p className="text-[11px] text-slate-300 mt-0.5">{t.description}</p>}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="text-slate-400 hover:text-white shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
