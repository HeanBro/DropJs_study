import React, { useRef, useState, useEffect } from 'react';
import DemoContainer from '../../components/DemoContainer/DemoContainer';
import CodePreview from '../../components/CodePreview/CodePreview';
import { useProgress } from '../../context/ProgressContext';
import EventLogger from '../../components/TeachingHelpers/EventLogger';
import { useEventLogger } from '../../components/TeachingHelpers/useEventLogger';
import './L5_Collaborative.css';

// A mock LWW (Last-Write-Wins) Map CRDT
interface VectorClock {
  [clientId: string]: number;
}

interface CollabObject {
  x: number;
  y: number;
  timestamp: number;
  clientId: string;
}

// Global Message Bus Simulation
type Message = {
  type: 'update';
  sender: string;
  payload: CollabObject;
};

const MESSAGE_BUS: ((msg: Message) => void)[] = [];
function broadcast(msg: Message) {
  // Simulate Network Latency (200-500ms)
  setTimeout(() => {
    MESSAGE_BUS.forEach(listener => listener(msg));
  }, 200 + Math.random() * 300);
}

// Client Component
function ClientSandbox({ 
  clientId, 
  color, 
  onLog 
}: { 
  clientId: string; 
  color: string; 
  onLog: (msg: string, payload?: any) => void;
}) {
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const localTime = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);

  // CRDT State
  const crdtState = useRef<CollabObject>({
    x: 50, y: 50, timestamp: 0, clientId: 'server'
  });

  useEffect(() => {
    const listener = (msg: Message) => {
      if (msg.sender === clientId) return; // Ignore own echoes
      
      const current = crdtState.current;
      const incoming = msg.payload;

      // LWW Conflict Resolution (Last Write Wins based on Lamport Timestamp + ClientID tiebreaker)
      if (
        incoming.timestamp > current.timestamp ||
        (incoming.timestamp === current.timestamp && incoming.clientId > current.clientId)
      ) {
        crdtState.current = incoming;
        // Only update UI if we aren't actively overriding it locally
        if (!isDragging.current) {
          setPos({ x: incoming.x, y: incoming.y });
        }
        onLog(`${clientId} synced from ${msg.sender}`, { lat: incoming.timestamp });
      } else {
        onLog(`${clientId} rejected outdated delta`);
      }
    };
    
    MESSAGE_BUS.push(listener);
    return () => {
      const idx = MESSAGE_BUS.indexOf(listener);
      if (idx > -1) MESSAGE_BUS.splice(idx, 1);
    };
  }, [clientId, onLog]);

  const onPointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    isDragging.current = true;
    onLog(`${clientId} grabbed object`);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!isDragging.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    
    const newX = e.clientX - rect.left - 30;
    const newY = e.clientY - rect.top - 30;
    
    setPos({ x: newX, y: newY });

    // Throttle network broadcasts
    localTime.current += 1;
    if (localTime.current % 3 === 0) {
      const payload = {
        x: newX,
        y: newY,
        timestamp: Date.now(), // Real time for LWW simulation
        clientId
      };
      crdtState.current = payload;
      broadcast({ type: 'update', sender: clientId, payload });
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    e.currentTarget.releasePointerCapture(e.pointerId);
    isDragging.current = false;
    
    // Final sync
    const payload = { x: pos.x, y: pos.y, timestamp: Date.now(), clientId };
    crdtState.current = payload;
    broadcast({ type: 'update', sender: clientId, payload });
    onLog(`${clientId} dropped`);
  };

  return (
    <div className="client-sandbox">
      <div className="client-header" style={{ borderBottomColor: color }}>
        Client: {clientId}
      </div>
      <div className="client-arena" ref={containerRef}>
        <div 
          className="master-box collab-box"
          style={{ 
            transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
            backgroundColor: color
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          {clientId}
        </div>
      </div>
    </div>
  );
}

function DemoCollab() {
  const { logs, addLog, clearLogs } = useEventLogger(20);

  return (
    <div className="demo-layout">
      <div className="demo-canvas collab-canvas">
        <ClientSandbox clientId="Alice" color="var(--accent-purple)" onLog={(msg, payload) => addLog('system', msg, payload)} />
        <ClientSandbox clientId="Bob" color="var(--accent-orange)" onLog={(msg, payload) => addLog('system', msg, payload)} />
      </div>
      <div className="demo-logger">
        <EventLogger logs={logs} onClear={clearLogs} height="400px" />
      </div>
    </div>
  );
}

export default function L5_Collaborative() {
  const { dispatch } = useProgress();

  return (
    <div className="lesson-page animate-fade-in masterclass-page">
      <div className="lesson-page__header">
        <span className="badge badge--level-5">🔴 前沿与架构</span>
        <h1 className="lesson-page__title">Figma 级基石：CRDT 协同拖拽</h1>
        <p className="lesson-page__desc">
          如果两个用户同时拖拽同一个方块，服务器该听谁的？在多人协作画板中，我们不能使用传统的锁 (Lock) 机制，因为那会导致极大的拖拽延迟。本节我们将实现一个微型 LWW-Map (Last Write Wins) CRDT 算法，体验去中心化的冲突解决艺术。
        </p>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">📖 [模块 1] 冲突无关复制数据类型</h2>
        <div className="lesson-section__content">
          <ul className="flip-list">
            <li><strong>乐观 UI (Optimistic UI)</strong>：当你用鼠标拖拽卡片时，卡片必须**立刻**跟随鼠标移动，绝不能等待服务器的 ACK 确认。</li>
            <li><strong>网络延迟模拟</strong>：下面的沙盒中，Alice 和 Bob 之间有 200~500ms 的随机网络延迟。</li>
            <li><strong>LWW 冲突裁决</strong>：当 Alice 和 Bob 同时操作时，它们各自带着一个本地时间戳发送给对方。如果收到对方的时间戳比自己旧，直接丢弃 (Reject)；如果时间戳比自己新，则放弃自己的本地状态，瞬间瞬移过去 (Sync)。</li>
          </ul>
        </div>

        <DemoContainer title="去中心化协同沙盒" description="尝试用左手拖拽 Alice 的紫色方块，用右手（如果有触控屏或两个鼠标）同时拖拽 Bob 的橙色方块。或者快速交替拖拽。观察它们是如何在延迟和冲突中最终达成状态一致的！">
          <DemoCollab />
        </DemoContainer>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">💻 LWW-Map 冲突合并源码</h2>
        <CodePreview
          title="crdt-lww.ts"
          language="typescript"
          code={`// 当接收到远程通过 WebSocket 传来的拖拽增量时：
function onRemoteMessage(incoming) {
  const current = crdtState.current;

  // 算法：Last Write Wins (最后写入者赢)
  // 如果时间戳相同，用 clientId 的字母顺序打破平局 (Tiebreaker)
  const isIncomingNewer = 
    incoming.timestamp > current.timestamp ||
    (incoming.timestamp === current.timestamp && incoming.clientId > current.clientId);

  if (isIncomingNewer) {
    crdtState.current = incoming;
    
    // 如果我本地没在拖拽它，那就立刻同步 UI
    if (!isDragging.current) {
      setPos({ x: incoming.x, y: incoming.y });
    }
  } else {
    // 忽略过时的网络包
    console.log('Rejected outdated delta');
  }
}`}
        />
      </div>

      <div style={{ marginTop: 'var(--space-8)' }}>
        <button
          className="btn btn--success"
          onClick={() => dispatch({ type: 'COMPLETE_LESSON', lessonId: 'l5-collaborative' })}
        >
          ✅ 标记为已精通
        </button>
      </div>
    </div>
  );
}
