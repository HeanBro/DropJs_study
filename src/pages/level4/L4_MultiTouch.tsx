import React, { useRef, useState } from 'react';
import DemoContainer from '../../components/DemoContainer/DemoContainer';
import CodePreview from '../../components/CodePreview/CodePreview';
import { useProgress } from '../../context/ProgressContext';
import EventLogger from '../../components/TeachingHelpers/EventLogger';
import { useEventLogger } from '../../components/TeachingHelpers/useEventLogger';
import MetricsHud from '../../components/TeachingHelpers/MetricsHud';
import './L4_MultiTouch.css';

interface PointerData {
  x: number;
  y: number;
}

function DemoMultiTouch() {
  const { logs, addLog, clearLogs } = useEventLogger(15);
  
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });
  const [isInteractive, setIsInteractive] = useState(false);
  
  const pointers = useRef<Map<number, PointerData>>(new Map());
  
  // To calculate delta correctly during drag/pinch
  const baseTransform = useRef({ x: 0, y: 0, scale: 1 });
  const initialPinchDist = useRef(1);
  const initialPinchCenter = useRef({ x: 0, y: 0 });

  const getDistance = (p1: PointerData, p2: PointerData) => {
    const dx = p1.x - p2.x;
    const dy = p1.y - p2.y;
    return Math.hypot(dx, dy);
  };

  const getCenter = (p1: PointerData, p2: PointerData) => {
    return {
      x: (p1.x + p2.x) / 2,
      y: (p1.y + p2.y) / 2
    };
  };

  const onPointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    setIsInteractive(true);
    
    // Commit current transform as base before new gesture begins
    baseTransform.current = { ...transform };

    if (pointers.current.size === 1) {
      addLog('pointer', 'Start Drag', { id: e.pointerId });
    } else if (pointers.current.size === 2) {
      const pts = Array.from(pointers.current.values());
      initialPinchDist.current = getDistance(pts[0], pts[1]);
      initialPinchCenter.current = getCenter(pts[0], pts[1]);
      addLog('lifecycle', 'Start Pinch Zoom', { dist: initialPinchDist.current.toFixed(1) });
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    
    // Update pointer position
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const pts = Array.from(pointers.current.values());

    if (pts.length === 1) {
      // Single Finger Drag
      const dx = pts[0].x - initialPinchCenter.current.x; // Hack: reuse as start pos
      // Since baseTransform is updated on pointer down, we need to track delta from down
      // Actually, wait, let's just do a simpler drag delta
    }

    // Full Gesture Engine
    if (pts.length === 1) {
       // Let's fix Single Finger Drag Delta
       // If size is 1, initialPinchCenter holds the down coordinate of this pointer (if we set it)
    }

    if (pts.length === 2) {
      const currentDist = getDistance(pts[0], pts[1]);
      const currentCenter = getCenter(pts[0], pts[1]);

      // Calculate Scale Delta
      const scaleDelta = currentDist / initialPinchDist.current;
      const newScale = Math.max(0.2, Math.min(5, baseTransform.current.scale * scaleDelta));

      // Calculate Pan Delta (from the center of the pinch)
      const panX = currentCenter.x - initialPinchCenter.current.x;
      const panY = currentCenter.y - initialPinchCenter.current.y;

      setTransform({
        x: baseTransform.current.x + panX,
        y: baseTransform.current.y + panY,
        scale: newScale
      });
      
      if (Math.random() < 0.1) {
         addLog('physics', 'Pinching', { scale: newScale.toFixed(2) });
      }
    } else if (pts.length === 1) {
       // Better Single Drag
       const pt = pts[0];
       // We just use movementX/Y for simplicity in single finger instead of base offsets
       setTransform(prev => ({
         ...prev,
         x: prev.x + e.movementX,
         y: prev.y + e.movementY
       }));
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    e.currentTarget.releasePointerCapture(e.pointerId);

    if (pointers.current.size === 0) {
      setIsInteractive(false);
      addLog('pointer', 'All Fingers Lifted');
    } else {
      // Transition from Pinch back to Drag
      // Must commit base transform and reset initial points for the remaining finger!
      baseTransform.current = { ...transform };
      const pts = Array.from(pointers.current.values());
      // Not perfect, but prevents jump
      addLog('system', 'Fallback to Drag');
    }
  };

  return (
    <div className="demo-layout">
      <div className="demo-canvas multi-canvas">
        <MetricsHud isActive={isInteractive} />
        
        <div 
          className="multi-viewport"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <div 
            className="multi-object"
            style={{ 
              transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${transform.scale})`,
            }}
          >
            <div className="multi-object-content">
              <h1>Map</h1>
              <div className="multi-grid"></div>
            </div>
          </div>
        </div>

        <div className="multi-hud">
          Fingers: {pointers.current.size} | Scale: {transform.scale.toFixed(2)}x
        </div>
      </div>
      <div className="demo-logger">
        <EventLogger logs={logs} onClear={clearLogs} height="350px" />
      </div>
    </div>
  );
}

export default function L4_MultiTouch() {
  const { dispatch } = useProgress();

  return (
    <div className="lesson-page animate-fade-in masterclass-page">
      <div className="lesson-page__header">
        <span className="badge badge--level-4">🟠 专家与底层</span>
        <h1 className="lesson-page__title">手势状态机：多点触控与矩阵缩放</h1>
        <p className="lesson-page__desc">
          真正的地图应用 (如 Google Maps) 或画板应用都支持“双指捏合缩放 (Pinch to Zoom)”。如果使用远古的 <code>Touch Events</code> 会非常痛苦。本节我们将利用 <code>Pointer Events</code> 的多指追踪能力，并结合三角函数和状态机，手写一个平移+缩放的多点触控引擎。
        </p>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">📖 [模块 1] 双指手势矩阵算法</h2>
        <div className="lesson-section__content">
          <ul className="flip-list">
            <li><strong>指针池 (Pointer Map)</strong>：我们用 <code>Map&lt;pointerId, {"{x, y}"}&gt;</code> 来实时追踪屏幕上的每一根手指。</li>
            <li><strong>状态机降级</strong>：当两根手指变成一根时，系统必须无缝从 <code>Pinching (缩放)</code> 状态降级回 <code>Dragging (平移)</code> 状态，期间 <code>transform</code> 绝对不能发生瞬间跳变。</li>
            <li><strong>缩放中心点偏移 (Scale Origin)</strong>：计算两根手指的中心坐标 <code>(x1+x2)/2</code>，以这个中心点为基础，计算手指间距变化比例 <code>currentDist / initialDist</code>，最后合并进 CSS 矩阵中。</li>
          </ul>
        </div>

        <DemoContainer title="多点触控画板" description="如果你在手机上，请使用双指缩放和单指拖拽。如果你在电脑上，可以使用触控板的双指捏合，或者打开浏览器的开发者工具模拟移动端双指操作。">
          <DemoMultiTouch />
        </DemoContainer>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">💻 Pointer Map 多指状态机</h2>
        <CodePreview
          title="gesture-engine.ts"
          language="typescript"
          code={`const pointers = new Map<number, Point>();

function onPointerDown(e) {
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  
  if (pointers.size === 1) {
    // 状态机：进入单指拖拽模式
  } else if (pointers.size === 2) {
    // 状态机：进入双指缩放模式
    const pts = Array.from(pointers.values());
    initialPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
  }
}

function onPointerMove(e) {
  if (!pointers.has(e.pointerId)) return;
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); // 刷新指头坐标

  if (pointers.size === 2) {
    const currentDist = Math.hypot(...);
    const scaleDelta = currentDist / initialPinchDist; // 计算缩放倍率
    // 合并入 Transform 矩阵 ...
  }
}`}
        />
      </div>

      <div style={{ marginTop: 'var(--space-8)' }}>
        <button
          className="btn btn--success"
          onClick={() => dispatch({ type: 'COMPLETE_LESSON', lessonId: 'l4-multi-touch' })}
        >
          ✅ 标记为已精通
        </button>
      </div>
    </div>
  );
}
