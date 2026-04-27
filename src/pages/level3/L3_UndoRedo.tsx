import React, { useState, useRef } from 'react';
import DemoContainer from '../../components/DemoContainer/DemoContainer';
import CodePreview from '../../components/CodePreview/CodePreview';
import { useProgress } from '../../context/ProgressContext';
import EventLogger from '../../components/TeachingHelpers/EventLogger';
import { useEventLogger } from '../../components/TeachingHelpers/useEventLogger';
import './L3_UndoRedo.css';

interface Command {
  execute: () => void;
  undo: () => void;
  label: string;
}

function DemoUndoRedo() {
  const { logs, addLog, clearLogs } = useEventLogger(15);
  
  // Data State
  const [items, setItems] = useState(['A', 'B', 'C', 'D']);
  
  // History State
  const [history, setHistory] = useState<Command[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1); // -1 means empty history stack

  // Dragging State
  const [draggingIdx, setDraggingIdx] = useState<number | null>(null);

  const swap = (arr: string[], i: number, j: number) => {
    const copy = [...arr];
    [copy[i], copy[j]] = [copy[j], copy[i]];
    return copy;
  };

  // Command Execution Engine
  const dispatchCommand = (cmd: Command) => {
    // If we are executing a new command, discard future Redo history
    const newHistory = history.slice(0, historyIdx + 1);
    newHistory.push(cmd);
    setHistory(newHistory);
    setHistoryIdx(newHistory.length - 1);
    
    cmd.execute();
    addLog('system', 'CMD_Execute', { cmd: cmd.label });
  };

  const onUndo = () => {
    if (historyIdx >= 0) {
      const cmd = history[historyIdx];
      cmd.undo();
      setHistoryIdx(historyIdx - 1);
      addLog('lifecycle', 'CMD_Undo', { cmd: cmd.label });
    }
  };

  const onRedo = () => {
    if (historyIdx < history.length - 1) {
      const cmd = history[historyIdx + 1];
      cmd.execute();
      setHistoryIdx(historyIdx + 1);
      addLog('lifecycle', 'CMD_Redo', { cmd: cmd.label });
    }
  };

  const onDragStart = (e: React.DragEvent, idx: number) => {
    setDraggingIdx(idx);
    e.dataTransfer.effectAllowed = 'move';
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const onDrop = (e: React.DragEvent, targetIdx: number) => {
    e.preventDefault();
    if (draggingIdx === null || draggingIdx === targetIdx) {
      setDraggingIdx(null);
      return;
    }

    const sourceIdx = draggingIdx;
    
    // Create Command Object
    const command: Command = {
      label: `Swap [${items[sourceIdx]}] and [${items[targetIdx]}]`,
      execute: () => setItems(prev => swap(prev, sourceIdx, targetIdx)),
      undo: () => setItems(prev => swap(prev, targetIdx, sourceIdx)) // Reverse swap
    };

    dispatchCommand(command);
    setDraggingIdx(null);
  };

  return (
    <div className="demo-layout">
      <div className="demo-canvas undo-canvas" style={{ flexDirection: 'column' }}>
        
        {/* Toolbar */}
        <div className="undo-toolbar glass">
          <button className="btn btn--secondary btn--sm" onClick={onUndo} disabled={historyIdx < 0}>
            ↩ 撤销 (Undo)
          </button>
          <button className="btn btn--secondary btn--sm" onClick={onRedo} disabled={historyIdx >= history.length - 1}>
            ↪ 重做 (Redo)
          </button>
          <span className="undo-status">
            Stack: {historyIdx + 1} / {history.length}
          </span>
        </div>

        {/* Board */}
        <div className="undo-board">
          {items.map((item, idx) => (
            <div 
              key={item} 
              className={`undo-item ${draggingIdx === idx ? 'dragging' : ''}`}
              draggable
              onDragStart={(e) => onDragStart(e, idx)}
              onDragOver={onDragOver}
              onDrop={(e) => onDrop(e, idx)}
            >
              {item}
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

export default function L3_UndoRedo() {
  const { dispatch } = useProgress();
  return (
    <div className="lesson-page animate-fade-in masterclass-page">
      <div className="lesson-page__header">
        <span className="badge badge--level-3">🟣 大师与架构</span>
        <h1 className="lesson-page__title">时光倒流：命令模式与数据结构</h1>
        <p className="lesson-page__desc">
          在 Figma 或 Miro 这样的复杂画布应用中，每一次拖拽都必须支持 <code>Ctrl+Z</code> 撤销。这里我们将废除简单的数据覆盖，使用 <strong>Command Pattern (命令模式)</strong> 建立一颗状态时间树。
        </p>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">📖 [模块 1] 为什么需要命令模式？</h2>
        <div className="lesson-section__content">
          <p>
            如果你只记录最终的 <code>State Array</code>，那么每次拖拽都会保存整个页面的完整数据拷贝，当画布里有 10 万个节点时，你的内存会瞬间爆炸。
          </p>
          <ul className="flip-list">
            <li><strong>Command Object</strong>：我们只记录“动作”！例如 <code>{`{ action: 'SWAP', from: 0, to: 2 }`}</code>。</li>
            <li><strong>Execute (执行)</strong>：调用正向动作，改变原数组。</li>
            <li><strong>Undo (逆向)</strong>：调用反向动作。例如正向是 Swap(0, 2)，逆向依然是 Swap(0, 2)；正向是 Add，逆向就是 Delete。</li>
            <li><strong>分支修剪</strong>：当你在历史的中间节点（例如退回了 3 步）执行了新的操作，这 3 步的“未来 (Redo)”将被截断销毁。</li>
          </ul>
        </div>
        
        <DemoContainer title="Command 历史记录仪" description="拖拽交换方块。尝试交换几次后，点击撤销，然后再点击重做。注意观察右侧的日志引擎，记录了每一条被执行的 Command 对象。">
          <DemoUndoRedo />
        </DemoContainer>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">💻 大厂架构：Command Stack 引擎</h2>
        <CodePreview 
          title="command-engine.ts" 
          language="typescript" 
          code={`interface Command {
  execute: () => void; // 正向操作
  undo: () => void;    // 逆向操作补偿
}

class HistoryStack {
  commands: Command[] = [];
  index: number = -1;

  dispatch(cmd: Command) {
    // 🔪 如果我们在历史节点执行新动作，直接切断后面的“未来”
    this.commands = this.commands.slice(0, this.index + 1);
    
    // 执行并入栈
    cmd.execute();
    this.commands.push(cmd);
    this.index++;
  }

  undo() {
    if (this.index >= 0) {
      // ⏪ 执行逆向补偿函数，指针后退
      this.commands[this.index].undo();
      this.index--;
    }
  }

  redo() {
    if (this.index < this.commands.length - 1) {
      // ⏩ 执行正向函数，指针前进
      this.index++;
      this.commands[this.index].execute();
    }
  }
}`} 
        />
      </div>

      <div style={{ marginTop: 'var(--space-8)' }}>
        <button className="btn btn--success" onClick={() => dispatch({ type: 'COMPLETE_LESSON', lessonId: 'l3-undo-redo' })}>
          ✅ 标记为已精通
        </button>
      </div>
    </div>
  );
}
