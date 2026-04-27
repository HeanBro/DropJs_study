import { NavLink, useLocation } from 'react-router-dom';
import { LEVELS } from '../../data/lessons';
import { useProgress } from '../../context/ProgressContext';
import { useTheme } from '../../context/ThemeContext';
import './Sidebar.css';

export default function Sidebar() {
  const location = useLocation();
  const { isLessonCompleted, getLevelProgress } = useProgress();
  const { theme, toggleTheme } = useTheme();

  const currentLevel = LEVELS.find(l =>
    location.pathname.startsWith(`/level${l.level}`)
  );

  return (
    <aside className="sidebar" id="sidebar">
      <div className="sidebar__brand">
        <NavLink to="/" className="sidebar__logo">
          <span className="sidebar__logo-icon">🔥</span>
          <span className="sidebar__logo-text">DragJS</span>
        </NavLink>
        <button 
          className="theme-toggle" 
          onClick={toggleTheme} 
          aria-label="Toggle theme"
          title={`切换到${theme === 'dark' ? '浅色' : '深色'}模式`}
        >
          <div className={`theme-toggle__icon-wrapper ${theme === 'dark' ? 'is-dark' : 'is-light'}`}>
            {theme === 'dark' ? (
              <svg className="theme-icon moon-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
              </svg>
            ) : (
              <svg className="theme-icon sun-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="5"></circle>
                <line x1="12" y1="1" x2="12" y2="3"></line>
                <line x1="12" y1="21" x2="12" y2="23"></line>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                <line x1="1" y1="12" x2="3" y2="12"></line>
                <line x1="21" y1="12" x2="23" y2="12"></line>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
              </svg>
            )}
          </div>
        </button>
      </div>

      <nav className="sidebar__nav">
        {LEVELS.map(level => {
          const progress = getLevelProgress(level.level);
          const isActive = currentLevel?.level === level.level;

          return (
            <div key={level.level} className={`sidebar__level ${isActive ? 'sidebar__level--active' : ''}`}>
              <NavLink
                to={`/level${level.level}`}
                className="sidebar__level-header"
                style={{ '--level-color': level.color } as React.CSSProperties}
              >
                <span className="sidebar__level-emoji">{level.emoji}</span>
                <span className="sidebar__level-title">{level.title}</span>
                {progress.total > 0 && (
                  <span className="sidebar__level-progress">{progress.percent}%</span>
                )}
              </NavLink>

              {isActive && (
                <div className="sidebar__lessons animate-fade-in">
                  {level.lessons.map(lesson => (
                    <NavLink
                      key={lesson.id}
                      to={lesson.path}
                      className={({ isActive: linkActive }) =>
                        `sidebar__lesson ${linkActive ? 'sidebar__lesson--active' : ''}`
                      }
                    >
                      <span className={`sidebar__lesson-dot ${isLessonCompleted(lesson.id) ? 'sidebar__lesson-dot--done' : ''}`} />
                      <span className="sidebar__lesson-title">{lesson.title}</span>
                    </NavLink>
                  ))}
                  <NavLink
                    to={level.quizPath}
                    className={({ isActive: linkActive }) =>
                      `sidebar__lesson sidebar__lesson--quiz ${linkActive ? 'sidebar__lesson--active' : ''}`
                    }
                  >
                    <span className="sidebar__lesson-dot sidebar__lesson-dot--quiz">📝</span>
                    <span className="sidebar__lesson-title">章节考试</span>
                  </NavLink>
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
