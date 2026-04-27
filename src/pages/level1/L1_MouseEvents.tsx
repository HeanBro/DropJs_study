import React, { useRef, useState } from 'react';
import DemoContainer from '../../components/DemoContainer/DemoContainer';
import CodePreview from '../../components/CodePreview/CodePreview';
import { useProgress } from '../../context/ProgressContext';
import EventLogger from '../../components/TeachingHelpers/EventLogger';
import { useEventLogger } from '../../components/TeachingHelpers/useEventLogger';
import './L1_MouseEvents.css';

function DemoMouseEvents() {
  const { logs, addLog, clearLogs } = useEventLogger(20);
  const [isDown, setIsDown] = useState(false);

  // We add native event listeners so we can attach to window for mousemove
  React.useEffect(() => {
    if (!isDown) return;

    const onMove = (e: MouseEvent) => {
      // Throttle logging to avoid visual spam, but show it's happening
      if (Math.random() < 0.1) {
        addLog('mouse', 'mousemove', { x: e.clientX, y: e.clientY });
      }
    };

    const onUp = (e: MouseEvent) => {
      setIsDown(false);
      addLog('lifecycle', 'mouseup', { x: e.clientX, y: e.clientY });
    };

    // Binding to window to prevent "lost target" if mouse moves too fast
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);

    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [isDown, addLog]);

  return (
    <div className="demo-layout">
      <div className="demo-canvas">
        <div
          className="master-box event-box"
          data-active={isDown}
          onMouseDown={(e) => {
            setIsDown(true);
            addLog('lifecycle', 'mousedown', { x: e.clientX, y: e.clientY });
          }}
          onMouseEnter={() => addLog('mouse', 'mouseenter')}
          onMouseLeave={() => addLog('mouse', 'mouseleave')}
        >
          {isDown ? 'Active (Check Logs)' : 'Press & Drag'}
        </div>
      </div>
      <div className="demo-logger">
        <EventLogger logs={logs} onClear={clearLogs} height="350px" />
      </div>
    </div>
  );
}

export default function L1_MouseEvents() {
  const { dispatch } = useProgress();

  return (
    <div className="lesson-page animate-fade-in masterclass-page">
      <div className="lesson-page__header">
        <span className="badge badge--level-1">🟢 基础与架构</span>
        <h1 className="lesson-page__title">事件风暴：Mouse Events 解剖</h1>
        <p className="lesson-page__desc">
          前端拖拽的本质是对底层硬件输入设备的监听。本节我们将使用 <code>EventLogger</code> 探针，可视化 <code>mousedown</code>、<code>mousemove</code>、<code>mouseup</code> 的事件触发频率，并揭示“丢帧”与“丢失目标”的致命陷阱。
        </p>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">📖 [模块 1] 核心事件流与丢失陷阱</h2>
        <div className="lesson-section__content">
          <p>普通的交互只需要监听 <code>click</code>，而拖拽需要监听一个完整的<strong>生命周期</strong>：</p>
          <ul className="flip-list">
            <li><strong>mousedown (起点)</strong>：记录元素的初始坐标和鼠标初始坐标。</li>
            <li><strong>mousemove (过程)</strong>：<span style={{ color: 'var(--accent-orange)' }}>警告！</span>鼠标移动是一个高频触发事件（通常 60Hz 或更高），如果你在其中执行复杂 DOM 操作，会导致页面严重卡顿。</li>
            <li><strong>mouseup (终点)</strong>：清理状态。</li>
          </ul>
          <div className="alert alert--warning" style={{ marginTop: '1rem' }}>
            <strong>核心陷阱：鼠标逃逸 (Mouse Escape)</strong>
            <br />
            如果你的 <code>mousemove</code> 绑定在方块自身上，当用户手速极快时，鼠标指针会瞬间飞出方块边界！此时方块将无法再收到 <code>mousemove</code> 事件，拖拽会立刻卡死在半路。解决办法是：在按下时，将 <code>mousemove</code> 挂载到 <code>window</code> 或 <code>document</code> 上。
          </div>
        </div>

        <DemoContainer title="高频事件探针实验室" description="按下并在画布内快速滑动。观察右侧终端中 mousemove 被触发的恐怖频率，以及 mouseleave 是如何在高速滑动时被意外触发的。">
          <DemoMouseEvents />
        </DemoContainer>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">💻 工业级绑定范式</h2>
        <CodePreview
          title="event-binding.ts"
          language="typescript"
          code={`// ❌ 业余做法：绑定在自身，滑动过快会断开
<div onMouseMove={handleMove} />

// ✅ 工业级做法：动态绑定到全局
useEffect(() => {
  if (!isDragging) return;

  const onMove = (e: MouseEvent) => {
    // 处理拖拽逻辑
  };

  const onUp = (e: MouseEvent) => {
    setIsDragging(false);
  };

  // 挂载到全局，无论鼠标飞得多快，事件都不会丢！
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onUp);

  return () => {
    window.removeEventListener('mousemove', onMove);
    window.removeEventListener('mouseup', onUp);
  };
}, [isDragging]);`}
        />
      </div>

      <div style={{ marginTop: 'var(--space-8)' }}>
        <button
          className="btn btn--success"
          onClick={() => dispatch({ type: 'COMPLETE_LESSON', lessonId: 'l1-mouse-events' })}
        >
          ✅ 标记为已精通
        </button>
      </div>
    </div>
  );
}
