import type { TestSuite } from '../../components/TestRunner/TestRunner';
import { expectEqual, expectTrue } from '../../components/TestRunner/TestRunner';

// 空间哈希网格模拟
class SpatialHash {
  cellSize: number;
  grid: Map<string, any[]> = new Map();
  constructor(size: number) { this.cellSize = size; }
  key(x: number, y: number) { return `${Math.floor(x/this.cellSize)},${Math.floor(y/this.cellSize)}`; }
  insert(item: any) {
    const k = this.key(item.x, item.y);
    if (!this.grid.has(k)) this.grid.set(k, []);
    this.grid.get(k)!.push(item);
  }
  query(x: number, y: number) { return this.grid.get(this.key(x, y)) || []; }
}

export const level4TestSuite: TestSuite = {
  id: 'level4',
  title: '性能与数据结构',
  description: '测试 Canvas 点击检测和空间哈希网格算法',
  tests: [
    {
      name: '空间哈希网格 (Spatial Hashing) 插入与查询',
      fn: () => {
        const hash = new SpatialHash(100);
        const item1 = { id: 1, x: 50, y: 50 };
        const item2 = { id: 2, x: 120, y: 150 };
        const item3 = { id: 3, x: 80, y: 80 };
        
        hash.insert(item1);
        hash.insert(item2);
        hash.insert(item3);
        
        const cell0_0 = hash.query(60, 60);
        expectEqual(cell0_0.length, 2, '网格(0,0)应包含2个元素');
        expectTrue(cell0_0.some(i => i.id === 1), '应包含 item1');
        
        const cell1_1 = hash.query(150, 180);
        expectEqual(cell1_1.length, 1, '网格(1,1)应包含1个元素');
        expectEqual(cell1_1[0].id, 2, '应包含 item2');
      }
    },
    {
      name: 'Canvas 逆序 Hit Testing',
      fn: () => {
        const shapes = [
          { id: 'bottom', x: 0, y: 0, w: 100, h: 100 },
          { id: 'middle', x: 50, y: 50, w: 100, h: 100 },
          { id: 'top', x: 20, y: 20, w: 100, h: 100 },
        ];
        
        function hitTest(x: number, y: number) {
          // 必须逆序遍历以符合渲染层级
          for (let i = shapes.length - 1; i >= 0; i--) {
            const s = shapes[i];
            if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return s.id;
          }
          return null;
        }
        
        // 点击在三个都重叠的区域 (60, 60)
        expectEqual(hitTest(60, 60), 'top', '应该优先命中上层的图形');
      }
    }
  ]
};
