import React, { useRef, useState, useEffect } from 'react';
import DemoContainer from '../../components/DemoContainer/DemoContainer';
import CodePreview from '../../components/CodePreview/CodePreview';
import { useProgress } from '../../context/ProgressContext';
import EventLogger from '../../components/TeachingHelpers/EventLogger';
import { useEventLogger } from '../../components/TeachingHelpers/useEventLogger';
import MetricsHud from '../../components/TeachingHelpers/MetricsHud';
import './L5_InfiniteCanvas.css';

// The mathematical Camera entity
class Camera {
  x: number = 0;
  y: number = 0;
  z: number = 1;

  screenToWorld(clientX: number, clientY: number) {
    return {
      x: (clientX - this.x) / this.z,
      y: (clientY - this.y) / this.z
    };
  }

  pan(dx: number, dy: number) {
    this.x += dx;
    this.y += dy;
  }

  zoomToPoint(scaleFactor: number, clientX: number, clientY: number) {
    const worldBefore = this.screenToWorld(clientX, clientY);
    
    // Clamp zoom
    const newZ = Math.max(0.1, Math.min(10, this.z * scaleFactor));
    this.z = newZ;
    
    this.x = clientX - worldBefore.x * this.z;
    this.y = clientY - worldBefore.y * this.z;
  }
}

function DemoInfiniteCanvas() {
  const { logs, addLog, clearLogs } = useEventLogger(15);
  
  const viewportRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const camera = useRef(new Camera());
  
  // React State solely to drive CSS transform re-renders
  const [, setRenderTick] = useState(0);

  // Use a passive wheel listener to avoid React's synthetic event pool lag
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();

      if (e.ctrlKey || e.metaKey) {
        // Pinch-to-zoom (trackpad) or Ctrl+Wheel (mouse)
        // e.deltaY is positive when zooming out
        const zoomSpeed = 0.01;
        const scaleFactor = Math.exp(-e.deltaY * zoomSpeed);
        
        const rect = el.getBoundingClientRect();
        camera.current.zoomToPoint(
          scaleFactor, 
          e.clientX - rect.left, 
          e.clientY - rect.top
        );
        addLog('system', 'Zoom', { scale: camera.current.z.toFixed(2) });
      } else {
        // Two finger Pan (trackpad) or Wheel Pan
        camera.current.pan(-e.deltaX, -e.deltaY);
      }
      
      setRenderTick(t => t + 1);
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [addLog]);

  const onPointerDown = (e: React.PointerEvent) => {
    // Middle mouse button or Spacebar + Left Click is usually used for panning
    // For this demo, left click anywhere on background pans the camera.
    if ((e.target as HTMLElement).className.includes('inf-object')) return;
    
    e.currentTarget.setPointerCapture(e.pointerId);
    isDragging.current = true;
    addLog('pointer', 'Start Camera Pan');
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!isDragging.current) return;
    camera.current.pan(e.movementX, e.movementY);
    setRenderTick(t => t + 1);
  };

  const onPointerUp = (e: React.PointerEvent) => {
    e.currentTarget.releasePointerCapture(e.pointerId);
    if (isDragging.current) {
      isDragging.current = false;
      addLog('pointer', 'End Camera Pan');
    }
  };

  const cam = camera.current;

  return (
    <div className="demo-layout">
      <div className="demo-canvas inf-canvas">
        <MetricsHud isActive={isDragging.current} />
        
        <div 
          className={`inf-viewport ${isDragging.current ? 'dragging' : ''}`}
          ref={viewportRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <div 
            className="inf-world"
            style={{
              transform: `matrix(${cam.z}, 0, 0, ${cam.z}, ${cam.x}, ${cam.y})`
            }}
          >
            {/* The infinite grid background pattern */}
            <div className="inf-grid" />
            
            {/* Some objects in the world */}
            <div className="inf-object" style={{ left: 100, top: 100, background: 'var(--accent-blue)' }}>
              Node A
            </div>
            <div className="inf-object" style={{ left: 400, top: 150, background: 'var(--accent-green)' }}>
              Node B
            </div>
            <div className="inf-object" style={{ left: 200, top: 400, background: 'var(--accent-purple)' }}>
              Node C
            </div>
          </div>
        </div>

        <div className="inf-hud glass">
          <div>X: {Math.round(cam.x)}</div>
          <div>Y: {Math.round(cam.y)}</div>
          <div>Zoom: {Math.round(cam.z * 100)}%</div>
        </div>
      </div>
      <div className="demo-logger">
        <EventLogger logs={logs} onClear={clearLogs} height="400px" />
      </div>
    </div>
  );
}

