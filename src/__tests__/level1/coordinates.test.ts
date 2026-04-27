import { describe, it, expect } from 'vitest';
import { getMouseOffset, clampPoint, distance } from '../../utils/coordinates';

describe('Level 1: 坐标系统计算', () => {
  it('应该正确计算两点之间的距离', () => {
    expect(distance({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(5);
    expect(distance({ x: 10, y: 10 }, { x: 10, y: 20 })).toBe(10);
  });

  it('应该正确将坐标钳制在矩形边界内', () => {
    const bounds = { x: 0, y: 0, width: 100, height: 100 };
    // 在边界内
    expect(clampPoint({ x: 50, y: 50 }, bounds)).toEqual({ x: 50, y: 50 });
    // 超出左上角
    expect(clampPoint({ x: -10, y: -20 }, bounds)).toEqual({ x: 0, y: 0 });
    // 超出右下角
    expect(clampPoint({ x: 150, y: 200 }, bounds)).toEqual({ x: 100, y: 100 });
  });

  it('应该正确计算鼠标相对于元素的偏移量', () => {
    // 模拟 HTMLElement 的 getBoundingClientRect
    const mockElement = {
      getBoundingClientRect: () => ({ left: 50, top: 100, width: 200, height: 200 }),
    } as HTMLElement;

    const mockEvent = {
      clientX: 150,
      clientY: 150,
    } as MouseEvent;

    const offset = getMouseOffset(mockEvent, mockElement);
    expect(offset).toEqual({ x: 100, y: 50 });
  });
});
