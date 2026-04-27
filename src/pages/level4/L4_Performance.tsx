import React, { useRef, useState, useEffect } from 'react';
import DemoContainer from '../../components/DemoContainer/DemoContainer';
import CodePreview from '../../components/CodePreview/CodePreview';
import { useProgress } from '../../context/ProgressContext';
import EventLogger from '../../components/TeachingHelpers/EventLogger';
import { useEventLogger } from '../../components/TeachingHelpers/useEventLogger';
import MetricsHud from '../../components/TeachingHelpers/MetricsHud';
import './L4_Performance.css';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
}

const PARTICLE_COUNT = 5000;

function DemoPerformance() {
  const { logs, addLog, clearLogs } = useEventLogger(15);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  
  const [isDragging, setIsDragging] = useState(false);
  const pointerPos = useRef({ x: 250, y: 150 });
  const [mode, setMode] = useState<'idle' | 'attract' | 'repel'>('attract');

  useEffect(() => {
    // Initialize 5000 particles
    const arr: Particle[] = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      arr.push({
        x: Math.random() * 500,
        y: Math.random() * 300,
        vx: 0,
        vy: 0,
        color: `hsl(${Math.random() * 360}, 80%, 60%)`
      });
    }
    particlesRef.current = arr;
    addLog('system', 'Booted', { count: PARTICLE_COUNT });
  }, [addLog]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false }); // Optimize!
    if (!ctx) return;

    let rafId: number;

    const loop = () => {
      // 1. Clear background
      ctx.fillStyle = '#0f172a'; // slate-900
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // 2. Physics & Render pass
      const targetX = pointerPos.current.x;
      const targetY = pointerPos.current.y;
      const isActive = isDragging;

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const p = particlesRef.current[i];

        // Gravitational Math
        if (isActive) {
          const dx = targetX - p.x;
          const dy = targetY - p.y;
          const distSq = dx * dx + dy * dy;
          
          if (distSq < 40000) {
            const force = 500 / (distSq + 100);
            const dir = mode === 'attract' ? 1 : -1;
            p.vx += dx * force * 0.02 * dir;
            p.vy += dy * force * 0.02 * dir;
          }
        }

        // Friction & Velocity
        p.vx *= 0.92;
        p.vy *= 0.92;
        p.x += p.vx;
        p.y += p.vy;

        // Bounce Bounds
        if (p.x < 0 || p.x > 500) p.vx *= -1;
        if (p.y < 0 || p.y > 300) p.vy *= -1;
        
        p.x = Math.max(0, Math.min(500, p.x));
        p.y = Math.max(0, Math.min(300, p.y));

        // Draw Pixel (fastest way to draw 5000 things is fillRect 2x2)
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, 2, 2);
      }

      // Draw Cursor
      if (isActive) {
        ctx.beginPath();
        ctx.arc(targetX, targetY, 20, 0, Math.PI * 2);
        ctx.strokeStyle = mode === 'attract' ? '#10b981' : '#ef4444';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      rafId = requestAnimationFrame(loop);
    };
    
    loop();
    return () => cancelAnimationFrame(rafId);
  }, [isDragging, mode]);

  const onPointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    updatePointer(e);
    addLog('pointer', 'Engage Force', { mode });
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    updatePointer(e);
  };

  const updatePointer = (e: React.PointerEvent) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    pointerPos.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const onPointerUp = (e: React.PointerEvent) => {
    e.currentTarget.releasePointerCapture(e.pointerId);
    setIsDragging(false);
  };

  return (
    <div className="demo-layout">
      <div className="demo-canvas perf-canvas">
        <MetricsHud isActive={true} />
        
        <div className="perf-toolbar glass">
          <button 
            className={`btn btn--sm ${mode === 'attract' ? 'btn--primary' : 'btn--secondary'}`}
            onClick={() => setMode('attract')}
          >
            引力场 (Attract)
          </button>
          <button 
            className={`btn btn--sm ${mode === 'repel' ? 'btn--primary' : 'btn--secondary'}`}
            onClick={() => setMode('repel')}
          >
            排斥场 (Repel)
          </button>
        </div>

        <canvas 
          ref={canvasRef}
          width={500}
          height={300}
          className="perf-webgl"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        />
      </div>
      <div className="demo-logger">
        <EventLogger logs={logs} onClear={clearLogs} height="350px" />
      </div>
    </div>
  );
}

export default function L4_Performance() {
  const { dispatch } = useProgress();

  return (
    <div className="lesson-page animate-fade-in masterclass-page">
      <div className="lesson-page__header">
        <span className="badge badge--level-4">🟠 专家与底层</span>
        <h1 className="lesson-page__title">算力极限：万级节点物理引擎</h1>
        <p className="lesson-page__desc">
          前端交互不仅是改变 <code>left</code> 和 <code>top</code>。当屏幕上出现数以千计的节点时，如何保证鼠标拖动时画面依然维持在 60 FPS？本节我们将挑战极限，在一次 <code>pointermove</code> 事件中，实时计算 5000 个粒子的万有引力与碰撞物理反馈。
        </p>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">📖 [模块 1] 渲染优化三大铁律</h2>
        <div className="lesson-section__content">
          <p>要在一个主线程里每 16ms 跑完 5000 次复杂数学计算并渲染，你必须榨干 V8 引擎的每一滴性能：</p>
          <ul className="flip-list">
            <li><strong>抛弃对象创建</strong>：在 <code>requestAnimationFrame</code> 循环内，**绝对禁止**使用 <code>new</code> 关键字或创建 <code>{}</code> 临时对象！垃圾回收 (GC) 会导致瞬间的极度卡顿。重复利用已分配的内存。</li>
            <li><strong>降级绘制指令</strong>：画 5000 个带抗锯齿的圆 (<code>ctx.arc</code>) 必死无疑。我们要画微小粒子时，最高效的指令是 <code>ctx.fillRect(x, y, 2, 2)</code>！</li>
            <li><strong>禁用 Alpha 混合</strong>：初始化 Canvas 时使用 <code>{"getContext('2d', { alpha: false })"}</code>，告诉浏览器背景是不透明的，可以跳过昂贵的背景合成步骤。</li>
          </ul>
        </div>

        <DemoContainer title="5000 节点引力沙盒" description="尝试在画布内按住鼠标拖拽！左上角的 MetricsHud 将实时监控帧率。切换引力/排斥模式，感受在 60 FPS 满帧率下，物理引擎实时驱动 5000 个粒子运动的算力暴力美学。">
          <DemoPerformance />
        </DemoContainer>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">💻 高性能物理循环核心代码</h2>
        <CodePreview
          title="physics-loop.ts"
          language="typescript"
          code={`// 🚨 初始化 Canvas，关闭透明通道极大地提升渲染性能
const ctx = canvas.getContext('2d', { alpha: false });

function loop() {
  // 1. O(N) 遍历计算引力
  for (let i = 0; i < 5000; i++) {
    const p = particles[i];
    
    // 避免使用昂贵的 Math.hypot，直接使用距离平方
    const distSq = dx * dx + dy * dy;
    
    // 2. 动量积分
    p.vx *= 0.92; // 摩擦力
    p.x += p.vx;
    
    // 3. 最低成本的绘制 API
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, 2, 2);
  }
  
  requestAnimationFrame(loop);
}`}
        />
      </div>

      <div style={{ marginTop: 'var(--space-8)' }}>
        <button
          className="btn btn--success"
          onClick={() => dispatch({ type: 'COMPLETE_LESSON', lessonId: 'l4-performance' })}
        >
          ✅ 标记为已精通
        </button>
      </div>
    </div>
  );
}
