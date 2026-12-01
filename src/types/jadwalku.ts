export type ThemeMode = 'light' | 'dark' | 'auto';
export type WeekStart = 'monday' | 'sunday';
export type TimeFormat = '24h' | '12h';
export type Language = 'id' | 'en';
export type TimezoneOption = 'auto' | 'WIB' | 'WITA' | 'WIT';
export type Priority = 'low' | 'medium' | 'high';
export type TaskStatus = 'todo' | 'done';
export type RecurrenceFreq = 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly';
export type CalendarViewMode = 'day' | 'week' | 'month' | 'agenda';
export type AppTab = 'today' | 'calendar' | 'notes' | 'search' | 'profile';

export interface UserPreferences {
  theme: ThemeMode;
  weekStartsOn: WeekStart;
  timeFormat: TimeFormat;
  language: Language;
  timezone: TimezoneOption;
  notificationsEnabled: boolean;
  quietHoursEnabled: boolean;
  quietHoursStart: string; // "22:00"
  quietHoursEnd: string;   // "07:00"
  autoRescheduleOverdueTasks: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarInitials: string;
  isGuest: boolean;
  preferences: UserPreferences;
}

export interface Category {
  id: string;
  name: string;
  color: string; // hex e.g. "#6366f1"
}

export interface RecurrenceRule {
  freq: RecurrenceFreq;
  interval: number;
  until?: string; // YYYY-MM-DD
  exceptions?: string[]; // YYYY-MM-DD dates skipped
}

export interface ReminderConfig {
  id: string;
  offsetMinutes: number; // 10, 60, 1440
  channel: 'push' | 'email';
}

export interface EventOverride {
  title?: string;
  startTime?: string;
  endTime?: string;
  location?: string;
  description?: string;
  categoryId?: string;
}

export interface EventItem {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD (start date)
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  location: string;
  description: string;
  categoryId: string;
  recurrence: RecurrenceRule;
  reminders: ReminderConfig[];
  seriesOverrides?: Record<string, EventOverride>;
  createdAt: string;
  updatedAt: string;
}

export interface EventOccurrence {
  occurrenceId: string; // `${event.id}::${occurrenceDate}`
  eventId: string;
  date: string; // YYYY-MM-DD
  title: string;
  startTime: string;
  endTime: string;
  location: string;
  description: string;
  categoryId: string;
  isRecurring: boolean;
  recurrence: RecurrenceRule;
  reminders: ReminderConfig[];
  hasConflict?: boolean;
}

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export interface TaskItem {
  id: string;
  title: string;
  dueDate: string; // YYYY-MM-DD or ""
  dueTime: string; // HH:mm or ""
  priority: Priority;
  status: TaskStatus;
  subtasks: Subtask[];
  categoryId: string;
  reminders: ReminderConfig[];
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface Notebook {
  id: string;
  name: string;
  icon: string;
}

export interface NoteVersion {
  id: string;
  title: string;
  content: string;
  createdAt: string;
}

export interface NoteItem {
  id: string;
  notebookId: string;
  title: string;
  content: string;
  tags: string[];
  pinned: boolean;
  archived: boolean;
  trashed: boolean;
  isDailyNote?: boolean;
  dailyDate?: string; // YYYY-MM-DD
  versions: NoteVersion[];
  createdAt: string;
  updatedAt: string;
}

export interface NoteLink {
  id: string;
  noteId: string;
  targetType: 'event' | 'task';
  targetId: string; // eventId or taskId
}

export interface JadwalKuStore {
  user: UserProfile;
  categories: Category[];
  events: EventItem[];
  tasks: TaskItem[];
  notebooks: Notebook[];
  notes: NoteItem[];
  noteLinks: NoteLink[];
  lastSyncedAt: string;
}
