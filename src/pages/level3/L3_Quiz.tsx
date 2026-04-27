import QuizSection from '../../components/Quiz/QuizSection';
import TestRunner from '../../components/TestRunner/TestRunner';
import { level3Questions } from '../../data/quizzes/level3';
import { level3TestSuite } from '../../data/tests/level3Tests';
import { useProgress } from '../../context/ProgressContext';

export default function L3_Quiz() {
  const { dispatch } = useProgress();
  return (
    <div className="lesson-page animate-fade-in">
      <div className="lesson-page__header">
        <span className="badge badge--level-3">🟣 大师</span>
        <h1 className="lesson-page__title">Level 3 章节考试与单元测试</h1>
        <p className="lesson-page__desc">FLIP 动画、嵌套拖拽、无障碍支持等大师级知识考核。</p>
      </div>

      <div style={{ marginBottom: 'var(--space-8)' }}>
        <TestRunner suite={level3TestSuite} />
      </div>

      <QuizSection title="理论考题" questions={level3Questions} onComplete={(score) => dispatch({ type: 'SET_QUIZ_SCORE', quizId: 'level3', score })} />
    </div>
  );
}
