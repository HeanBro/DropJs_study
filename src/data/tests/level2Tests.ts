import type { TestSuite } from '../../components/TestRunner/TestRunner';
import { expectEqual, expectTrue } from '../../components/TestRunner/TestRunner';
import { isAABBCollision, isPointInRect, getOverlapArea, findBestOverlap, isCircleCollision } from '../../utils/collision';
import { arrayMove, arraySwap, getInsertIndex } from '../../utils/sorting';

export const level2TestSuite: TestSuite = {
  id: 'level2',
  title: '碰撞检测与排序算法',
  description: '测试 AABB 碰撞检测和拖拽排序的核心逻辑',
  tests: [
    {
      name: 'AABB 矩形碰撞检测',
      fn: () => {
        const rect1 = { x: 0, y: 0, width: 100, height: 100 };
        const rect2 = { x: 50, y: 50, width: 100, height: 100 };
        const rect3 = { x: 150, y: 150, width: 100, height: 100 };
        expectTrue(isAABBCollision(rect1, rect2), '交叉的矩形应该返回 true');
        expectTrue(!isAABBCollision(rect1, rect3), '不交叉的矩形应该返回 false');
      }
    },
    {
      name: '计算最大重叠面积 (findBestOverlap)',
      fn: () => {
        const source = { x: 50, y: 50, width: 50, height: 50 };
        const targets = [
          { x: 0, y: 0, width: 60, height: 60 },      // 重叠 {w:10,h:10} = 100
          { x: 40, y: 40, width: 60, height: 60 },    // 重叠 {w:50,h:50} = 2500
        ];
        expectEqual(findBestOverlap(source, targets), 1, '应该返回重叠面积最大的目标索引');
      }
    },
    {
      name: '数组元素移动 (arrayMove)',
      fn: () => {
        const arr = ['A', 'B', 'C', 'D'];
        expectEqual(arrayMove(arr, 2, 0), ['C', 'A', 'B', 'D'], '元素从索引2移动到0');
        expectEqual(arrayMove(arr, 0, 3), ['B', 'C', 'D', 'A'], '元素从头移动到尾');
      }
    }
  ]
};
