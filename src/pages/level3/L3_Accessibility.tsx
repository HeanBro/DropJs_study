import React, { useState } from 'react';
import DemoContainer from '../../components/DemoContainer/DemoContainer';
import CodePreview from '../../components/CodePreview/CodePreview';
import { useProgress } from '../../context/ProgressContext';
import EventLogger from '../../components/TeachingHelpers/EventLogger';
import { useEventLogger } from '../../components/TeachingHelpers/useEventLogger';
import './L3_Accessibility.css';

const INITIAL_LIST = ['Item 1: React', 'Item 2: Vue', 'Item 3: Angular', 'Item 4: Svelte'];

function DemoA11y() {
  const { logs, addLog, clearLogs } = useEventLogger(15);
  const [items, setItems] = useState(INITIAL_LIST);
  const [grabbedIdx, setGrabbedIdx] = useState<number | null>(null);
  const [announcement, setAnnouncement] = useState('');

  const announce = (msg: string) => {
    setAnnouncement(msg);
    addLog('system', 'aria-live', { msg });
  };

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    // Start or Drop
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (grabbedIdx === idx) {
        // Drop
        setGrabbedIdx(null);
        announce(`Dropped ${items[idx]} at position ${idx + 1}`);
      } else {
        // Grab
        setGrabbedIdx(idx);
        announce(`Grabbed ${items[idx]}. Use up and down arrows to move.`);
      }
      return;
    }

    // Cancel
    if (e.key === 'Escape' && grabbedIdx !== null) {
      e.preventDefault();
      setGrabbedIdx(null);
      announce('Drag cancelled');
      return;
    }

    // Move Up/Down
    if (grabbedIdx === idx && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      const dir = e.key === 'ArrowUp' ? -1 : 1;
      const targetIdx = idx + dir;

      if (targetIdx >= 0 && targetIdx < items.length) {
        setItems(prev => {
          const copy = [...prev];
          const [moved] = copy.splice(idx, 1);
          copy.splice(targetIdx, 0, moved);
          return copy;
        });
        setGrabbedIdx(targetIdx);
        announce(`Moved ${items[idx]} to position ${targetIdx + 1}`);
        
        // Wait for render then re-focus the moved item manually to keep tab flow
        setTimeout(() => {
          const el = document.getElementById(`a11y-item-${targetIdx}`);
          el?.focus();
        }, 0);
      } else {
        announce(`Cannot move ${dir === -1 ? 'up' : 'down'} further`);
      }
    }
  };

  return (
    <div className="demo-layout">
      {/* Invisible Screen Reader Announcer */}
      <div 
        aria-live="assertive" 
        aria-atomic="true" 
        className="sr-only"
      >
        {announcement}
      </div>

      <div className="demo-canvas a11y-canvas">
        <div className="a11y-hint">
          Click an item then use your keyboard: <br/>
          <kbd>Space</kbd> Grab/Drop &nbsp; 
          <kbd>↑</kbd><kbd>↓</kbd> Move &nbsp; 
          <kbd>Esc</kbd> Cancel
        </div>

        <ul 
          className="a11y-list" 
          role="listbox" 
          aria-label="Sortable Tech List"
        >
          {items.map((item, idx) => {
            const isGrabbed = grabbedIdx === idx;
            return (
              <li
                key={item}
                id={`a11y-item-${idx}`}
                className={`a11y-item ${isGrabbed ? 'grabbed' : ''}`}
                tabIndex={0}
                role="option"
                aria-selected={isGrabbed}
                aria-roledescription="sortable item"
                onKeyDown={(e) => handleKeyDown(e, idx)}
                onFocus={() => addLog('mouse', 'focus', { item })}
              >
                {item}
                {isGrabbed && <span className="a11y-grab-badge">Grabbed</span>}
              </li>
            );
          })}
        </ul>
      </div>
      <div className="demo-logger">
        <EventLogger logs={logs} onClear={clearLogs} height="350px" />
      </div>
    </div>
  );
}

export default function L3_Accessibility() {
  const { dispatch } = useProgress();

  return (
    <div className="lesson-page animate-fade-in masterclass-page">
      <div className="lesson-page__header">
        <span className="badge badge--level-3">🟣 大师与架构</span>
        <h1 className="lesson-page__title">无障碍基石：键盘与屏幕阅读器</h1>
        <p className="lesson-page__desc">
          真正的世界级产品不仅要鼠标好用，还要考虑视障用户和不方便使用鼠标的键盘操作者。拖拽 (Drag & Drop) 天生是一个极其依赖视觉和指针系统的交互。本节我们将通过 W3C 的 <code>aria-live</code> 技术，为瞎子 (Blind Users) 打造一套用耳朵听的“语音拖拽”系统。
        </p>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">📖 [模块 1] 视障拖拽工作流</h2>
        <div className="lesson-section__content">
          <p>
            当用户看不见屏幕时，我们必须把“三维空间交互”降维成“一维语音播报”。
          </p>
          <ul className="flip-list">
            <li><strong>聚焦 (Focus)</strong>：列表项必须加上 <code>tabIndex=0</code>，让用户能按 Tab 键切过去。</li>
            <li><strong>抓取 (Space/Enter)</strong>：按下空格键进入“抓取状态”。此时通过 <code>aria-live</code> 朗读：“已抓取，使用上下方向键移动”。</li>
            <li><strong>移动 (ArrowUp/Down)</strong>：改变数组顺序，并立刻朗读：“已移动到第 3 位”。</li>
            <li><strong>放置/取消 (Enter/Escape)</strong>：退出抓取状态，朗读：“已放下”。</li>
          </ul>
        </div>

        <DemoContainer title="键盘语音沙盒" description="抛弃你的鼠标！点击第一个列表项后，完全使用你的键盘：Tab, 空格, 上下方向键。观察右侧终端，看看我们的 aria-live 播报器是如何充当导盲犬的。">
          <DemoA11y />
        </DemoContainer>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">💻 aria-live 播报器核心代码</h2>
        <CodePreview
          title="a11y-announcer.tsx"
          language="typescript"
          code={`// 1. 在页面某处放一个专门给屏幕阅读器读的幽灵节点
<div aria-live="assertive" className="sr-only">
  {announcement}
</div>

// 2. 键盘状态机
function onKeyDown(e: React.KeyboardEvent) {
  if (e.key === ' ') {
    isGrabbed = !isGrabbed;
    setAnnouncement(isGrabbed ? '已抓取' : '已放下');
  }
  
  if (isGrabbed && e.key === 'ArrowDown') {
    swap(index, index + 1);
    setAnnouncement(\`已移动到位置 \${index + 2}\`);
  }
}`}
        />
      </div>

      <div style={{ marginTop: 'var(--space-8)' }}>
        <button
          className="btn btn--success"
          onClick={() => dispatch({ type: 'COMPLETE_LESSON', lessonId: 'l3-accessibility' })}
        >
          ✅ 标记为已精通
        </button>
      </div>
    </div>
  );
}
