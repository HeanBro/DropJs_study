import React, { useState } from 'react';
import DemoContainer from '../../components/DemoContainer/DemoContainer';
import CodePreview from '../../components/CodePreview/CodePreview';
import { useProgress } from '../../context/ProgressContext';
import EventLogger from '../../components/TeachingHelpers/EventLogger';
import { useEventLogger } from '../../components/TeachingHelpers/useEventLogger';
import './L1_DataTransfer.css';

interface Task {
  id: string;
  title: string;
  points: number;
}

const INITIAL_TASKS: Record<string, Task[]> = {
  todo: [
    { id: 't1', title: 'Design Database', points: 5 },
    { id: 't2', title: 'Setup Vite', points: 2 }
  ],
  doing: [
    { id: 't3', title: 'Implement Auth', points: 8 }
  ],
  done: []
};

function DemoDataTransfer() {
  const { logs, addLog, clearLogs } = useEventLogger(15);
  const [columns, setColumns] = useState(INITIAL_TASKS);

  const onDragStart = (e: React.DragEvent<HTMLDivElement>, sourceCol: string, task: Task) => {
    // We stringify a complex JSON object!
    const payload = { sourceCol, task };
    e.dataTransfer.setData('application/json', JSON.stringify(payload));
    e.dataTransfer.effectAllowed = 'move';
    
    addLog('system', 'dragstart', { action: 'Serialize JSON', payload });
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>, targetCol: string) => {
    e.preventDefault();
    const rawData = e.dataTransfer.getData('application/json');
    if (!rawData) return;

    try {
      const { sourceCol, task } = JSON.parse(rawData) as { sourceCol: string, task: Task };
      addLog('lifecycle', 'drop', { action: 'Parse JSON', task: task.title, targetCol });

      if (sourceCol === targetCol) return;

      setColumns(prev => {
        const next = { ...prev };
        next[sourceCol] = next[sourceCol].filter(t => t.id !== task.id);
        next[targetCol] = [...next[targetCol], task];
        return next;
      });
    } catch (err) {
      console.error(err);
    }
  };

  const onDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  return (
    <div className="demo-layout">
      <div className="demo-canvas dt-canvas">
        {Object.entries(columns).map(([colId, tasks]) => (
          <div 
            key={colId} 
            className="dt-column"
            onDragOver={onDragOver}
            onDrop={(e) => onDrop(e, colId)}
          >
            <div className="dt-col-header">{colId.toUpperCase()}</div>
            <div className="dt-col-body">
              {tasks.map(task => (
                <div
                  key={task.id}
                  className="dt-task glass"
                  draggable
                  onDragStart={(e) => onDragStart(e, colId, task)}
                >
                  <span className="dt-task-title">{task.title}</span>
                  <span className="dt-task-pts">Pt: {task.points}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="demo-logger">
        <EventLogger logs={logs} onClear={clearLogs} height="350px" />
      </div>
    </div>
  );
}

export default function L1_DataTransfer() {
  const { dispatch } = useProgress();

  return (
    <div className="lesson-page animate-fade-in masterclass-page">
      <div className="lesson-page__header">
        <span className="badge badge--level-1">🟢 基础与架构</span>
        <h1 className="lesson-page__title">跨维传输：DataTransfer 序列化</h1>
        <p className="lesson-page__desc">
          在 HTML5 拖放中，一旦你开始拖拽，拖拽物就和浏览器变成了一个独立的“胶囊系统”。你无法通过 React 状态直接告诉目标区域“我拖的是什么”，你必须通过 <code>DataTransfer</code> 接口，将复杂的对象序列化为 JSON 字符串，像发射卫星一样发送出去！
        </p>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">📖 [模块 1] JSON 序列化与反序列化</h2>
        <div className="lesson-section__content">
          <p>
            <code>e.dataTransfer.setData()</code> 就像是一个只能装字符串的快递盒。
          </p>
          <ul className="flip-list">
            <li><strong>发送端 (dragstart)</strong>：使用 <code>JSON.stringify()</code> 将包含 <code>id</code>、源列表名等信息的对象打包，放入格式为 <code>'application/json'</code> 的快递盒。</li>
            <li><strong>接收端 (drop)</strong>：在目标区域，使用 <code>JSON.parse(e.dataTransfer.getData('application/json'))</code> 拆开快递，根据里面的源列表和目标列表修改 React 状态。</li>
          </ul>
        </div>

        <DemoContainer title="JSON 跨源 Kanban" description="尝试在三个泳道之间拖拽卡片。观察右侧日志仪，看看在 dragstart 和 drop 瞬间，JSON 载荷 (Payload) 是如何被序列化和解析的。">
          <DemoDataTransfer />
        </DemoContainer>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">💻 Kanban 载荷传输代码</h2>
        <CodePreview
          title="kanban-transfer.ts"
          language="typescript"
          code={`function onDragStart(e: React.DragEvent, sourceCol: string, task: Task) {
  // 1. 组装载荷
  const payload = { sourceCol, task };
  
  // 2. 序列化为 JSON 字符串
  const jsonString = JSON.stringify(payload);
  
  // 3. 塞入 DataTransfer
  e.dataTransfer.setData('application/json', jsonString);
}

function onDrop(e: React.DragEvent, targetCol: string) {
  e.preventDefault();
  
  // 4. 从 DataTransfer 提取字符串
  const jsonString = e.dataTransfer.getData('application/json');
  
  // 5. 反序列化
  const { sourceCol, task } = JSON.parse(jsonString);
  
  // 6. 执行 React 状态更新
  moveTask(sourceCol, targetCol, task.id);
}`}
        />
      </div>

      <div style={{ marginTop: 'var(--space-8)' }}>
        <button
          className="btn btn--success"
          onClick={() => dispatch({ type: 'COMPLETE_LESSON', lessonId: 'l1-data-transfer' })}
        >
          ✅ 标记为已精通
        </button>
      </div>
    </div>
  );
}
