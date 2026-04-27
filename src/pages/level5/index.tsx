import { Link } from 'react-router-dom';
import { LEVELS } from '../../data/lessons';
import { useProgress } from '../../context/ProgressContext';

export default function L5Index() {
  const level = LEVELS[4];
  const { isLessonCompleted, getLevelProgress } = useProgress();
  const progress = getLevelProgress(5);
  return (
    <div className="lesson-page animate-fade-in">
      <div className="lesson-page__header">
        <span className="badge badge--level-5">{level.emoji} {level.subtitle}</span>
        <h1 className="lesson-page__title">Level 5: {level.title}</h1>
        <p className="lesson-page__desc">探索拖拽交互的最前沿：物理引擎、多人协同 CRDT、3D 空间拖拽与无限画布。</p>
        {progress.total > 0 && <div style={{ marginTop: '1rem', color: 'var(--text-tertiary)', fontSize: 'var(--text-sm)' }}>进度：{progress.completed}/{progress.total} ({progress.percent}%)</div>}
      </div>
      <div className="lesson-section"><h2 className="lesson-section__title">📚 课程目录</h2>
        <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
          {level.lessons.map(l => (
            <Link key={l.id} to={l.path} className="card" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', padding: 'var(--space-4) var(--space-5)', textDecoration: 'none', color: 'inherit' }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', flexShrink: 0, background: isLessonCompleted(l.id) ? 'var(--accent-green)' : 'var(--text-tertiary)' }} />
              <div><div style={{ fontWeight: 500 }}>{l.title}</div><div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{l.description}</div></div>
            </Link>
          ))}
          <Link to={level.quizPath} className="card" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', padding: 'var(--space-4) var(--space-5)', textDecoration: 'none', color: 'inherit', borderColor: 'rgba(239,68,68,0.3)' }}>
            <span style={{ fontSize: '1.2rem' }}>📝</span>
            <div><div style={{ fontWeight: 500, color: 'var(--accent-red)' }}>终极试炼</div></div>
          </Link>
        </div>
      </div>
    </div>
  );
}
