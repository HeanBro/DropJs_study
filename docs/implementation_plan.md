# 拖拽教学系统 (DragJS Academy) 终极工程与课程设计规范

经过深刻反思，我意识到真正的“高质量教学文档”绝不能停留在概念大纲阶段，它必须是一份包含**接口定义 (API Design)**、**架构目录 (File Architecture)**、**课程逐字稿 (Curriculum Script)** 以及**性能指标 (Performance Targets)** 的严格工程规格说明书 (RFC)。

以下是为您量身定制的最详尽的执行蓝图，确保最终产出无懈可击。

---

## 核心基建：教辅系统组件化 API 设计

高质量的互动在于底层监控引擎。我将新增 `src/components/TeachingHelpers/` 目录，并实现以下核心基建。

### 1. `EventLogger` (毫秒级高精事件监控器)
不再是黑盒，我们将拖拽过程中产生的海量事件进行可视化捕获，支持流式输出与类型过滤。

```typescript
// 核心接口定义
interface LogEvent {
  id: string;
  timestamp: number; // performance.now() 高精度时间戳
  type: 'mouse' | 'touch' | 'pointer' | 'physics' | 'lifecycle';
  eventName: string; // e.g., 'pointerdown', 'collision_detected'
  payload: Record<string, any>; // e.g., { clientX: 100, pageY: 200 }
  delta?: { dx: number; dy: number; dt: number }; // 关键帧差异，用于计算速度(Velocity)
}

interface EventLoggerProps {
  maxLogs?: number; // 默认 1000 条，利用虚拟列表(Virtual List)防止DOM爆炸
  filters?: Array<LogEvent['type']>; // 允许用户在 UI 上只勾选查看 physics 物理事件
  position?: 'bottom' | 'side-panel';
}
```
**UI 呈现**：仿 VSCode Terminal 的深色玻璃态控制台，最新日志以微动效弹入，超过阀值自动丢弃，严格控制内存占用。

### 2. `PhysicsEngineVisualizer` (物理引擎实时侦测器)
```typescript
interface PhysicsMetrics {
  fps: number;        // requestAnimationFrame 计算实时帧率
  velocity: number;   // px/ms, 当前拖拽速度
  acceleration: number; // 瞬时加速度，用于判断惯性抛出
}
```
**UI 呈现**：悬浮在 Demo 右上角的 HUD，实时绘制 FPS 曲线图和速度标量柱。

---

## 逐字级教学脚本设计 (以 L1 章节深度重写为例)

为了证明我对“详细”与“高质量”的理解，这是 **L1: Pointer Events 与物理渲染** 章节的实际内容呈现框架（您将会看到这样的深度）：

### [模块 1] 告别历史包袱：为什么放弃 Mouse / Touch 事件？
> **(正文节选)**: "在 2026 年的今天，如果您还在写 `mousedown` 和 `touchstart` 两套代码，并且用一长串的 `e.touches[0].clientX` 来兼容移动端，那将是一场灾难。W3C 早就为我们准备了统一的救世主：`Pointer Events`。它不仅抹平了鼠标、手指、手写笔的差异，更带来了神级 API：`setPointerCapture`..."
* **Demo 1 沙盒**：提供三台虚拟设备（鼠标、触控板、Apple Pencil），在控制台 (`EventLogger`) 打印捕获到的不同 `pointerType` 和 `pressure` (压感) 数据。

### [模块 2] 彻底搞懂坐标系：clientX vs pageX vs screenX
> **(正文节选)**: "坐标系错乱是拖拽中最致命的 Bug。`clientX` 是相对于浏览器视口的，如果你在拖拽时页面发生了滚动（Scroll），`clientX` 并不会改变，但这会导致你的元素瞬间脱手！此时你必须认识 `pageX`..."
* **Demo 2 沙盒**：一个超长滚动页面，内部有一个方块。分别绑定三种坐标。用户拖拽时，屏幕上会**实时画出三根动态的辅助线 (SVG Red Lines)** 标明坐标原点，让用户在滚动中亲眼看着错误坐标系如何导致方块崩溃。

### [模块 3] 卡顿的元凶：Event Storm 与 16.6ms 的生死线
> **(正文节选)**: "你的鼠标硬件轮询率可能高达 1000Hz，这意味着 `pointermove` 每秒可能触发 1000 次！而显示器只有 60Hz/120Hz，如果你在 `pointermove` 中直接修改 DOM `style.left`，就是在进行毫无意义的重排，主线程将被阻塞。"
* **Demo 3 沙盒**：
  - 左侧方块：`Naive Render`，高频触发 setState。
  - 右侧方块：`rAF (requestAnimationFrame) + GPU Transform` 渲染。
  - **MetricsHud 呈现**：左侧 FPS 图表会疯狂掉落至 20 帧并报红，右侧死死钉在 60/120 帧绿线。

---

## 终极碰撞挑战 (L2 深度设计)

在碰撞检测章节，我将实现 **3 个殿堂级互动实验室**：

1. **AABB 实验室**：不仅仅是碰撞，计算并返回出**“重叠面积比例 (Overlap Percentage)”**，当重叠度 > 50% 时，背景色发生高亮反转。
2. **Radial Circle 实验室**：演示数学函数 `Math.hypot(dx, dy) < R1+R2`，加入性能对比面板，演示“平方和对比”与“开根号对比”在 10 万次循环中的性能差异（毫秒级测试报告直接在页面打印）。
3. **QuadTree (四叉树) 可视化实验室**：这可能是本平台最硬核的模块。屏幕上随机生成 2,000 个乱序飞行的粒子，背景绘制出一个随粒子密度**动态分裂**的四叉树网格！当用户拖拽一个大方块经过时，只有被方块触碰到的“树节点”会变色，从而极其直观地讲解大厂引擎的空间降维算法。

---

## 执行承诺与验收标准 (Acceptance Criteria)

1. **绝对的工程隔离**：所有底层的 Hook (`useDrag`, `useEventLogger`) 必须与 UI 视图层严格分离。
2. **0 误差的像素级还原**：所有的阴影使用带有不同 Alpha 通道的多层叠加 (`box-shadow: 0 1px 2px rgba(0,0,0,0.07), 0 2px 4px rgba...`)，拖拽弹性曲线符合 Apple Human Interface Guidelines (`cubic-bezier(0.2, 0.8, 0.2, 1)`)。
3. **真实教学价值**：如果读完这个章节，一个初级前端不能立刻写出一个无 bug、支持多端、满帧率的拖拽组件，算我的重构失败。

这份基于 API、架构、性能指标和脚本明细的极致蓝图，是否符合您对“高质量、细节拉满”的要求？只要您一句话，我将立刻开始创建 `EventLogger` 的核心底层代码，用真实的代码向您证明这不仅仅是纸上谈兵。
