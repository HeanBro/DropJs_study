import { Link } from 'react-router-dom';
import { LEVELS } from '../../data/lessons';
import { useProgress } from '../../context/ProgressContext';

export default function L1Index() {
  const level = LEVELS[0];
  const { isLessonCompleted, getLevelProgress } = useProgress();
  const progress = getLevelProgress(1);

  return (
    <div className="lesson-page animate-fade-in">
      <div className="lesson-page__header">
        <span className={`badge badge--level-1`}>{level.emoji} {level.subtitle}</span>
        <h1 className="lesson-page__title">Level 1: {level.title}</h1>
        <p className="lesson-page__desc">
          从零开始理解拖拽的核心概念。掌握鼠标事件流、坐标系统、HTML5 原生 Drag & Drop API 以及相关的 CSS 属性。
          这是你成为拖拽大师的第一步。
        </p>
        {progress.total > 0 && (
          <div style={{ marginTop: '1rem', color: 'var(--text-tertiary)', fontSize: 'var(--text-sm)' }}>
            进度：{progress.completed} / {progress.total} ({progress.percent}%)
          </div>
        )}
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">📚 课程目录</h2>
        <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
          {level.lessons.map((lesson) => (
            <Link
              key={lesson.id}
              to={lesson.path}
              className="card"
              style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', padding: 'var(--space-4) var(--space-5)', textDecoration: 'none', color: 'inherit' }}
            >
              <span style={{
                width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
                background: isLessonCompleted(lesson.id) ? 'var(--accent-green)' : 'var(--text-tertiary)',
                boxShadow: isLessonCompleted(lesson.id) ? '0 0 8px rgba(16,185,129,0.4)' : 'none',
              }} />
              <div>
                <div style={{ fontWeight: 500 }}>{lesson.title}</div>
                <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{lesson.description}</div>
              </div>
            </Link>
          ))}
          <Link
            to={level.quizPath}
            className="card"
            style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', padding: 'var(--space-4) var(--space-5)', textDecoration: 'none', color: 'inherit', borderColor: 'rgba(245,158,11,0.3)' }}
          >
            <span style={{ fontSize: '1.2rem' }}>📝</span>
            <div>
              <div style={{ fontWeight: 500, color: 'var(--accent-orange)' }}>章节考试</div>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>检验你的基础知识掌握程度</div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
