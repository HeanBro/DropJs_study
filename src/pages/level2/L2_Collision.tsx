import React, { useState, useRef, useEffect, useMemo } from 'react';
import DemoContainer from '../../components/DemoContainer/DemoContainer';
import CodePreview from '../../components/CodePreview/CodePreview';
import { useProgress } from '../../context/ProgressContext';
import EventLogger from '../../components/TeachingHelpers/EventLogger';
import { useEventLogger } from '../../components/TeachingHelpers/useEventLogger';
import MetricsHud from '../../components/TeachingHelpers/MetricsHud';
import './L2_Collision.css';

// --- Demo 1: AABB & Overlap Percentage ---
function DemoOverlap() {
  const { logs, addLog, clearLogs } = useEventLogger(15);
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const [isDragging, setIsDragging] = useState(false);
  const [overlap, setOverlap] = useState(0);

  const target = { x: 200, y: 50, w: 120, h: 120 };
  const dragRef = useRef({ startX: 0, startY: 0, initX: 0, initY: 0 });

  const onPointerDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragRef.current = { startX: e.clientX, startY: e.clientY, initX: pos.x, initY: pos.y };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const nx = dragRef.current.initX + (e.clientX - dragRef.current.startX);
    const ny = dragRef.current.initY + (e.clientY - dragRef.current.startY);
    setPos({ x: nx, y: ny });

    // Calculate Overlap Percentage
    const boxSize = 80;
    const overlapX = Math.max(0, Math.min(nx + boxSize, target.x + target.w) - Math.max(nx, target.x));
    const overlapY = Math.max(0, Math.min(ny + boxSize, target.y + target.h) - Math.max(ny, target.y));
    const overlapArea = overlapX * overlapY;
    const boxArea = boxSize * boxSize;
    const percentage = Math.round((overlapArea / boxArea) * 100);

    if (percentage !== overlap) {
      setOverlap(percentage);
      if (percentage > 0 && Math.random() < 0.2) {
        addLog('physics', 'AABB_intersect', { overlap: `${percentage}%` });
      }
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
  };

  const isSnapped = overlap > 50;

  return (
    <div className="demo-layout">
      <div className="demo-canvas" style={{ height: 300, position: 'relative' }}>
        <MetricsHud isActive={isDragging} />
        
        <div className="overlap-target" data-snapped={isSnapped} style={{ left: target.x, top: target.y, width: target.w, height: target.h }}>
          {isSnapped ? '🔗 SNAPPED' : `Overlap: ${overlap}%`}
        </div>

        <div
          className="master-box overlap-box"
          style={{ transform: `translate3d(${ pos.x }px, ${ pos.y }px, 0)` }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          data-dragging={isDragging}
        >
          {isDragging ? 'Drag' : 'AABB'}
        </div>
      </div>
      <div className="demo-logger">
        <EventLogger logs={logs} onClear={clearLogs} height="300px" />
      </div>
    </div>
  );
}

// --- Demo 2: Radial Collision ---
function DemoRadial() {
  const [pos, setPos] = useState({ x: 80, y: 150 });
  const [isDragging, setIsDragging] = useState(false);
  const [distance, setDistance] = useState(200);
  
  const target = { x: 300, y: 150, r: 60 };
  const dragRef = useRef({ startX: 0, startY: 0, initX: 0, initY: 0 });

  const onPointerDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragRef.current = { startX: e.clientX, startY: e.clientY, initX: pos.x, initY: pos.y };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const nx = dragRef.current.initX + (e.clientX - dragRef.current.startX);
    const ny = dragRef.current.initY + (e.clientY - dragRef.current.startY);
    setPos({ x: nx, y: ny });

    const dx = Math.abs(nx - target.x);
    const dy = Math.abs(ny - target.y);
    const dist = Math.hypot(dx, dy); // 勾股定理
    setDistance(dist);
  };

  const onPointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
  };

  const dragR = 40;
  const isColliding = distance < (dragR + target.r);

  return (
    <div className="demo-canvas radial-canvas" style={{ height: 350, position: 'relative' }}>
      {/* SVG Math Visualization */}
      <svg className="radial-math-svg" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
        <line x1={pos.x} y1={pos.y} x2={target.x} y2={target.y} stroke="var(--accent-purple)" strokeWidth="2" strokeDasharray="5" />
        <text x={(pos.x + target.x)/2} y={(pos.y + target.y)/2 - 10} fill="var(--accent-purple)" fontSize="12" textAnchor="middle">
          Hypotenuse: {Math.round(distance)}px
        </text>
        
        {/* dx & dy triangle */}
        <line x1={pos.x} y1={pos.y} x2={target.x} y2={pos.y} stroke="var(--text-tertiary)" strokeWidth="1" strokeDasharray="3" />
        <line x1={target.x} y1={pos.y} x2={target.x} y2={target.y} stroke="var(--text-tertiary)" strokeWidth="1" strokeDasharray="3" />
        <text x={(pos.x + target.x)/2} y={pos.y - 5} fill="var(--text-tertiary)" fontSize="10" textAnchor="middle">dx: {Math.round(Math.abs(target.x - pos.x))}</text>
        <text x={target.x + 5} y={(pos.y + target.y)/2} fill="var(--text-tertiary)" fontSize="10">dy: {Math.round(Math.abs(target.y - pos.y))}</text>
      </svg>

      <div className="radial-target" data-colliding={isColliding} style={{ left: target.x - target.r, top: target.y - target.r, width: target.r*2, height: target.r*2 }}>
        {isColliding ? 'CRASH' : `R = ${target.r}`}
      </div>

      <div
        className="radial-drag"
        style={{ transform: `translate3d(${ pos.x - dragR }px, ${ pos.y - dragR }px, 0)`, width: dragR*2, height: dragR*2 }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        data-dragging={isDragging}
      >
        Drag
      </div>
    </div>
  );
}

