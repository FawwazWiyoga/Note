'use client';

import React, { useState } from 'react';
import {
  Bell,
  Download,
  Moon,
  Plus,
  RotateCcw,
  Sun,
  Trash2,
  User,
} from 'lucide-react';
import { useJadwalKu } from '@/context/JadwalKuContext';
import { exportStoreAsJson } from '@/lib/storage';
import { ThemeMode, TimeFormat, TimezoneOption, WeekStart } from '@/types/jadwalku';

export function ProfileView() {
  const {
    store,
    updatePreferences,
    updateUserProfile,
    addCategory,
    deleteCategory,
    resetAllData,
    pushToast,
  } = useJadwalKu();

  const [name, setName] = useState(store.user.name);
  const [email, setEmail] = useState(store.user.email);
  const [newCatName, setNewCatName] = useState('');
  const [newCatColor, setNewCatColor] = useState('#6366f1');

  const prefs = store.user.preferences;

  const requestNotificationPermission = async () => {
    if (typeof Notification === 'undefined') {
      pushToast({ title: 'Browser tidak mendukung notifikasi web', type: 'warning' });
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      updatePreferences({ notificationsEnabled: true });
      pushToast({ title: 'Izin notifikasi diaktifkan', type: 'success' });
    } else {
      pushToast({ title: 'Izin notifikasi ditolak browser', type: 'warning' });
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Akun & Profil (FR-A-01) */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center font-bold text-lg">
            {store.user.avatarInitials}
          </div>
          <div>
            <h2 className="text-base font-semibold">{store.user.name}</h2>
            <p className="text-xs text-slate-500">{store.user.email}</p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateUserProfile({ name, email });
          }}
          className="grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Nama Lengkap</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              <User className="w-3.5 h-3.5" /> Simpan Profil
            </button>
          </div>
        </form>
      </section>

      {/* Preferensi Tampilan & Waktu (FR-A-03, FR-S-12) */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm space-y-4">
        <h2 className="text-base font-semibold">Tampilan & Preferensi</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Tema</label>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'light', label: 'Terang', icon: Sun },
                  { id: 'dark', label: 'Gelap', icon: Moon },
                  { id: 'auto', label: 'Otomatis', icon: null },
                ] as { id: ThemeMode; label: string; icon: React.ElementType | null }[]
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => updatePreferences({ theme: t.id })}
                  className={`py-2 px-2 rounded-xl text-xs font-medium border jk-transition ${
                    prefs.theme === t.id
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Zona Waktu (WIB/WITA/WIT)</label>
            <select
              value={prefs.timezone}
              onChange={(e) => updatePreferences({ timezone: e.target.value as TimezoneOption })}
              className="w-full px-3 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            >
              <option value="auto">Ikuti Perangkat (Otomatis)</option>
              <option value="WIB">WIB (UTC+7)</option>
              <option value="WITA">WITA (UTC+8)</option>
              <option value="WIT">WIT (UTC+9)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Awal Pekan</label>
            <select
              value={prefs.weekStartsOn}
              onChange={(e) => updatePreferences({ weekStartsOn: e.target.value as WeekStart })}
              className="w-full px-3 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            >
              <option value="monday">Senin</option>
              <option value="sunday">Minggu</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Format Jam</label>
            <select
              value={prefs.timeFormat}
              onChange={(e) => updatePreferences({ timeFormat: e.target.value as TimeFormat })}
              className="w-full px-3 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            >
              <option value="24h">24 Jam (14:30)</option>
              <option value="12h">12 Jam (2:30 PM)</option>
            </select>
          </div>
        </div>
      </section>

      {/* Notifikasi & Jam Tenang (FR-A-04) */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold flex items-center gap-2">
            <Bell className="w-4 h-4 text-indigo-500" /> Notifikasi & Jam Tenang
          </h2>
          <button
            type="button"
            onClick={requestNotificationPermission}
            className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Aktifkan Notifikasi Browser
          </button>
        </div>

        <label className="flex items-center justify-between text-sm cursor-pointer">
          <span>Aktifkan pengingat acara</span>
          <input
            type="checkbox"
            checked={prefs.notificationsEnabled}
            onChange={(e) => updatePreferences({ notificationsEnabled: e.target.checked })}
            className="rounded text-indigo-600"
          />
        </label>

        <label className="flex items-center justify-between text-sm cursor-pointer">
          <span>Jam Tenang (Quiet Hours)</span>
          <input
            type="checkbox"
            checked={prefs.quietHoursEnabled}
            onChange={(e) => updatePreferences({ quietHoursEnabled: e.target.checked })}
            className="rounded text-indigo-600"
          />
        </label>

        {prefs.quietHoursEnabled && (
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-xs text-slate-500 mb-1">Mulai Jam Tenang</label>
              <input
                type="time"
                value={prefs.quietHoursStart}
                onChange={(e) => updatePreferences({ quietHoursStart: e.target.value })}
                className="w-full px-3 py-1.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Selesai Jam Tenang</label>
              <input
                type="time"
                value={prefs.quietHoursEnd}
                onChange={(e) => updatePreferences({ quietHoursEnd: e.target.value })}
                className="w-full px-3 py-1.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
            </div>
          </div>
        )}
      </section>

      {/* Kelola Kategori (FR-S-07) */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm space-y-3">
        <h2 className="text-base font-semibold">Kategori Jadwal</h2>
        <div className="flex flex-wrap gap-2">
          {store.categories.map((cat) => (
            <span
              key={cat.id}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800"
            >
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
              {cat.name}
              {store.categories.length > 1 && (
                <button
                  type="button"
                  onClick={() => deleteCategory(cat.id)}
                  className="text-slate-400 hover:text-rose-500"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </span>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newCatName.trim()) return;
            addCategory(newCatName, newCatColor);
            setNewCatName('');
          }}
          className="flex items-center gap-2 pt-1"
        >
          <input
            type="color"
            value={newCatColor}
            onChange={(e) => setNewCatColor(e.target.value)}
            className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
          />
          <input
            type="text"
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            placeholder="Tambah kategori baru..."
            className="flex-1 px-3 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white"
          >
            <Plus className="w-4 h-4" /> Tambah
          </button>
        </form>
      </section>

      {/* Ekspor & Data (FR-A-05) */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">Data & Privasi</h2>
          <p className="text-xs text-slate-500">
            Semua data tersimpan lokal (offline-first). Ekspor kapan saja dalam format JSON.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => exportStoreAsJson(store)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700"
          >
            <Download className="w-4 h-4" /> Ekspor JSON
          </button>
          <button
            type="button"
            onClick={resetAllData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-600 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100"
          >
            <RotateCcw className="w-4 h-4" /> Reset Data
          </button>
        </div>
      </section>
    </div>
  );
}
