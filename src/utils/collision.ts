/**
 * 碰撞检测工具函数
 */

import type { Rect, Point } from './coordinates';

/**
 * AABB 碰撞检测 — 两个矩形是否重叠
 */
export function isAABBCollision(a: Rect, b: Rect): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

/**
 * 点是否在矩形内
 */
export function isPointInRect(point: Point, rect: Rect): boolean {
  return (
    point.x >= rect.x &&
    point.x <= rect.x + rect.width &&
    point.y >= rect.y &&
    point.y <= rect.y + rect.height
  );
}

/**
 * 两个矩形的重叠面积
 */
export function getOverlapArea(a: Rect, b: Rect): number {
  const xOverlap = Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x));
  const yOverlap = Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));
  return xOverlap * yOverlap;
}

/**
 * 找到重叠面积最大的目标矩形索引
 */
export function findBestOverlap(source: Rect, targets: Rect[]): number {
  let bestIndex = -1;
  let bestArea = 0;
  for (let i = 0; i < targets.length; i++) {
    const area = getOverlapArea(source, targets[i]);
    if (area > bestArea) {
      bestArea = area;
      bestIndex = i;
    }
  }
  return bestIndex;
}

/**
 * 圆形碰撞检测
 */
export function isCircleCollision(
  center1: Point, radius1: number,
  center2: Point, radius2: number
): boolean {
  const dx = center1.x - center2.x;
  const dy = center1.y - center2.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  return dist < radius1 + radius2;
}
