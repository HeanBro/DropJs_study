import React, { useState, useRef, useLayoutEffect, useEffect } from 'react';
import DemoContainer from '../../components/DemoContainer/DemoContainer';
import CodePreview from '../../components/CodePreview/CodePreview';
import { useProgress } from '../../context/ProgressContext';
import EventLogger from '../../components/TeachingHelpers/EventLogger';
import { useEventLogger } from '../../components/TeachingHelpers/useEventLogger';
import MetricsHud from '../../components/TeachingHelpers/MetricsHud';
import './L3_FlipAnimation.css';

// --- Demo: FLIP Engine ---
function DemoFLIP() {
  const { logs, addLog, clearLogs } = useEventLogger(15);
  const [items, setItems] = useState(['A', 'B', 'C', 'D', 'E']);
  const [isAnimating, setIsAnimating] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);
  // Store DOM rects BEFORE the state change
  const firstRects = useRef<Map<string, DOMRect>>(new Map());

  // 1. Measure FIRST (Before update)
  const shuffleItems = () => {
    if (!containerRef.current || isAnimating) return;
    
    // FIRST: 记录乱序前所有卡片的绝对位置
    const children = Array.from(containerRef.current.children) as HTMLElement[];
    firstRects.current.clear();
    children.forEach(child => {
      const id = child.getAttribute('data-id');
      if (id) firstRects.current.set(id, child.getBoundingClientRect());
    });

    addLog('system', 'Shuffle_Triggered', { count: items.length });
    
    // Trigger React State Update (LAST)
    const shuffled = [...items].sort(() => Math.random() - 0.5);
    setItems(shuffled);
  };

  // 2 & 3 & 4. Measure LAST, INVERT, and PLAY
  useLayoutEffect(() => {
    if (!containerRef.current || firstRects.current.size === 0) return;

    const children = Array.from(containerRef.current.children) as HTMLElement[];
    let animatedCount = 0;

    setIsAnimating(true);

    children.forEach(child => {
      const id = child.getAttribute('data-id');
      if (!id) return;
      
      const first = firstRects.current.get(id);
      if (!first) return;

      // LAST: 记录当前(更新后)的绝对位置
      const last = child.getBoundingClientRect();
      
      const dx = first.left - last.left;
      const dy = first.top - last.top;

      if (dx !== 0 || dy !== 0) {
        // INVERT: 瞬间逆向偏移，假装还在原地
        child.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
        child.style.transition = 'none';
        
        animatedCount++;

        // PLAY: 下一帧开始动画，回归真实位置
        requestAnimationFrame(() => {
          child.style.transform = '';
          child.style.transition = 'transform 400ms cubic-bezier(0.2, 0.8, 0.2, 1)';
        });

        if (Math.random() < 0.3) {
           addLog('physics', 'FLIP_Invert', { id, dx: Math.round(dx), dy: Math.round(dy) });
        }
      }
    });

    if (animatedCount > 0) {
       addLog('lifecycle', 'FLIP_Play', { animatedItems: animatedCount });
    }

    // Cleanup transition after animation completes
    const timer = setTimeout(() => {
      setIsAnimating(false);
      children.forEach(c => c.style.transition = 'none');
    }, 400);

    return () => clearTimeout(timer);
  }, [items, addLog]);

  return (
    <div className="demo-layout">
      <div className="demo-canvas flip-canvas" style={{ position: 'relative' }}>
        <MetricsHud isActive={isAnimating} />
        
        <div className="flip-controls">
          <button className="btn btn--primary" onClick={shuffleItems} disabled={isAnimating}>
            🔀 触发乱序 (Shuffle)
          </button>
        </div>

        <div className="flip-container" ref={containerRef}>
          {items.map((item, index) => (
            <div key={item} data-id={item} className="flip-item">
              <span className="flip-item-id">{item}</span>
              <span className="flip-item-idx">Index: {index}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="demo-logger">
        <EventLogger logs={logs} onClear={clearLogs} height="350px" />
      </div>
    </div>
  );
}

export default function L3_FlipAnimation() {
  const { dispatch } = useProgress();
  return (
    <div className="lesson-page animate-fade-in masterclass-page">
      <div className="lesson-page__header">
        <span className="badge badge--level-3">🟣 大师与架构</span>
        <h1 className="lesson-page__title">FLIP 无缝动画引擎</h1>
        <p className="lesson-page__desc">
          DOM 结构突变会导致元素瞬间闪烁、跳变。在这里，我们将利用 React 的 <code>useLayoutEffect</code> 生命周期，手动实现大厂级的 FLIP 引擎，让任何断层的 DOM 变更都拥有黄油般的顺滑过渡。
        </p>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">📖 [模块 1] 什么是 FLIP？</h2>
        <div className="lesson-section__content">
          <p>FLIP 是四个单词的首字母缩写，它是解决所有前端复杂动画（例如跨列表拖拽、瀑布流重排）的核心心法：</p>
          <ul className="flip-list">
            <li><strong>F (First)</strong>：在数据变化前，记录所有元素的起始坐标 <code>getBoundingClientRect()</code>。</li>
            <li><strong>L (Last)</strong>：执行数据突变 (State Update)，DOM 瞬间更新。此时记录它们的新坐标。</li>
            <li><strong>I (Invert)</strong>：计算坐标差 (dx, dy)，利用 <code>transform</code> 瞬间把元素<strong>反向偏移</strong>回起点。这就好像一切都没发生过。</li>
            <li><strong>P (Play)</strong>：加上 <code>transition</code> 属性，移除 transform。元素就会从起点平滑飞往它的真实位置。</li>
          </ul>
        </div>
        
        <DemoContainer title="FLIP 乱序引擎" description="点击 Shuffle 按钮打乱数组。请注意，React 实际上已经在一瞬间完成了乱序渲染，你看到的“飞行”是我们用 FLIP 引擎逆向伪造的。">
          <DemoFLIP />
        </DemoContainer>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">💻 殿堂级 FLIP Hook 代码</h2>
        <CodePreview 
          title="useFLIP.ts" 
          language="typescript" 
          code={`export function useFLIP(containerRef: React.RefObject<HTMLElement>, triggerData: any) {
  const firstRects = useRef<Map<string, DOMRect>>(new Map());

  // 1. FIRST: 在状态突变前捕获旧位置
  // 在真实场景中，我们通常在触发 State 更新的 onClick 函数里调用这个方法
  const snapshot = () => {
    const children = Array.from(containerRef.current.children);
    children.forEach(child => {
      const id = child.getAttribute('data-id');
      firstRects.current.set(id, child.getBoundingClientRect());
    });
  }

  // 2. LAST, INVERT, PLAY: DOM 更新后的同步生命周期
  useLayoutEffect(() => {
    const children = Array.from(containerRef.current.children);
    
    children.forEach(child => {
      const id = child.getAttribute('data-id');
      const first = firstRects.current.get(id);
      const last = child.getBoundingClientRect(); // LAST
      
      const dx = first.left - last.left;
      const dy = first.top - last.top;

      if (dx !== 0 || dy !== 0) {
        // INVERT: 瞬间逆向偏移 (零动画)
        child.style.transform = \`translate3d(\${dx}px, \${dy}px, 0)\`;
        child.style.transition = 'none';

        // PLAY: 下一帧恢复真实位置
        requestAnimationFrame(() => {
          child.style.transform = '';
          child.style.transition = 'transform 300ms cubic-bezier(0.2, 0.8, 0.2, 1)';
        });
      }
    });
  }, [triggerData]); // 侦听触发数据变化
}`} 
        />
      </div>

      <div style={{ marginTop: 'var(--space-8)' }}>
        <button className="btn btn--success" onClick={() => dispatch({ type: 'COMPLETE_LESSON', lessonId: 'l3-flip-animation' })}>
          ✅ 标记为已精通
        </button>
      </div>
    </div>
  );
}
