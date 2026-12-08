import { Language, RoutineCategory, SscStream } from '../types/routine';

export const STREAM_LABELS: Record<SscStream, { en: string; bn: string }> = {
  science: { en: 'SSC Science', bn: 'এসএসসি বিজ্ঞান বিভাগ' },
  business: { en: 'Business', bn: 'ব্যবসায় শিক্ষা' },
  humanities: { en: 'Humanities', bn: 'মানবিক' },
};

export const CATEGORY_LABELS: Record<RoutineCategory, { en: string; bn: string }> = {
  study: { en: 'Focused Study', bn: 'গভীর অধ্যয়ন' },
  practice: { en: 'Problem Solving', bn: 'গণিত ও অনুশীলন' },
  revision: { en: 'Revision & Mock', bn: 'রিভিশন ও মডেল টেস্ট' },
  break: { en: 'Rest & Recharge', bn: 'বিরতি ও বিশ্রাম' },
};

export const UI_TEXT: Record<
  Language,
  {
    brand: string;
    navRoutine: string;
    navHistory: string;
    navSubjects: string;
    navCustomize: string;
    addSlotBtn: string;
    streamLabel: string;
    targetLabel: string;
    resetToday: string;
    timerTitle: string;
    freeFocus: string;
    start: string;
    pause: string;
    resume: string;
    reset: string;
    finishSlot: string;
    completedOut100: string;
    dailyProgress: string;
    tasksDone: string;
    hoursStudiedToday: string;
    ofTarget: string;
    streakLabel: string;
    daysUnit: string;
    routineHeading: string;
    filterAll: string;
    filterPending: string;
    filterDone: string;
    startTimer: string;
    activeTimer: string;
    finish: string;
    finished: string;
    undo: string;
    allDoneTitle: string;
    allDoneSubtitle: string;
    emptyRoutine: string;
    emptyRoutineSub: string;
    addFirstSlot: string;
    weeklyTitle: string;
    weeklySubtitle: string;
    subjectTitle: string;
    subjectSubtitle: string;
    plannedVsActual: string;
    soundOn: string;
    soundOff: string;
    customizeTitle: string;
    customizeSubtitle: string;
    loadPreset: string;
    modalAddTitle: string;
    modalEditTitle: string;
    fieldSubject: string;
    fieldTopic: string;
    fieldStart: string;
    fieldEnd: string;
    fieldCategory: string;
    save: string;
    cancel: string;
    deleteSlot: string;
    timedLabel: string;
    creditedLabel: string;
    plannedLabel: string;
  }
