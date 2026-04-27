import './EventLogger.css';
import type { LogEvent } from './useEventLogger';

interface EventLoggerProps {
  logs: LogEvent[];
  onClear?: () => void;
  height?: string;
}

const TYPE_COLORS: Record<string, string> = {
  mouse: 'var(--accent-blue)',
  touch: 'var(--accent-orange)',
  pointer: 'var(--accent-purple)',
  physics: 'var(--accent-green)',
  lifecycle: 'var(--text-secondary)',
  system: 'var(--accent-red)'
};

const TYPE_ICONS: Record<string, string> = {
  mouse: '🖱️',
  touch: '👆',
  pointer: '🎯',
  physics: '⚡',
  lifecycle: '🔄',
  system: '🚨'
};

export default function EventLogger({ logs, onClear, height = '250px' }: EventLoggerProps) {
  return (
    <div className="event-logger glass" style={{ height }}>
      <div className="event-logger__header">
        <div className="event-logger__title">
          <span className="event-logger__dot"></span>
          Event Tracker (Latest {logs.length})
        </div>
        {onClear && (
          <button className="event-logger__clear" onClick={onClear}>
            Clear
          </button>
        )}
      </div>

      <div className="event-logger__body">
        {logs.length === 0 ? (
          <div className="event-logger__empty">Waiting for events...</div>
        ) : (
          logs.map(log => (
            <div key={log.id} className="event-logger__row animate-slide-in">
              <span className="log-time">{(log.timestamp / 1000).toFixed(3)}s</span>
              <span className="log-icon">{TYPE_ICONS[log.type] || '📌'}</span>
              <span className="log-name" style={{ color: TYPE_COLORS[log.type] }}>
                [{log.eventName}]
              </span>
              <span className="log-payload">
                {Object.entries(log.payload)
                  .map(([k, v]) => `${k}:${typeof v === 'number' ? v.toFixed(1) : v}`)
                  .join(', ')}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
