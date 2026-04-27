import { describe, it, expect } from 'vitest';
import { isAABBCollision, isPointInRect, getOverlapArea, findBestOverlap, isCircleCollision } from '../../utils/collision';

describe('Level 2: 碰撞检测算法', () => {
  it('AABB 碰撞检测应该正确识别重叠', () => {
    const rect1 = { x: 0, y: 0, width: 100, height: 100 };
    const rect2 = { x: 50, y: 50, width: 100, height: 100 }; // 交叉
    const rect3 = { x: 150, y: 150, width: 100, height: 100 }; // 不交叉

    expect(isAABBCollision(rect1, rect2)).toBe(true);
    expect(isAABBCollision(rect1, rect3)).toBe(false);
  });

  it('应该正确判断点是否在矩形内', () => {
    const rect = { x: 50, y: 50, width: 100, height: 100 };
    expect(isPointInRect({ x: 100, y: 100 }, rect)).toBe(true);
    expect(isPointInRect({ x: 10, y: 10 }, rect)).toBe(false);
    expect(isPointInRect({ x: 50, y: 50 }, rect)).toBe(true); // 边缘
  });

  it('应该正确计算两个矩形的重叠面积', () => {
    const rect1 = { x: 0, y: 0, width: 100, height: 100 };
    const rect2 = { x: 50, y: 50, width: 100, height: 100 };
    // 重叠区域是 { x:50, y:50, w:50, h:50 }
    expect(getOverlapArea(rect1, rect2)).toBe(2500);

    const rect3 = { x: 200, y: 200, width: 100, height: 100 };
    expect(getOverlapArea(rect1, rect3)).toBe(0);
  });

  it('应该找到重叠面积最大的目标', () => {
    const source = { x: 50, y: 50, width: 50, height: 50 };
    const targets = [
      { x: 0, y: 0, width: 60, height: 60 },      // 重叠 {x:50,y:50,w:10,h:10} = 100
      { x: 40, y: 40, width: 60, height: 60 },    // 重叠 {x:50,y:50,w:50,h:50} = 2500
      { x: 100, y: 100, width: 60, height: 60 },  // 重叠 0
    ];
    expect(findBestOverlap(source, targets)).toBe(1);
  });

  it('应该正确进行圆形碰撞检测', () => {
    expect(isCircleCollision({ x: 0, y: 0 }, 10, { x: 15, y: 0 }, 10)).toBe(true); // 距离15 < 20
    expect(isCircleCollision({ x: 0, y: 0 }, 10, { x: 25, y: 0 }, 10)).toBe(false); // 距离25 > 20
  });
});
