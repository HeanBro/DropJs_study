import React, { createContext, useContext, useReducer, useEffect, type ReactNode } from 'react';

/* ── Types ── */
export interface LessonProgress {
  completed: boolean;
  quizScore?: number;
}

export interface ProgressState {
  lessons: Record<string, LessonProgress>;
  quizScores: Record<string, number>;
}

type ProgressAction =
  | { type: 'COMPLETE_LESSON'; lessonId: string }
  | { type: 'SET_QUIZ_SCORE'; quizId: string; score: number }
  | { type: 'RESET_ALL' };

interface ProgressContextValue {
  state: ProgressState;
  dispatch: React.Dispatch<ProgressAction>;
  isLessonCompleted: (lessonId: string) => boolean;
  getLevelProgress: (level: number) => { completed: number; total: number; percent: number };
  getOverallProgress: () => { completed: number; total: number; percent: number };
}

/* ── Lesson Counts per Level ── */
const LESSONS_PER_LEVEL: Record<number, string[]> = {
  1: ['l1-mouse-events', 'l1-basic-drag', 'l1-coordinates', 'l1-html5-dnd', 'l1-data-transfer', 'l1-css-properties'],
  2: ['l2-pointer-events', 'l2-constraints', 'l2-collision', 'l2-sorting', 'l2-animation', 'l2-touch'],
  3: ['l3-nested-drag', 'l3-accessibility', 'l3-flip-animation', 'l3-undo-redo', 'l3-auto-scroll'],
  4: ['l4-file-upload', 'l4-canvas', 'l4-performance', 'l4-multi-touch'],
  5: ['l5-physics', 'l5-3d-drag', 'l5-collaborative', 'l5-infinite-canvas'],
};

/* ── Storage ── */
const STORAGE_KEY = 'dragjs-progress';

function loadState(): ProgressState {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch { /* ignore */ }
  return { lessons: {}, quizScores: {} };
}

function saveState(state: ProgressState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch { /* ignore */ }
}

/* ── Reducer ── */
function progressReducer(state: ProgressState, action: ProgressAction): ProgressState {
  switch (action.type) {
    case 'COMPLETE_LESSON':
      return {
        ...state,
        lessons: {
          ...state.lessons,
          [action.lessonId]: { ...state.lessons[action.lessonId], completed: true },
        },
      };
    case 'SET_QUIZ_SCORE':
      return {
        ...state,
        quizScores: { ...state.quizScores, [action.quizId]: action.score },
      };
    case 'RESET_ALL':
      return { lessons: {}, quizScores: {} };
    default:
      return state;
  }
}

/* ── Context ── */
const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(progressReducer, undefined, loadState);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const isLessonCompleted = (lessonId: string) => !!state.lessons[lessonId]?.completed;

  const getLevelProgress = (level: number) => {
    const lessons = LESSONS_PER_LEVEL[level] || [];
    const total = lessons.length;
    const completed = lessons.filter(id => state.lessons[id]?.completed).length;
    return { completed, total, percent: total > 0 ? Math.round((completed / total) * 100) : 0 };
  };

  const getOverallProgress = () => {
    const all = Object.values(LESSONS_PER_LEVEL).flat();
    const total = all.length;
    const completed = all.filter(id => state.lessons[id]?.completed).length;
    return { completed, total, percent: total > 0 ? Math.round((completed / total) * 100) : 0 };
  };

  return (
    <ProgressContext.Provider value={{ state, dispatch, isLessonCompleted, getLevelProgress, getOverallProgress }}>
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used within ProgressProvider');
  return ctx;
}
