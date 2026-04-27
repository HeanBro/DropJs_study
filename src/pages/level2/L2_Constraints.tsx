import React, { useRef, useState } from 'react';
import DemoContainer from '../../components/DemoContainer/DemoContainer';
import CodePreview from '../../components/CodePreview/CodePreview';
import { useProgress } from '../../context/ProgressContext';
import EventLogger from '../../components/TeachingHelpers/EventLogger';
import { useEventLogger } from '../../components/TeachingHelpers/useEventLogger';
import MetricsHud from '../../components/TeachingHelpers/MetricsHud';
import './L2_Constraints.css';

function DemoConstraints() {
  const { logs, addLog, clearLogs } = useEventLogger(15);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const [mode, setMode] = useState<'free' | 'rail-x' | 'rail-y' | 'clamp' | 'grid'>('rail-x');
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const [isDragging, setIsDragging] = useState(false);

  const startRef = useRef({ x: 0, y: 0, pointerX: 0, pointerY: 0 });

  const onPointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    startRef.current = {
      x: pos.x,
      y: pos.y,
      pointerX: e.clientX,
      pointerY: e.clientY
    };
    addLog('lifecycle', 'ConstraintMode', { mode });
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!isDragging || !containerRef.current) return;
    
    // Raw Delta
    const dx = e.clientX - startRef.current.pointerX;
    const dy = e.clientY - startRef.current.pointerY;
    
    // Attempted Position
    let rawX = startRef.current.x + dx;
    let rawY = startRef.current.y + dy;
    
    let finalX = rawX;
    let finalY = rawY;

    // Apply Constraints Engine
    if (mode === 'rail-x') {
      finalY = 50; // Locked strictly to Y=50
      if (Math.abs(dy) > 10 && Math.random() < 0.05) addLog('physics', 'Constrained Y', { attempted: dy });
    } else if (mode === 'rail-y') {
      finalX = 50; // Locked strictly to X=50
      if (Math.abs(dx) > 10 && Math.random() < 0.05) addLog('physics', 'Constrained X', { attempted: dx });
    } else if (mode === 'clamp') {
      // Clamp inside the container (Assume Box is 80x80)
      const rect = containerRef.current.getBoundingClientRect();
      const maxX = rect.width - 80;
      const maxY = rect.height - 80;
      
      finalX = Math.max(0, Math.min(maxX, rawX));
      finalY = Math.max(0, Math.min(maxY, rawY));
      
      if ((finalX !== rawX || finalY !== rawY) && Math.random() < 0.05) {
        addLog('physics', 'Clamped', { x: finalX, y: finalY });
      }
    } else if (mode === 'grid') {
      const GRID_SIZE = 40;
      finalX = Math.round(rawX / GRID_SIZE) * GRID_SIZE;
      finalY = Math.round(rawY / GRID_SIZE) * GRID_SIZE;
    }

    setPos({ x: finalX, y: finalY });
  };

  const onPointerUp = (e: React.PointerEvent) => {
    e.currentTarget.releasePointerCapture(e.pointerId);
    setIsDragging(false);
  };

  return (
    <div className="demo-layout">
      <div className="demo-canvas constraint-canvas">
        <MetricsHud isActive={isDragging} />
        
        <div className="constraint-toolbar glass">
          {(['free', 'rail-x', 'rail-y', 'clamp', 'grid'] as const).map(m => (
            <button 
              key={m}
              className={`btn btn--sm ${mode === m ? 'btn--primary' : 'btn--secondary'}`}
              onClick={() => {
                setMode(m);
                setPos({ x: 50, y: 50 });
              }}
            >
              {m.toUpperCase()}
            </button>
          ))}
        </div>

        <div className={`constraint-arena mode-${mode}`} ref={containerRef}>
          {/* Rails UI Visualizers */}
          {mode === 'rail-x' && <div className="rail rail--x" />}
          {mode === 'rail-y' && <div className="rail rail--y" />}
          {mode === 'grid' && <div className="grid-overlay" />}

          <div
            className="master-box constrain-box"
            style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)` }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            data-dragging={isDragging}
          >
            Drag
          </div>
        </div>
      </div>
      <div className="demo-logger">
        <EventLogger logs={logs} onClear={clearLogs} height="400px" />
      </div>
    </div>
  );
}

export default function L2_Constraints() {
  const { dispatch } = useProgress();

  return (
    <div className="lesson-page animate-fade-in masterclass-page">
      <div className="lesson-page__header">
        <span className="badge badge--level-2">🔵 进阶与算法</span>
        <h1 className="lesson-page__title">空间约束：轨道与钳制</h1>
        <p className="lesson-page__desc">
          在滑块 (Slider)、画板或棋盘游戏里，元素是不允许乱跑的。本节将实现类似 Apple OS 级别的磁吸轨道约束，利用 <code>Math.max/min</code> 钳制算法和坐标取整算法，构建一个牢不可破的物理边界引擎。
        </p>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">📖 [模块 1] 常见的四大约束引擎</h2>
        <div className="lesson-section__content">
          <ul className="flip-list">
            <li><strong>轨道约束 (Rail X/Y)</strong>：不管用户的鼠标往哪里飞，只要强制将坐标的一轴写死（例如 <code>finalY = startY</code>），就能实现绝对的直线滑动。常用于视频进度条。</li>
            <li><strong>边界钳制 (Clamp)</strong>：防止拖拽物飞出画板。核心算法是 <code>Math.max(MIN, Math.min(MAX, rawValue))</code>。</li>
            <li><strong>网格吸附 (Snap to Grid)</strong>：实现类似 Figma 对齐网格或国际象棋棋盘的效果。核心算法是 <code>Math.round(raw / GRID) * GRID</code>。</li>
          </ul>
        </div>

        <DemoContainer title="约束物理沙盒" description="点击上方按钮切换不同的物理约束引擎。尝试在不同模式下疯狂拖拽方块，观察它是如何被数学公式死死限制在轨道或网格里的。">
          <DemoConstraints />
        </DemoContainer>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">💻 约束计算管线 (Pipeline)</h2>
        <CodePreview
          title="constraint-pipeline.ts"
          language="typescript"
          code={`// 1. 获取鼠标的原始意图
const rawX = startX + e.movementX;
const rawY = startY + e.movementY;

// 2. 管道第一层：轨道约束
let finalX = mode === 'rail-y' ? startX : rawX;
let finalY = mode === 'rail-x' ? startY : rawY;

// 3. 管道第二层：边界钳制 (Clamp)
if (mode === 'clamp') {
  finalX = Math.max(0, Math.min(containerWidth - boxWidth, finalX));
  finalY = Math.max(0, Math.min(containerHeight - boxHeight, finalY));
}

// 4. 管道第三层：网格吸附 (Snap)
if (mode === 'grid') {
  const SIZE = 40;
  finalX = Math.round(finalX / SIZE) * SIZE;
  finalY = Math.round(finalY / SIZE) * SIZE;
}

// 5. 应用最终坐标
element.style.transform = \`translate3d(\${finalX}px, \${finalY}px, 0)\`;`}
        />
      </div>

      <div style={{ marginTop: 'var(--space-8)' }}>
        <button
          className="btn btn--success"
          onClick={() => dispatch({ type: 'COMPLETE_LESSON', lessonId: 'l2-constraints' })}
        >
          ✅ 标记为已精通
        </button>
      </div>
    </div>
  );
}
