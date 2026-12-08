export type RoutineCategory = 'study' | 'practice' | 'revision' | 'break';

export type SscStream = 'science' | 'business' | 'humanities';

export type Language = 'en' | 'bn';

export interface RoutineSlot {
  id: string;
  startTime: string; // "HH:MM" 24h
  endTime: string;   // "HH:MM" 24h
  durationMinutes: number;
  subject: string;
  subjectBn: string;
  topic: string;
  topicBn: string;
  category: RoutineCategory;
}

export interface DailyRecord {
  date: string; // "YYYY-MM-DD"
  completedSlotIds: string[];
  slotTrackedSeconds: Record<string, number>;
  freeStudySeconds: number;
}

export interface AppSettings {
  stream: SscStream;
  language: Language;
  dailyTargetHours: number;
  soundEnabled: boolean;
}
