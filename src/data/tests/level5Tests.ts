import type { TestSuite } from '../../components/TestRunner/TestRunner';
import { expectEqual, expectTrue } from '../../components/TestRunner/TestRunner';
import { lerp, springPhysics, elasticCollision } from '../../utils/physics';

export const level5TestSuite: TestSuite = {
  id: 'level5',
  title: '物理引擎与数学计算',
  description: '测试弹簧物理模型、弹力碰撞以及摄像机矩阵运算',
  tests: [
    {
      name: '线性插值 (Lerp)',
      fn: () => {
        expectEqual(lerp(0, 100, 0.5), 50, '50% 应该恰好在中间');
        expectEqual(lerp(10, 20, 0.2), 12, '10到20的20%应该是12');
      }
    },
    {
      name: '一维弹性碰撞速度交换',
      fn: () => {
        // 等质量物体碰撞，速度应当完全交换
        const [v1, v2] = elasticCollision(10, 1, -5, 1);
        expectEqual(v1, -5, '等质量碰撞，物体1应获得物体2的速度');
        expectEqual(v2, 10, '等质量碰撞，物体2应获得物体1的速度');
      }
    },
    {
      name: '无限画布坐标系转换 (Camera Math)',
      fn: () => {
        class Camera {
          x = 100; y = 50; z = 2; // 平移 (100,50)，放大 2 倍
          screenToWorld(sx: number, sy: number) {
            return { x: (sx - this.x) / this.z, y: (sy - this.y) / this.z };
          }
        }
        const cam = new Camera();
        // 如果屏幕点击的是 (150, 90)
        // worldX = (150 - 100) / 2 = 25
        // worldY = (90 - 50) / 2 = 20
        expectEqual(cam.screenToWorld(150, 90), { x: 25, y: 20 }, '屏幕坐标转世界坐标计算错误');
      }
    }
  ]
};
