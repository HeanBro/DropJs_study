import { useProgress } from '../../context/ProgressContext';
import './Header.css';

export default function Header() {
  const { getOverallProgress } = useProgress();
  const progress = getOverallProgress();

  return (
    <header className="header glass" id="header">
      <div className="header__left">
        <h1 className="header__title">JS 拖拽大师之路</h1>
      </div>
      <div className="header__right">
        <div className="header__progress">
          <span className="header__progress-label">学习进度</span>
          <div className="header__progress-bar">
            <div
              className="header__progress-fill"
              style={{ width: `${progress.percent}%` }}
            />
          </div>
          <span className="header__progress-text">{progress.percent}%</span>
        </div>
      </div>
    </header>
  );
}
