import type { TestSuite } from '../../components/TestRunner/TestRunner';
import { expectEqual, expectTrue } from '../../components/TestRunner/TestRunner';

// 模拟简化的命令模式撤销栈逻辑
class MockUndoStack {
  stack: any[] = [];
  index: number = -1;
  execute(cmd: any) {
    this.stack = this.stack.slice(0, this.index + 1);
    this.stack.push(cmd);
    this.index++;
  }
  undo() { if (this.index >= 0) this.index--; }
  redo() { if (this.index < this.stack.length - 1) this.index++; }
  getCurrent() { return this.index >= 0 ? this.stack[this.index] : null; }
}

export const level3TestSuite: TestSuite = {
  id: 'level3',
  title: '高级交互逻辑',
  description: '测试撤销重做栈机制和自动滚动边界计算',
  tests: [
    {
      name: 'Undo/Redo 历史栈状态维护',
      fn: () => {
        const history = new MockUndoStack();
        history.execute('A');
        history.execute('B');
        expectEqual(history.getCurrent(), 'B', '最后执行的操作应该是 B');
        history.undo();
        expectEqual(history.getCurrent(), 'A', '撤销后应该是 A');
        history.redo();
        expectEqual(history.getCurrent(), 'B', '重做后应该是 B');
      }
    },
    {
      name: 'Undo 后的分支覆盖',
      fn: () => {
        const history = new MockUndoStack();
        history.execute('A');
        history.execute('B');
        history.undo(); // 回到A
        history.execute('C'); // 新分支覆盖B
        expectEqual(history.getCurrent(), 'C', '新操作应该覆盖被撤销的记录');
        expectEqual(history.stack.length, 2, '栈长应该为2 ([A, C])');
        expectEqual(history.stack[1], 'C');
      }
    },
    {
      name: '自动滚动速度计算边界',
      fn: () => {
        const EDGE_THRESHOLD = 50;
        const MAX_SPEED = 15;
        // 模拟计算 speed 的逻辑
        const calcSpeed = (dist: number) => {
          if (dist > EDGE_THRESHOLD) return 0;
          return MAX_SPEED * (1 - dist / EDGE_THRESHOLD);
        };
        expectEqual(calcSpeed(0), 15, '贴紧边缘时速度应该最大');
        expectEqual(calcSpeed(25), 7.5, '在一半阈值处速度应减半');
        expectEqual(calcSpeed(60), 0, '超出阈值不应该触发滚动');
      }
    }
  ]
};