export default function L5_InfiniteCanvas() {
  const { dispatch } = useProgress();

  return (
    <div className="lesson-page animate-fade-in masterclass-page">
      <div className="lesson-page__header">
        <span className="badge badge--level-5">🔴 终极大师</span>
        <h1 className="lesson-page__title">造物主引擎：无极缩放画布</h1>
        <p className="lesson-page__desc">
          我们终于来到了前端拖拽的最高殿堂：像 Figma、Miro 一样的无限画布系统。这里不再只是“拖拽一个方块”，而是拖拽整个世界！本节我们将学习如何维护一个全局的 Camera (摄像机) 矩阵，并在 <code>wheel</code> 事件中实现极其复杂的“以鼠标为中心的指数缩放算法”。
        </p>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">📖 [模块 1] 视口与世界 (Viewport vs World)</h2>
        <div className="lesson-section__content">
          <ul className="flip-list">
            <li><strong>物理视口 (Viewport)</strong>：你的显示器屏幕，永远是固定的。它的坐标系统叫做 Screen (或 Client) 坐标。</li>
            <li><strong>逻辑世界 (World)</strong>：无限延展的三维空间。画布上的所有节点，保存的都是相对世界原点 <code>(0,0)</code> 的 World 坐标。</li>
            <li><strong>摄像机 (Camera)</strong>：作为连接两者的桥梁，Camera 只保存三个变量：平移 <code>(x, y)</code> 和 缩放 <code>(z)</code>。通过 <code>CSS matrix()</code> 可以用一行代码瞬间渲染整个世界的偏移。</li>
            <li><strong>以鼠标为中心的缩放</strong>：当用户转动滚轮时，不能简单地乘以放大系数。我们需要先用 Camera 将鼠标 Screen 坐标换算成当时的 World 坐标。在 <code>z</code> 变大后，重新调整 Camera 的 <code>(x, y)</code>，确保鼠标底下的那个 World 坐标点在屏幕上**保持原位**不动。</li>
          </ul>
        </div>

        <DemoContainer title="Figma 视口矩阵沙盒" description="尝试在背景空白处按住鼠标拖拽（平移世界）；尝试在触摸板上双指缩放，或在鼠标上按住 Ctrl+滚轮（缩放世界）。注意观察缩放时，画面是否完美地以你的光标为焦点进行放大！">
          <DemoInfiniteCanvas />
        </DemoContainer>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">💻 世界坐标系转换与焦点缩放源码</h2>
        <CodePreview
          title="camera-matrix.ts"
          language="typescript"
          code={`class Camera {
  x = 0; y = 0; z = 1;

  // 将屏幕坐标映射为真实的世界坐标
  screenToWorld(clientX, clientY) {
    return {
      x: (clientX - this.x) / this.z,
      y: (clientY - this.y) / this.z
    };
  }

  zoomToPoint(scaleFactor, mouseX, mouseY) {
    // 1. 记下缩放前，鼠标正下方指着世界地图上的哪个点
    const worldBefore = this.screenToWorld(mouseX, mouseY);
    
    // 2. 指数修改摄像机的缩放倍率
    this.z *= scaleFactor;
    
    // 3. 核心数学魔法：逆向补偿平移
    // 保证缩放后，刚才的 worldBefore 点，依然正好在 (mouseX, mouseY) 的屏幕位置上
    this.x = mouseX - worldBefore.x * this.z;
    this.y = mouseY - worldBefore.y * this.z;
  }
}`}
        />
      </div>

      <div style={{ marginTop: 'var(--space-8)' }}>
        <button
          className="btn btn--success"
          onClick={() => dispatch({ type: 'COMPLETE_LESSON', lessonId: 'l5-infinite-canvas' })}
        >
          ✅ 标记为已精通
        </button>
      </div>
    </div>
  );
}
