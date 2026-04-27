import React, { useRef, useEffect, useState } from 'react';
import DemoContainer from '../../components/DemoContainer/DemoContainer';
import CodePreview from '../../components/CodePreview/CodePreview';
import { useProgress } from '../../context/ProgressContext';
import EventLogger from '../../components/TeachingHelpers/EventLogger';
import { useEventLogger } from '../../components/TeachingHelpers/useEventLogger';
import MetricsHud from '../../components/TeachingHelpers/MetricsHud';
import './L4_Canvas.css';

interface ComplexShape {
  id: string;
  type: 'circle' | 'triangle' | 'pentagon';
  x: number;
  y: number;
  color: string;
  scale: number;
  rotation: number;
}

const INITIAL_SHAPES: ComplexShape[] = [
  { id: 's1', type: 'circle', x: 100, y: 150, color: '#3b82f6', scale: 40, rotation: 0 },
  { id: 's2', type: 'triangle', x: 250, y: 150, color: '#10b981', scale: 50, rotation: 0 },
  { id: 's3', type: 'pentagon', x: 400, y: 150, color: '#f59e0b', scale: 45, rotation: 0 },
];

function DemoCanvas() {
  const { logs, addLog, clearLogs } = useEventLogger(15);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [shapes] = useState<ComplexShape[]>(INITIAL_SHAPES);
  const [isDragging, setIsDragging] = useState(false);
  
  // Need a ref for shapes since rAF loop uses them
  const shapesRef = useRef(shapes);
  
  const dragState = useRef<{
    activeId: string | null;
    offsetX: number;
    offsetY: number;
  }>({ activeId: null, offsetX: 0, offsetY: 0 });

  // Draw Path helper
  const tracePath = (ctx: CanvasRenderingContext2D, shape: ComplexShape) => {
    ctx.beginPath();
    if (shape.type === 'circle') {
      ctx.arc(0, 0, shape.scale, 0, Math.PI * 2);
    } else if (shape.type === 'triangle') {
      ctx.moveTo(0, -shape.scale);
      ctx.lineTo(shape.scale, shape.scale);
      ctx.lineTo(-shape.scale, shape.scale);
    } else if (shape.type === 'pentagon') {
      for (let i = 0; i < 5; i++) {
        const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
        const px = Math.cos(angle) * shape.scale;
        const py = Math.sin(angle) * shape.scale;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
    }
    ctx.closePath();
  };

  // Main Render Loop
  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // We use a high DPI canvas hack (assume 2x)
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw all shapes
    shapesRef.current.forEach((shape) => {
      ctx.save();
      ctx.translate(shape.x, shape.y);
      ctx.rotate(shape.rotation);
      
      tracePath(ctx, shape);
      
      ctx.fillStyle = shape.color;
      
      // Highlight if dragging
      if (dragState.current.activeId === shape.id) {
        ctx.shadowColor = shape.color;
        ctx.shadowBlur = 20;
        ctx.globalAlpha = 0.9;
      } else {
        ctx.globalAlpha = 0.7;
      }
      
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.stroke();
      
      ctx.restore();
    });
  };

  useEffect(() => {
    let rafId: number;
    const loop = () => {
      draw();
      rafId = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Hit Test Engine using isPointInPath
  const getHitShape = (mouseX: number, mouseY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Traverse in reverse (top-most z-index first)
    for (let i = shapesRef.current.length - 1; i >= 0; i--) {
      const shape = shapesRef.current[i];
      
      // Re-create the path mathematically in the context
      ctx.save();
      ctx.translate(shape.x, shape.y);
      ctx.rotate(shape.rotation);
      tracePath(ctx, shape);
      ctx.restore();

      // Magic Check
      if (ctx.isPointInPath(mouseX, mouseY)) {
        return shape;
      }
    }
    return null;
  };

  const onPointerDown = (e: React.PointerEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    // Scale coords to canvas logical size
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;

    const hit = getHitShape(mx, my);
    
    if (hit) {
      e.currentTarget.setPointerCapture(e.pointerId);
      setIsDragging(true);
      dragState.current = {
        activeId: hit.id,
        offsetX: mx - hit.x,
        offsetY: my - hit.y
      };
      
      // Move to top (z-index)
      const idx = shapesRef.current.findIndex(s => s.id === hit.id);
      if (idx !== -1) {
        const [removed] = shapesRef.current.splice(idx, 1);
        shapesRef.current.push(removed);
      }
      
      addLog('pointer', 'HitTest: SUCCESS', { shape: hit.type });
    } else {
      addLog('system', 'HitTest: MISS', { mx: Math.round(mx), my: Math.round(my) });
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;

    const hitId = dragState.current.activeId;
    const target = shapesRef.current.find(s => s.id === hitId);
    
    if (target) {
      target.x = mx - dragState.current.offsetX;
      target.y = my - dragState.current.offsetY;
      
      // Add some spin for fun
      target.rotation += 0.05;
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    e.currentTarget.releasePointerCapture(e.pointerId);
    setIsDragging(false);
    dragState.current.activeId = null;
  };

  return (
    <div className="demo-layout">
      <div className="demo-canvas cvs-canvas">
        <MetricsHud isActive={true} />
        <canvas 
          ref={canvasRef}
          width={500}
          height={300}
          className="webgl-canvas"
          style={{ cursor: isDragging ? 'grabbing' : 'crosshair' }}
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

export default function L4_Canvas() {
  const { dispatch } = useProgress();

  return (
    <div className="lesson-page animate-fade-in masterclass-page">
      <div className="lesson-page__header">
        <span className="badge badge--level-4">🟠 专家与底层</span>
        <h1 className="lesson-page__title">异次元引擎：Canvas 精确拾取</h1>
        <p className="lesson-page__desc">
          DOM 树在节点达到几千个时就会面临性能瓶颈。真正的复杂画板 (如 Figma, Miro) 都是基于 Canvas 或 WebGL 渲染的。但在 Canvas 中没有 <code>div</code>，一切只是像素！本节我们将深入学习如何在一张位图中，利用 <code>ctx.isPointInPath()</code> 算法实现完美的多边形精确拖拽。
        </p>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">📖 [模块 1] 像素级拾取 (Hit Testing)</h2>
        <div className="lesson-section__content">
          <p>
            由于 Canvas 里没有 DOM 节点，你无法再使用 <code>element.addEventListener</code>。你只能在整个 <code>&lt;canvas&gt;</code> 标签上监听坐标，然后用数学方法计算你到底点中了谁。
          </p>
          <ul className="flip-list">
            <li><strong>AABB 碰撞</strong>：最简单的做法是把图形当成矩形算 <code>x, y, w, h</code>，但这在面对三角形、五角星或旋转图形时会显得极其业余（点空白处也能拖拽）。</li>
            <li><strong>幽灵路径法则</strong>：利用 <code>ctx.isPointInPath(x, y)</code>。当鼠标点击时，我们在内存中把所有图形的路径 (Path) 按顺序重绘一遍（不真正上色渲染），然后让浏览器底层的 C++ 引擎帮你计算这个点是否落在当前的几何轮廓内！</li>
          </ul>
        </div>

        <DemoContainer title="Canvas 多边形物理引擎" description="尝试点击图形的边缘，或者三角形以外的空白区域，观察右侧日志仪是否显示 MISS。只有当你精准点击到非透明的几何区域时，才能成功抓取图形，并且被抓取的图形会自动置顶 (z-index 提升)。">
          <DemoCanvas />
        </DemoContainer>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">💻 工业级 isPointInPath 代码</h2>
        <CodePreview
          title="hit-testing.ts"
          language="typescript"
          code={`function getHitShape(mouseX: number, mouseY: number) {
  // 必须逆序遍历！因为后画的图形在最上面 (z-index 最高)
  for (let i = shapes.length - 1; i >= 0; i--) {
    const shape = shapes[i];
    
    // 1. 在内存中还原路径的变换矩阵
    ctx.save();
    ctx.translate(shape.x, shape.y);
    ctx.rotate(shape.rotation);
    
    // 2. 勾勒路径 (不调用 fill/stroke)
    tracePath(ctx, shape);
    ctx.restore();

    // 3. 核心 API：让浏览器计算点是否在路径内
    if (ctx.isPointInPath(mouseX, mouseY)) {
      return shape;
    }
  }
  return null; // 点到了背景
}`}
        />
      </div>

      <div style={{ marginTop: 'var(--space-8)' }}>
        <button
          className="btn btn--success"
          onClick={() => dispatch({ type: 'COMPLETE_LESSON', lessonId: 'l4-canvas' })}
        >
          ✅ 标记为已精通
        </button>
      </div>
    </div>
  );
}
