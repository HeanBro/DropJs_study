import { useState, useEffect } from 'react';
import './MetricsHud.css';

interface MetricsHudProps {
  velocity?: number; // px per ms
  isActive?: boolean; // Is dragging active?
}

export default function MetricsHud({ velocity = 0, isActive = false }: MetricsHudProps) {
  const [fps, setFps] = useState(60);

  useEffect(() => {
    if (!isActive) {
      setFps(60);
      return;
    }

    let frameCount = 0;
    let lastTime = performance.now();
    let animationFrameId: number;

    const measureFPS = () => {
      frameCount++;
      const now = performance.now();
      if (now - lastTime >= 1000) {
        setFps(Math.round((frameCount * 1000) / (now - lastTime)));
        frameCount = 0;
        lastTime = now;
      }
      animationFrameId = requestAnimationFrame(measureFPS);
    };

    animationFrameId = requestAnimationFrame(measureFPS);

    return () => cancelAnimationFrame(animationFrameId);
  }, [isActive]);

  const fpsColor = fps >= 50 ? 'var(--accent-green)' : fps >= 30 ? 'var(--accent-orange)' : 'var(--accent-red)';
  const isHighVelocity = velocity > 2;

  return (
    <div className="metrics-hud glass">
      <div className="metrics-row">
        <span className="metrics-label">FPS</span>
        <span className="metrics-value" style={{ color: fpsColor }}>
          {fps} <span className="metrics-unit">Hz</span>
        </span>
      </div>
      <div className="metrics-row">
        <span className="metrics-label">Velocity</span>
        <span className="metrics-value" style={{ color: isHighVelocity ? 'var(--accent-orange)' : 'var(--text-primary)' }}>
          {velocity.toFixed(2)} <span className="metrics-unit">px/ms</span>
        </span>
      </div>
      <div className="metrics-row">
        <span className="metrics-label">Status</span>
        <span className="metrics-value status-badge" data-active={isActive}>
          {isActive ? 'DRAGGING' : 'IDLE'}
        </span>
      </div>
    </div>
  );
}
