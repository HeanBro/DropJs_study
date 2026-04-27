import React, { useState } from 'react';
import DemoContainer from '../../components/DemoContainer/DemoContainer';
import CodePreview from '../../components/CodePreview/CodePreview';
import { useProgress } from '../../context/ProgressContext';
import EventLogger from '../../components/TeachingHelpers/EventLogger';
import { useEventLogger } from '../../components/TeachingHelpers/useEventLogger';
import './L2_PointerEvents.css';

function DemoPointerEvents() {
  const { logs, addLog, clearLogs } = useEventLogger(15);
  
  const [pos1, setPos1] = useState({ x: 0, y: 0 }); // MouseEvents Box
  const [pos2, setPos2] = useState({ x: 0, y: 0 }); // PointerEvents Box
  
  const [isDrag1, setIsDrag1] = useState(false);
  const [isDrag2, setIsDrag2] = useState(false);

  // --- Box 1: Flawed Mouse Events (Bound to self) ---
  const onMouseDown1 = () => setIsDrag1(true);
  const onMouseMove1 = (e: React.MouseEvent) => {
    if (!isDrag1) return;
    setPos1(p => ({ x: p.x + e.movementX, y: p.y + e.movementY }));
    if (Math.random() < 0.1) addLog('mouse', 'mousemove', { target: 'Box1' });
  };
  const onMouseUp1 = () => setIsDrag1(false);
  const onMouseLeave1 = () => {
    if (isDrag1) {
      addLog('system', 'MOUSE_LOST', { msg: 'Mouse left Box 1' });
      setIsDrag1(false);
    }
  };

  // --- Box 2: Master Pointer Events (Capture) ---
  const onPointerDown2 = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDrag2(true);
    addLog('pointer', 'pointerdown', { pointerId: e.pointerId });
  };
  
  const onPointerMove2 = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDrag2) return;
    setPos2(p => ({ x: p.x + e.movementX, y: p.y + e.movementY }));
    if (Math.random() < 0.1) addLog('pointer', 'pointermove', { target: 'Box2' });
  };

  const onPointerUp2 = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.releasePointerCapture(e.pointerId);
    setIsDrag2(false);
    addLog('pointer', 'pointerup', { pointerId: e.pointerId });
  };

  return (
    <div className="demo-layout">
      <div className="demo-canvas pointer-canvas">
        <div className="pointer-arena">
          <div className="pointer-arena-title">业余实现 (Mouse Events)</div>
          <div 
            className="master-box pointer-box pointer-box--bad"
            style={{ transform: `translate3d(${pos1.x}px, ${pos1.y}px, 0)` }}
            onMouseDown={onMouseDown1}
            onMouseMove={onMouseMove1}
            onMouseUp={onMouseUp1}
            onMouseLeave={onMouseLeave1}
          >
            拖我并快速移出
          </div>
        </div>
        
        <div className="pointer-arena">
          <div className="pointer-arena-title">大厂规范 (Pointer Capture)</div>
          <div 
            className="master-box pointer-box pointer-box--good"
            style={{ transform: `translate3d(${pos2.x}px, ${pos2.y}px, 0)` }}
            onPointerDown={onPointerDown2}
            onPointerMove={onPointerMove2}
            onPointerUp={onPointerUp2}
            onPointerCancel={onPointerUp2}
          >
            拖我到浏览器外
          </div>
        </div>
      </div>
      <div className="demo-logger">
        <EventLogger logs={logs} onClear={clearLogs} height="350px" />
      </div>
    </div>
  );
}

export default function L2_PointerEvents() {
  const { dispatch } = useProgress();

  return (
    <div className="lesson-page animate-fade-in masterclass-page">
      <div className="lesson-page__header">
        <span className="badge badge--level-2">🔵 进阶与架构</span>
        <h1 className="lesson-page__title">统一模型：Pointer Events</h1>
        <p className="lesson-page__desc">
          在过去，我们需要写两套代码来兼容鼠标 (MouseEvent) 和手机屏幕 (TouchEvent)。现在，W3C 引入了 <code>PointerEvents</code>。更强大的是，它带来的 <code>setPointerCapture</code> 解决了一个世纪难题：拖拽时鼠标移出浏览器外导致事件丢失。
        </p>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">📖 [模块 1] 世纪难题与魔法 API</h2>
        <div className="lesson-section__content">
          <p>
            我们在 L1 中提到，为了防止鼠标移动太快脱离方块，必须把 <code>mousemove</code> 挂载到 <code>window</code> 上。但这会带来全局绑定的生命周期管理成本。
          </p>
          <ul className="flip-list">
            <li><strong><code>setPointerCapture</code></strong>：被称为“指针捕获”。只要在按下时调用它，浏览器就会像戴了手铐一样，**强行把当前鼠标的全部后续事件路由到这个方块上**！无论鼠标飞到哪里，甚至飞出浏览器窗口外，这个方块依然能收到 <code>pointermove</code>。</li>
            <li><strong>统一性</strong>：你可以直接使用 <code>e.pointerType</code> 知道当前是 <code>mouse</code>、<code>touch</code> 还是苹果的 <code>pen</code>。</li>
          </ul>
        </div>

        <DemoContainer title="Pointer Capture 断开对比实验室" description="1. 拖拽左侧的红色方块，然后猛地加速把鼠标甩出方块外，它会立刻掉落。2. 拖拽右侧的蓝色方块，一直拖，甚至拖出浏览器外，你会发现只要鼠标没松开，它永远跟随着你！">
          <DemoPointerEvents />
        </DemoContainer>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">💻 大厂架构核心代码</h2>
        <CodePreview
          title="pointer-capture.ts"
          language="typescript"
          code={`function onPointerDown(e: React.PointerEvent) {
  // 🔒 魔法发生的地方：将这根手指（或鼠标）与此元素死死绑定
  e.currentTarget.setPointerCapture(e.pointerId);
  isDragging = true;
}

function onPointerMove(e: React.PointerEvent) {
  if (!isDragging) return;
  // 无论鼠标飞到天涯海角，这里依然会执行
  updatePosition(e.clientX, e.clientY);
}

function onPointerUp(e: React.PointerEvent) {
  // 🔓 释放绑定
  e.currentTarget.releasePointerCapture(e.pointerId);
  isDragging = false;
}`}
        />
      </div>

      <div style={{ marginTop: 'var(--space-8)' }}>
        <button
          className="btn btn--success"
          onClick={() => dispatch({ type: 'COMPLETE_LESSON', lessonId: 'l2-pointer-events' })}
        >
          ✅ 标记为已精通
        </button>
      </div>
    </div>
  );
}
