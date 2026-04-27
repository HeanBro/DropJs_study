import QuizSection from '../../components/Quiz/QuizSection';
import TestRunner from '../../components/TestRunner/TestRunner';
import { level1Questions } from '../../data/quizzes/level1';
import { level1TestSuite } from '../../data/tests/level1Tests';
import { useProgress } from '../../context/ProgressContext';

export default function L1_Quiz() {
  const { dispatch } = useProgress();

  return (
    <div className="lesson-page animate-fade-in">
      <div className="lesson-page__header">
        <span className="badge badge--level-1">🟢 基础</span>
        <h1 className="lesson-page__title">Level 1 章节考试与单元测试</h1>
        <p className="lesson-page__desc">检验你对基础知识的理论掌握与代码实现能力。</p>
      </div>
      
      <div style={{ marginBottom: 'var(--space-8)' }}>
        <TestRunner suite={level1TestSuite} />
      </div>

      <QuizSection
        title="理论考题"
        questions={level1Questions}
        onComplete={(score) => dispatch({ type: 'SET_QUIZ_SCORE', quizId: 'level1', score })}
      />
    </div>
  );
}
