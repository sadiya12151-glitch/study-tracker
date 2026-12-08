import { AppSettings, DailyRecord, RoutineSlot } from '../types/routine';
import { getTodayKey } from './time';

const SLOTS_KEY = 'ssc_routine_slots_v2';
const RECORDS_KEY = 'ssc_daily_records_v1';
const SETTINGS_KEY = 'ssc_app_settings_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  stream: 'science',
  language: 'en',
  dailyTargetHours: 8,
  soundEnabled: true,
};

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw), stream: 'science' };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...settings, stream: 'science' }));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadRoutineSlots(): RoutineSlot[] {
  try {
    const raw = localStorage.getItem(SLOTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveRoutineSlots(slots: RoutineSlot[]): void {
  try {
    localStorage.setItem(SLOTS_KEY, JSON.stringify(slots));
  } catch {
    // Ignore storage quota errors
  }
}

export function createEmptyRecord(dateKey: string): DailyRecord {
  return {
    date: dateKey,
    completedSlotIds: [],
    slotTrackedSeconds: {},
    freeStudySeconds: 0,
  };
}

export function loadAllRecords(): Record<string, DailyRecord> {
  try {
    const raw = localStorage.getItem(RECORDS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveAllRecords(records: Record<string, DailyRecord>): void {
  try {
    localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors
  }
}

export function getSlotEffectiveStudySeconds(slot: RoutineSlot, record: DailyRecord): number {
  if (slot.category === 'break') return 0;
  const tracked = record.slotTrackedSeconds[slot.id] || 0;
  const isDone = record.completedSlotIds.includes(slot.id);
  if (isDone) {
    return tracked >= 60 ? tracked : slot.durationMinutes * 60;
  }
  return tracked;
}

export function computeDailyMetrics(slots: RoutineSlot[], record: DailyRecord): {
  totalTasks: number;
  completedTasks: number;
  completionPercent: number;
  totalStudiedSeconds: number;
  totalPlannedSeconds: number;
} {
  const totalTasks = slots.length;
  const validIds = new Set(slots.map((s) => s.id));
  const completedTasks = record.completedSlotIds.filter((id) => validIds.has(id)).length;
  const completionPercent =
    totalTasks > 0 ? Math.min(100, Math.round((completedTasks / totalTasks) * 100)) : 0;

  let totalStudiedSeconds = record.freeStudySeconds || 0;
  let totalPlannedSeconds = 0;

  for (const slot of slots) {
    if (slot.category !== 'break') {
      totalPlannedSeconds += slot.durationMinutes * 60;
      totalStudiedSeconds += getSlotEffectiveStudySeconds(slot, record);
    }
  }

  return {
    totalTasks,
    completedTasks,
    completionPercent,
    totalStudiedSeconds,
    totalPlannedSeconds,
  };
}

export function computeStreak(slots: RoutineSlot[], records: Record<string, DailyRecord>): number {
  let streak = 0;
  const today = new Date();
  const todayKey = getTodayKey(today);

  // Check if today already has activity (completed at least 1 task or 15+ min studied)
  const todayRec = records[todayKey];
  if (todayRec) {
    const metrics = computeDailyMetrics(slots, todayRec);
    if (metrics.completedTasks > 0 || metrics.totalStudiedSeconds >= 900) {
      streak += 1;
    }
  }

  // Walk backwards from yesterday
  for (let i = 1; i <= 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = getTodayKey(d);
    const rec = records[key];
    if (!rec) break;
    const metrics = computeDailyMetrics(slots, rec);
    if (metrics.completedTasks > 0 || metrics.totalStudiedSeconds >= 900) {
      streak += 1;
    } else {
      break;
    }
  }

  return streak;
}
