import React, { useRef, useState, useEffect } from 'react';
import DemoContainer from '../../components/DemoContainer/DemoContainer';
import CodePreview from '../../components/CodePreview/CodePreview';
import { useProgress } from '../../context/ProgressContext';
import EventLogger from '../../components/TeachingHelpers/EventLogger';
import { useEventLogger } from '../../components/TeachingHelpers/useEventLogger';
import MetricsHud from '../../components/TeachingHelpers/MetricsHud';
import './L5_Physics.css';

interface Point {
  x: number;
  y: number;
  oldX: number;
  oldY: number;
  pinned: boolean;
}

interface Stick {
  p0: Point;
  p1: Point;
  length: number;
}

function DemoPhysics() {
  const { logs, addLog, clearLogs } = useEventLogger(15);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const points = useRef<Point[]>([]);
  const sticks = useRef<Stick[]>([]);
  const isDragging = useRef(false);
  const draggedPoint = useRef<Point | null>(null);

  // Initialize a rope (chain of points)
  useEffect(() => {
    const pts: Point[] = [];
    const stks: Stick[] = [];
    const NUM_POINTS = 10;
    const SPACING = 20;

    for (let i = 0; i < NUM_POINTS; i++) {
      pts.push({
        x: 250,
        y: 50 + i * SPACING,
        oldX: 250,
        oldY: 50 + i * SPACING,
        pinned: i === 0 // Pin the first point
      });
    }

    for (let i = 0; i < NUM_POINTS - 1; i++) {
      stks.push({
        p0: pts[i],
        p1: pts[i + 1],
        length: SPACING
      });
    }

    points.current = pts;
    sticks.current = stks;
    addLog('system', 'Verlet Engine Booted');
  }, [addLog]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId: number;
    const GRAVITY = 0.5;
    const FRICTION = 0.99;
    const BOUNCE = 0.9;
    const NUM_ITERATIONS = 5;

    const updatePoints = () => {
      for (let i = 0; i < points.current.length; i++) {
        const p = points.current[i];
        if (p.pinned || p === draggedPoint.current) continue;

        // Verlet Integration Magic!
        // velocity = current_pos - old_pos
        const vx = (p.x - p.oldX) * FRICTION;
        const vy = (p.y - p.oldY) * FRICTION;

        // Save old pos
        p.oldX = p.x;
        p.oldY = p.y;

        // Apply velocity and gravity
        p.x += vx;
        p.y += vy;
        p.y += GRAVITY;

        // Floor constraint
        if (p.y > canvas.height - 10) {
          p.y = canvas.height - 10;
          p.oldY = p.y + vy * BOUNCE;
          
          if (Math.abs(vy) > 2 && Math.random() < 0.05) {
            addLog('physics', 'Floor Collision', { vy: vy.toFixed(1) });
          }
        }
      }
    };

    const updateSticks = () => {
      for (let i = 0; i < NUM_ITERATIONS; i++) {
        for (let j = 0; j < sticks.current.length; j++) {
          const s = sticks.current[j];
          const dx = s.p1.x - s.p0.x;
          const dy = s.p1.y - s.p0.y;
          const distance = Math.hypot(dx, dy);
          
          const difference = s.length - distance;
          const percent = difference / distance / 2;
          
          const offsetX = dx * percent;
          const offsetY = dy * percent;

          if (!s.p0.pinned && s.p0 !== draggedPoint.current) {
            s.p0.x -= offsetX;
            s.p0.y -= offsetY;
          }
          if (!s.p1.pinned && s.p1 !== draggedPoint.current) {
            s.p1.x += offsetX;
            s.p1.y += offsetY;
          }
        }
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw Sticks
      ctx.beginPath();
      for (let i = 0; i < sticks.current.length; i++) {
        const s = sticks.current[i];
        ctx.moveTo(s.p0.x, s.p0.y);
        ctx.lineTo(s.p1.x, s.p1.y);
      }
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.lineWidth = 4;
      ctx.stroke();

      // Draw Points
      for (let i = 0; i < points.current.length; i++) {
        const p = points.current[i];
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.pinned ? 8 : 6, 0, Math.PI * 2);
        ctx.fillStyle = p === draggedPoint.current ? '#f59e0b' : p.pinned ? '#ef4444' : '#3b82f6';
        ctx.fill();
      }
    };

    const loop = () => {
      updatePoints();
      updateSticks();
      draw();
      rafId = requestAnimationFrame(loop);
    };

    loop();
    return () => cancelAnimationFrame(rafId);
  }, [addLog]);

  const onPointerDown = (e: React.PointerEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    // Find closest point
    let closest: Point | null = null;
    let minDist = 20; // Hit radius

    for (let i = 0; i < points.current.length; i++) {
      const p = points.current[i];
      const dist = Math.hypot(p.x - mx, p.y - my);
      if (dist < minDist) {
        minDist = dist;
        closest = p;
      }
    }

    if (closest) {
      isDragging.current = true;
      draggedPoint.current = closest;
      e.currentTarget.setPointerCapture(e.pointerId);
      addLog('pointer', 'Grabbed Node');
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!isDragging.current || !draggedPoint.current) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    
    draggedPoint.current.x = e.clientX - rect.left;
    draggedPoint.current.y = e.clientY - rect.top;
    
    // Crucial for Verlet: If you forcefully move a point, you MUST update its oldX/oldY
    // Otherwise, when you let go, it will have infinite velocity.
    draggedPoint.current.oldX = draggedPoint.current.x;
    draggedPoint.current.oldY = draggedPoint.current.y;
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (draggedPoint.current) {
       addLog('pointer', 'Released Node');
    }
    isDragging.current = false;
    draggedPoint.current = null;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  return (
    <div className="demo-layout">
      <div className="demo-canvas phys-canvas">
        <MetricsHud isActive={true} />
        <canvas 
          ref={canvasRef}
          width={500}
          height={300}
          className="verlet-webgl"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        />
        <div className="phys-hint">
          物理沙盒：红点是钉死在墙上的。尝试抓取蓝点并用力甩动。
        </div>
      </div>
      <div className="demo-logger">
        <EventLogger logs={logs} onClear={clearLogs} height="350px" />
      </div>
    </div>
  );
}

