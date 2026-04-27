import QuizSection from '../../components/Quiz/QuizSection';
import TestRunner from '../../components/TestRunner/TestRunner';
import { level2Questions } from '../../data/quizzes/level2';
import { level2TestSuite } from '../../data/tests/level2Tests';
import { useProgress } from '../../context/ProgressContext';

export default function L2_Quiz() {
  const { dispatch } = useProgress();
  return (
    <div className="lesson-page animate-fade-in">
      <div className="lesson-page__header">
        <span className="badge badge--level-2">🔵 进阶</span>
        <h1 className="lesson-page__title">Level 2 章节考试与单元测试</h1>
        <p className="lesson-page__desc">检验你对 Pointer Events、碰撞检测、排序算法等进阶知识的掌握。</p>
      </div>

      <div style={{ marginBottom: 'var(--space-8)' }}>
        <TestRunner suite={level2TestSuite} />
      </div>

      <QuizSection title="理论考题" questions={level2Questions}
        onComplete={(score) => dispatch({ type: 'SET_QUIZ_SCORE', quizId: 'level2', score })} />
    </div>
  );
}
