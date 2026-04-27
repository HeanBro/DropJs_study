import React, { useState } from 'react';
import DemoContainer from '../../components/DemoContainer/DemoContainer';
import CodePreview from '../../components/CodePreview/CodePreview';
import { useProgress } from '../../context/ProgressContext';
import EventLogger from '../../components/TeachingHelpers/EventLogger';
import { useEventLogger } from '../../components/TeachingHelpers/useEventLogger';
import './L1_CSSProperties.css';

function DemoCSSProperties() {
  const { logs, addLog, clearLogs } = useEventLogger(15);
  
  const [userSelect, setUserSelect] = useState<'none' | 'auto'>('none');
  const [touchAction, setTouchAction] = useState<'none' | 'auto'>('none');

  const onPointerDown = () => addLog('pointer', 'pointerdown');
  const onPointerMove = () => {
    if (Math.random() < 0.1) addLog('pointer', 'pointermove');
  };
  const onPointerCancel = () => addLog('system', 'pointercancel', { reason: 'Browser Took Over' });
  
  const onTouchMove = (e: React.TouchEvent) => {
    if (Math.random() < 0.1) addLog('touch', 'touchmove', { cancelable: e.cancelable });
  };

  return (
    <div className="demo-layout">
      <div className="demo-canvas css-canvas">
        <div className="css-controls glass">
          <button 
            className={`btn btn--sm ${userSelect === 'none' ? 'btn--primary' : 'btn--secondary'}`} 
            onClick={() => setUserSelect(prev => prev === 'none' ? 'auto' : 'none')}
          >
            user-select: {userSelect}
          </button>
          <button 
            className={`btn btn--sm ${touchAction === 'none' ? 'btn--primary' : 'btn--secondary'}`} 
            onClick={() => setTouchAction(prev => prev === 'none' ? 'auto' : 'none')}
          >
            touch-action: {touchAction}
          </button>
        </div>

        <div className="css-sandbox">
          <div 
            className="css-drag-box"
            style={{ userSelect, touchAction }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerCancel={onPointerCancel}
            onTouchMove={onTouchMove}
          >
            <div className="css-box-title">Touch Me (F12 Mobile)</div>
            <p>
              拖拽我。如果你在电脑上，关闭 user-select 后尝试拖拽，看看文字是否会被高亮。
              如果你在手机模拟器，关闭 touch-action 后上下滑动，看看浏览器是否会接管滚动并触发 pointercancel！
            </p>
          </div>
        </div>
      </div>
      <div className="demo-logger">
        <EventLogger logs={logs} onClear={clearLogs} height="350px" />
      </div>
    </div>
  );
}

export default function L1_CSSProperties() {
  const { dispatch } = useProgress();

  return (
    <div className="lesson-page animate-fade-in masterclass-page">
      <div className="lesson-page__header">
        <span className="badge badge--level-1">🟢 基础与架构</span>
        <h1 className="lesson-page__title">物理法则：CSS 与浏览器的对抗</h1>
        <p className="lesson-page__desc">
          JavaScript 不是万能的。在构建拖拽时，你最大的敌人其实是浏览器的原生行为（比如选中文本、移动端的页面滚动）。如果缺乏正确的 CSS 指令，再强大的 JS 算法也会在触碰屏幕的瞬间崩溃。
        </p>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">📖 [模块 1] 两大护法：user-select 与 touch-action</h2>
        <div className="lesson-section__content">
          <p>
            拖拽元素的根节点必须设置这两个神级属性，缺一不可：
          </p>
          <ul className="flip-list">
            <li><strong><code>user-select: none</code></strong>：当你按住鼠标移动时，浏览器会以为你想“选中文本”。如果不加这个，拖拽时整个页面的文字都会变蓝，体验极其丑陋。</li>
            <li><strong><code>touch-action: none</code></strong>：移动端生死线！当你在手机上拖拽一个方块向下移动时，浏览器会以为你想“向下滚动网页”。一旦网页开始滚动，浏览器会立刻发送 <code>pointercancel</code> 强行打断你的拖拽逻辑。只有设置它，才能告诉浏览器：“这里的触摸事件由我全权接管，你不许动！”</li>
          </ul>
        </div>

        <DemoContainer title="触摸拦截实验室" description="按 F12 打开 Chrome 手机模拟器。尝试把 touch-action 改为 auto 然后拖拽方块，观察右侧终端是否会抛出惨烈的 pointercancel 事件！">
          <DemoCSSProperties />
        </DemoContainer>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">💻 工业级 CSS 拖拽类</h2>
        <CodePreview
          title="master-drag.css"
          language="css"
          code={`.draggable-item {
  /* 屏蔽文字选中，防止页面变蓝 */
  user-select: none;
  -webkit-user-select: none; /* Safari 需要前缀 */
  
  /* 绝对拦截移动端的默认滚动和缩放行为 */
  touch-action: none;
  
  /* 提供手型视觉反馈 */
  cursor: grab;
  
  /* 通知 GPU 提前准备好合成层，消除渲染掉帧 */
  will-change: transform;
}

.draggable-item:active {
  /* 握紧的手势 */
  cursor: grabbing;
}`}
        />
      </div>

      <div style={{ marginTop: 'var(--space-8)' }}>
        <button
          className="btn btn--success"
          onClick={() => dispatch({ type: 'COMPLETE_LESSON', lessonId: 'l1-css-properties' })}
        >
          ✅ 标记为已精通
        </button>
      </div>
    </div>
  );
}
