import QuizSection from '../../components/Quiz/QuizSection';
import TestRunner from '../../components/TestRunner/TestRunner';
import { level4Questions } from '../../data/quizzes/level4';
import { level4TestSuite } from '../../data/tests/level4Tests';
import { useProgress } from '../../context/ProgressContext';

export default function L4_Quiz() {
  const { dispatch } = useProgress();
  return (
    <div className="lesson-page animate-fade-in">
      <div className="lesson-page__header">
        <span className="badge badge--level-4">🟠 专家</span>
        <h1 className="lesson-page__title">Level 4 章节考试与单元测试</h1>
        <p className="lesson-page__desc">文件拖拽、Canvas Hit Testing、性能优化等专家级挑战。</p>
      </div>

      <div style={{ marginBottom: 'var(--space-8)' }}>
        <TestRunner suite={level4TestSuite} />
      </div>

      <QuizSection title="理论考题" questions={level4Questions} onComplete={(score) => dispatch({ type: 'SET_QUIZ_SCORE', quizId: 'level4', score })} />
    </div>
  );
}
