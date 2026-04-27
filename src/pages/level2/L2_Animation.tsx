import React, { useRef, useState } from 'react';
import DemoContainer from '../../components/DemoContainer/DemoContainer';
import CodePreview from '../../components/CodePreview/CodePreview';
import { useProgress } from '../../context/ProgressContext';
import EventLogger from '../../components/TeachingHelpers/EventLogger';
import { useEventLogger } from '../../components/TeachingHelpers/useEventLogger';
import './L2_Animation.css';

function DemoAnimation() {
  const { logs, addLog, clearLogs } = useEventLogger(15);
  
  // Box 1: Bad (Transition left on)
  const [pos1, setPos1] = useState({ x: 0, y: 0 });
  const [isDrag1, setIsDrag1] = useState(false);

  // Box 2: Good (Transition removed during drag)
  const [pos2, setPos2] = useState({ x: 0, y: 0 });
  const [isDrag2, setIsDrag2] = useState(false);

  // --- Box 1 logic ---
  const down1 = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDrag1(true);
    addLog('system', 'Bad: Start Drag');
  };
  const move1 = (e: React.PointerEvent) => {
    if (!isDrag1) return;
    setPos1(p => ({ x: p.x + e.movementX, y: p.y + e.movementY }));
  };
  const up1 = (e: React.PointerEvent) => {
    e.currentTarget.releasePointerCapture(e.pointerId);
    setIsDrag1(false);
    setPos1({ x: 0, y: 0 }); // Spring back
    addLog('system', 'Bad: Spring Back');
  };

  // --- Box 2 logic ---
  const down2 = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDrag2(true);
    addLog('system', 'Good: Start Drag (Transition OFF)');
  };
  const move2 = (e: React.PointerEvent) => {
    if (!isDrag2) return;
    setPos2(p => ({ x: p.x + e.movementX, y: p.y + e.movementY }));
  };
  const up2 = (e: React.PointerEvent) => {
    e.currentTarget.releasePointerCapture(e.pointerId);
    setIsDrag2(false);
    setPos2({ x: 0, y: 0 }); // Spring back
    addLog('system', 'Good: Spring Back (Transition ON)');
  };

  return (
    <div className="demo-layout">
      <div className="demo-canvas anim-canvas">
        <div className="anim-arena">
          <div className="anim-arena-title">致命陷阱 (一直开启 transition)</div>
          <div 
            className="master-box anim-box anim-box--bad"
            style={{ transform: `translate3d(${pos1.x}px, ${pos1.y}px, 0)` }}
            onPointerDown={down1}
            onPointerMove={move1}
            onPointerUp={up1}
            onPointerCancel={up1}
          >
            拖我 (延迟感)
          </div>
        </div>

        <div className="anim-arena">
          <div className="anim-arena-title">大厂规范 (动态开启 transition)</div>
          <div 
            className="master-box anim-box anim-box--good"
            style={{ 
              transform: `translate3d(${pos2.x}px, ${pos2.y}px, 0)`,
              // CRITICAL MAGIC: Disable transition when dragging!
              transition: isDrag2 ? 'none' : 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)'
            }}
            onPointerDown={down2}
            onPointerMove={move2}
            onPointerUp={up2}
            onPointerCancel={up2}
          >
            拖我 (跟手)
          </div>
        </div>
      </div>
      <div className="demo-logger">
        <EventLogger logs={logs} onClear={clearLogs} height="350px" />
      </div>
    </div>
  );
}

export default function L2_Animation() {
  const { dispatch } = useProgress();

  return (
    <div className="lesson-page animate-fade-in masterclass-page">
      <div className="lesson-page__header">
        <span className="badge badge--level-2">🔵 进阶与架构</span>
        <h1 className="lesson-page__title">物理错觉：动态过渡引擎</h1>
        <p className="lesson-page__desc">
          为了让拖拽物在松手后能平滑飞回原位，我们常常使用 CSS <code>transition</code>。但这会引出一个前端开发新手最容易犯的致命错误：“橡皮筋泥沼效应”。
        </p>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">📖 [模块 1] 橡皮筋泥沼效应</h2>
        <div className="lesson-section__content">
          <p>
            想象一下：你的鼠标正在以 60 帧每秒 (16ms) 的速度移动并更新 <code>transform</code>。
            如果你在拖拽盒子上写死了 <code>transition: transform 0.3s</code>，那么每次你的 JS 把盒子往前移 1 像素，CSS 动画引擎就会强行把它扯住，用 300 毫秒的时间慢慢滑过去。
          </p>
          <ul className="flip-list">
            <li><strong>后果</strong>：无论你鼠标怎么飞舞，盒子永远慢半拍，像是在泥沼里游泳一样恶心。</li>
            <li><strong>终极解法</strong>：<strong>状态机切换</strong>。当处于 <code>isDragging === true</code> 状态时，用 <code>transition: none</code> 将 CSS 动画引擎彻底关闭，让 JS (或者说是鼠标物理输入) 100% 掌管坐标；当松开鼠标 <code>isDragging === false</code> 时，立刻恢复 <code>transition: transform 0.4s</code>，让 CSS 接管回弹！</li>
          </ul>
        </div>

        <DemoContainer title="动态 Transition 实验室" description="1. 拖拽左侧的红色方块，你会感觉到极度恶心的延迟粘滞感；2. 拖拽右侧的蓝色方块，拖动时丝般顺滑(0延迟)，松手时又会完美物理回弹！">
          <DemoAnimation />
        </DemoContainer>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">💻 状态机切换代码</h2>
        <CodePreview
          title="dynamic-transition.tsx"
          language="typescript"
          code={`<div
  style={{
    transform: \`translate3d(\${x}px, \${y}px, 0)\`,
    // 🚨 核心魔法：拖拽时关闭动画，松手时开启回弹！
    transition: isDragging 
      ? 'none' 
      : 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)'
  }}
  onPointerDown={() => setIsDragging(true)}
  onPointerUp={() => {
    setIsDragging(false);
    setPos({ x: 0, y: 0 }); // 触发回弹
  }}
>
  Drag Me
</div>`}
        />
      </div>

      <div style={{ marginTop: 'var(--space-8)' }}>
        <button
          className="btn btn--success"
          onClick={() => dispatch({ type: 'COMPLETE_LESSON', lessonId: 'l2-animation' })}
        >
          ✅ 标记为已精通
        </button>
      </div>
    </div>
  );
}
