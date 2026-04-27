import type { QuizQuestion } from '../../components/Quiz/QuizSection';

export const level1Questions: QuizQuestion[] = [
  {
    id: 'l1q1', type: 'choice', difficulty: 1,
    question: '在实现拖拽时，mousemove 和 mouseup 事件应该绑定在哪里？',
    options: ['拖拽元素本身', 'document', '父容器', 'window'],
    answer: 'B',
    explanation: 'mousemove 和 mouseup 必须绑定在 document 上。如果绑定在元素上，当鼠标快速移动超出元素边界时，事件会丢失导致拖拽"卡住"。',
    tags: ['mouseEvents', 'eventBinding'],
  },
  {
    id: 'l1q2', type: 'choice', difficulty: 1,
    question: '以下哪个坐标属性的值不受页面滚动影响？',
    options: ['pageX', 'clientX', 'offsetX', 'pageX 和 offsetX'],
    answer: 'B',
    explanation: 'clientX/Y 是相对于视口的坐标，不受页面滚动影响。pageX = clientX + scrollX，会随滚动变化。offsetX 相对于目标元素，也不受滚动直接影响。',
    tags: ['coordinates'],
  },
  {
    id: 'l1q3', type: 'choice', difficulty: 2,
    question: '在 HTML5 Drag & Drop API 中，为什么必须在 dragover 事件中调用 preventDefault()？',
    options: [
      '防止页面滚动',
      '阻止事件冒泡',
      '浏览器默认不允许 drop，必须取消默认行为',
      '防止文本被选中',
    ],
    answer: 'C',
    explanation: '浏览器对大多数元素默认不允许 drop 操作。必须在 dragover 中调用 preventDefault() 来告诉浏览器该元素接受 drop。这是 HTML5 DnD API 的设计决策。',
    tags: ['html5DnD', 'preventDefault'],
  },
  {
    id: 'l1q4', type: 'choice', difficulty: 2,
    question: 'DataTransfer.getData() 方法在哪些事件中可以正常使用？',
    options: ['dragstart 和 drop', '仅 drop 事件', 'dragover 和 drop', '所有拖拽事件'],
    answer: 'B',
    explanation: '出于安全考虑，getData() 只在 drop 事件中可读取数据。在 dragover 等事件中只能访问 dataTransfer.types 来判断数据类型，但不能读取具体内容。',
    tags: ['dataTransfer', 'security'],
  },
  {
    id: 'l1q5', type: 'choice', difficulty: 1,
    question: '以下哪个 CSS 属性可以防止拖拽时意外选中文本？',
    options: ['pointer-events: none', 'user-select: none', 'touch-action: none', 'cursor: grab'],
    answer: 'B',
    explanation: 'user-select: none 禁止用户选中元素内的文本。touch-action 控制触摸行为，pointer-events 控制元素是否响应指针事件，cursor 只改变光标样式。',
    tags: ['css'],
  },
  {
    id: 'l1q6', type: 'code-fill', difficulty: 2,
    question: '补全代码，使元素可以跟随鼠标自由拖拽。提示：需要计算鼠标在元素内的偏移量。',
    code: `box.addEventListener('mousedown', (e) => {
  const offsetX = e.clientX - box._____;
  const offsetY = e.clientY - box._____;

  function onMove(e) {
    box.style.left = (e._____ - offsetX) + 'px';
    box.style.top = (e._____ - offsetY) + 'px';
  }
  document.addEventListener('mousemove', onMove);
});`,
    answer: 'offsetLeft, offsetTop, clientX, clientY',
    explanation: '1) offsetLeft/offsetTop 获取元素当前位置；2) 在 mousemove 中用 clientX-offsetX 计算新位置。这确保鼠标始终在元素内同一个相对位置。',
    tags: ['basicDrag', 'offset'],
  },
  {
    id: 'l1q7', type: 'design', difficulty: 3,
    question: '为什么在拖拽过程中我们通常使用 CSS transform: translate(x, y) 而不是修改 left/top 来移动元素？请从性能角度分析。',
    answer: 'transform 不会触发 layout/reflow',
    explanation: '修改 left/top 会触发浏览器的 layout（回流）和 paint（重绘），而 transform 只触发 composite（合成），跳过了 layout 和 paint 阶段。transform 动画由 GPU 加速，在独立的合成器线程上运行，不会阻塞主线程。',
    tags: ['performance', 'rendering'],
  },
  {
    id: 'l1q8', type: 'essay', difficulty: 3,
    question: 'HTML5 Drag & Drop API 在移动端基本无法使用。请分析原因，并提出替代方案。',
    answer: '触摸事件与DnD API冲突',
    explanation: 'HTML5 DnD API 依赖 mouse 事件，而移动端使用 touch 事件。触摸操作会先触发 touch 事件，浏览器不会自动将其转换为 drag 事件。替代方案：1) 使用 Touch Events API 手动实现；2) 使用 Pointer Events API（统一输入）；3) 使用 polyfill 如 mobile-drag-drop。',
    tags: ['mobile', 'touchEvents', 'compatibility'],
  },
];
