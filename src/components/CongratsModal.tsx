import { Sparkles, X } from 'lucide-react';
import { motion } from 'motion/react';
import { Language } from '../types/routine';
import { formatStudyDuration } from '../utils/time';

interface CongratsModalProps {
  language: Language;
  completedTasks: number;
  totalTasks: number;
  totalStudiedSeconds: number;
  onClose: () => void;
}

const SPARKLE_POSITIONS = [
  { x: -110, y: -60, delay: 0.05 },
  { x: 115, y: -55, delay: 0.12 },
  { x: -135, y: 15, delay: 0.18 },
  { x: 135, y: 20, delay: 0.22 },
  { x: -80, y: -95, delay: 0.08 },
  { x: 85, y: -90, delay: 0.15 },
];

export function CongratsModal({
  language,
  completedTasks,
  totalTasks,
  totalStudiedSeconds,
  onClose,
}: CongratsModalProps) {
  const isBn = language === 'bn';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A0E0A]/55 backdrop-blur-md p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="congrats-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="glass-box-gold rounded-[28px] w-full max-w-md max-h-[90dvh] overflow-y-auto overscroll-contain relative"
      >
        <div className="px-6 pt-4 flex items-center justify-between">
          <div className="font-mono text-xs font-semibold tracking-[0.14em] text-[#9E6E16] uppercase">
            100% {isBn ? 'সম্পন্ন' : 'COMPLETE'}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isBn ? 'বন্ধ করুন' : 'Close'}
            className="btn-water btn-water-cream inline-flex items-center justify-center w-8.5 h-8.5 rounded-full cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-7 pb-7 pt-2 text-center relative">
          {/* Celebratory Portrait Frame + Floating Sparkles */}
          <div className="relative flex items-center justify-center mb-4">
            {SPARKLE_POSITIONS.map((sp, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, scale: 0.4, x: 0, y: 0 }}
                animate={{ opacity: [0, 0.9, 0.4], scale: [0.4, 1.1, 0.85], x: sp.x, y: sp.y }}
                transition={{ duration: 0.75, delay: sp.delay, ease: [0.16, 1, 0.3, 1] }}
                className="absolute text-[#B6862C] pointer-events-none z-10"
                aria-hidden="true"
              >
                <Sparkles className="w-4 h-4" />
              </motion.span>
            ))}

            <div className="relative p-1.5 rounded-[24px] bg-gradient-to-br from-[#F4D58D]/75 via-[#FAF0D7]/60 to-[#C99738]/55 border border-[#D4A64A]/55 shadow-[0_14px_32px_rgba(90,22,22,0.2)]">
              <img
                src="/assets/aistudio/Celebratory_Tree_Peeker_Poster_1724ae59.png"
                alt={isBn ? 'অভিনন্দন উদযাপনের ছবি' : 'Congratulations Celebration Portrait'}
                className="w-48 sm:w-52 aspect-[3/4] object-cover object-top rounded-[18px] block"
              />
              {/* Engraved Gold & Maroon Seal Badge */}
              <svg
                className="w-12 h-12 absolute -bottom-3 -right-3 drop-shadow-[0_6px_14px_rgba(164,116,27,0.35)]"
                viewBox="0 0 80 80"
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="sealGold" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#F4D58D" />
                    <stop offset="55%" stopColor="#C99738" />
                    <stop offset="100%" stopColor="#946412" />
                  </linearGradient>
                </defs>
                <circle cx="40" cy="40" r="36" fill="#FAF0D7" stroke="url(#sealGold)" strokeWidth="2.5" />
                <circle cx="40" cy="40" r="30" fill="#7A1C24" stroke="#E5BA63" strokeWidth="1.25" />
                <path
                  d="M29 41.5L36.5 49L52 32.5"
                  stroke="#F5DDA4"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          <h2 id="congrats-title" className="font-editorial text-2xl sm:text-[28px] font-semibold text-[#3B1812] leading-tight mt-2 text-balance">
            {isBn ? 'অভিনন্দন! আজকের পড়া শেষ হয়েছে' : 'Congratulations! Daily Study Complete'}
          </h2>

          <p className="text-[14.5px] italic text-[#5A2D24] mt-3 leading-relaxed">
            {isBn
              ? 'আপনি আজকের বিজ্ঞান বিভাগের সব নির্ধারিত সেশন ১০০% শেষ করেছেন। এই নিয়মিত অধ্যবসায়ই আপনাকে SSC পরীক্ষায় দারুণ ফলাফল এনে দেবে।'
              : 'You completed every scheduled SSC Science study session for today. Keep up this remarkable consistency.'}
          </p>

          {/* Today's Achievement Stats */}
          <div className="grid grid-cols-2 gap-3 mt-6">
            <div className="glass-box rounded-[18px] p-3.5">
              <div className="text-[11px] font-medium text-[#6E4A40]">
                {isBn ? 'মোট সময়' : 'Studied Today'}
              </div>
              <div className="font-editorial text-xl font-semibold text-[#3B1812] tabular-nums mt-0.5">
                {formatStudyDuration(totalStudiedSeconds, language)}
              </div>
            </div>

            <div className="glass-box rounded-[18px] p-3.5">
              <div className="text-[11px] font-medium text-[#6E4A40]">
                {isBn ? 'সম্পন্ন স্লট' : 'Sessions Finished'}
              </div>
              <div className="font-editorial text-xl font-semibold text-[#7A1C24] tabular-nums mt-0.5">
                {completedTasks} / {totalTasks} (100%)
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="btn-water btn-water-maroon w-full mt-6 py-3 px-6 text-sm font-semibold rounded-full cursor-pointer"
          >
            {isBn ? 'ধন্যবাদ, চালিয়ে যান' : 'Thank You, Continue'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
