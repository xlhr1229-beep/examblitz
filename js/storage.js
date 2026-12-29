import { createDemoCourses } from './demoData.js';

const KEYS = {
  COURSES: 'examblitz_courses_v1',
  ACTIVE_COURSE: 'examblitz_active_course_v1',
  SETTINGS: 'examblitz_settings_v1',
};

const DEFAULT_SETTINGS = {
  provider: 'gemini',
  geminiModel: 'gemini-helium',
  geminiKey: '',
  openaiBase: 'https://api.deepseek.com/v1',
  openaiModel: 'deepseek-chat',
  openaiKey: '',
};

export function loadSettings() {
  try {
    const raw = localStorage.getItem(KEYS.SETTINGS);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings) {
  localStorage.setItem(KEYS.SETTINGS, JSON.stringify({ ...DEFAULT_SETTINGS, ...settings }));
}

export function isAIConfigured(settings = loadSettings()) {
  if (settings.provider === 'gemini') {
    return Boolean(settings.geminiKey && settings.geminiKey.trim().length > 8);
  }
  return Boolean(
    settings.openaiKey &&
      settings.openaiKey.trim().length > 8 &&
      settings.openaiBase &&
      settings.openaiModel
  );
}

export function loadCourses() {
  try {
    const raw = localStorage.getItem(KEYS.COURSES);
    if (!raw) {
      const demos = createDemoCourses();
      saveCourses(demos);
      return demos;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const demos = createDemoCourses();
      saveCourses(demos);
      return demos;
    }
    return parsed.map(normalizeCourse);
  } catch {
    const demos = createDemoCourses();
    saveCourses(demos);
    return demos;
  }
}

export function saveCourses(courses) {
  localStorage.setItem(KEYS.COURSES, JSON.stringify(courses));
}

export function getActiveCourseId(courses) {
  const saved = localStorage.getItem(KEYS.ACTIVE_COURSE);
  if (saved && courses.some((c) => c.id === saved)) return saved;
  return courses[0]?.id || null;
}

export function setActiveCourseId(id) {
  if (id) localStorage.setItem(KEYS.ACTIVE_COURSE, id);
}

export function normalizeCourse(course) {
  return {
    id: course.id || `course-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: course.name || '未命名期末课程',
    createdAt: course.createdAt || Date.now(),
    examHours: Number(course.examHours) || 36,
    targetLevel: course.targetLevel || 'high',
    currentBase: course.currentBase || 'zero',
    outputLang: course.outputLang || 'bilingual',
    isDemo: Boolean(course.isDemo),
    overview: course.overview || '',
    topics: Array.isArray(course.topics) ? course.topics : [],
    formulas: Array.isArray(course.formulas) ? course.formulas : [],
    pitfalls: Array.isArray(course.pitfalls) ? course.pitfalls : [],
    sprintPlan: Array.isArray(course.sprintPlan) ? course.sprintPlan : [],
    quizzes: Array.isArray(course.quizzes) ? course.quizzes : [],
    flashcards: Array.isArray(course.flashcards) ? course.flashcards : [],
    progress: {
      completedSprints: [],
      wrongQuizIds: [],
      answeredQuizMap: {},
      flashcardRatings: {},
      maxCombo: 0,
      pomodoroMinutes: 0,
      ...(course.progress || {}),
    },
  };
}

export function exportCourseJson(course) {
  const blob = new Blob([JSON.stringify(course, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeName = (course.name || 'examblitz-course').replace(/[\\/:*?"<>|]+/g, '_');
  a.href = url;
  a.download = `${safeName}.examblitz.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
