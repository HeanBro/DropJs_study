import type { QuizQuestion } from '../../components/Quiz/QuizSection';

export const level4Questions: QuizQuestion[] = [
  { id: 'l4q1', type: 'choice', difficulty: 4, question: '在实现 Canvas 拖拽时，Hit Testing (点击检测)通常应该以什么顺序遍历图形？', options: ['按数组正序遍历', '按数组逆序遍历', '随机遍历', '根据图形大小遍历'], answer: 'B', explanation: '由于 Canvas 中后绘制的图形会覆盖在前面绘制的图形之上（类似 z-index 更大），所以在进行点击测试时，必须逆序遍历数组，先检测最上层的图形，否则点击重叠区域时会选中被遮挡的底层图形。' },
  { id: 'l4q2', type: 'choice', difficulty: 3, question: '如何判断用户拖入的是文件而不是普通文本？', options: ["e.dataTransfer.types.includes('Files')", "e.dataTransfer.getData('text/plain') === ''", '检查 e.dataTransfer.files.length > 0', 'A 和 C 都可以，但 A 在 dragover 阶段就能判断'], answer: 'D', explanation: '出于安全原因，dragover 等非 drop 事件无法读取 files 属性的具体内容（length 为 0），但可以通过检查 types 数组中是否包含 "Files" 字符串来判断拖入的是否是文件，从而决定是否允许 drop。' },
  { id: 'l4q3', type: 'choice', difficulty: 4, question: '当需要拖拽一万个 DOM 元素时，以下哪种优化策略最有效？', options: ['将所有元素绝对定位', '使用虚拟滚动（Virtual Scrolling），仅渲染视口内的元素和被拖拽的元素', '使用 requestAnimationFrame 更新所有元素', '使用 Web Worker 计算位置'], answer: 'B', explanation: 'DOM 节点过多是性能的绝对瓶颈。无论怎么优化重绘重排，浏览器处理一万个 DOM 节点的开销都极其巨大。使用虚拟滚动只保留几十个可见 DOM 节点，是从根本上解决问题的唯一方案。' },
  { id: 'l4q4', type: 'choice', difficulty: 5, question: '空间哈希网格（Spatial Hash Grid）常用于优化什么？', options: ['DOM 渲染', 'O(N) 复杂度的全局碰撞检测，将其降至接近 O(1)', '网络请求', 'FLIP 动画计算'], answer: 'B', explanation: '当有大量目标区域时，遍历所有区域进行碰撞检测非常耗时。空间哈希将区域划分成网格，只需检查拖拽元素所在网格内的目标，极大地减少了计算量，适用于成百上千个目标的场景。' },
  { id: 'l4q5', type: 'design', difficulty: 4, question: '请简述 OffscreenCanvas 在复杂拖拽预览中的应用场景和优势。', answer: '主线程解耦，渲染与计算分离', explanation: '应用场景：拖拽时需要渲染复杂的自定义预览图像（如包含大量数据的图表或 3D 模型）。优势：OffscreenCanvas 可以在 Web Worker 中进行渲染计算，生成图像后再传回主线程作为 drag image。这样复杂的渲染逻辑完全不会阻塞主线程的拖拽事件响应，保证了交互的极致丝滑。' },
  { id: 'l4q6', type: 'code-fill', difficulty: 4, question: '补全获取多点触控双指距离的计算逻辑：', code: `function getPinchDistance(touches) {
  const t1 = touches[0];
  const t2 = touches[1];
  const dx = t1.clientX - t2._____;
  const dy = t1._____ - t2.clientY;
  return Math._____(dx * dx + dy * dy);
}`, answer: 'clientX, clientY, sqrt', explanation: '利用勾股定理计算两点之间的直线距离：Math.sqrt(dx² + dy²)，或使用 Math.hypot(dx, dy) 更简洁。这是手势识别中计算缩放比例(scale)的基础。' },
  { id: 'l4q7', type: 'choice', difficulty: 4, question: '在实现一个手势状态机时，如果检测到有两根手指按下，状态应该从 possibleDrag 转换为什么？', options: ['dragging', 'pinching (缩放)', 'idle', 'error'], answer: 'B', explanation: '一根手指移动是拖拽(dragging)，两根手指按下通常意味着用户要进行缩放(pinching)或旋转等复杂手势。状态机需要根据触控点数量和相对运动来准确切换状态。' },
  { id: 'l4q8', type: 'essay', difficulty: 5, question: '在实现一个类似 Figma 的无边界画布编辑器时，如何处理鼠标在画布上的拖拽坐标与内部图形坐标的关系？', answer: '维护摄像机/视口变换矩阵', explanation: '无边界画布的核心是"摄像机"(Camera)概念。内部图形的世界坐标是固定的，而拖拽画布本质上是在改变摄像机的 offset (偏移) 和 scale (缩放)。需要实现两个转换函数：screenToWorld(计算点击到了哪个内部元素) 和 worldToScreen(计算内部元素渲染到屏幕的什么位置)。公式通常是: worldX = (screenX - offsetX) / scale。' }
];
