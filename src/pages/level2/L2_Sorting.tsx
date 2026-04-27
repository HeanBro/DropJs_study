import React, { useRef, useState } from 'react';
import DemoContainer from '../../components/DemoContainer/DemoContainer';
import CodePreview from '../../components/CodePreview/CodePreview';
import { useProgress } from '../../context/ProgressContext';
import EventLogger from '../../components/TeachingHelpers/EventLogger';
import { useEventLogger } from '../../components/TeachingHelpers/useEventLogger';
import './L2_Sorting.css';

const INITIAL_ITEMS = ['React ⚛️', 'Vue 🟩', 'Angular 🛡️', 'Svelte 🟠', 'SolidJS 🟦'];

function DemoSorting() {
  const { logs, addLog, clearLogs } = useEventLogger(15);
  const [items, setItems] = useState(INITIAL_ITEMS);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Drag State
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  
  const startRef = useRef({ x: 0, y: 0, pointerY: 0 });

  const onPointerDown = (e: React.PointerEvent, idx: number) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragIdx(idx);
    setHoverIdx(idx);
    
    startRef.current = {
      x: 0, // Using layout displacement, so visual start is 0
      y: 0,
      pointerY: e.clientY
    };
    addLog('pointer', 'pointerdown', { item: items[idx] });
  };

  const onPointerMove = (e: React.PointerEvent, idx: number) => {
    if (dragIdx !== idx || !containerRef.current) return;

    const dy = e.clientY - startRef.current.pointerY;
    setPos({ x: 0, y: dy });

    // Mid-point Intersection Algorithm
    const children = Array.from(containerRef.current.children) as HTMLElement[];
    let newHoverIdx = dragIdx;

    for (let i = 0; i < items.length; i++) {
      if (i === dragIdx) continue;
      
      const rect = children[i].getBoundingClientRect();
      const midY = rect.top + rect.height / 2;

      // If dragging downwards and we pass the midpoint of item below
      if (e.clientY > midY && i > newHoverIdx) {
        newHoverIdx = i;
      }
      // If dragging upwards and we pass the midpoint of item above
      else if (e.clientY < midY && i < newHoverIdx) {
        newHoverIdx = i;
      }
    }

    if (newHoverIdx !== hoverIdx) {
      setHoverIdx(newHoverIdx);
      addLog('physics', 'Intersection', { newIdx: newHoverIdx });
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    e.currentTarget.releasePointerCapture(e.pointerId);
    
    if (dragIdx !== null && hoverIdx !== null && dragIdx !== hoverIdx) {
      // Execute array move
      setItems(prev => {
        const copy = [...prev];
        const [moved] = copy.splice(dragIdx, 1);
        copy.splice(hoverIdx, 0, moved);
        return copy;
      });
      addLog('lifecycle', 'arrayMove', { from: dragIdx, to: hoverIdx });
    }
    
    setDragIdx(null);
    setHoverIdx(null);
    setPos({ x: 0, y: 0 });
  };

  return (
    <div className="demo-layout">
      <div className="demo-canvas sort-canvas">
        <div className="sort-container" ref={containerRef}>
          {items.map((item, i) => {
            const isDragging = dragIdx === i;
            const isHovered = hoverIdx === i && !isDragging;

            return (
              <div 
                key={item} 
                className={`sort-item ${isDragging ? 'dragging' : ''} ${isHovered ? 'hovered' : ''}`}
                style={{ 
                  transform: isDragging ? `translate3d(0px, ${pos.y}px, 0)` : 'none',
                  zIndex: isDragging ? 10 : 1
                }}
                onPointerDown={(e) => onPointerDown(e, i)}
                onPointerMove={(e) => onPointerMove(e, i)}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
              >
                <div className="sort-handle">⋮⋮</div>
                {item}
              </div>
            );
          })}
        </div>
      </div>
      <div className="demo-logger">
        <EventLogger logs={logs} onClear={clearLogs} height="350px" />
      </div>
    </div>
  );
}

export default function L2_Sorting() {
  const { dispatch } = useProgress();

  return (
    <div className="lesson-page animate-fade-in masterclass-page">
      <div className="lesson-page__header">
        <span className="badge badge--level-2">🔵 进阶与算法</span>
        <h1 className="lesson-page__title">中线相交：物理排序引擎</h1>
        <p className="lesson-page__desc">
          实现列表排序（Sortable）的核心不是动画，而是数学！我们如何知道当前拖拽的卡片应该插入到哪个位置？本节将带你手写大厂排序算法的核心法则：Mid-point Intersection (中线相交判定)。
        </p>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">📖 [模块 1] 为什么用中线法则？</h2>
        <div className="lesson-section__content">
          <p>如果你在拖拽时，只要鼠标碰到另一个方块的边缘就触发交换，列表会陷入疯狂的来回跳动（闪烁）。</p>
          <ul className="flip-list">
            <li><strong>防抖边界</strong>：我们规定，只有当你的鼠标 <code>clientY</code> **越过了目标方块的绝对中位线（Y 轴中心点）**时，才认为你想替换它的位置。</li>
            <li><strong>视觉反馈</strong>：在这个实验中，被判定为目标的方块会高亮显示，同时原方块会通过 GPU 硬件加速跟随你的鼠标。</li>
          </ul>
        </div>

        <DemoContainer title="物理排序沙盒" description="拖拽任意方块。注意观察：只有当鼠标跨过其他方块的垂直中线时，下方的方块才会亮起蓝框。松手时，真实的 DOM 节点数组才会被改变。">
          <DemoSorting />
        </DemoContainer>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">💻 Array Move 换位算法</h2>
        <CodePreview
          title="array-move.ts"
          language="typescript"
          code={`// 当鼠标松开，确定了最终的 dragIdx 和 hoverIdx 时执行：
function arrayMove<T>(arr: T[], fromIndex: number, toIndex: number): T[] {
  const result = [...arr];
  
  // 1. 把元素从原位置拔出
  const [item] = result.splice(fromIndex, 1);
  
  // 2. 插入到新位置
  result.splice(toIndex, 0, item);
  
  return result;
}`}
        />
      </div>

      <div style={{ marginTop: 'var(--space-8)' }}>
        <button
          className="btn btn--success"
          onClick={() => dispatch({ type: 'COMPLETE_LESSON', lessonId: 'l2-sorting' })}
        >
          ✅ 标记为已精通
        </button>
      </div>
    </div>
  );
}
