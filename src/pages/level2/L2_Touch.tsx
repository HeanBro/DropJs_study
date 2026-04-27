import React, { useRef, useState } from 'react';
import DemoContainer from '../../components/DemoContainer/DemoContainer';
import CodePreview from '../../components/CodePreview/CodePreview';
import { useProgress } from '../../context/ProgressContext';
import EventLogger from '../../components/TeachingHelpers/EventLogger';
import { useEventLogger } from '../../components/TeachingHelpers/useEventLogger';
import './L2_Touch.css';

function DemoTouch() {
  const { logs, addLog, clearLogs } = useEventLogger(15);
  
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [dragState, setDragState] = useState<'idle' | 'pending' | 'dragging'>('idle');

  const startRef = useRef({ x: 0, y: 0, px: 0, py: 0 });
  const timerRef = useRef<number | null>(null);

  const SLOP_THRESHOLD = 8;
  const LONG_PRESS_MS = 300;

  const onPointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragState('pending');
    
    startRef.current = {
      x: pos.x, y: pos.y,
      px: e.clientX, py: e.clientY
    };

    // Long press timer
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setDragState(prev => {
        if (prev === 'pending') {
          addLog('lifecycle', 'LongPress Activated');
          return 'dragging';
        }
        return prev;
      });
    }, LONG_PRESS_MS);

    addLog('pointer', 'pointerdown', { state: 'pending' });
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (dragState === 'idle') return;

    const dx = e.clientX - startRef.current.px;
    const dy = e.clientY - startRef.current.py;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (dragState === 'pending') {
      if (distance > SLOP_THRESHOLD) {
        // Escaped the slop circle!
        if (timerRef.current) clearTimeout(timerRef.current);
        setDragState('dragging');
        addLog('physics', 'Slop Broken', { distance: distance.toFixed(1) });
      }
    }

    if (dragState === 'dragging') {
      setPos({ x: startRef.current.x + dx, y: startRef.current.y + dy });
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    e.currentTarget.releasePointerCapture(e.pointerId);
    
    if (dragState === 'pending') {
      addLog('system', 'Clicked', { msg: 'Did not drag far enough' });
    } else if (dragState === 'dragging') {
      addLog('lifecycle', 'Drag Ended');
    }
    
    setDragState('idle');
  };

  // Prevent Rubber Banding
  const onTouchMove = (e: React.TouchEvent) => {
    // If we are actively dragging, stop the browser from scrolling
    if (dragState === 'dragging') {
      e.preventDefault(); 
      if (Math.random() < 0.1) addLog('system', 'preventDefault', { effect: 'No Rubber Band' });
    }
  };

  return (
    <div className="demo-layout">
      <div className="demo-canvas touch-canvas">
        <div 
          className={`touch-box master-box ${dragState}`}
          style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)` }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          // The non-passive touch event is needed to call preventDefault
          onTouchMoveCapture={onTouchMove}
        >
          {dragState === 'idle' ? '拖拽我 (防误触)' : 
           dragState === 'pending' ? '检测中...' : '拖拽中!'}
        </div>
        <div className="slop-hint">
          长按 300ms，或者滑动距离超过 8px 才会触发拖拽。否则只被视为点击。
        </div>
      </div>
      <div className="demo-logger">
        <EventLogger logs={logs} onClear={clearLogs} height="350px" />
      </div>
    </div>
  );
}

export default function L2_Touch() {
  const { dispatch } = useProgress();

  return (
    <div className="lesson-page animate-fade-in masterclass-page">
      <div className="lesson-page__header">
        <span className="badge badge--level-2">🔵 进阶与架构</span>
        <h1 className="lesson-page__title">移动端陷阱：防误触与橡皮筋</h1>
        <p className="lesson-page__desc">
          在移动设备上，拖拽有着和电脑鼠标截然不同的用户意图判断：用户的手指滑过屏幕，他究竟是想滚动页面，还是想拖拽元素？本节我们将通过**滑动死区 (Slop Threshold)** 与 **长按激活 (Long Press)** 算法来彻底解决防误触难题。
        </p>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">📖 [模块 1] 移动端拖拽两大铁律</h2>
        <div className="lesson-section__content">
          <ul className="flip-list">
            <li><strong>滑动死区 (Slop)</strong>：人类的手指很粗，点击屏幕时一定会产生几像素的抖动（微小的 pointermove）。如果不设置死区，用户每次想“点击”方块，都会不小心触发“拖拽”。我们必须设定一个距离阈值（如 8px），只有移动超过这个距离才被判定为拖拽。</li>
            <li><strong>对抗橡皮筋 (Rubber Band)</strong>：iOS Safari 在拉动页面时会有橡皮筋回弹效果。即便加了 <code>touch-action: none</code>，有时在嵌套滚动容器里依然会失效。终极防御是监听 <code>onTouchMove</code> 并在拖拽期间调用 <code>e.preventDefault()</code>。</li>
          </ul>
        </div>

        <DemoContainer title="防误触沙盒" description="尝试轻轻点击方块，或者只移动一点点距离（小于 8px），观察终端是否只将其判断为 Click。尝试按住方块不放等待 300ms，观察它是如何自动激活拖拽状态的。">
          <DemoTouch />
        </DemoContainer>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">💻 距离阈值与长按激活源码</h2>
        <CodePreview
          title="touch-threshold.ts"
          language="typescript"
          code={`const SLOP = 8;
const LONG_PRESS = 300;

function onPointerDown(e) {
  setDragState('pending');
  // 1. 设置长按定时器
  timer = setTimeout(() => setDragState('dragging'), LONG_PRESS);
}

function onPointerMove(e) {
  if (dragState === 'pending') {
    // 2. 计算毕达哥拉斯距离
    const dist = Math.hypot(e.clientX - startX, e.clientY - startY);
    if (dist > SLOP) {
      clearTimeout(timer);
      setDragState('dragging'); // 突破死区，正式起飞！
    }
  }
}

// 3. iOS 橡皮筋终极防御（注意要用非 passive 监听器）
function onTouchMove(e) {
  if (dragState === 'dragging') {
    e.preventDefault(); 
  }
}`}
        />
      </div>

      <div style={{ marginTop: 'var(--space-8)' }}>
        <button
          className="btn btn--success"
          onClick={() => dispatch({ type: 'COMPLETE_LESSON', lessonId: 'l2-touch' })}
        >
          ✅ 标记为已精通
        </button>
      </div>
    </div>
  );
}
