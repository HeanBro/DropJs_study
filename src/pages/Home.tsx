import { Link } from 'react-router-dom';
import { LEVELS } from '../data/lessons';
import { useProgress } from '../context/ProgressContext';
import './Home.css';

export default function Home() {
  const { getLevelProgress, getOverallProgress } = useProgress();
  const overall = getOverallProgress();

  return (
    <div className="home animate-fade-in" id="home-page">
      <div className="home__hero">
        <h1 className="home__title">
          <span className="gradient-text">JS 拖拽大师之路</span>
        </h1>
        <p className="home__subtitle">
          从基础事件到前沿技术，系统掌握 JavaScript 拖拽开发的完整知识体系
        </p>
        <div className="home__stats">
          <div className="home__stat">
            <span className="home__stat-number">25+</span>
            <span className="home__stat-label">知识点</span>
          </div>
          <div className="home__stat">
            <span className="home__stat-number">48+</span>
            <span className="home__stat-label">练习题</span>
          </div>
          <div className="home__stat">
            <span className="home__stat-number">5</span>
            <span className="home__stat-label">难度等级</span>
          </div>
          <div className="home__stat">
            <span className="home__stat-number">15+</span>
            <span className="home__stat-label">交互 Demo</span>
          </div>
        </div>
      </div>

      {overall.total > 0 && overall.completed > 0 && (
        <div className="home__progress-card card">
          <div className="home__progress-info">
            <span>总体进度</span>
            <span>{overall.completed} / {overall.total} 已完成</span>
          </div>
          <div className="home__progress-bar">
            <div className="home__progress-fill" style={{ width: `${overall.percent}%` }} />
          </div>
        </div>
      )}

      <div className="home__levels">
        {LEVELS.map((level) => {
          const progress = getLevelProgress(level.level);
          return (
            <Link
              key={level.level}
              to={`/level${level.level}`}
              className="home__level-card card"
              style={{ '--level-color': level.color } as React.CSSProperties}
            >
              <div className="home__level-header">
                <span className="home__level-emoji">{level.emoji}</span>
                <div>
                  <h3 className="home__level-title">Level {level.level}: {level.title}</h3>
                  <p className="home__level-subtitle">{level.subtitle}</p>
                </div>
              </div>
              <div className="home__level-lessons">
                {level.lessons.map(lesson => (
                  <div key={lesson.id} className="home__level-lesson">
                    <span className="home__level-lesson-dot" />
                    {lesson.title}
                  </div>
                ))}
              </div>
              <div className="home__level-footer">
                <span className="home__level-count">{level.lessons.length} 节课程</span>
                {progress.percent > 0 && (
                  <span className="home__level-progress">{progress.percent}% 完成</span>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
