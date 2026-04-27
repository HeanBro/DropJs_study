/**
 * 坐标系统工具函数
 */

export interface Point {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * 获取元素相对于视口的位置
 */
export function getElementRect(el: HTMLElement): Rect {
  const rect = el.getBoundingClientRect();
  return { x: rect.left, y: rect.top, width: rect.width, height: rect.height };
}

/**
 * 获取鼠标相对于元素的偏移量
 */
export function getMouseOffset(event: MouseEvent | PointerEvent, element: HTMLElement): Point {
  const rect = element.getBoundingClientRect();
  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top,
  };
}

/**
 * 将页面坐标转换为客户端坐标
 */
export function pageToClient(pageX: number, pageY: number): Point {
  return {
    x: pageX - window.scrollX,
    y: pageY - window.scrollY,
  };
}

/**
 * 将客户端坐标转换为页面坐标
 */
export function clientToPage(clientX: number, clientY: number): Point {
  return {
    x: clientX + window.scrollX,
    y: clientY + window.scrollY,
  };
}

/**
 * 限制点在矩形区域内
 */
export function clampPoint(point: Point, bounds: Rect): Point {
  return {
    x: Math.max(bounds.x, Math.min(bounds.x + bounds.width, point.x)),
    y: Math.max(bounds.y, Math.min(bounds.y + bounds.height, point.y)),
  };
}

/**
 * 计算两点之间的距离
 */
export function distance(a: Point, b: Point): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}
