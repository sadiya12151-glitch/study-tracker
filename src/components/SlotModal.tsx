import { X } from 'lucide-react';
import { motion } from 'motion/react';
import { FormEvent, useState } from 'react';
import { CATEGORY_LABELS, UI_TEXT } from '../data/i18n';
import { Language, RoutineCategory, RoutineSlot } from '../types/routine';
import { calcDurationMinutes } from '../utils/time';

interface SlotModalProps {
  language: Language;
  initialSlot: RoutineSlot | null;
  onClose: () => void;
  onSave: (slot: RoutineSlot) => void;
}

const CATEGORIES: RoutineCategory[] = ['study', 'practice', 'revision', 'break'];

const SCIENCE_SUBJECTS: Array<{ en: string; bn: string }> = [
  { en: 'Physics', bn: 'পদার্থবিজ্ঞান' },
  { en: 'Chemistry', bn: 'রসায়ন' },
  { en: 'General Math', bn: 'সাধারণ গণিত' },
  { en: 'Higher Math', bn: 'উচ্চতর গণিত' },
  { en: 'Biology', bn: 'জীববিজ্ঞান' },
  { en: 'English', bn: 'ইংরেজি' },
  { en: 'Bangla', bn: 'বাংলা' },
  { en: 'ICT / BGS', bn: 'আইসিটি / বাওবি' },
];

export function SlotModal({ language, initialSlot, onClose, onSave }: SlotModalProps) {
  const t = UI_TEXT[language];
  const isEditing = Boolean(initialSlot);

  const [subject, setSubject] = useState(
    initialSlot ? (language === 'bn' ? initialSlot.subjectBn || initialSlot.subject : initialSlot.subject) : '',
  );
  const [topic, setTopic] = useState(
    initialSlot ? (language === 'bn' ? initialSlot.topicBn || initialSlot.topic : initialSlot.topic) : '',
  );
  const [startTime, setStartTime] = useState(initialSlot?.startTime || '15:00');
  const [endTime, setEndTime] = useState(initialSlot?.endTime || '16:30');
  const [category, setCategory] = useState<RoutineCategory>(initialSlot?.category || 'study');

  const computedMinutes = calcDurationMinutes(startTime, endTime);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanSubject = subject.trim();
    if (!cleanSubject) return;
    const cleanTopic = topic.trim() || (language === 'bn' ? 'অধ্যায় অনুশীলন ও রিভিশন' : 'Chapter study & practice');

    const matchedPreset = SCIENCE_SUBJECTS.find(
      (s) => s.en.toLowerCase() === cleanSubject.toLowerCase() || s.bn === cleanSubject,
    );

    const newSlot: RoutineSlot = {
      id: initialSlot?.id || `slot-${Date.now()}`,
      startTime,
      endTime,
      durationMinutes: computedMinutes,
      subject: matchedPreset ? matchedPreset.en : language === 'en' ? cleanSubject : initialSlot?.subject || cleanSubject,
      subjectBn: matchedPreset ? matchedPreset.bn : language === 'bn' ? cleanSubject : initialSlot?.subjectBn || cleanSubject,
      topic: language === 'en' ? cleanTopic : initialSlot?.topic || cleanTopic,
      topicBn: language === 'bn' ? cleanTopic : initialSlot?.topicBn || cleanTopic,
      category,
    };

    onSave(newSlot);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A0E0A]/55 backdrop-blur-md p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="slot-modal-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="glass-box rounded-[28px] w-full max-w-lg max-h-[90dvh] overflow-y-auto overscroll-contain"
      >
        <div className="px-6 py-4 border-b border-[#D6C19D]/45 flex items-center justify-between">
          <h2 id="slot-modal-title" className="font-editorial text-xl font-semibold text-[#3B1812]">
            {isEditing ? t.modalEditTitle : t.modalAddTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.cancel}
            className="btn-water btn-water-cream inline-flex items-center justify-center w-8.5 h-8.5 rounded-full cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
          <div>
            <label htmlFor="slot-subject" className="block text-xs font-medium text-[#4A2118] mb-1.5">
              {t.fieldSubject}
            </label>
            <input
              id="slot-subject"
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder={language === 'bn' ? 'যেমন: পদার্থবিজ্ঞান' : 'e.g., Physics / General Math'}
              className="glass-input w-full px-4 py-2.5 text-sm text-[#3B1812] rounded-[14px] focus:outline-2 focus:outline-[#7A1C24]"
            />
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {SCIENCE_SUBJECTS.map((sub) => {
                const label = sub[language];
                const active = subject.trim().toLowerCase() === label.toLowerCase();
                return (
                  <button
                    key={sub.en}
                    type="button"
                    onClick={() => setSubject(label)}
                    className={`btn-water px-3 py-1 text-xs font-medium rounded-full cursor-pointer ${
                      active ? 'btn-water-rose' : 'btn-water-cream'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="slot-topic" className="block text-xs font-medium text-[#4A2118] mb-1.5">
              {t.fieldTopic}
            </label>
            <input
              id="slot-topic"
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={
                language === 'bn'
                  ? 'যেমন: অধ্যায় ৪ ও বোর্ড সৃজনশীল প্রশ্ন'
                  : 'e.g., Chapter 4 · Board CQ + 20 MCQ Practice'
              }
              className="glass-input w-full px-4 py-2.5 text-sm text-[#3B1812] rounded-[14px] focus:outline-2 focus:outline-[#7A1C24]"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="slot-start" className="block text-xs font-medium text-[#4A2118] mb-1.5">
                {t.fieldStart}
              </label>
              <input
                id="slot-start"
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="glass-input w-full px-4 py-2.5 text-sm font-mono text-[#3B1812] rounded-[14px] focus:outline-2 focus:outline-[#7A1C24]"
              />
            </div>

            <div>
              <label htmlFor="slot-end" className="block text-xs font-medium text-[#4A2118] mb-1.5">
                {t.fieldEnd}
              </label>
              <input
                id="slot-end"
                type="time"
                required
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="glass-input w-full px-4 py-2.5 text-sm font-mono text-[#3B1812] rounded-[14px] focus:outline-2 focus:outline-[#7A1C24]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-medium text-[#4A2118]">{t.fieldCategory}</span>
              <span className="text-xs font-mono text-[#6E4A40] tabular-nums">{computedMinutes}m</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`btn-water py-2 px-2.5 text-xs font-medium rounded-full whitespace-nowrap cursor-pointer ${
                    category === cat ? 'btn-water-rose' : 'btn-water-cream'
                  }`}
                >
                  {CATEGORY_LABELS[cat][language]}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#EFE5D3] mt-1">
            <button
              type="button"
              onClick={onClose}
              className="btn-water btn-water-cream px-5 py-2.5 text-xs font-semibold rounded-full cursor-pointer"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="btn-water btn-water-maroon px-5 py-2.5 text-xs font-semibold rounded-full cursor-pointer"
            >
              {t.save}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
