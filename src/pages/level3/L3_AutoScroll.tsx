import React, { useState, useRef, useEffect, useCallback } from 'react';
import DemoContainer from '../../components/DemoContainer/DemoContainer';
import CodePreview from '../../components/CodePreview/CodePreview';
import { useProgress } from '../../context/ProgressContext';
import EventLogger from '../../components/TeachingHelpers/EventLogger';
import { useEventLogger } from '../../components/TeachingHelpers/useEventLogger';
import MetricsHud from '../../components/TeachingHelpers/MetricsHud';
import './L3_AutoScroll.css';

function DemoAutoScroll() {
  const { logs, addLog, clearLogs } = useEventLogger(20);
  const [isDragging, setIsDragging] = useState(false);
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const [scrollSpeed, setScrollSpeed] = useState(0);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef({ 
    startX: 0, startY: 0, 
    initX: 0, initY: 0, 
    pointerY: 0, 
    rAF: 0,
    containerScrollTop: 0
  });

  const scrollLoop = useCallback(() => {
    if (!containerRef.current || !isDragging) return;
    
    const container = containerRef.current;
    const rect = container.getBoundingClientRect();
    const pointerY = dragRef.current.pointerY;
    
    const THRESHOLD = 80;
    const MAX_SPEED = 25;
    let speed = 0;

    // Calculate distance from edges
    const distTop = pointerY - rect.top;
    const distBottom = rect.bottom - pointerY;

    if (distTop > 0 && distTop < THRESHOLD) {
      // Exponential curve: closer to edge = exponentially faster
      const ratio = 1 - (distTop / THRESHOLD);
      speed = -MAX_SPEED * Math.pow(ratio, 2);
    } else if (distBottom > 0 && distBottom < THRESHOLD) {
      const ratio = 1 - (distBottom / THRESHOLD);
      speed = MAX_SPEED * Math.pow(ratio, 2);
    }

    if (speed !== 0) {
      // 1. Scroll the container
      container.scrollTop += speed;
      
      // 2. We must ALSO offset the absolute position of the dragging item 
      // so it visually stays exactly under the mouse cursor!
      const scrollDiff = container.scrollTop - dragRef.current.containerScrollTop;
      setPos(prev => ({ ...prev, y: prev.y + scrollDiff }));
      
      // Update our reference
      dragRef.current.containerScrollTop = container.scrollTop;

      setScrollSpeed(speed);
      
      if (Math.random() < 0.15) {
        addLog('physics', 'AutoScroll_Active', { speed: speed.toFixed(1), scrollTop: Math.round(container.scrollTop) });
      }
    } else {
      setScrollSpeed(0);
    }

    dragRef.current.rAF = requestAnimationFrame(scrollLoop);
  }, [isDragging, addLog]);

  useEffect(() => {
    if (isDragging) {
      dragRef.current.rAF = requestAnimationFrame(scrollLoop);
    } else {
      cancelAnimationFrame(dragRef.current.rAF);
      setScrollSpeed(0);
    }
    return () => cancelAnimationFrame(dragRef.current.rAF);
  }, [isDragging, scrollLoop]);

  const onPointerDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    if (!containerRef.current) return;
    
    setIsDragging(true);
    dragRef.current = {
      ...dragRef.current,
      startX: e.clientX,
      startY: e.clientY,
      initX: pos.x,
      initY: pos.y,
      pointerY: e.clientY,
      containerScrollTop: containerRef.current.scrollTop
    };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    
    dragRef.current.pointerY = e.clientY;
    
    setPos({
      x: dragRef.current.initX + (e.clientX - dragRef.current.startX),
      y: dragRef.current.initY + (e.clientY - dragRef.current.startY)
    });
  };

  const onPointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
  };

  const items = Array.from({ length: 50 }, (_, i) => `Item #${i + 1}`);

  return (
    <div className="demo-layout">
      <div className="demo-canvas autoscroll-canvas">
        <MetricsHud isActive={isDragging} velocity={Math.abs(scrollSpeed)} />
        
        <div className="autoscroll-container" ref={containerRef}>
          {/* Scroll Markers / Hot zones */}
          <div className="hotzone hotzone-top" />
          <div className="hotzone hotzone-bottom" />

          {/* Dummy Content */}
          <div className="autoscroll-content">
            {items.map(text => (
              <div key={text} className="autoscroll-dummy-row">{text}</div>
            ))}
          </div>

          <div
            className="master-box scroll-box"
            style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)` }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            data-dragging={isDragging}
          >
            Drag Me To Edges
          </div>
        </div>
      </div>
      <div className="demo-logger">
        <EventLogger logs={logs} onClear={clearLogs} height="400px" />
      </div>
    </div>
  );
}

export default function L3_AutoScroll() {
  const { dispatch } = useProgress();
  return (
    <div className="lesson-page animate-fade-in masterclass-page">
      <div className="lesson-page__header">
        <span className="badge badge--level-3">🟣 大师与架构</span>
        <h1 className="lesson-page__title">指数级阻尼边缘滚动</h1>
        <p className="lesson-page__desc">
          在拖拽元素（如 Trello 卡片）时，当鼠标靠近屏幕边缘，容器应该自动滚动。如果仅仅是匀速滚动，手感会极其生硬。我们将引入指数级速度映射 (Exponential Damping) 算法，打造极致的滚动反馈。
        </p>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">📖 [模块 1] 自动滚动的物理法则</h2>
        <div className="lesson-section__content">
          <p>
            自动滚动系统包含三个核心难题，缺一不可：
          </p>
          <ul className="flip-list">
            <li><strong>热区检测 (Hotzone)</strong>：划定距离边缘 80px 为热区。使用 `clientY` 检测鼠标是否进入热区。</li>
            <li><strong>指数速度曲线</strong>：如果进入热区就立刻以 20px/帧 的速度滚动，用户会瞬间晕眩。我们需要用 `Math.pow(ratio, 2)` 让速度呈现出抛物线增长：越靠近边缘，速度越恐怖。</li>
            <li><strong>相对坐标偏移陷阱</strong>：当容器 <code>scrollTop</code> 增加时，如果你不动态补偿拖拽元素的 <code>top</code> 值，拖拽元素会相对鼠标发生严重漂移！</li>
          </ul>
        </div>
        
        <DemoContainer title="Edge Scroll 边缘滚动实验室" description="抓起方块，缓慢靠近容器的上边缘或下边缘的虚线热区。注意观察右上角的 Velocity (速度) 是如何呈指数级变化的。">
          <DemoAutoScroll />
        </DemoContainer>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">💻 指数级滚动核心代码</h2>
        <CodePreview 
          title="auto-scroll-engine.ts" 
          language="typescript" 
          code={`const THRESHOLD = 80;
