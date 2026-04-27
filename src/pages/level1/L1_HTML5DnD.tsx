import React, { useState, useRef } from 'react';
import DemoContainer from '../../components/DemoContainer/DemoContainer';
import CodePreview from '../../components/CodePreview/CodePreview';
import { useProgress } from '../../context/ProgressContext';
import EventLogger from '../../components/TeachingHelpers/EventLogger';
import { useEventLogger } from '../../components/TeachingHelpers/useEventLogger';
import './L1_HTML5DnD.css';

function DemoHTML5DnD() {
  const { logs, addLog, clearLogs } = useEventLogger(15);
  const [items, setItems] = useState(['A_Apple', 'B_Banana', 'C_Cherry', 'D_Date']);
  
  const dragItemIdx = useRef<number | null>(null);
  const dragOverIdx = useRef<number | null>(null);

  const onDragStart = (e: React.DragEvent<HTMLDivElement>, idx: number) => {
    dragItemIdx.current = idx;
    
    // Set data for the drag payload
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', items[idx]);
    
    addLog('system', 'dragstart', { item: items[idx], effect: 'move' });
  };

  const onDragEnter = (e: React.DragEvent<HTMLDivElement>, idx: number) => {
    dragOverIdx.current = idx;
    // We only log 1/10th to avoid spam, but dragenter is relatively infrequent
    addLog('mouse', 'dragenter', { targetIdx: idx });
  };

  const onDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    // CRITICAL: Without preventDefault, the 'drop' event will NEVER fire!
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    
    if (Math.random() < 0.05) {
      addLog('mouse', 'dragover', { status: 'prevented' });
    }
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>, dropIdx: number) => {
    e.preventDefault(); // Good practice
    addLog('lifecycle', 'drop', { dropIdx });
    
    if (dragItemIdx.current === null || dragOverIdx.current === null) return;
    
    // Swap logic
    const copy = [...items];
    const [removed] = copy.splice(dragItemIdx.current, 1);
    copy.splice(dragOverIdx.current, 0, removed);
    setItems(copy);
    
    dragItemIdx.current = null;
    dragOverIdx.current = null;
  };

  const onDragEnd = () => {
    addLog('system', 'dragend', { status: 'cleanup' });
    dragItemIdx.current = null;
    dragOverIdx.current = null;
  };

  return (
    <div className="demo-layout">
      <div className="demo-canvas html5-canvas">
        <div className="dnd-board">
          {items.map((item, idx) => (
            <div 
              key={item} 
              className="dnd-card glass"
              draggable="true"
              onDragStart={(e) => onDragStart(e, idx)}
              onDragEnter={(e) => onDragEnter(e, idx)}
              onDragOver={onDragOver}
              onDrop={(e) => onDrop(e, idx)}
              onDragEnd={onDragEnd}
            >
              <span className="drag-handle">☰</span>
              <span className="drag-text">{item}</span>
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

export default function L1_HTML5DnD() {
  const { dispatch } = useProgress();

  return (
    <div className="lesson-page animate-fade-in masterclass-page">
      <div className="lesson-page__header">
        <span className="badge badge--level-1">🟢 基础与陷阱</span>
        <h1 className="lesson-page__title">原生 API：HTML5 Drag & Drop</h1>
        <p className="lesson-page__desc">
          在十多年前，HTML5 推出了一套原生的拖放 API，只需给元素加上 <code>draggable="true"</code> 就能拖拽。但这套 API 在现代复杂应用中饱受诟病。本节我们不仅学习它，还要深入剖析它为什么被大厂逐渐抛弃。
        </p>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">📖 [模块 1] HTML5 拖放的生命周期</h2>
        <div className="lesson-section__content">
          <p>HTML5 拖放事件是一个严格的流水线，缺少任何一环都会导致失败：</p>
          <ul className="flip-list">
            <li><strong><code>dragstart</code></strong>：拖拽的起点。必须在这里通过 <code>e.dataTransfer.setData()</code> 塞入数据。</li>
            <li><strong><code>dragenter</code> / <code>dragover</code></strong>：当拖拽物悬停在目标上方时触发。<span style={{ color: 'var(--accent-red)' }}>致命陷阱：</span>默认情况下浏览器不允许在任何元素上 Drop。你**必须**在 <code>dragover</code> 中调用 <code>e.preventDefault()</code>，否则后面的 <code>drop</code> 事件永远不会触发！</li>
            <li><strong><code>drop</code></strong>：在这里获取 <code>e.dataTransfer.getData()</code> 并更新你的 React 状态。</li>
            <li><strong><code>dragend</code></strong>：无论拖放成功还是取消，最终都会触发，用于清理状态。</li>
          </ul>
        </div>

        <DemoContainer title="HTML5 原生拖拽实验室" description="抓取左侧的 ☰ 图标拖拽行。注意观察：1. 原生 API 会自动生成一个半透明的“幽灵图”跟随鼠标；2. 观察日志终端中，必须触发了 preventDefault 才能接收到 drop 事件。">
          <DemoHTML5DnD />
        </DemoContainer>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">⚠️ 为什么现代应用抛弃原生 API？</h2>
        <div className="lesson-section__content">
          <p>像 Trello、Jira 这种顶级画布，底层几乎全是自己基于 Mouse/Pointer 写的，而不是用 HTML5 API，原因有三：</p>
          <ol>
            <li><strong>无法修改的“幽灵图”</strong>：拖拽时生成的半透明残影，样式几乎无法自定义，丑陋且不受控。</li>
            <li><strong>移动端兼容性极差</strong>：原生的 <code>draggable</code> 在 iOS Safari 和 Android 浏览器上支持极其糟糕，几乎不可用。</li>
            <li><strong>生命周期死板</strong>：只能通过 <code>DataTransfer</code> 传递字符串序列化数据，无法传递复杂的 React 对象引用。</li>
          </ol>
        </div>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">💻 原生拖放的最小必要代码</h2>
        <CodePreview
          title="html5-dnd.ts"
          language="typescript"
          code={`<div 
  draggable="true" 
  onDragStart={(e) => e.dataTransfer.setData('text/plain', 'ID_123')}
>
  Drag Source
</div>

<div
  onDragOver={(e) => {
    // 🚨 必须阻止默认行为，否则元素被视为"不可放置"
    e.preventDefault(); 
  }}
  onDrop={(e) => {
    const id = e.dataTransfer.getData('text/plain');
    console.log('Dropped:', id);
  }}
>
  Drop Target
</div>`}
        />
      </div>

      <div style={{ marginTop: 'var(--space-8)' }}>
        <button
          className="btn btn--success"
          onClick={() => dispatch({ type: 'COMPLETE_LESSON', lessonId: 'l1-html5-dnd' })}
        >
          ✅ 标记为已精通
        </button>
      </div>
    </div>
  );
}