export default function L5_Physics() {
  const { dispatch } = useProgress();

  return (
    <div className="lesson-page animate-fade-in masterclass-page">
      <div className="lesson-page__header">
        <span className="badge badge--level-5">🔴 专家与前沿</span>
        <h1 className="lesson-page__title">物理法则：Verlet 积分器</h1>
        <p className="lesson-page__desc">
          如果拖拽是骨骼，物理引擎就是它的灵魂。传统的欧拉积分 (Euler Integration) 在处理多个互相约束的物体时（如布料、绳索连带拖拽），极易发生爆炸。本节我们将学习游戏引擎中最稳如老狗的算法：<strong>Verlet Integration (韦尔莱积分)</strong>。
        </p>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">📖 [模块 1] 为什么不用欧拉算法？</h2>
        <div className="lesson-section__content">
          <p>
            大多数前端开发者在做惯性滚动时，只会用 <code>x += vx; vx *= 0.9</code>，这就是欧拉算法。它需要显式存储 <code>vx</code>，一旦遇到弹簧系统，速度值很容易相互叠加到无穷大。
          </p>
          <ul className="flip-list">
            <li><strong>Verlet 积分的哲学</strong>：我们根本不存储速度 (Velocity)！我们只存储当前坐标 <code>(x, y)</code> 和上一帧坐标 <code>(oldX, oldY)</code>。</li>
            <li><strong>隐式速度</strong>：速度被定义为当前点和上一点的位置差。即 <code>vx = x - oldX</code>。</li>
            <li><strong>绝对稳定</strong>：只要你限制了物体的位置不超过边界，它的速度就永远不会爆炸。这使得它在求解复杂的拖拽约束（如把几张卡片用绳子连起来拖拽）时，表现出极强的稳定性。</li>
          </ul>
        </div>

        <DemoContainer title="Verlet 柔性绳索沙盒" description="尝试用鼠标抓起绳索的中间某个节点，向四周拉扯，然后松手。观察 Verlet 积分是如何在没有显式速度变量的情况下，完美模拟出弹性、惯性与重力的。">
          <DemoPhysics />
        </DemoContainer>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">💻 韦尔莱积分核心引擎</h2>
        <CodePreview
          title="verlet-integration.ts"
          language="typescript"
          code={`// 1. 无速度变量的物理更新
function updatePoints() {
  for (let p of points) {
    if (p.pinned) continue;

    // 隐式速度计算
    const vx = (p.x - p.oldX) * friction;
    const vy = (p.y - p.oldY) * friction;

    p.oldX = p.x;
    p.oldY = p.y;

    p.x += vx;
    p.y += vy + gravity; // 施加重力
  }
}

// 2. 拖拽劫持 (强制修改位置时)
function onPointerMove(e) {
  draggedPoint.x = mouseX;
  draggedPoint.y = mouseY;
  
  // 🚨 绝对核心：必须同步 oldX/Y，否则相当于赋予了无穷大的速度！
  draggedPoint.oldX = mouseX;
  draggedPoint.oldY = mouseY;
}`}
        />
      </div>

      <div style={{ marginTop: 'var(--space-8)' }}>
        <button
          className="btn btn--success"
          onClick={() => dispatch({ type: 'COMPLETE_LESSON', lessonId: 'l5-physics' })}
        >
          ✅ 标记为已精通
        </button>
      </div>
    </div>
  );
}
