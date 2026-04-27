import type { QuizQuestion } from '../../components/Quiz/QuizSection';

export const level2Questions: QuizQuestion[] = [
  {
    id: 'l2q1', type: 'choice', difficulty: 2,
    question: 'setPointerCapture() 的主要作用是什么？',
    options: ['改变光标样式', '锁定指针到元素，即使指针移出边界也继续接收事件', '阻止默认行为', '禁用触摸事件'],
    answer: 'B',
    explanation: 'setPointerCapture 将后续的 pointermove/pointerup 事件锁定到调用元素上，即使指针移出元素边界。这解决了快速拖拽时鼠标"跑出"元素的问题。',
  },
  {
    id: 'l2q2', type: 'choice', difficulty: 2,
    question: '以下哪种方式在拖拽中性能最好？',
    options: ['修改 element.style.left / top', '修改 element.style.transform', '修改 element.style.margin', '使用 element.scrollTo()'],
    answer: 'B',
    explanation: 'transform 只触发 composite（合成），不触发 layout 和 paint。left/top 和 margin 都会触发 layout+paint+composite 全链路，性能差很多。',
  },
  {
    id: 'l2q3', type: 'choice', difficulty: 2,
    question: 'AABB 碰撞检测中，判断两个矩形重叠的条件是？',
    options: [
      'A.left < B.right && A.right > B.left && A.top < B.bottom && A.bottom > B.top',
      'A.left === B.left && A.top === B.top',
      'A.center 在 B 的范围内',
      '两者的面积有交集（需要计算面积）',
    ],
    answer: 'A',
    explanation: 'AABB 碰撞检测的标准条件：两个矩形在 X 和 Y 两个轴上都有重叠。即 A 的左边小于 B 的右边，同时 A 的右边大于 B 的左边（X 轴重叠），Y 轴同理。',
  },
  {
    id: 'l2q4', type: 'choice', difficulty: 3,
    question: '在拖拽排序中，使用 arrayMove(arr, 2, 0) 对 [A,B,C,D] 操作的结果是？',
    options: ['[C,A,B,D]', '[A,C,B,D]', '[B,C,A,D]', '[C,B,A,D]'],
    answer: 'A',
    explanation: 'arrayMove(arr, 2, 0) 将索引 2 的元素(C)取出，插入到索引 0 的位置。结果是 [C, A, B, D]。',
  },
  {
    id: 'l2q5', type: 'choice', difficulty: 2,
    question: '如何在移动端防止拖拽操作触发页面滚动？',
    options: ['使用 overflow: hidden', 'CSS touch-action: none 或 e.preventDefault()', '使用 position: fixed', '设置 draggable="true"'],
    answer: 'B',
    explanation: 'touch-action: none 是最推荐的方式，它在 CSS 层面告诉浏览器不要处理默认触摸行为。也可以在 touchmove 中调用 e.preventDefault()，但性能略差。',
  },
  {
    id: 'l2q6', type: 'design', difficulty: 3,
    question: '请设计一个防误触策略：如何区分用户的"点击"和"拖拽"意图？至少给出两种方案。',
    answer: '距离阈值 + 延迟激活',
    explanation: '1) 距离阈值：mousedown 后监听移动距离，超过 3-5px 才视为拖拽开始，否则视为点击。2) 时间延迟：mousedown 后延迟 150-200ms 才启用拖拽，短按即为点击。3) 专用拖柄（drag handle）：只有拖拽手柄区域触发拖拽，其他区域为正常点击。',
  },
  {
    id: 'l2q7', type: 'code-fill', difficulty: 3,
    question: '补全代码：使用 requestAnimationFrame 优化拖拽更新频率。',
    code: `let rafId = null;
let tx = 0, ty = 0;

el.addEventListener('pointermove', (e) => {
  tx = e.clientX; ty = e.clientY;
  if (!rafId) {
    rafId = _____(function update() {
      el.style.transform = \`translate(\${tx}px, \${ty}px)\`;
      rafId = _____;
    });
  }
});`,
    answer: 'requestAnimationFrame, null',
    explanation: '使用 requestAnimationFrame 将 DOM 更新合并到下一个渲染帧。回调执行后将 rafId 重置为 null，允许下一次 pointermove 再次调度更新。这避免了每次 mousemove 都更新 DOM 的性能浪费。',
  },
  {
    id: 'l2q8', type: 'choice', difficulty: 3,
    question: 'Pointer Events 相比 Mouse Events 多了哪些有用的属性？',
    options: [
      'pressure, tiltX, tiltY, width, height',
      'altKey, ctrlKey, shiftKey',
      'offsetX, offsetY',
      'pageX, pageY, screenX, screenY',
    ],
    answer: 'A',
    explanation: 'Pointer Events 扩展了 pressure（触摸压力）、tiltX/tiltY（触控笔倾斜角）、width/height（接触面积）等属性。这些是 Mouse Events 没有的。altKey 等修饰键在两种事件中都有。',
  },
  {
    id: 'l2q9', type: 'choice', difficulty: 2,
    question: '在网格吸附(snap to grid)中，gridSize = 20，鼠标位置 x = 47，吸附后 x 应该是？',
    options: ['40', '47', '50', '60'],
    answer: 'A',
    explanation: 'Math.round(47 / 20) * 20 = Math.round(2.35) * 20 = 2 * 20 = 40。注意 round 是四舍五入，47/20=2.35 四舍五入后是 2。',
  },
  {
    id: 'l2q10', type: 'essay', difficulty: 4,
    question: '设计一个拖拽排序方案，要求支持：1) 多列网格布局 2) 跨列拖拽 3) 动画过渡。描述核心数据结构和算法。',
    answer: '二维索引映射 + FLIP动画',
    explanation: '核心方案：1) 数据结构：一维数组 + 二维坐标映射(row, col)，或按列分组的二维数组。2) 算法：拖拽时根据鼠标位置计算最近的网格单元格，获得目标 row/col，转换为一维索引后执行 arrayMove。3) 动画：使用 FLIP (First-Last-Invert-Play) 技术——记录移动前位置，执行 DOM 变更，计算位移差，用 CSS transform 做逆向补偿动画。',
  },
];
