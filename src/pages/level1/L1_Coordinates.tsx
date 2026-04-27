import React, { useState, useRef } from 'react';
import DemoContainer from '../../components/DemoContainer/DemoContainer';
import CodePreview from '../../components/CodePreview/CodePreview';
import { useProgress } from '../../context/ProgressContext';
import MetricsHud from '../../components/TeachingHelpers/MetricsHud';
import './L1_Coordinates.css';

function DemoCoordinates() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({
    clientX: 0, clientY: 0,
    pageX: 0, pageY: 0,
    offsetX: 0, offsetY: 0,
    screenX: 0, screenY: 0
  });

  const onPointerMove = (e: React.PointerEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    
    setCoords({
      clientX: Math.round(e.clientX), 
      clientY: Math.round(e.clientY),
      pageX: Math.round(e.pageX), 
      pageY: Math.round(e.pageY),
      offsetX: Math.round(e.clientX - rect.left),
      offsetY: Math.round(e.clientY - rect.top),
      screenX: Math.round(e.screenX), 
      screenY: Math.round(e.screenY),
    });
  };

  return (
    <div className="demo-layout">
      <div 
        className="demo-canvas coords-canvas"
        ref={containerRef}
        onPointerMove={onPointerMove}
      >
        <MetricsHud isActive={true} />

        {/* Crosshair */}
        <div 
          className="crosshair crosshair-x" 
          style={{ top: coords.offsetY }} 
        />
        <div 
          className="crosshair crosshair-y" 
          style={{ left: coords.offsetX }} 
        />
        
        {/* Pointer Tag */}
        <div 
          className="pointer-tag"
          style={{ transform: `translate3d(${coords.offsetX + 15}px, ${coords.offsetY + 15}px, 0)` }}
        >
          {coords.clientX}, {coords.clientY}
        </div>

      </div>

      <div className="demo-logger" style={{ padding: 'var(--space-4)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
        <CoordCard label="clientX / Y" color="var(--accent-blue)" valX={coords.clientX} valY={coords.clientY} desc="相对于浏览器视口" />
        <CoordCard label="pageX / Y" color="var(--accent-green)" valX={coords.pageX} valY={coords.pageY} desc="相对于文档(含滚动)" />
        <CoordCard label="offsetX / Y" color="var(--accent-purple)" valX={coords.offsetX} valY={coords.offsetY} desc="相对于当前容器" />
        <CoordCard label="screenX / Y" color="var(--accent-orange)" valX={coords.screenX} valY={coords.screenY} desc="相对于显示器屏幕" />
      </div>
    </div>
  );
}

function CoordCard({ label, color, valX, valY, desc }: { label: string, color: string, valX: number, valY: number, desc: string }) {
  return (
    <div className="coord-card glass" style={{ borderLeft: `4px solid ${color}` }}>
      <div className="coord-label" style={{ color }}>{label}</div>
      <div className="coord-val">X: {valX} | Y: {valY}</div>
      <div className="coord-desc">{desc}</div>
    </div>
  );
}

export default function L1_Coordinates() {
  const { dispatch } = useProgress();

  return (
    <div className="lesson-page animate-fade-in masterclass-page">
      <div className="lesson-page__header">
        <span className="badge badge--level-1">🟢 基础与架构</span>
        <h1 className="lesson-page__title">视窗几何学：拖拽坐标系</h1>
        <p className="lesson-page__desc">
          坐标计算是前端拖拽的噩梦。<code>clientX</code>, <code>pageX</code>, <code>offsetX</code> 傻傻分不清楚？当页面发生滚动时，坐标偏差会导致拖拽物飞离鼠标。本节我们将通过十字准星沙盒，直观感受它们在渲染流水线中的不同参照系。
        </p>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">📖 [模块 1] 参照系辨析</h2>
        <div className="lesson-section__content">
          <p>请牢记前端坐标系的四大天王：</p>
          <ul className="flip-list">
            <li><strong><code>clientX / clientY</code></strong>：最常用！它是相对浏览器窗口左上角的坐标。无论页面怎么滚动，它的值只取决于鼠标在屏幕内的位置。</li>
            <li><strong><code>pageX / pageY</code></strong>：包含滚动条偏移量的坐标。<code>pageY = clientY + window.scrollY</code>。</li>
            <li><strong><code>offsetX / offsetY</code></strong>：<span style={{ color: 'var(--accent-red)' }}>绝对不要在拖拽中用它！</span>它是相对触发事件的 DOM 元素的坐标，如果在嵌套组件中触发，会导致严重的坐标抖动。</li>
            <li><strong><code>screenX / screenY</code></strong>：相对你真实的物理显示器屏幕左上角。</li>
          </ul>
        </div>

        <DemoContainer title="十字准星几何沙盒" description="将鼠标移动到左侧画布内，观察四组坐标是如何随着你的移动发生变化的。尝试缩放浏览器或者滚动页面，看看谁会发生突变。">
          <DemoCoordinates />
        </DemoContainer>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">💻 工业级坐标转换法则</h2>
        <CodePreview
          title="coordinate-math.ts"
          language="typescript"
          code={`// ❌ 业余拖拽：使用 offsetX，一旦鼠标滑过子元素，位置瞬间爆炸
const dx = e.offsetX - startX; 

// ✅ 工业级拖拽：统一使用 clientX / clientY
let startPos = { x: 0, y: 0 };
let currentPos = { x: 0, y: 0 };

function onPointerDown(e: PointerEvent) {
  // 记录起点的 Client 坐标
  startPos = { x: e.clientX, y: e.clientY };
}

function onPointerMove(e: PointerEvent) {
  // 计算 Delta (增量)
  const dx = e.clientX - startPos.x;
  const dy = e.clientY - startPos.y;
  
  element.style.transform = \`translate3d(\${currentPos.x + dx}px, \${currentPos.y + dy}px, 0)\`;
}`}
        />
      </div>

      <div style={{ marginTop: 'var(--space-8)' }}>
        <button
          className="btn btn--success"
          onClick={() => dispatch({ type: 'COMPLETE_LESSON', lessonId: 'l1-coordinates' })}
        >
          ✅ 标记为已精通
        </button>
      </div>
    </div>
  );
}