// --- Demo 3: Spatial Hash Grid ---
function DemoSpatialHash() {
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef({ startX: 0, startY: 0, initX: 0, initY: 0 });

  // Generate 500 static particles for spatial hashing visual
  const particles = useMemo(() => {
    const pts = [];
    for(let i=0; i<500; i++) {
      pts.push({
        id: i,
        x: Math.random() * 800,
        y: Math.random() * 400
      });
    }
    return pts;
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragRef.current = { startX: e.clientX, startY: e.clientY, initX: pos.x, initY: pos.y };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    setPos({
      x: dragRef.current.initX + (e.clientX - dragRef.current.startX),
      y: dragRef.current.initY + (e.clientY - dragRef.current.startY)
    });
  };

  const onPointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
  };

  // Determine current grid cell of the draggable box
  const boxW = 80;
  const cellSize = 100;
  const currentGridX = Math.floor((pos.x + boxW/2) / cellSize);
  const currentGridY = Math.floor((pos.y + boxW/2) / cellSize);

  return (
    <div className="demo-canvas spatial-canvas" style={{ height: 400, position: 'relative', overflow: 'hidden' }}>
      <MetricsHud isActive={isDragging} />
      
      {/* CSS Grid Background */}
      <div className="spatial-grid-bg"></div>

      {/* Render Particles */}
      {particles.map(p => {
        const pGridX = Math.floor(p.x / cellSize);
        const pGridY = Math.floor(p.y / cellSize);
        // ONLY nodes in the same grid cell are "active" for collision calculation
        const isActive = pGridX === currentGridX && pGridY === currentGridY;
        
        return (
          <div 
            key={p.id} 
            className="spatial-particle" 
            data-active={isActive}
            style={{ left: p.x, top: p.y }}
          />
        );
      })}

      <div
        className="master-box spatial-box"
        style={{ transform: `translate3d(${ pos.x }px, ${ pos.y }px, 0)` }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        data-dragging={isDragging}
      >
        O(1) Scan
      </div>
    </div>
  );
}

export default function L2_Collision() {
  const { dispatch } = useProgress();

  return (
    <div className="lesson-page animate-fade-in masterclass-page">
      <div className="lesson-page__header">
        <span className="badge badge--level-2">🔵 进阶与架构</span>
        <h1 className="lesson-page__title">碰撞与空间算法引擎</h1>
        <p className="lesson-page__desc">
          判断重叠不仅是“相交”那么简单。本章节将带您突破前端瓶颈，掌握工业级的碰撞比例计算、勾股定理数学测量，并手写大厂游戏引擎级别的空间降维算法 (Spatial Hashing)。
        </p>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">📖 [模块 1] 精准的磁吸：Overlap Percentage (重叠率)</h2>
        <div className="lesson-section__content">
          <p>
            在企业级的 Kanban (看板) 系统中，判断拖拽卡片应该落在哪个容器，绝不是看简单的“边缘是否相交”，而是要计算<strong>哪个容器的重叠面积最大</strong>。
          </p>
          <p>
            当重叠率超过 50% 时触发强力吸附 (Magnetic Snap)，这是 Apple HIG 中最推崇的物理反馈手感。
          </p>
        </div>
        
        <DemoContainer title="重叠率实验室" description="将方块缓慢推入虚线框，观察左下角控制台实时计算的重叠百分比。超过 50% 触发吸附事件。">
          <DemoOverlap />
        </DemoContainer>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">📐 [模块 2] 勾股定理与圆形相切 (Radial Collision)</h2>
        <div className="lesson-section__content">
          <p>
            AABB 只能处理矩形。如果你在开发一个带有圆形节点的拖拽拓扑图，你必须回到初中数学：<strong>直角三角形的勾股定理 $c^2 = a^2 + b^2$</strong>。
          </p>
          <p>
            利用 <code>Math.hypot(dx, dy)</code> 可以极速求出两圆心距。当心距小于两圆半径之和 $(R_1 + R_2)$ 时，即刻触发绝对精确的圆形相切碰撞！
          </p>
        </div>

        <DemoContainer title="Radial Vector 动态向量测量" description="拖拽小圆盘，SVG 向量测量器会实时渲染两点间的 X轴、Y轴以及斜边绝对距离。">
          <DemoRadial />
        </DemoContainer>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">🔥 [模块 3] 性能之巅：空间哈希网格 (Spatial Hash Grid)</h2>
        <div className="lesson-section__content expert-view">
          <div className="expert-card warning-card">
            <h4>🚨 O(N) 性能灾难</h4>
            <p>
              如果屏幕上有 5000 个乱序节点，每次 <code>pointermove</code> 去做 5000 次碰撞运算，主线程会立刻卡死 <code>(1000Hz * 5000 = 5M ops/sec)</code>。
            </p>
          </div>
          <div className="expert-card success-card">
            <h4>🚀 架构级解法：降维打击到 O(1)</h4>
            <p>
              我们将屏幕划分为 100x100 的网格 (Grid)。拖拽时，只需计算当前光标落在哪个网格，<strong>只与该网格内部的元素进行碰撞测试</strong>。这是虚幻引擎 (UE) 等底层物理系统的核心基石。
            </p>
          </div>
        </div>

        <DemoContainer title="Spatial Hashing 空间降维引擎" description="屏幕渲染了 500 个微型粒子。当你拖动方块时，方块只会激活并计算其当前所在『网格 (Cell)』内的粒子（红色高亮），其他所有粒子均被免疫扫描。">
          <DemoSpatialHash />
        </DemoContainer>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">💻 O(1) 核心空间哈希代码</h2>
        <CodePreview
          title="spatial-grid.ts"
          language="typescript"
          code={`// 1. 初始化空间哈希表
const grid = new Map<string, Element[]>();
const CELL_SIZE = 100;

// 2. 将 5000 个元素映射入网格 (仅在初始化/Resize时执行)
elements.forEach(el => {
  const cellKey = \`\${Math.floor(el.x / CELL_SIZE)}_\${Math.floor(el.y / CELL_SIZE)}\`;
  if (!grid.has(cellKey)) grid.set(cellKey, []);
  grid.get(cellKey).push(el);
});

// 3. O(1) 极速碰撞扫描 (在 pointermove 中执行)
function checkCollision(dragPos) {
  const currentKey = \`\${Math.floor(dragPos.x / CELL_SIZE)}_\${Math.floor(dragPos.y / CELL_SIZE)}\`;
  
  // 🚀 只提取当前网格内的元素进行碰撞，数量从 5000 锐减至 5！
  const localTargets = grid.get(currentKey) || [];
  
  return localTargets.some(target => isAABB(dragPos, target));
}`}
        />
      </div>

      <div style={{ marginTop: 'var(--space-8)' }}>
        <button className="btn btn--success" onClick={() => dispatch({ type: 'COMPLETE_LESSON', lessonId: 'l2-collision' })}>
          ✅ 标记为已精通
        </button>
      </div>
    </div>
  );
}
