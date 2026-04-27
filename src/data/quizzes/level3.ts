import type { QuizQuestion } from '../../components/Quiz/QuizSection';

export const level3Questions: QuizQuestion[] = [
  { id: 'l3q1', type: 'choice', difficulty: 3, question: 'FLIP 动画中 "Invert" 步骤的作用是什么？',
    options: ['翻转元素', '计算位移差并用 transform 将元素逆向回到初始位置', '反转动画方向', '交换两个元素的位置'],
    answer: 'B', explanation: 'Invert 步骤计算 First(原位置)和 Last(新位置)的差值，用 transform 瞬间将元素移回原位置，让用户看不到 DOM 变更。然后 Play 步骤移除 transform，让浏览器通过 transition 动画过渡到新位置。' },
  { id: 'l3q2', type: 'choice', difficulty: 3, question: '在嵌套拖拽中，为什么子元素 dragstart 必须调用 e.stopPropagation()？',
    options: ['防止页面滚动', '防止父容器也进入拖拽状态', '防止数据丢失', '提升性能'],
    answer: 'B', explanation: '事件冒泡会导致父容器也触发 dragstart，两个层级同时进入拖拽状态会造成混乱。stopPropagation 确保只有被点击的那一层进入拖拽。' },
  { id: 'l3q3', type: 'choice', difficulty: 3, question: '键盘无障碍拖拽中，用户按 Space 键抓取元素后，应该用什么键来移动元素？',
    options: ['Tab 键', '方向键（↑↓）', 'Enter 键', 'Shift 键'],
    answer: 'B', explanation: '标准的键盘拖拽交互：Space/Enter 抓取/放下，↑↓ 键移动位置，Escape 取消操作。这符合 WAI-ARIA 推荐的拖拽模式。' },
  { id: 'l3q4', type: 'choice', difficulty: 4, question: '自动滚动实现中，为什么滚动速度应该与距边缘的距离成反比？',
    options: ['节省性能', '避免滚动过快', '提供更精细的控制——越靠近边缘滚越快，刚进入热区时慢滚', '技术限制'],
    answer: 'C', explanation: '这是一种渐进式交互设计：指针刚进入热区时慢速滚动，让用户有时间调整；深入边缘时加速，提高效率。这比固定速度的体验好很多。' },
  { id: 'l3q5', type: 'design', difficulty: 4, question: '设计一个 Undo/Redo 系统，支持：1) 批量操作合并 2) 最大历史长度限制 3) 操作描述（用于显示历史列表）。给出数据结构设计。',
    answer: '命令栈 + 元数据', explanation: '数据结构：{ stack: Command[], index: number, maxLength: number }。Command: { execute(), undo(), description: string, timestamp: number }。批量合并：添加 mergeWith(prev) 方法，检查时间差和操作类型，相似操作合并为一条。长度限制：push 时检查 stack.length > maxLength，超出则 shift 移除最旧记录。' },
  { id: 'l3q6', type: 'choice', difficulty: 3, question: 'aria-live="assertive" 和 "polite" 的区别是什么？',
    options: ['assertive 立即打断当前播报，polite 等待播完再播报', 'assertive 只播一次，polite 重复播报', '没有区别', 'assertive 用于错误，polite 用于成功'],
    answer: 'A', explanation: 'assertive 会立即打断屏幕阅读器当前正在播报的内容，适用于重要且紧急的信息。polite 会等当前播报结束后再播报新内容。拖拽操作的状态变更建议用 assertive。' },
  { id: 'l3q7', type: 'code-fill', difficulty: 4,
    question: '补全 FLIP 动画的关键代码：',
    code: `const first = el.getBoundingClientRect();
reorderDOM(); // DOM 变更
const last = el.getBoundingClientRect();
const dx = first.left - last._____;
const dy = first._____ - last.top;

el.style.transform = \`translate(\${dx}px, \${dy}px)\`;
el.style.transition = '_____';

requestAnimationFrame(() => {
  el.style.transition = 'transform 300ms ease';
  el.style.transform = '____';
});`,
    answer: 'left, top, none, (空字符串)',
    explanation: 'FLIP: 1) 计算 dx = first.left - last.left, dy = first.top - last.top 2) 用 transform 瞬间移回(transition: none) 3) 下一帧恢复 transition 并清除 transform，让浏览器播放动画。' },
  { id: 'l3q8', type: 'essay', difficulty: 4, question: '嵌套拖拽中最大的技术挑战是什么？如何确定正确的 drop 目标？',
    answer: '事件传播与目标判断', explanation: '核心挑战：1) 事件冒泡导致多个层级同时响应 dragover/drop 2) elementsFromPoint 可能返回多个嵌套元素 3) 需要策略判断用户意图——是放到子容器还是父容器。解决方案：最近祖先策略(closest)、层级权重、用户悬停时间判断意图。' },
  { id: 'l3q9', type: 'choice', difficulty: 3, question: '在可排序列表中，will-change: transform 的作用是什么？',
    options: ['让元素可以被拖拽', '提前告知浏览器该元素将发生 transform 变化，创建独立合成层优化渲染', '改变 z-index', '启用 3D 加速'],
    answer: 'B', explanation: 'will-change 让浏览器提前为该元素创建独立的合成层(compositing layer)，这样 transform 动画就不需要重新 paint 其他元素。但不要滥用，太多合成层反而消耗内存。' },
  { id: 'l3q10', type: 'design', difficulty: 5, question: '设计一个方案：在虚拟滚动列表（仅渲染可见项）中实现拖拽排序。核心难点和解决策略是什么？',
    answer: '数据索引映射 + 虚拟占位', explanation: '难点：1) DOM 中只有部分元素，拖拽到不可见区域时目标元素不存在 2) 虚拟滚动重新渲染会破坏拖拽状态。策略：1) 使用数据层索引而非 DOM 索引 2) 拖拽时临时"固定"虚拟滚动 3) 在虚拟列表中插入占位元素 4) 使用 overlay 层渲染拖拽预览，不受虚拟滚动影响 5) 边缘自动滚动时同步更新虚拟列表的滚动偏移。' },
];
