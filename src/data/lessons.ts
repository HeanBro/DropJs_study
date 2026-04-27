/* ── Lessons metadata ── */

export interface Lesson {
  id: string;
  title: string;
  path: string;
  description: string;
}

export interface LevelInfo {
  level: number;
  title: string;
  subtitle: string;
  emoji: string;
  color: string;
  lessons: Lesson[];
  quizPath: string;
}

export const LEVELS: LevelInfo[] = [
  {
    level: 1,
    title: '基础篇',
    subtitle: 'Foundation',
    emoji: '🟢',
    color: 'var(--level-1)',
    quizPath: '/level1/quiz',
    lessons: [
      { id: 'l1-mouse-events', title: '鼠标事件基础', path: '/level1/mouse-events', description: 'mousedown / mousemove / mouseup 事件流' },
      { id: 'l1-basic-drag', title: '实现最简拖拽', path: '/level1/basic-drag', description: '让元素跟随鼠标移动' },
      { id: 'l1-coordinates', title: '坐标系统', path: '/level1/coordinates', description: 'clientX/Y, pageX/Y, offsetX/Y 辨析' },
      { id: 'l1-html5-dnd', title: 'HTML5 Drag & Drop', path: '/level1/html5-dnd', description: '原生 draggable API 入门' },
      { id: 'l1-data-transfer', title: 'DataTransfer 对象', path: '/level1/data-transfer', description: '拖放数据传输机制' },
      { id: 'l1-css-properties', title: 'CSS 相关属性', path: '/level1/css-properties', description: 'user-select, cursor, touch-action' },
    ],
  },
  {
    level: 2,
    title: '进阶篇',
    subtitle: 'Advanced',
    emoji: '🔵',
    color: 'var(--level-2)',
    quizPath: '/level2/quiz',
    lessons: [
      { id: 'l2-pointer-events', title: 'Pointer Events API', path: '/level2/pointer-events', description: '统一鼠标/触摸/触控笔输入' },
      { id: 'l2-constraints', title: '拖拽约束', path: '/level2/constraints', description: '限制水平/垂直/区域内拖动' },
      { id: 'l2-collision', title: '碰撞检测', path: '/level2/collision', description: 'AABB 碰撞检测与 elementsFromPoint' },
      { id: 'l2-sorting', title: '拖拽排序', path: '/level2/sorting', description: '列表/网格排序算法' },
      { id: 'l2-animation', title: '动画与过渡', path: '/level2/animation', description: 'requestAnimationFrame 与 CSS transition' },
      { id: 'l2-touch', title: '触摸设备适配', path: '/level2/touch', description: '手势识别与防误触' },
    ],
  },
  {
    level: 3,
    title: '大师篇',
    subtitle: 'Master',
    emoji: '🟣',
    color: 'var(--level-3)',
    quizPath: '/level3/quiz',
    lessons: [
      { id: 'l3-nested-drag', title: '多容器嵌套拖拽', path: '/level3/nested-drag', description: '层级拖拽与事件冒泡控制' },
      { id: 'l3-accessibility', title: '无障碍支持', path: '/level3/accessibility', description: 'ARIA 标签、键盘操作、屏幕阅读器' },
      { id: 'l3-flip-animation', title: 'FLIP 动画', path: '/level3/flip-animation', description: 'First-Last-Invert-Play 动画技术' },
      { id: 'l3-undo-redo', title: 'Undo/Redo 系统', path: '/level3/undo-redo', description: '命令模式与操作历史栈' },
      { id: 'l3-auto-scroll', title: '自动滚动', path: '/level3/auto-scroll', description: '拖拽到边缘触发容器滚动' },
    ],
  },
  {
    level: 4,
    title: '专家篇',
    subtitle: 'Expert',
    emoji: '🟠',
    color: 'var(--level-4)',
    quizPath: '/level4/quiz',
    lessons: [
      { id: 'l4-file-upload', title: '文件拖拽上传', path: '/level4/file-upload', description: 'File API 与拖入系统文件' },
      { id: 'l4-canvas', title: 'Canvas 中的拖拽', path: '/level4/canvas', description: '自定义 Hit Testing 与坐标变换' },
      { id: 'l4-performance', title: '性能极限优化', path: '/level4/performance', description: '万级元素、离屏渲染、Web Worker' },
      { id: 'l4-multi-touch', title: '多点触控手势', path: '/level4/multi-touch', description: '双指缩放+拖拽、手势状态机' },
    ],
  },
  {
    level: 5,
    title: '前沿篇',
    subtitle: 'Frontier',
    emoji: '🔴',
    color: 'var(--level-5)',
    quizPath: '/level5/quiz',
    lessons: [
      { id: 'l5-physics', title: '物理引擎集成', path: '/level5/physics', description: '惯性、弹性、碰撞响应' },
      { id: 'l5-3d-drag', title: '3D 空间拖拽', path: '/level5/3d-drag', description: 'Three.js Raycasting 拖拽' },
      { id: 'l5-collaborative', title: '多人协同拖拽', path: '/level5/collaborative', description: 'CRDT/OT 算法与冲突解决' },
      { id: 'l5-infinite-canvas', title: '无限画布', path: '/level5/infinite-canvas', description: '坐标系管理与 LOD 分层渲染' },
    ],
  },
];
