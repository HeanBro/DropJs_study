import { describe, it, expect } from 'vitest';
import { lerp, springPhysics, applyInertia, elasticCollision } from '../../utils/physics';

describe('Level 5: 物理引擎计算', () => {
  it('lerp 应该正确进行线性插值', () => {
    expect(lerp(0, 100, 0.5)).toBe(50);
    expect(lerp(10, 20, 0.2)).toBe(12);
    expect(lerp(0, 10, 0)).toBe(0);
    expect(lerp(0, 10, 1)).toBe(10);
  });

  it('springPhysics 应该正确计算弹簧受力后的位置和速度', () => {
    // 参数: current, target, velocity, stiffness, damping
    // current=0, target=100, v=0, stiffness=0.1, damping=1 (无阻尼)
    // f = (100 - 0) * 0.1 = 10; nv = (0 + 10) * 1 = 10; np = 0 + 10 = 10
    const [p1, v1] = springPhysics(0, 100, 0, 0.1, 1);
    expect(p1).toBe(10);
    expect(v1).toBe(10);

    // 第二帧
    // f = (100 - 10) * 0.1 = 9; nv = (10 + 9) * 1 = 19; np = 10 + 19 = 29
    const [p2, v2] = springPhysics(p1, 100, v1, 0.1, 1);
    expect(p2).toBe(29);
    expect(v2).toBe(19);
    
    // 带阻尼
    const [p3, v3] = springPhysics(0, 100, 0, 0.1, 0.8);
    expect(p3).toBe(8); // v = 10 * 0.8 = 8, p = 8
    expect(v3).toBe(8);
  });

  it('applyInertia 应该正确应用惯性和摩擦力', () => {
    const pos = { x: 10, y: 20 };
    const vel = { vx: 10, vy: -5 };
    const friction = 0.9;
    
    const next = applyInertia(pos, vel, friction);
    expect(next.position).toEqual({ x: 20, y: 15 });
    expect(next.velocity).toEqual({ vx: 9, vy: -4.5 });
  });

  it('elasticCollision 应该正确计算一维弹性碰撞速度', () => {
    // 两个质量相同的物体，一个静止，一个以10的速度撞击
    // 预期：速度交换
    const [v1, v2] = elasticCollision(10, 1, 0, 1);
    expect(v1).toBe(0);
    expect(v2).toBe(10);
    
    // 不同质量
    const [v3, v4] = elasticCollision(10, 2, -5, 1);
    // v3 = ((2-1)*10 + 2*1*(-5))/(2+1) = (10 - 10)/3 = 0
    // v4 = ((1-2)*(-5) + 2*2*10)/(2+1) = (5 + 40)/3 = 15
    expect(v3).toBeCloseTo(0);
    expect(v4).toBeCloseTo(15);
  });
});
