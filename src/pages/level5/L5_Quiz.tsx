import QuizSection from '../../components/Quiz/QuizSection';
import TestRunner from '../../components/TestRunner/TestRunner';
import { level5Questions } from '../../data/quizzes/level5';
import { level5TestSuite } from '../../data/tests/level5Tests';
import { useProgress } from '../../context/ProgressContext';

export default function L5_Quiz() {
  const { dispatch } = useProgress();
  return (
    <div className="lesson-page animate-fade-in">
      <div className="lesson-page__header">
        <span className="badge badge--level-5">🔴 前沿</span>
        <h1 className="lesson-page__title">终极试炼与单元测试</h1>
        <p className="lesson-page__desc">测试你对物理引擎、3D、协同与无限画布等前沿拖拽技术的理解。</p>
      </div>

      <div style={{ marginBottom: 'var(--space-8)' }}>
        <TestRunner suite={level5TestSuite} />
      </div>

      <QuizSection title="理论考题" questions={level5Questions} onComplete={(score) => dispatch({ type: 'SET_QUIZ_SCORE', quizId: 'level5', score })} />
    </div>
  );
}
