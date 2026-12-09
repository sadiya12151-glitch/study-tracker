import { Check, CheckCircle2, Pencil, Play, Plus, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { CATEGORY_LABELS, UI_TEXT } from '../data/i18n';
import { DailyRecord, Language, RoutineSlot } from '../types/routine';
import { getSlotEffectiveStudySeconds } from '../utils/storage';
import { formatStudyDuration, formatTime12h } from '../utils/time';

interface RoutineListProps {
  language: Language;
  slots: RoutineSlot[];
  todayRecord: DailyRecord;
  activeSlotId: string | null;
  isTimerRunning: boolean;
  completionPercent: number;
  onStartSlotTimer: (slot: RoutineSlot) => void;
  onToggleFinishSlot: (slotId: string) => void;
  onEditSlot: (slot: RoutineSlot) => void;
  onDeleteSlot: (slotId: string) => void;
  onAddSlot: () => void;
}

type FilterMode = 'all' | 'pending' | 'done';

export function RoutineList({
  language,
  slots,
  todayRecord,
  activeSlotId,
  isTimerRunning,
  completionPercent,
  onStartSlotTimer,
  onToggleFinishSlot,
  onEditSlot,
  onDeleteSlot,
  onAddSlot,
}: RoutineListProps) {
  const [filter, setFilter] = useState<FilterMode>('all');
  const t = UI_TEXT[language];

  const completedSet = new Set(todayRecord.completedSlotIds);

  const sortedSlots = [...slots].sort((a, b) => a.startTime.localeCompare(b.startTime));

  const filteredSlots = sortedSlots.filter((slot) => {
    const isDone = completedSet.has(slot.id);
    if (filter === 'pending') return !isDone;
    if (filter === 'done') return isDone;
    return true;
  });

  const pendingCount = sortedSlots.filter((s) => !completedSet.has(s.id)).length;
  const doneCount = sortedSlots.length - pendingCount;

  return (
    <section className="flex flex-col gap-5">
      {/* 100% Completion Celebration Liquid-Gold Glass Box */}
      {slots.length > 0 && completionPercent === 100 && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="glass-box-gold rounded-[24px] p-5 flex items-start gap-3.5"
        >
          <CheckCircle2 className="w-6 h-6 text-[#9E6E16] shrink-0 mt-0.5" />
          <div>
            <h3 className="font-editorial text-xl font-semibold text-[#3B1812]">{t.allDoneTitle}</h3>
            <p className="text-sm text-[#5A2D24] mt-0.5 leading-relaxed">{t.allDoneSubtitle}</p>
          </div>
        </motion.div>
      )}

      {/* Main Routine Liquid-Glass Box */}
      <div className="glass-box rounded-[24px] overflow-hidden">
        {/* Header & Liquid Glass Segmented Filter */}
        <div className="px-5 sm:px-6 py-4 border-b border-[#D6C19D]/45 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center justify-between gap-3 w-full sm:w-auto">
            <div>
              <h2 className="font-editorial text-[22px] font-semibold text-[#3B1812] leading-tight">
                {t.routineHeading}
              </h2>
              <p className="text-xs italic text-[#6E4A40] mt-0.5 tabular-nums">
                {doneCount} / {sortedSlots.length} {t.tasksDone} · {completionPercent}% {t.completedOut100}
              </p>
            </div>
            {sortedSlots.length > 0 && (
              <button
                type="button"
                onClick={onAddSlot}
                className="md:hidden btn-water btn-water-gold inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold rounded-full whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.addSlotBtn}</span>
              </button>
            )}
          </div>

          <div className="water-segment-track flex items-center gap-1 p-1 rounded-full max-w-full overflow-x-auto">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-full transition-all duration-150 active:scale-[0.95] whitespace-nowrap shrink-0 cursor-pointer ${
                filter === 'all'
                  ? 'btn-water btn-water-cream'
                  : 'text-[#6E4A40] hover:text-[#3B1812]'
              }`}
            >
              {t.filterAll} ({sortedSlots.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('pending')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-full transition-all duration-150 active:scale-[0.95] whitespace-nowrap shrink-0 cursor-pointer ${
                filter === 'pending'
                  ? 'btn-water btn-water-cream'
                  : 'text-[#6E4A40] hover:text-[#3B1812]'
              }`}
            >
              {t.filterPending} ({pendingCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter('done')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-full transition-all duration-150 active:scale-[0.95] whitespace-nowrap shrink-0 cursor-pointer ${
                filter === 'done'
                  ? 'btn-water btn-water-cream'
                  : 'text-[#6E4A40] hover:text-[#3B1812]'
              }`}
            >
              {t.filterDone} ({doneCount})
            </button>
          </div>
        </div>

        {/* Refined Empty State */}
        {filteredSlots.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <svg
              className="w-16 h-16 mx-auto mb-4"
              viewBox="0 0 64 64"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="32" cy="32" r="27" stroke="#DFC48A" strokeWidth="1.25" />
              <circle cx="32" cy="32" r="21" fill="#FAF2DF" stroke="#B6862C" strokeWidth="1.5" />
              <path
                d="M32 19V32L39.5 36.5"
                stroke="#7A1C24"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="32" cy="32" r="2" fill="#B6862C" />
            </svg>
            <h3 className="font-editorial text-[26px] font-semibold text-[#3B1812]">
              {t.emptyRoutine}
            </h3>
            <p className="text-[15px] italic text-[#6E4A40] max-w-md mx-auto mt-2 leading-relaxed">
              {t.emptyRoutineSub}
            </p>
            <button
              type="button"
              onClick={onAddSlot}
              className="btn-water btn-water-maroon mt-6 inline-flex items-center gap-1.5 px-6 py-2.5 text-xs font-semibold rounded-full cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t.addFirstSlot}</span>
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-[#D6C19D]/40">
            {filteredSlots.map((slot, idx) => {
              const isDone = completedSet.has(slot.id);
              const isActive = activeSlotId === slot.id;
              const trackedSeconds = todayRecord.slotTrackedSeconds[slot.id] || 0;
              const effectiveSeconds = getSlotEffectiveStudySeconds(slot, todayRecord);

              const subjectText = language === 'bn' ? slot.subjectBn || slot.subject : slot.subject;
              const topicText = language === 'bn' ? slot.topicBn || slot.topic : slot.topic;
              const indexStr = String(idx + 1).padStart(2, '0');

              return (
                <li
                  key={slot.id}
                  className={`px-6 py-4.5 transition-colors ${
                    isActive
                      ? 'bg-[#FFF6DF]/70 ring-1 ring-inset ring-[#D4AF5A]/45'
                      : isDone
                        ? 'bg-[#F4EBD8]/45'
                        : 'hover:bg-[#FFFDF9]/55'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    {/* Chronological Editorial Time Column + Study Details */}
                    <div className="min-w-0 flex-1 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
                      <div className="sm:w-36 shrink-0 flex items-baseline gap-2.5 sm:border-r sm:border-[#D6C19D]/50 sm:pr-4">
                        <span className="font-mono text-xs font-semibold text-[#B6862C] tabular-nums">
                          {indexStr}
                        </span>
                        <div>
                          <div className="font-mono text-xs font-semibold text-[#4A2118] tabular-nums">
                            {formatTime12h(slot.startTime)}
                          </div>
                          <div className="font-mono text-[11px] text-[#7A594E] tabular-nums mt-0.5">
                            {formatTime12h(slot.endTime)} · {slot.durationMinutes}m
                          </div>
                        </div>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#6E4A40]">
                          <span>{CATEGORY_LABELS[slot.category][language]}</span>
                          {trackedSeconds >= 60 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#7A1C24] font-medium tabular-nums">
                                {formatStudyDuration(trackedSeconds, language)} {t.timedLabel}
                              </span>
                            </>
                          )}
                          {isDone && trackedSeconds < 60 && effectiveSeconds > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#9E6E16] font-medium tabular-nums">
                                {formatStudyDuration(effectiveSeconds, language)} {t.creditedLabel}
                              </span>
                            </>
                          )}
                        </div>

                        <h3
                          className={`font-editorial text-[21px] font-semibold tracking-tight leading-snug mt-0.5 truncate ${
                            isDone ? 'line-through text-[#9A7D70]' : 'text-[#3B1812]'
                          }`}
                        >
                          {subjectText}
                        </h3>

                        <p
                          className={`text-[14.5px] mt-0.5 leading-relaxed ${
                            isDone ? 'text-[#9A7D70]' : 'text-[#5E3A30]'
                          }`}
                        >
                          {topicText}
                        </p>
                      </div>
                    </div>

                    {/* Right: Liquid Glass Pill Action Buttons */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {!isDone && (
                        <button
                          type="button"
                          onClick={() => onStartSlotTimer(slot)}
                          className={`btn-water inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-full whitespace-nowrap shrink-0 cursor-pointer ${
                            isActive && isTimerRunning
                              ? 'btn-water-maroon'
                              : isActive
                                ? 'btn-water-rose'
                                : 'btn-water-cream'
                          }`}
                        >
                          <Play className="w-3.5 h-3.5" />
                          <span>{isActive && isTimerRunning ? t.activeTimer : t.startTimer}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onToggleFinishSlot(slot.id)}
                        className={`btn-water inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-full whitespace-nowrap shrink-0 cursor-pointer ${
                          isDone ? 'btn-water-gold-solid' : 'btn-water-gold'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{isDone ? t.finished : t.finish}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onEditSlot(slot)}
                        aria-label={t.modalEditTitle}
                        title={t.modalEditTitle}
                        className="btn-water btn-water-cream inline-flex items-center justify-center w-8.5 h-8.5 rounded-full shrink-0 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteSlot(slot.id)}
                        aria-label={t.deleteSlot}
                        title={t.deleteSlot}
                        className="btn-water btn-water-cream inline-flex items-center justify-center w-8.5 h-8.5 hover:text-[#7A1C24] rounded-full shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
