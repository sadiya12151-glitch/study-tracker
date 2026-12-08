import { Check, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { CATEGORY_LABELS, UI_TEXT } from '../data/i18n';
import { Language, RoutineSlot } from '../types/routine';
import {
  formatClockMMSS,
  formatDecimalHours,
  formatStudyDuration,
  formatTime12h,
} from '../utils/time';

interface StudyTimerPanelProps {
  language: Language;
  activeSlot: RoutineSlot | null;
  isRunning: boolean;
  remainingSeconds: number;
  totalTimerSeconds: number;
  soundEnabled: boolean;
  completionPercent: number;
  completedTasks: number;
  totalTasks: number;
  totalStudiedSeconds: number;
  dailyTargetHours: number;
  streakDays: number;
  onToggleRun: () => void;
  onResetTimer: () => void;
  onSelectPresetMinutes: (minutes: number) => void;
  onFinishActiveSlot: () => void;
  onToggleSound: () => void;
  onSelectFreeFocus: () => void;
}

const QUICK_MINUTES = [25, 45, 60, 90];
const DIAL_TICKS = Array.from({ length: 60 }, (_, idx) => idx);
const QUADRANT_ANGLES = [0, 90, 180, 270];

export function StudyTimerPanel({
  language,
  activeSlot,
  isRunning,
  remainingSeconds,
  totalTimerSeconds,
  soundEnabled,
  completionPercent,
  completedTasks,
  totalTasks,
  totalStudiedSeconds,
  dailyTargetHours,
  streakDays,
  onToggleRun,
  onResetTimer,
  onSelectPresetMinutes,
  onFinishActiveSlot,
  onToggleSound,
  onSelectFreeFocus,
}: StudyTimerPanelProps) {
  const t = UI_TEXT[language];
  const radius = 94;
  const circumference = 2 * Math.PI * radius;
  const progressRatio =
    totalTimerSeconds > 0
      ? Math.max(0, Math.min(1, (totalTimerSeconds - remainingSeconds) / totalTimerSeconds))
      : 0;
  const dashOffset = circumference * (1 - progressRatio);
  const progressAngleRad = (progressRatio * 360 - 90) * (Math.PI / 180);
  const jewelX = 110 + radius * Math.cos(progressAngleRad);
  const jewelY = 110 + radius * Math.sin(progressAngleRad);
  const hasHours = remainingSeconds >= 3600;

  const activeTitle = activeSlot
    ? language === 'bn'
      ? activeSlot.subjectBn || activeSlot.subject
      : activeSlot.subject
    : t.freeFocus;

  const activeSubtitle = activeSlot
    ? `${formatTime12h(activeSlot.startTime)} – ${formatTime12h(activeSlot.endTime)} · ${
        CATEGORY_LABELS[activeSlot.category][language]
      }`
    : language === 'bn'
      ? 'রুটিনের বাইরে অতিরিক্ত পড়া'
      : 'Extra self-paced SSC focus time';

  const targetSeconds = Math.max(1, dailyTargetHours) * 3600;
  const hoursGoalPercent = Math.min(100, Math.round((totalStudiedSeconds / targetSeconds) * 100));

  return (
    <aside className="flex flex-col gap-5">
      {/* Primary Chronometer Liquid-Glass Box */}
      <section className="glass-box rounded-[24px] p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="min-w-0">
            <h2 className="font-editorial text-[21px] font-semibold text-[#3B1812] leading-tight">
              {t.timerTitle}
            </h2>
            <p className="text-xs italic text-[#6E4A40] mt-0.5 truncate max-w-[215px]">
              {activeSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? t.soundOn : t.soundOff}
            title={soundEnabled ? t.soundOn : t.soundOff}
            className="btn-water btn-water-cream inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full whitespace-nowrap shrink-0 cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{soundEnabled ? t.soundOn : t.soundOff}</span>
          </button>
        </div>

        {/* Luxury Chronometer Dial SVG with all timer text neatly inside */}
        <div className="relative mx-auto w-58 h-58 flex items-center justify-center my-2 drop-shadow-[0_6px_16px_rgba(74,24,18,0.08)]">
          <svg className="w-full h-full" viewBox="0 0 220 220" aria-hidden="true">
            <defs>
              <linearGradient id="maroonGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#7A1C24" />
                <stop offset="60%" stopColor="#A63438" />
                <stop offset="100%" stopColor="#C99738" />
              </linearGradient>
              <radialGradient id="dialCreamGlow" cx="50%" cy="45%" r="55%">
                <stop offset="0%" stopColor="#FFFDF9" />
                <stop offset="100%" stopColor="#F4E9D2" />
              </radialGradient>
            </defs>

            {/* Outer delicate double-gold bezel */}
            <circle
              cx="110"
              cy="110"
              r={106}
              fill="none"
              stroke="#D9B86A"
              strokeWidth="1.2"
              opacity="0.75"
            />
            <circle
              cx="110"
              cy="110"
              r={102.5}
              fill="none"
              stroke="#E7DAC4"
              strokeWidth="0.75"
              opacity="0.9"
            />

            {/* Radial cream dial face & recessed track */}
            <circle
              cx="110"
              cy="110"
              r={radius}
              fill="url(#dialCreamGlow)"
              stroke="#E5D5BC"
              strokeWidth="9"
            />

            {/* 60 fine chronometer minute ticks inside the bezel */}
            {DIAL_TICKS.map((tick) => {
              const angle = (tick * 6 - 90) * (Math.PI / 180);
              const isMajor = tick % 5 === 0;
              const innerR = isMajor ? 78.5 : 82;
              const outerR = 86;
              return (
                <line
                  key={tick}
                  x1={110 + innerR * Math.cos(angle)}
                  y1={110 + innerR * Math.sin(angle)}
                  x2={110 + outerR * Math.cos(angle)}
                  y2={110 + outerR * Math.sin(angle)}
                  stroke={isMajor ? '#B6862C' : '#D5C2A2'}
                  strokeWidth={isMajor ? '1.5' : '0.85'}
                  opacity={isMajor ? '0.75' : '0.5'}
                />
              );
            })}

            {/* 4 Gold Quadrant Diamond Accents (12, 3, 6, 9) */}
            {QUADRANT_ANGLES.map((deg) => {
              const rad = ((deg - 90) * Math.PI) / 180;
              const cx = 110 + 73.5 * Math.cos(rad);
              const cy = 110 + 73.5 * Math.sin(rad);
              return (
                <rect
                  key={deg}
                  x={cx - 1.5}
                  y={cy - 1.5}
                  width="3"
                  height="3"
                  fill="#B6862C"
                  transform={`rotate(45 ${cx} ${cy})`}
                  opacity="0.8"
                />
              );
            })}

            {/* Inner delicate guilloche ring */}
            <circle
              cx="110"
              cy="110"
              r={67}
              fill="none"
              stroke="#D9BE8A"
              strokeWidth="0.75"
              strokeDasharray="2 3"
              opacity="0.65"
            />

            {/* Progress Arc */}
            <circle
              cx="110"
              cy="110"
              r={radius}
              fill="none"
              stroke={isRunning ? 'url(#maroonGoldGrad)' : '#B6862C'}
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 110 110)"
              className="transition-[stroke-dashoffset] duration-300 ease-out"
            />

            {/* Orbital Gold Jewel Marker at Arc Tip */}
            {progressRatio > 0.01 && (
              <g className="transition-transform duration-300 ease-out">
                <circle cx={jewelX} cy={jewelY} r="5.5" fill="#FFFDF8" opacity="0.9" />
                <circle
                  cx={jewelX}
                  cy={jewelY}
                  r="3.5"
                  fill={isRunning ? '#7A1C24' : '#B6862C'}
                />
              </g>
            )}
          </svg>

          {/* Centered Typography inside the Circle */}
          <div className="absolute inset-0 flex flex-col items-center justify-center px-9 text-center pointer-events-none">
            <span className="font-editorial italic text-[13px] font-semibold text-[#7A1C24] truncate max-w-[136px] mb-1.5">
              {activeTitle}
            </span>
            <span
              className={`font-mono font-medium tracking-tight text-[#3B1812] tabular-nums leading-none ${
                hasHours ? 'text-[23px]' : 'text-[34px]'
              }`}
            >
              {formatClockMMSS(remainingSeconds)}
            </span>
            <span className="text-[11px] italic text-[#6E4A40] mt-2 tabular-nums">
              {Math.round(totalTimerSeconds / 60)}m {language === 'bn' ? 'সেশন' : 'session'}
            </span>
          </div>
        </div>

        {activeSlot && (
          <div className="text-center mt-2">
            <button
              type="button"
              onClick={onSelectFreeFocus}
              className="btn-water btn-water-cream px-3.5 py-1 text-xs font-medium rounded-full cursor-pointer"
            >
              {t.freeFocus}
            </button>
          </div>
        )}

        {/* Liquid Glass Segmented Quick Duration Presets */}
        <div className="water-segment-track grid grid-cols-4 gap-1 p-1 rounded-full mt-5">
          {QUICK_MINUTES.map((mins) => {
            const isSelected = Math.round(totalTimerSeconds / 60) === mins;
            return (
              <button
                key={mins}
                type="button"
                onClick={() => onSelectPresetMinutes(mins)}
                className={`py-1.5 text-xs font-mono font-medium rounded-full transition-all duration-150 active:scale-[0.95] whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'btn-water btn-water-cream'
                    : 'text-[#6E4A40] hover:text-[#3B1812]'
                }`}
              >
                {mins}m
              </button>
            );
          })}
        </div>

        {/* Liquid Glass Pill Action Controls */}
        <div className="flex items-center gap-2.5 mt-4">
          <button
            type="button"
            onClick={onToggleRun}
            className="btn-water btn-water-maroon flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-5 text-sm font-semibold rounded-full whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A1C24]"
          >
            {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>
              {isRunning
                ? t.pause
                : remainingSeconds < totalTimerSeconds && remainingSeconds > 0
                  ? t.resume
                  : t.start}
            </span>
          </button>

          <button
            type="button"
            onClick={onResetTimer}
            aria-label={t.reset}
            title={t.reset}
            className="btn-water btn-water-cream inline-flex items-center justify-center w-10 h-10 rounded-full shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {activeSlot && (
            <button
              type="button"
              onClick={onFinishActiveSlot}
              className="btn-water btn-water-gold inline-flex items-center justify-center gap-1.5 py-2.5 px-4 text-sm font-semibold rounded-full whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>{t.finish}</span>
            </button>
          )}
        </div>
      </section>

      {/* Daily Progress & Hours Scoreboard (Liquid-Glass Box) */}
      <section className="glass-box rounded-[24px] divide-y divide-[#D6C19D]/45">
        {/* Completion out of 100% */}
        <div className="p-5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-editorial text-[19px] font-semibold text-[#3B1812]">
              {t.dailyProgress}
            </span>
            <span className="text-xs italic text-[#6E4A40] tabular-nums">
              {completedTasks} / {totalTasks} {t.tasksDone}
            </span>
          </div>
          <div className="flex items-baseline gap-2.5 mt-1.5">
            <span
              className={`font-editorial text-4xl font-semibold tabular-nums leading-none ${
                completionPercent === 100 ? 'text-[#9E6E16]' : 'text-[#7A1C24]'
              }`}
            >
              {completionPercent}%
            </span>
            <span className="text-xs italic text-[#6E4A40]">{t.completedOut100}</span>
          </div>
          <div
            className="w-full h-3 bg-[#E9DAC0]/75 rounded-full overflow-hidden mt-3.5 border border-white/80 shadow-[inset_0_1.5px_3px_rgba(59,24,18,0.12)]"
            role="progressbar"
            aria-valuenow={completionPercent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className={`h-full rounded-full transition-all duration-300 ease-out shadow-[inset_0_1px_1px_rgba(255,255,255,0.45)] ${
                completionPercent === 100
                  ? 'bg-gradient-to-r from-[#A4741B] via-[#C99738] to-[#E5BA63]'
                  : 'bg-gradient-to-r from-[#7A1C24] via-[#9E3538] to-[#C99738]'
              }`}
              style={{ width: `${completionPercent}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] font-mono text-[#8E6C5F] tabular-nums mt-1.5">
            <span>0%</span>
            <span>25%</span>
            <span>50%</span>
            <span>75%</span>
            <span>100%</span>
          </div>
        </div>

        {/* Hours Studied Today + Streak */}
        <div className="grid grid-cols-2 divide-x divide-[#D6C19D]/45">
          <div className="p-5">
            <div className="text-xs font-medium text-[#6E4A40]">{t.hoursStudiedToday}</div>
            <div className="font-editorial text-2xl font-semibold text-[#3B1812] tabular-nums mt-1">
              {formatStudyDuration(totalStudiedSeconds, language)}
            </div>
            <div className="text-xs italic text-[#6E4A40] tabular-nums mt-1">
              {formatDecimalHours(totalStudiedSeconds)}h / {dailyTargetHours}h {t.ofTarget} ({hoursGoalPercent}%)
            </div>
          </div>

          <div className="p-5">
            <div className="text-xs font-medium text-[#6E4A40]">{t.streakLabel}</div>
            <div className="font-editorial text-2xl font-semibold text-[#3B1812] tabular-nums mt-1">
              {streakDays} {t.daysUnit}
            </div>
            <div className="text-xs italic text-[#6E4A40] mt-1">
              {language === 'bn' ? 'দৈনিক লক্ষ্য' : 'Daily consistency'}
            </div>
          </div>
        </div>
      </section>
    </aside>
  );
}
