import { Routes, Route, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import Layout from './components/Layout/Layout';

// Loading Component
const PageLoader = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', minHeight: '300px' }}>
    <div className="spinner" style={{ fontSize: '24px' }}>⚙️</div>
  </div>
);

const Home = lazy(() => import('./pages/Home'));

// Level 1
const L1Index = lazy(() => import('./pages/level1/index'));
const L1_MouseEvents = lazy(() => import('./pages/level1/L1_MouseEvents'));
const L1_BasicDrag = lazy(() => import('./pages/level1/L1_BasicDrag'));
const L1_Coordinates = lazy(() => import('./pages/level1/L1_Coordinates'));
const L1_HTML5DnD = lazy(() => import('./pages/level1/L1_HTML5DnD'));
const L1_DataTransfer = lazy(() => import('./pages/level1/L1_DataTransfer'));
const L1_CSSProperties = lazy(() => import('./pages/level1/L1_CSSProperties'));
const L1_Quiz = lazy(() => import('./pages/level1/L1_Quiz'));

// Level 2
const L2Index = lazy(() => import('./pages/level2/index'));
const L2_PointerEvents = lazy(() => import('./pages/level2/L2_PointerEvents'));
const L2_Constraints = lazy(() => import('./pages/level2/L2_Constraints'));
const L2_Collision = lazy(() => import('./pages/level2/L2_Collision'));
const L2_Sorting = lazy(() => import('./pages/level2/L2_Sorting'));
const L2_Animation = lazy(() => import('./pages/level2/L2_Animation'));
const L2_Touch = lazy(() => import('./pages/level2/L2_Touch'));
const L2_Quiz = lazy(() => import('./pages/level2/L2_Quiz'));

// Level 3
const L3Index = lazy(() => import('./pages/level3/index'));
const L3_NestedDrag = lazy(() => import('./pages/level3/L3_NestedDrag'));
const L3_Accessibility = lazy(() => import('./pages/level3/L3_Accessibility'));
const L3_FlipAnimation = lazy(() => import('./pages/level3/L3_FlipAnimation'));
const L3_UndoRedo = lazy(() => import('./pages/level3/L3_UndoRedo'));
const L3_AutoScroll = lazy(() => import('./pages/level3/L3_AutoScroll'));
const L3_Quiz = lazy(() => import('./pages/level3/L3_Quiz'));

// Level 4
const L4Index = lazy(() => import('./pages/level4/index'));
const L4_FileUpload = lazy(() => import('./pages/level4/L4_FileUpload'));
const L4_Canvas = lazy(() => import('./pages/level4/L4_Canvas'));
const L4_Performance = lazy(() => import('./pages/level4/L4_Performance'));
const L4_MultiTouch = lazy(() => import('./pages/level4/L4_MultiTouch'));
const L4_Quiz = lazy(() => import('./pages/level4/L4_Quiz'));

// Level 5
const L5Index = lazy(() => import('./pages/level5/index'));
const L5_Physics = lazy(() => import('./pages/level5/L5_Physics'));
const L5_3DDrag = lazy(() => import('./pages/level5/L5_3DDrag'));
const L5_Collaborative = lazy(() => import('./pages/level5/L5_Collaborative'));
const L5_InfiniteCanvas = lazy(() => import('./pages/level5/L5_InfiniteCanvas'));
const L5_Quiz = lazy(() => import('./pages/level5/L5_Quiz'));

function App() {
  return (
    <Layout>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<Home />} />

          {/* Level 1 — 基础篇 */}
          <Route path="/level1" element={<L1Index />} />
          <Route path="/level1/mouse-events" element={<L1_MouseEvents />} />
          <Route path="/level1/basic-drag" element={<L1_BasicDrag />} />
          <Route path="/level1/coordinates" element={<L1_Coordinates />} />
          <Route path="/level1/html5-dnd" element={<L1_HTML5DnD />} />
          <Route path="/level1/data-transfer" element={<L1_DataTransfer />} />
          <Route path="/level1/css-properties" element={<L1_CSSProperties />} />
          <Route path="/level1/quiz" element={<L1_Quiz />} />

          {/* Level 2 — 进阶篇 */}
          <Route path="/level2" element={<L2Index />} />
          <Route path="/level2/pointer-events" element={<L2_PointerEvents />} />
          <Route path="/level2/constraints" element={<L2_Constraints />} />
          <Route path="/level2/collision" element={<L2_Collision />} />
          <Route path="/level2/sorting" element={<L2_Sorting />} />
          <Route path="/level2/animation" element={<L2_Animation />} />
          <Route path="/level2/touch" element={<L2_Touch />} />
          <Route path="/level2/quiz" element={<L2_Quiz />} />

          {/* Level 3 — 大师篇 */}
          <Route path="/level3" element={<L3Index />} />
          <Route path="/level3/nested-drag" element={<L3_NestedDrag />} />
          <Route path="/level3/accessibility" element={<L3_Accessibility />} />
          <Route path="/level3/flip-animation" element={<L3_FlipAnimation />} />
          <Route path="/level3/undo-redo" element={<L3_UndoRedo />} />
          <Route path="/level3/auto-scroll" element={<L3_AutoScroll />} />
          <Route path="/level3/quiz" element={<L3_Quiz />} />

          {/* Level 4 — 专家篇 */}
          <Route path="/level4" element={<L4Index />} />
          <Route path="/level4/file-upload" element={<L4_FileUpload />} />
          <Route path="/level4/canvas" element={<L4_Canvas />} />
          <Route path="/level4/performance" element={<L4_Performance />} />
          <Route path="/level4/multi-touch" element={<L4_MultiTouch />} />
          <Route path="/level4/quiz" element={<L4_Quiz />} />

          {/* Level 5 — 前沿篇 */}
          <Route path="/level5" element={<L5Index />} />
          <Route path="/level5/physics" element={<L5_Physics />} />
          <Route path="/level5/3d-drag" element={<L5_3DDrag />} />
          <Route path="/level5/collaborative" element={<L5_Collaborative />} />
          <Route path="/level5/infinite-canvas" element={<L5_InfiniteCanvas />} />
          <Route path="/level5/quiz" element={<L5_Quiz />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </Layout>
  );
}

export default App;
