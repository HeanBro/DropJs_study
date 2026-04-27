import React, { useState, useRef, useEffect, useCallback } from 'react';
import DemoContainer from '../../components/DemoContainer/DemoContainer';
import CodePreview from '../../components/CodePreview/CodePreview';
import { useProgress } from '../../context/ProgressContext';
import EventLogger from '../../components/TeachingHelpers/EventLogger';
import { useEventLogger } from '../../components/TeachingHelpers/useEventLogger';
import MetricsHud from '../../components/TeachingHelpers/MetricsHud';
import './L1_BasicDrag.css';

// --- Demo 1: Pointer Events & Coordinate Anatomy ---
function DemoPointerEvents() {
  const { logs, addLog, clearLogs } = useEventLogger(10);
  const [pos, setPos] = useState({ x: 100, y: 100 });
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef({ startX: 0, startY: 0, initX: 0, initY: 0 });

  const handlePointerDown = (e: React.PointerEvent) => {
    const el = e.currentTarget as HTMLElement;
    el.setPointerCapture(e.pointerId); // 核心：捕获指针
    
    setIsDragging(true);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initX: pos.x,
      initY: pos.y
    };

    addLog('pointer', 'pointerdown', { 
      id: e.pointerId, 
      type: e.pointerType, 
      pressure: e.pressure.toFixed(2),
      clientX: Math.round(e.clientX), 
      pageX: Math.round(e.pageX) 
    });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    
    setPos({
      x: dragRef.current.initX + dx,
      y: dragRef.current.initY + dy
    });

    // 节流日志输出，避免刷屏太快
    if (Math.random() < 0.1) {
      addLog('mouse', 'pointermove', { dx: Math.round(dx), dy: Math.round(dy) });
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    const el = e.currentTarget as HTMLElement;
    el.releasePointerCapture(e.pointerId);
    addLog('lifecycle', 'pointerup', { released: true });
  };

  return (
    <div className="demo-layout">
      <div className="demo-canvas" style={{ height: 350, position: 'relative', overflow: 'hidden' }}>
        <MetricsHud isActive={isDragging} />
        
        {/* SVG Coordinate Lines */}
        {isDragging && (
          <svg className="coord-lines">
            <line x1="0" y1={pos.y + 40} x2={pos.x + 40} y2={pos.y + 40} stroke="var(--accent-red)" strokeDasharray="4" />
            <line x1={pos.x + 40} y1="0" x2={pos.x + 40} y2={pos.y + 40} stroke="var(--accent-blue)" strokeDasharray="4" />
            <text x="10" y={pos.y + 30} fill="var(--accent-red)" fontSize="10">Y: {Math.round(pos.y)}px</text>
            <text x={pos.x + 50} y="20" fill="var(--accent-blue)" fontSize="10">X: {Math.round(pos.x)}px</text>
          </svg>
        )}

        <div
          className="master-box"
          style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)` }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          data-dragging={isDragging}
        >
          {isDragging ? 'Grabbing' : 'Drag Me'}
        </div>
      </div>
      <div className="demo-logger">
        <EventLogger logs={logs} onClear={clearLogs} height="350px" />
      </div>
    </div>
  );
}

// --- Demo 2: Physics & rAF Throttling ---
function DemoPhysicsRAF() {
  const [pos, setPos] = useState({ x: 50, y: 150 });
  const [isDragging, setIsDragging] = useState(false);
  const [velocity, setVelocity] = useState(0);
  
  const dragRef = useRef({ startX: 0, startY: 0, initX: 0, initY: 0, lastTime: 0, lastX: 0 });
  const rAF = useRef<number>(0);

  const onPointerDown = (e: React.PointerEvent) => {
    const el = e.currentTarget as HTMLElement;
    el.setPointerCapture(e.pointerId);
    setIsDragging(true);
    cancelAnimationFrame(rAF.current); // 停止任何残余的惯性动画
    
    dragRef.current = {
      ...dragRef.current,
      startX: e.clientX,
      startY: e.clientY,
      initX: pos.x,
      initY: pos.y,
      lastTime: performance.now(),
      lastX: e.clientX
    };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const now = performance.now();
    const dt = now - dragRef.current.lastTime;
    
    if (dt > 0) {
      const dxTime = e.clientX - dragRef.current.lastX;
      setVelocity(Math.abs(dxTime / dt)); // px/ms
    }

    dragRef.current.lastTime = now;
    dragRef.current.lastX = e.clientX;

    // Use requestAnimationFrame for rendering
    cancelAnimationFrame(rAF.current);
    rAF.current = requestAnimationFrame(() => {
      setPos({
        x: dragRef.current.initX + (e.clientX - dragRef.current.startX),
        y: dragRef.current.initY + (e.clientY - dragRef.current.startY)
      });
    });
  };

  const onPointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    
    // 简易弹性回弹效果 (Spring Physics)
    const springBack = () => {
      setPos(prev => {
        const dx = 50 - prev.x;
        const dy = 150 - prev.y;
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1) {
          setVelocity(0);
          return { x: 50, y: 150 };
        }
        rAF.current = requestAnimationFrame(springBack);
        // 胡克定律简易逼近 (Lerp)
        return { x: prev.x + dx * 0.1, y: prev.y + dy * 0.1 };
      });
    };
    rAF.current = requestAnimationFrame(springBack);
  };

  return (
    <div className="demo-canvas" style={{ height: 350, position: 'relative', overflow: 'hidden' }}>
      <MetricsHud isActive={isDragging} velocity={velocity} />
      <div className="physics-target">回弹锚点</div>
      <div
        className="master-box spring-box"
        style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)` }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        data-dragging={isDragging}
      >
        Spring
      </div>
    </div>
  );
}

