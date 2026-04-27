import type { TestSuite } from '../../components/TestRunner/TestRunner';
import { expectEqual, expectTrue } from '../../components/TestRunner/TestRunner';
import { distance, clampPoint } from '../../utils/coordinates';

export const level1TestSuite: TestSuite = {
  id: 'level1',
  title: '坐标系统基础',
  description: '测试对拖拽底层坐标系数学计算的掌握',
  tests: [
    {
      name: '计算两点之间的直线距离 (distance)',
      fn: () => {
        expectEqual(distance({ x: 0, y: 0 }, { x: 3, y: 4 }), 5, '勾股定理计算错误: 3,4 的斜边应为 5');
        expectEqual(distance({ x: 10, y: 10 }, { x: 10, y: 20 }), 10, '垂直距离计算错误');
      }
    },
    {
      name: '点在矩形边界内的钳制 (clampPoint)',
      fn: () => {
        const bounds = { x: 0, y: 0, width: 100, height: 100 };
        // 边界内
        expectEqual(clampPoint({ x: 50, y: 50 }, bounds), { x: 50, y: 50 }, '在边界内的点不应改变');
        // 超出左上角
        expectEqual(clampPoint({ x: -10, y: -20 }, bounds), { x: 0, y: 0 }, '超出左上的点应限制在 (0,0)');
        // 超出右下角
        expectEqual(clampPoint({ x: 150, y: 200 }, bounds), { x: 100, y: 100 }, '超出右下的点应限制在 (width,height)');
      }
    }
  ]
};
