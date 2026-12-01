import { JadwalKuStore } from '@/types/jadwalku';
import { createDefaultStore } from '@/lib/default-data';

const STORAGE_KEY = 'jadwalku_store_v1';

export function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function loadStore(): JadwalKuStore {
  if (typeof window === 'undefined') {
    return createDefaultStore();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createDefaultStore();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as JadwalKuStore;
    if (!parsed || !parsed.user || !Array.isArray(parsed.events)) {
      return createDefaultStore();
    }
    return parsed;
  } catch {
    return createDefaultStore();
  }
}

export function saveStore(store: JadwalKuStore): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: JadwalKuStore = {
      ...store,
      lastSyncedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetStore(): JadwalKuStore {
  const fresh = createDefaultStore();
  saveStore(fresh);
  return fresh;
}

export function exportStoreAsJson(store: JadwalKuStore): void {
  const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `jadwalku-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportNoteAsMarkdown(title: string, content: string): void {
  const safeName = title.toLowerCase().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'catatan';
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeName}.md`;
  a.click();
  URL.revokeObjectURL(url);
}