> = {
  en: {
    brand: 'SSC Study Atelier',
    navRoutine: "Today's Routine",
    navHistory: 'Weekly History',
    navSubjects: 'Subjects',
    navCustomize: 'Plan Settings',
    addSlotBtn: 'Add Study Slot',
    streamLabel: 'Track',
    targetLabel: 'Daily Goal',
    resetToday: 'Reset Day',
    timerTitle: 'Focus Chronometer',
    freeFocus: 'Open Study Session',
    start: 'Begin Session',
    pause: 'Pause',
    resume: 'Resume',
    reset: 'Reset',
    finishSlot: 'Finish Slot',
    completedOut100: 'of 100% completed',
    dailyProgress: 'Daily Mastery',
    tasksDone: 'sessions completed',
    hoursStudiedToday: 'Hours Logged Today',
    ofTarget: 'goal',
    streakLabel: 'Study Streak',
    daysUnit: 'days',
    routineHeading: 'Daily Study Ledger',
    filterAll: 'All',
    filterPending: 'Remaining',
    filterDone: 'Completed',
    startTimer: 'Start Timer',
    activeTimer: 'In Progress',
    finish: 'Finish',
    finished: 'Finished',
    undo: 'Undo',
    allDoneTitle: 'Congratulations! 100% Daily Routine Accomplished',
    allDoneSubtitle:
      'Every scheduled SSC Science session for today is complete. Rest well and keep this momentum.',
    emptyRoutine: 'Your Daily Ledger Awaits',
    emptyRoutineSub:
      'Add your first study block with exact times and SSC Science subjects to begin tracking today’s progress.',
    addFirstSlot: 'Add Your First Slot',
    weeklyTitle: '7-Day Study Consistency',
    weeklySubtitle: 'Daily completion percentage and hours studied over the last 7 days.',
    subjectTitle: "Today's Subject Breakdown",
    subjectSubtitle: 'Planned vs. completed study hours across your SSC subjects today.',
    plannedVsActual: 'Logged / Planned',
    soundOn: 'Chime On',
    soundOff: 'Muted',
    customizeTitle: 'Routine & Target Settings',
    customizeSubtitle: 'Adjust daily study hour target or edit your schedule.',
    loadPreset: 'Load Group Routine',
    modalAddTitle: 'Schedule a Study Session',
    modalEditTitle: 'Refine Study Session',
    fieldSubject: 'Subject',
    fieldTopic: 'Focus Topic (Chapter, CQ & MCQ Plan)',
    fieldStart: 'Start Time',
    fieldEnd: 'End Time',
    fieldCategory: 'Session Mode',
    save: 'Save to Routine',
    cancel: 'Cancel',
    deleteSlot: 'Remove',
    timedLabel: 'timed',
    creditedLabel: 'logged',
    plannedLabel: 'planned',
  },
  bn: {
    brand: 'এসএসসি স্টাডি অ্যাটেলিয়ার',
    navRoutine: 'আজকের রুটিন',
    navHistory: 'সাপ্তাহিক রিপোর্ট',
    navSubjects: 'বিষয়ভিত্তিক',
    navCustomize: 'প্ল্যান সেটিংস',
    addSlotBtn: 'নতুন স্লট যোগ',
    streamLabel: 'বিভাগ',
    targetLabel: 'দৈনিক লক্ষ্য',
    resetToday: 'আজ রিসেট',
    timerTitle: 'ফোকাস ক্রনোমিটার',
    freeFocus: 'মুক্ত অধ্যয়ন সেশন',
    start: 'পড়া শুরু করুন',
    pause: 'বিরতি',
    resume: 'পুনরায় শুরু',
    reset: 'রিসেট',
    finishSlot: 'শেষ করুন',
    completedOut100: '১০০% এর মধ্যে সম্পন্ন',
    dailyProgress: 'দৈনিক অগ্রগতি',
    tasksDone: 'টি সেশন সম্পন্ন',
    hoursStudiedToday: 'আজকের মোট অধ্যয়ন',
    ofTarget: 'লক্ষ্য',
    streakLabel: 'ধারাবাহিকতা',
    daysUnit: 'দিন',
    routineHeading: 'দৈনিক অধ্যয়ন সূচি',
    filterAll: 'সকল স্লট',
    filterPending: 'বাকি আছে',
    filterDone: 'সম্পন্ন হয়েছে',
    startTimer: 'টাইমার চালু',
    activeTimer: 'চলমান',
    finish: 'Finish',
    finished: 'সম্পন্ন',
    undo: 'আনডু',
    allDoneTitle: 'অভিনন্দন! আজকের ১০০% পড়া সম্পন্ন হয়েছে!',
    allDoneSubtitle:
      'বিজ্ঞান বিভাগের নির্ধারিত সব অধ্যয়ন সেশন শেষ হয়েছে। আপনার এই ধারাবাহিকতা অটুট থাকুক।',
    emptyRoutine: 'আপনার দৈনিক সূচি এখনো খালি',
    emptyRoutineSub:
      'কখন কোন বিষয় পড়বেন তা নিজের মতো সাজিয়ে নিতে "নতুন স্লট যোগ" বাটনে চাপুন এবং আজকের পড়া শুরু করুন।',
    addFirstSlot: 'প্রথম স্লট যোগ করুন',
    weeklyTitle: 'গত ৭ দিনের পড়ার হিসাব',
    weeklySubtitle: 'প্রতিদিন ১০০% এর মধ্যে কতটুকু শেষ হয়েছে এবং কত ঘণ্টা পড়া হয়েছে।',
    subjectTitle: 'আজকের বিষয়ভিত্তিক হিসাব',
    subjectSubtitle: 'আজ কোন বিষয়ে কতক্ষণ পড়া হয়েছে এবং কতক্ষণ নির্ধারিত ছিল।',
    plannedVsActual: 'সম্পন্ন / নির্ধারিত',
    soundOn: 'সুর চালু',
    soundOff: 'নীরব',
    customizeTitle: 'রুটিন ও লক্ষ্য সেটিংস',
    customizeSubtitle: 'দৈনিক পড়ার লক্ষ্য পরিবর্তন করুন।',
    loadPreset: 'গ্রুপ রুটিন লোড করুন',
    modalAddTitle: 'নতুন অধ্যয়ন স্লট সাজান',
    modalEditTitle: 'অধ্যয়ন স্লট সম্পাদনা',
    fieldSubject: 'বিষয়ের নাম',
    fieldTopic: 'অধ্যায়ের বিবরণ (সৃজনশীল ও বহুনির্বাচনি)',
    fieldStart: 'শুরুর সময়',
    fieldEnd: 'শেষের সময়',
    fieldCategory: 'অধ্যয়নের ধরন',
    save: 'রুটিনে সংরক্ষণ করুন',
    cancel: 'বাতিল',
    deleteSlot: 'মুছে ফেলুন',
    timedLabel: 'টাইমারে পড়া',
    creditedLabel: 'নথিভুক্ত',
    plannedLabel: 'নির্ধারিত',
  },
};
