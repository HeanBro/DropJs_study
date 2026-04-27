import { describe, it, expect } from 'vitest';
import { arrayMove, getInsertIndex, arraySwap } from '../../utils/sorting';

describe('Level 2: 排序算法', () => {
  it('arrayMove 应该正确移动数组元素', () => {
    const arr = ['A', 'B', 'C', 'D'];
    expect(arrayMove(arr, 2, 0)).toEqual(['C', 'A', 'B', 'D']);
    expect(arrayMove(arr, 0, 3)).toEqual(['B', 'C', 'D', 'A']);
    // 原数组不应被修改
    expect(arr).toEqual(['A', 'B', 'C', 'D']);
  });

  it('arraySwap 应该正确交换数组元素', () => {
    const arr = [1, 2, 3, 4];
    expect(arraySwap(arr, 1, 3)).toEqual([1, 4, 3, 2]);
    expect(arr).toEqual([1, 2, 3, 4]);
  });

  it('getInsertIndex 应该根据鼠标Y坐标返回正确的插入位置', () => {
    // 假设有 3 个高度为 50，间距为 10 的列表项
    // item0: 0-50 (中点25)
    // item1: 60-110 (中点85)
    // item2: 120-170 (中点145)
    const items = [
      { top: 0, height: 50 },
      { top: 60, height: 50 },
      { top: 120, height: 50 },
    ];

    // 拖拽第一个元素(dragIndex=0)
    // Y=70，小于item1中点(85)，插入到索引1
    expect(getInsertIndex(70, items, 0)).toBe(1);

    // 拖拽第三个元素(dragIndex=2)
    // Y=10，小于item0中点(25)，插入到索引0
    expect(getInsertIndex(10, items, 2)).toBe(0);

    // Y=200，超过所有中点，插入到末尾
    expect(getInsertIndex(200, items, 0)).toBe(2);
  });
});
