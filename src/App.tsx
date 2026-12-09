import { Plus, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { CongratsModal } from './components/CongratsModal';
import { RoutineList } from './components/RoutineList';
import { SlotModal } from './components/SlotModal';
import { StudyTimerPanel } from './components/StudyTimerPanel';
import { UI_TEXT } from './data/i18n';
import { AppSettings, DailyRecord, RoutineSlot } from './types/routine';
import {
  computeDailyMetrics,
  computeStreak,
  createEmptyRecord,
  loadAllRecords,
  loadRoutineSlots,
  loadSettings,
  saveAllRecords,
  saveRoutineSlots,
  saveSettings,
} from './utils/storage';
import {
  formatClockMMSS,
  getTodayKey,
  playCelebrationFanfare,
  playCompletionChime,
} from './utils/time';

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [slots, setSlots] = useState<RoutineSlot[]>(() => loadRoutineSlots());
  const [records, setRecords] = useState<Record<string, DailyRecord>>(() => loadAllRecords());

  // Timer State
  const [activeSlotId, setActiveSlotId] = useState<string | null>(() => slots[0]?.id ?? null);
  const [totalTimerSeconds, setTotalTimerSeconds] = useState<number>(() =>
    slots[0] ? slots[0].durationMinutes * 60 : 45 * 60,
  );
  const [remainingSeconds, setRemainingSeconds] = useState<number>(() =>
    slots[0] ? slots[0].durationMinutes * 60 : 45 * 60,
  );
  const [isRunning, setIsRunning] = useState<boolean>(false);

  // Modal State
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [editingSlot, setEditingSlot] = useState<RoutineSlot | null>(null);
  const [congratsOpen, setCongratsOpen] = useState<boolean>(false);

  const todayKey = getTodayKey();
  const todayRecord = records[todayKey] || createEmptyRecord(todayKey);

  // Persist changes
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveRoutineSlots(slots);
  }, [slots]);

  useEffect(() => {
    saveAllRecords(records);
  }, [records]);

  const t = UI_TEXT[settings.language];
  const activeSlot = slots.find((s) => s.id === activeSlotId) || null;

  // Live browser tab countdown title while studying
  useEffect(() => {
    if (isRunning) {
      const label = activeSlot
        ? settings.language === 'bn'
          ? activeSlot.subjectBn || activeSlot.subject
          : activeSlot.subject
        : t.freeFocus;
      document.title = `${formatClockMMSS(remainingSeconds)} · ${label} — ${t.brand}`;
    } else {
      document.title = `${t.brand} — Daily Study Timer & Tracker`;
    }
  }, [isRunning, remainingSeconds, activeSlot, settings.language, t.brand, t.freeFocus]);

  // Keep refs for drift-free 1-second timer tick
  const lastTickRef = useRef<number | null>(null);
  const soundEnabledRef = useRef<boolean>(settings.soundEnabled);
  soundEnabledRef.current = settings.soundEnabled;

  useEffect(() => {
    if (!isRunning) {
      lastTickRef.current = null;
      return;
    }

    lastTickRef.current = Date.now();
    const interval = window.setInterval(() => {
      const now = Date.now();
      const prev = lastTickRef.current ?? now;
      const elapsed = Math.floor((now - prev) / 1000);
      if (elapsed < 1) return;
      lastTickRef.current = prev + elapsed * 1000;

      const currentDateKey = getTodayKey();

      setRemainingSeconds((prevRem) => {
        const applied = Math.min(prevRem, elapsed);
        const nextRem = Math.max(0, prevRem - elapsed);

        if (applied > 0) {
          setRecords((prevRecords) => {
            const existing = prevRecords[currentDateKey] || createEmptyRecord(currentDateKey);
            if (activeSlotId) {
              const prevTracked = existing.slotTrackedSeconds[activeSlotId] || 0;
              return {
                ...prevRecords,
                [currentDateKey]: {
                  ...existing,
                  slotTrackedSeconds: {
                    ...existing.slotTrackedSeconds,
                    [activeSlotId]: prevTracked + applied,
                  },
                },
              };
            }
            return {
              ...prevRecords,
              [currentDateKey]: {
                ...existing,
                freeStudySeconds: (existing.freeStudySeconds || 0) + applied,
              },
            };
          });
        }

        if (nextRem === 0) {
          setIsRunning(false);
          if (soundEnabledRef.current) {
            playCompletionChime();
          }
        }
        return nextRem;
      });
    }, 500);

    return () => window.clearInterval(interval);
  }, [isRunning, activeSlotId]);

  const metrics = computeDailyMetrics(slots, todayRecord);
  const streakDays = computeStreak(slots, records);

  // Trigger celebratory Congratulations modal + fanfare when daily completion reaches 100%
  const prevPercentRef = useRef<number>(metrics.completionPercent);
  useEffect(() => {
    if (
      slots.length > 0 &&
      prevPercentRef.current < 100 &&
      metrics.completionPercent === 100
    ) {
      setCongratsOpen(true);
      if (settings.soundEnabled) {
        playCelebrationFanfare();
      }
    }
    prevPercentRef.current = metrics.completionPercent;
  }, [metrics.completionPercent, slots.length, settings.soundEnabled]);

  const formattedTodayDate = new Date().toLocaleDateString(
    settings.language === 'bn' ? 'bn-BD' : 'en-US',
    {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    },
  );

  // Handlers
  const handleStartSlotTimer = (slot: RoutineSlot) => {
    const isSameSlot = activeSlotId === slot.id;
    if (isSameSlot && isRunning) {
      setIsRunning(false);
      return;
    }
    if (!isSameSlot) {
      const secs = slot.durationMinutes * 60;
      setActiveSlotId(slot.id);
      setTotalTimerSeconds(secs);
      setRemainingSeconds(secs);
    } else if (remainingSeconds === 0) {
      const secs = slot.durationMinutes * 60;
      setTotalTimerSeconds(secs);
      setRemainingSeconds(secs);
    }
    setIsRunning(true);
  };

  const handleToggleRun = () => {
    if (remainingSeconds === 0) {
      setRemainingSeconds(totalTimerSeconds);
    }
    setIsRunning((r) => !r);
  };

  const handleResetTimer = () => {
    setIsRunning(false);
    setRemainingSeconds(totalTimerSeconds);
  };

  const handleSelectPresetMinutes = (minutes: number) => {
    const secs = minutes * 60;
    setIsRunning(false);
    setTotalTimerSeconds(secs);
    setRemainingSeconds(secs);
  };

  const handleSelectFreeFocus = () => {
    setIsRunning(false);
    setActiveSlotId(null);
    setTotalTimerSeconds(45 * 60);
    setRemainingSeconds(45 * 60);
  };

  const handleToggleFinishSlot = (slotId: string) => {
    const dateKey = getTodayKey();
    setRecords((prev) => {
      const rec = prev[dateKey] || createEmptyRecord(dateKey);
      const exists = rec.completedSlotIds.includes(slotId);
      const nextCompleted = exists
        ? rec.completedSlotIds.filter((id) => id !== slotId)
        : [...rec.completedSlotIds, slotId];

      return {
        ...prev,
        [dateKey]: {
          ...rec,
          completedSlotIds: nextCompleted,
        },
      };
    });

    if (activeSlotId === slotId && isRunning) {
      setIsRunning(false);
    }
  };

  const handleFinishActiveSlot = () => {
    if (!activeSlot) return;
    if (!todayRecord.completedSlotIds.includes(activeSlot.id)) {
      handleToggleFinishSlot(activeSlot.id);
    }
    setIsRunning(false);
    if (settings.soundEnabled) {
      playCompletionChime();
    }
  };

  const handleSaveSlot = (slot: RoutineSlot) => {
    setSlots((prev) => {
      const exists = prev.some((s) => s.id === slot.id);
      const next = exists ? prev.map((s) => (s.id === slot.id ? slot : s)) : [...prev, slot];
      return next.sort((a, b) => a.startTime.localeCompare(b.startTime));
    });
    if (!activeSlotId) {
      setActiveSlotId(slot.id);
      setTotalTimerSeconds(slot.durationMinutes * 60);
      setRemainingSeconds(slot.durationMinutes * 60);
    } else if (activeSlotId === slot.id && !isRunning) {
      setTotalTimerSeconds(slot.durationMinutes * 60);
      setRemainingSeconds(slot.durationMinutes * 60);
    }
    setModalOpen(false);
    setEditingSlot(null);
  };

  const handleDeleteSlot = (slotId: string) => {
    setSlots((prev) => prev.filter((s) => s.id !== slotId));
    if (activeSlotId === slotId) {
      setIsRunning(false);
      setActiveSlotId(null);
    }
  };

  const handleResetToday = () => {
    setIsRunning(false);
    const dateKey = getTodayKey();
    setRecords((prev) => ({
      ...prev,
      [dateKey]: createEmptyRecord(dateKey),
    }));
  };

  return (
    <div className="min-h-[100dvh] atelier-water-bg text-[#3B1812] flex flex-col overflow-x-clip">
      {/* iPhone-style Frosted Liquid-Maroon Header */}
      <header className="bg-[#4B0F16]/88 backdrop-blur-2xl border-b border-[#D4AF5A]/40 sticky top-0 z-30 shadow-[inset_0_-1px_0_rgba(255,236,198,0.18),0_8px_28px_-6px_rgba(45,12,15,0.34)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
          <div className="flex items-center gap-3 min-w-0">
            <svg
              className="w-7 h-7 shrink-0"
              viewBox="0 0 32 32"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="16" cy="16" r="13.5" stroke="#EECA7B" strokeWidth="1.25" />
              <circle cx="16" cy="16" r="10.2" stroke="#D4AF5A" strokeWidth="0.75" opacity="0.65" />
              <path
                d="M16 8.5V16L20.5 19"
                stroke="#F5DDA4"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="16" cy="16" r="1.4" fill="#EECA7B" />
            </svg>
            <span className="font-editorial text-[22px] sm:text-[25px] font-semibold tracking-[0.01em] text-[#FAF6EE] whitespace-nowrap shrink-0">
              {t.brand}
            </span>
          </div>

          <div className="hidden md:block shrink-0">
            <button
              type="button"
              onClick={() => {
                setEditingSlot(null);
                setModalOpen(true);
              }}
              className="btn-water btn-water-gold inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold tracking-wide rounded-full whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t.addSlotBtn}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Editorial Workspace Toolbar */}
        <div className="flex flex-wrap items-end justify-between gap-4 pb-6">
          <div>
            <h1 className="font-editorial text-3xl sm:text-[40px] font-semibold text-[#3B1812] tracking-[-0.015em] leading-[1.12] text-balance">
              {formattedTodayDate}
            </h1>
            <p className="text-[15px] italic text-[#6E4A40] mt-2">
              {settings.language === 'bn' ? 'এসএসসি বিজ্ঞান বিভাগ' : 'SSC Science Group'}
              <span className="mx-2.5 not-italic text-[#B6862C]" aria-hidden="true">
                ·
              </span>
              <span className="not-italic font-mono text-sm tabular-nums font-semibold text-[#7A1C24]">
                {metrics.completionPercent}%
              </span>{' '}
              <span>{t.completedOut100}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Liquid Glass Segmented Language Control */}
            <div className="water-segment-track flex items-center gap-1 p-1 rounded-full">
              <button
                type="button"
                onClick={() => setSettings((s) => ({ ...s, language: 'en' }))}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-full transition-all duration-150 active:scale-[0.95] whitespace-nowrap cursor-pointer ${
                  settings.language === 'en'
                    ? 'btn-water btn-water-cream'
                    : 'text-[#6E4A40] hover:text-[#3B1812]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setSettings((s) => ({ ...s, language: 'bn' }))}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-full transition-all duration-150 active:scale-[0.95] whitespace-nowrap cursor-pointer ${
                  settings.language === 'bn'
                    ? 'btn-water btn-water-cream'
                    : 'text-[#6E4A40] hover:text-[#3B1812]'
                }`}
              >
                বাংলা
              </button>
            </div>

            <button
              type="button"
              onClick={handleResetToday}
              className="btn-water btn-water-cream inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-full whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.resetToday}</span>
            </button>
          </div>
        </div>
        <div className="gold-hairline mb-8" />

        {/* 2-Column Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left Sticky Timer & Daily Scoreboard */}
          <div className="lg:col-span-4 lg:sticky lg:top-22">
            <StudyTimerPanel
              language={settings.language}
              activeSlot={activeSlot}
              isRunning={isRunning}
              remainingSeconds={remainingSeconds}
              totalTimerSeconds={totalTimerSeconds}
              soundEnabled={settings.soundEnabled}
              completionPercent={metrics.completionPercent}
              completedTasks={metrics.completedTasks}
              totalTasks={metrics.totalTasks}
              totalStudiedSeconds={metrics.totalStudiedSeconds}
              dailyTargetHours={settings.dailyTargetHours}
              streakDays={streakDays}
              onToggleRun={handleToggleRun}
              onResetTimer={handleResetTimer}
              onSelectPresetMinutes={handleSelectPresetMinutes}
              onFinishActiveSlot={handleFinishActiveSlot}
              onToggleSound={() => setSettings((s) => ({ ...s, soundEnabled: !s.soundEnabled }))}
              onSelectFreeFocus={handleSelectFreeFocus}
            />
          </div>

          {/* Right Fluid Daily Routine */}
          <div className="lg:col-span-8 min-w-0">
            <RoutineList
              language={settings.language}
              slots={slots}
              todayRecord={todayRecord}
              activeSlotId={activeSlotId}
              isTimerRunning={isRunning}
              completionPercent={metrics.completionPercent}
              onStartSlotTimer={handleStartSlotTimer}
              onToggleFinishSlot={handleToggleFinishSlot}
              onEditSlot={(slot) => {
                setEditingSlot(slot);
                setModalOpen(true);
              }}
              onDeleteSlot={handleDeleteSlot}
              onAddSlot={() => {
                setEditingSlot(null);
                setModalOpen(true);
              }}
            />
          </div>
        </div>
      </main>

      {modalOpen && (
        <SlotModal
          language={settings.language}
          initialSlot={editingSlot}
          onClose={() => {
            setModalOpen(false);
            setEditingSlot(null);
          }}
          onSave={handleSaveSlot}
        />
      )}

      {congratsOpen && (
        <CongratsModal
          language={settings.language}
          completedTasks={metrics.completedTasks}
          totalTasks={metrics.totalTasks}
          totalStudiedSeconds={metrics.totalStudiedSeconds}
          onClose={() => setCongratsOpen(false)}
        />
      )}
    </div>
  );
}
