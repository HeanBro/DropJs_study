import React, { useRef, useState, useEffect } from 'react';
import * as THREE from 'three';
import DemoContainer from '../../components/DemoContainer/DemoContainer';
import CodePreview from '../../components/CodePreview/CodePreview';
import { useProgress } from '../../context/ProgressContext';
import EventLogger from '../../components/TeachingHelpers/EventLogger';
import { useEventLogger } from '../../components/TeachingHelpers/useEventLogger';
import MetricsHud from '../../components/TeachingHelpers/MetricsHud';
import './L5_3DDrag.css';

function Demo3DDrag() {
  const { logs, addLog, clearLogs } = useEventLogger(15);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [isReady, setIsReady] = useState(false);
  
  // Three.js instances
  const sceneRef = useRef<THREE.Scene>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);
  const rendererRef = useRef<THREE.WebGLRenderer>(null);
  
  const cubesRef = useRef<THREE.Mesh[]>([]);
  const planeRef = useRef<THREE.Plane>(new THREE.Plane());
  
  // Interaction state
  const raycaster = useRef(new THREE.Raycaster());
  const mouse = useRef(new THREE.Vector2());
  const dragState = useRef<{
    activeMesh: THREE.Mesh | null;
    offset: THREE.Vector3;
    intersection: THREE.Vector3;
  }>({
    activeMesh: null,
    offset: new THREE.Vector3(),
    intersection: new THREE.Vector3()
  });

  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;
    
    // 1. Setup Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0f172a');
    sceneRef.current = scene;

    // 2. Setup Camera
    const camera = new THREE.PerspectiveCamera(50, 500 / 300, 0.1, 1000);
    camera.position.set(0, 5, 10);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // 3. Setup Renderer
    const renderer = new THREE.WebGLRenderer({ canvas: canvasRef.current, antialias: true });
    renderer.setSize(500, 300);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    rendererRef.current = renderer;

    // 4. Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(10, 20, 10);
    scene.add(dirLight);

    // 5. Grid Helper
    const grid = new THREE.GridHelper(20, 20, 0x3b82f6, 0x1e293b);
    scene.add(grid);

    // 6. Create Cubes
    const geometry = new THREE.BoxGeometry(1.5, 1.5, 1.5);
    const colors = [0x3b82f6, 0x10b981, 0xf59e0b];
    
    cubesRef.current = [];
    for (let i = 0; i < 3; i++) {
      const material = new THREE.MeshStandardMaterial({ 
        color: colors[i],
        roughness: 0.2,
        metalness: 0.1
      });
      const cube = new THREE.Mesh(geometry, material);
      cube.position.set(i * 3 - 3, 0.75, Math.random() * 2 - 1);
      
      // Store custom user data for logging
      cube.userData = { id: `Cube-${i + 1}` };
      
      scene.add(cube);
      cubesRef.current.push(cube);
    }

    setIsReady(true);
    addLog('system', 'WebGL Scene Booted');

    // 7. Render Loop
    let rafId: number;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      
      // Slowly rotate idle cubes
      cubesRef.current.forEach(cube => {
        if (dragState.current.activeMesh !== cube) {
          cube.rotation.y += 0.01;
          cube.rotation.x += 0.005;
        }
      });
      
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      geometry.dispose();
      renderer.dispose();
    };
  }, [addLog]);

  const updateMouseCoords = (e: React.PointerEvent) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    // Convert to Normalized Device Coordinates (-1 to +1)
    mouse.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.current.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (!cameraRef.current || !sceneRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    
    updateMouseCoords(e);
    
    // Shoot Ray
    raycaster.current.setFromCamera(mouse.current, cameraRef.current);
    
    // Check intersection with cubes
    const intersects = raycaster.current.intersectObjects(cubesRef.current);
    
    if (intersects.length > 0) {
      const hit = intersects[0];
      const mesh = hit.object as THREE.Mesh;
      
      dragState.current.activeMesh = mesh;
      
      // Magic: Create an invisible mathematical Plane that passes through the object's center
      // and faces the camera.
      planeRef.current.setFromNormalAndCoplanarPoint(
        cameraRef.current.getWorldDirection(planeRef.current.normal),
        mesh.position
      );
      
      // Calculate offset between the exact ray hit point and the object's center
      if (raycaster.current.ray.intersectPlane(planeRef.current, dragState.current.intersection)) {
        dragState.current.offset.copy(dragState.current.intersection).sub(mesh.position);
      }

      // Visual feedback
      (mesh.material as THREE.MeshStandardMaterial).emissive.setHex(0x333333);
      
      addLog('pointer', 'Raycast Hit', { obj: mesh.userData.id });
    } else {
      addLog('system', 'Raycast Miss');
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const { activeMesh, offset, intersection } = dragState.current;
    if (!activeMesh || !cameraRef.current) return;
    
    updateMouseCoords(e);
    raycaster.current.setFromCamera(mouse.current, cameraRef.current);
    
    // Where does the ray intersect our invisible mathematical plane?
    if (raycaster.current.ray.intersectPlane(planeRef.current, intersection)) {
      // Move object to the intersection point, minus the initial offset
      activeMesh.position.copy(intersection.sub(offset));
      
      // Optional: lock Y axis to prevent floating
      activeMesh.position.y = 0.75; 
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    e.currentTarget.releasePointerCapture(e.pointerId);
    
    if (dragState.current.activeMesh) {
      (dragState.current.activeMesh.material as THREE.MeshStandardMaterial).emissive.setHex(0x000000);
      dragState.current.activeMesh = null;
      addLog('pointer', 'Released Obj');
    }
  };

  return (
    <div className="demo-layout">
      <div className="demo-canvas td-canvas">
        <MetricsHud isActive={isReady} />
        
        <canvas 
          ref={canvasRef}
          className="td-webgl"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        />
        
        <div className="td-hint">
          {isReady ? '使用射线抓取并移动 3D 方块' : 'Loading WebGL...'}
        </div>
      </div>
      <div className="demo-logger">
        <EventLogger logs={logs} onClear={clearLogs} height="350px" />
      </div>
    </div>
  );
}

export default function L5_3DDrag() {
  const { dispatch } = useProgress();

  return (
    <div className="lesson-page animate-fade-in masterclass-page">
      <div className="lesson-page__header">
        <span className="badge badge--level-5">🔴 专家与前沿</span>
        <h1 className="lesson-page__title">异次元骇客：Three.js 射线拾取</h1>
        <p className="lesson-page__desc">
          在 WebGL 的三维世界中，鼠标只是 2D 屏幕上的一个像素点，而物体存在于带有深度的 3D 空间。我们如何把 <code>e.clientX</code> 映射给一个立体方块？答案是：从摄像机的镜头里，朝着鼠标的位置“开一枪”，看看子弹命中了谁！这就是传说中的 <strong>Raycaster (光线投射)</strong>。
        </p>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">📖 [模块 1] NDC 与射线相交算法</h2>
        <div className="lesson-section__content">
          <ul className="flip-list">
            <li><strong>NDC 坐标归一化</strong>：WebGL 的世界中心是 <code>(0,0)</code>，左下角是 <code>-1</code>，右上角是 <code>+1</code>。我们必须用数学公式把 DOM 像素坐标转换成 NDC 坐标。</li>
            <li><strong>生成射线</strong>：<code>raycaster.setFromCamera(mouse, camera)</code> 会在 3D 空间中生成一条不可见的红外线。</li>
            <li><strong>隐形平面 (Plane)</strong>：拖拽中最难的一步！当鼠标移动时，射线在无限远的空间里飞驰，物体该停在深度的哪里？我们会临时创建一个“平行于镜头”的隐形数学平面，让射线打在这个平面上求交点，以此作为物体的新坐标。</li>
          </ul>
        </div>

        <DemoContainer title="WebGL 射线交互器" description="尝试在三维网格上抓取方块。注意，你不是在改变它的 left/top，你是在 3D 空间的世界坐标系中计算数学矩阵。">
          <Demo3DDrag />
        </DemoContainer>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">💻 隐形平面计算源码</h2>
        <CodePreview
          title="raycast-drag.ts"
          language="typescript"
          code={`// 1. 鼠标按下时：构建垂直于镜头的辅助平面
if (intersects.length > 0) {
  selectedObject = intersects[0].object;
  
  // 让辅助平面穿过被点击的物体，并且完全面向摄像机
  dragPlane.setFromNormalAndCoplanarPoint(
    camera.getWorldDirection(new THREE.Vector3()), 
    selectedObject.position
  );
}

// 2. 鼠标移动时：求射线与平面的交点
if (selectedObject) {
  // 从镜头向新的鼠标位置射出光线
  raycaster.setFromCamera(mouse, camera);
  
  const hitPoint = new THREE.Vector3();
  // 计算光线打在辅助平面上的精确坐标
  raycaster.ray.intersectPlane(dragPlane, hitPoint);
  
  // 更新物体的世界坐标
  selectedObject.position.copy(hitPoint);
}`}
        />
      </div>

      <div style={{ marginTop: 'var(--space-8)' }}>
        <button
          className="btn btn--success"
          onClick={() => dispatch({ type: 'COMPLETE_LESSON', lessonId: 'l5-3d-drag' })}
        >
          ✅ 标记为已精通
        </button>
      </div>
    </div>
  );
}