const MAX_SPEED = 25;

function scrollLoop() {
  const rect = container.getBoundingClientRect();
  const pointerY = currentMouseY;
  
  // 1. 计算鼠标到边缘的距离
  const distTop = pointerY - rect.top;
  const distBottom = rect.bottom - pointerY;

  let speed = 0;

  if (distTop > 0 && distTop < THRESHOLD) {
    // 🚀 指数曲线加速：ratio 为 0~1，Math.pow 使其呈抛物线
    const ratio = 1 - (distTop / THRESHOLD);
    speed = -MAX_SPEED * Math.pow(ratio, 2);
  } else if (distBottom > 0 && distBottom < THRESHOLD) {
    const ratio = 1 - (distBottom / THRESHOLD);
    speed = MAX_SPEED * Math.pow(ratio, 2);
  }

  if (speed !== 0) {
    container.scrollTop += speed;
    
    // 🚨 极其关键：补偿拖拽物的偏移量，防止鼠标脱手
    dragElement.y += speed;
  }

  // 递归执行 rAF
  rAF = requestAnimationFrame(scrollLoop);
}`} 
        />
      </div>

      <div style={{ marginTop: 'var(--space-8)' }}>
        <button className="btn btn--success" onClick={() => dispatch({ type: 'COMPLETE_LESSON', lessonId: 'l3-auto-scroll' })}>
          ✅ 标记为已精通
        </button>
      </div>
    </div>
  );
}