export default function L1_BasicDrag() {
  const { dispatch } = useProgress();

  return (
    <div className="lesson-page animate-fade-in masterclass-page">
      <div className="lesson-page__header">
        <span className="badge badge--level-1">🟢 基础与底层</span>
        <h1 className="lesson-page__title">Pointer Events 与物理渲染</h1>
        <p className="lesson-page__desc">
          忘掉过时的 <code>mousedown</code>。在这里，我们将学习现代浏览器真正的拖拽底层 API，彻底搞懂多坐标系的差异，并使用硬件加速和 <code>requestAnimationFrame</code> 榨干浏览器的最后一点性能。
        </p>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">📖 [模块 1] 告别历史包袱：Pointer Events 统一模型</h2>
        <div className="lesson-section__content">
          <p>
            在 2026 年的今天，如果您还在写 <code>mousedown</code> 和 <code>touchstart</code> 两套代码，那将是一场灾难。W3C 早就为我们准备了统一的救世主：<strong>Pointer Events</strong>。
          </p>
          <p>
            它不仅抹平了鼠标、手指、手写笔的差异，更带来了神级 API：<code>setPointerCapture</code>。有了它，即使用户鼠标滑出了浏览器窗口，元素依然能完美跟随，再也不需要把事件绑在全局 <code>document</code> 上了！
          </p>
        </div>
        
        <DemoContainer title="坐标系解剖学与实时日志" description="请拖拽方块。观察右侧日志窗中 pointerId, clientX 与 pageX 的跳变。">
          <DemoPointerEvents />
        </DemoContainer>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">🚀 [模块 2] 卡顿的元凶：Event Storm 与 16.6ms 生死线</h2>
        <div className="lesson-section__content">
          <p>
            高级电竞鼠标的硬件轮询率高达 1000Hz（每秒触发 1000 次 <code>pointermove</code>），而大部分显示器只有 60Hz (每 16.6ms 刷新一帧)。
          </p>
          <p>
            如果你在 <code>pointermove</code> 中直接调用 React 的 <code>setState</code> 去修改 <code>top/left</code>，主线程将被无意义的重排 (Reflow) 彻底阻塞！解决方案是：<strong>GPU 硬件加速 + rAF 节流渲染</strong>。
          </p>
        </div>

        <DemoContainer title="Physics 物理级渲染实验" description="拖起并快速甩动方块，观察右上角 HUD 的 Velocity 抛出速度。松手后体验极致平滑的弹性回拉 (Spring Physics)。">
          <DemoPhysicsRAF />
        </DemoContainer>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">💻 殿堂级生产代码 (React Hook)</h2>
        <CodePreview
          title="useMasterDrag.ts"
          language="typescript"
          code={`// 完美的工业级拖拽 Hook
export function useMasterDrag() {
  const rAF = useRef<number>(0);
  const startPos = useRef({ x: 0, y: 0 });

  const onPointerDown = (e: React.PointerEvent) => {
    const el = e.currentTarget as HTMLElement;
    // 🔒 瞬间锁定光标，解决滑出丢失问题
    el.setPointerCapture(e.pointerId); 
    startPos.current = { x: e.clientX, y: e.clientY };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    // 🛡️ 使用 rAF 进行防抖截流，保护主线程
    cancelAnimationFrame(rAF.current);
    rAF.current = requestAnimationFrame(() => {
      const dx = e.clientX - startPos.current.x;
      const dy = e.clientY - startPos.current.y;
      
      // 🚀 必须使用 translate3d 开启 GPU 硬件加速
      el.style.transform = \`translate3d(\${dx}px, \${dy}px, 0)\`;
    });
  };

  const onPointerUp = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
  };

  return { onPointerDown, onPointerMove, onPointerUp };
}`}
        />
      </div>

      <div style={{ marginTop: 'var(--space-8)' }}>
        <button className="btn btn--success" onClick={() => dispatch({ type: 'COMPLETE_LESSON', lessonId: 'l1-basic-drag' })}>
          ✅ 标记为已精通
        </button>
      </div>
    </div>
  );
}
