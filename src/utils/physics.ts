/**
 * 物理计算工具函数
 */

import type { Point } from './coordinates';

export interface Velocity {
  vx: number;
  vy: number;
}

/**
 * 线性插值
 */
export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

/**
 * 弹簧物理模拟
 * @param current 当前值
 * @param target 目标值
 * @param velocity 当前速度
 * @param stiffness 弹簧刚度 (0-1)
 * @param damping 阻尼系数 (0-1)
 * @returns [新位置, 新速度]
 */
export function springPhysics(
  current: number,
  target: number,
  velocity: number,
  stiffness: number = 0.1,
  damping: number = 0.8
): [number, number] {
  const force = (target - current) * stiffness;
  const newVelocity = (velocity + force) * damping;
  const newPosition = current + newVelocity;
  return [newPosition, newVelocity];
}

/**
 * 惯性模拟
 */
export function applyInertia(position: Point, velocity: Velocity, friction: number = 0.95): { position: Point; velocity: Velocity } {
  return {
    position: {
      x: position.x + velocity.vx,
      y: position.y + velocity.vy,
    },
    velocity: {
      vx: velocity.vx * friction,
      vy: velocity.vy * friction,
    },
  };
}

/**
 * 碰撞响应 — 弹性碰撞速度计算
 */
export function elasticCollision(
  v1: number, m1: number,
  v2: number, m2: number
): [number, number] {
  const newV1 = ((m1 - m2) * v1 + 2 * m2 * v2) / (m1 + m2);
  const newV2 = ((m2 - m1) * v2 + 2 * m1 * v1) / (m1 + m2);
  return [newV1, newV2];
}
