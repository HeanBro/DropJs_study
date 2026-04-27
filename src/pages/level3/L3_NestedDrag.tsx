import React, { useState } from 'react';
import DemoContainer from '../../components/DemoContainer/DemoContainer';
import CodePreview from '../../components/CodePreview/CodePreview';
import { useProgress } from '../../context/ProgressContext';
import EventLogger from '../../components/TeachingHelpers/EventLogger';
import { useEventLogger } from '../../components/TeachingHelpers/useEventLogger';
import './L3_NestedDrag.css';

function DemoNestedDrag() {
  const { logs, addLog, clearLogs } = useEventLogger(20);
  const [useStopPropagation, setUseStopPropagation] = useState(false);

  const handlePointerDown = (e: React.PointerEvent, level: string) => {
    if (useStopPropagation) {
      e.stopPropagation();
      addLog('system', '[STOPPED] pointerdown', { level });
    } else {
      addLog('pointer', 'pointerdown', { level });
    }
  };

  const handleDragStart = (e: React.DragEvent, level: string) => {
    if (useStopPropagation) {
      e.stopPropagation();
      addLog('system', '[STOPPED] dragstart', { level });
    } else {
      addLog('lifecycle', 'dragstart', { level });
    }
    // Need this for HTML5 DnD to work
    e.dataTransfer.setData('text/plain', level);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDrop = (e: React.DragEvent, level: string) => {
    e.preventDefault();
    if (useStopPropagation) {
      e.stopPropagation();
      addLog('system', '[STOPPED] drop', { level });
    } else {
      addLog('lifecycle', 'drop', { level });
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <div className="demo-layout">
      <div className="demo-canvas nested-canvas">
        <div className="nested-toolbar glass">
          <label className="nested-toggle">
            <input 
              type="checkbox" 
              checked={useStopPropagation}
              onChange={(e) => setUseStopPropagation(e.target.checked)}
            />
            启用 e.stopPropagation()
          </label>
        </div>

        <div 
          className="nested-box nested-parent"
          draggable
          onPointerDown={(e) => handlePointerDown(e, '1. Parent')}
          onDragStart={(e) => handleDragStart(e, '1. Parent')}
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, '1. Parent')}
        >
          <div className="nested-label">1. Parent</div>
          <div 
            className="nested-box nested-child"
            draggable
            onPointerDown={(e) => handlePointerDown(e, '2. Child')}
            onDragStart={(e) => handleDragStart(e, '2. Child')}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, '2. Child')}
          >
            <div className="nested-label">2. Child</div>
            <div 
              className="nested-box nested-grandchild"
              draggable
              onPointerDown={(e) => handlePointerDown(e, '3. Grandchild')}
              onDragStart={(e) => handleDragStart(e, '3. Grandchild')}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, '3. Grandchild')}
            >
              <div className="nested-label">3. Grandchild</div>
              <p style={{ marginTop: '1rem', fontSize: '12px', textAlign: 'center', color: 'rgba(255,255,255,0.7)' }}>
                抓住我拖拽
              </p>
            </div>
          </div>
        </div>

      </div>
      <div className="demo-logger">
        <EventLogger logs={logs} onClear={clearLogs} height="400px" />
      </div>
    </div>
  );
}

export default function L3_NestedDrag() {
  const { dispatch } = useProgress();

  return (
    <div className="lesson-page animate-fade-in masterclass-page">
      <div className="lesson-page__header">
        <span className="badge badge--level-3">🟣 大师与架构</span>
        <h1 className="lesson-page__title">事件冒泡：多层嵌套劫持</h1>
        <p className="lesson-page__desc">
          在构建复杂的拖拽系统（如文件树、看板任务卡、嵌套组）时，你一定会遇到“拖拽劫持”的恐怖现象：你只想拖动里面的子元素，但外层的父元素却跟着一起动了！或者你把卡片放在子容器里，父容器却抢先触发了 Drop 事件。本节我们将破解事件冒泡 (Event Bubbling) 的幽灵。
        </p>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">📖 [模块 1] 冒泡幽灵与事件捕获</h2>
        <div className="lesson-section__content">
          <p>
            在 DOM 中，当你点击或拖拽最里层的元素时，这个事件会像水泡一样，一层一层向上传递，直到 <code>document</code>。这叫做<strong>事件冒泡</strong>。
          </p>
          <ul className="flip-list">
            <li><strong>未阻止冒泡的灾难</strong>：如果你拖拽 <code>Grandchild</code>，那么 <code>Child</code> 和 <code>Parent</code> 的 <code>onDragStart</code> 也会被依次触发。浏览器会彻底懵掉，不知道你到底想拖谁！</li>
            <li><strong>解药 <code>e.stopPropagation()</code></strong>：在任何你想作为“独立可拖拽实体”的元素上，调用这个方法。它可以像针一样戳破气泡，让事件不再向上传递。</li>
          </ul>
        </div>

        <DemoContainer title="嵌套劫持防御沙盒" description="1. 在未勾选时，抓取最中心的黄色方块(Grandchild)拖拽，看右侧终端里发生了怎样恐怖的事件爆发；2. 勾选开关启用阻止冒泡后，再试一次。">
          <DemoNestedDrag />
        </DemoContainer>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">💻 嵌套架构防劫持代码</h2>
        <CodePreview
          title="nested-drag-node.tsx"
          language="typescript"
          code={`function NestedNode({ item, children }) {
  const onPointerDown = (e: React.PointerEvent) => {
    // 🚨 核心拦截：阻止鼠标事件传递给父级 TreeNode
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    // 🚨 核心拦截：防止把卡片 drop 到子文件夹时，父文件夹也触发 drop
    e.stopPropagation();
    
    // 处理掉落逻辑...
  };

  return (
    <div onPointerDown={onPointerDown} onDrop={onDrop}>
      {item.name}
      {children.map(child => <NestedNode item={child} />)}
    </div>
  );
}`}
        />
      </div>

      <div style={{ marginTop: 'var(--space-8)' }}>
        <button
          className="btn btn--success"
          onClick={() => dispatch({ type: 'COMPLETE_LESSON', lessonId: 'l3-nested-drag' })}
        >
          ✅ 标记为已精通
        </button>
      </div>
    </div>
  );
}
