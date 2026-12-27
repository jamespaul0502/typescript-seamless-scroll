import type { ScrollDirection, ScrollEase } from './types'

/** Maximum clone tracks computed automatically in `copyNum: 'auto'` mode. */
export const MAX_AUTO_COPIES = 20

/** Reference frame duration in milliseconds (60fps baseline). */
export const FRAME_DURATION_60FPS = 1000 / 60

/** Maximum frame delta-time clamp in milliseconds to prevent jumps after tab switch or jank. */
export const MAX_FRAME_DELTA_MS = 100

/** Check whether code is running in a browser environment (SSR-safe). */
export function isClient(): boolean {
  return typeof window !== 'undefined' && typeof document !== 'undefined'
}

/** Check whether `ResizeObserver` is available in the current environment. */
export function hasResizeObserver(): boolean {
  return typeof ResizeObserver !== 'undefined'
}

/** Check whether `window.matchMedia` is available in the current environment. */
export function hasMatchMedia(): boolean {
  return isClient() && typeof window.matchMedia === 'function'
}

/** Check whether the user currently prefers reduced motion (SSR-safe). */
export function getPrefersReducedMotion(): boolean {
  if (!hasMatchMedia()) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Clamp a numeric value within `[min, max]`. */
export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min
  if (value < min) return min
  if (value > max) return max
  return value
}

/** Read root `<html>` font-size in pixels for `rem` calculations (SSR-safe, fallback `16`). */
export function getRootFontSize(): number {
  if (!isClient() || typeof window.getComputedStyle !== 'function') {
    return 16
  }
  const raw = window.getComputedStyle(document.documentElement).fontSize
  const parsed = Number.parseFloat(raw)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 16
}

/** Resolve a length value into pixels, optionally converting from `rem`. */
export function resolveUnitSize(value: number, isRemUnit: boolean): number {
  if (!Number.isFinite(value) || value <= 0) {
    return 0
  }
  return isRemUnit ? value * getRootFontSize() : value
}

/** Format `ScrollEase` into a valid CSS timing function string. */
export function formatEase(ease: ScrollEase): string {
  if (Array.isArray(ease)) {
    const [x1, y1, x2, y2] = ease
    if (
      Number.isFinite(x1) &&
      Number.isFinite(y1) &&
      Number.isFinite(x2) &&
      Number.isFinite(y2)
    ) {
      return `cubic-bezier(${x1}, ${y1}, ${x2}, ${y2})`
    }
    return 'ease'
  }
  if (typeof ease === 'string' && ease.trim().length > 0) {
    return ease.trim()
  }
  return 'ease'
}

/** Return `true` when direction is horizontal (`'left'` or `'right'`). */
export function isHorizontalDirection(direction: ScrollDirection): boolean {
  return direction === 'left' || direction === 'right'
}

/** Return `true` when direction moves positively (`'down'` or `'right'`). */
export function isReverseDirection(direction: ScrollDirection): boolean {
  return direction === 'down' || direction === 'right'
}

/**
 * Normalize any pixel offset into the unified coordinate range `[-contentSize, 0]`.
 * - For `'up'` / `'left'`, the cycle start edge is `0` (range `(-contentSize, 0]`).
 * - For `'down'` / `'right'`, the cycle start edge is `-contentSize` (range `[-contentSize, 0)`),
 *   which is visually identical to `0` while avoiding an immediate false cycle wrap on frame 1.
 */
export function normalizeOffset(
  offset: number,
  contentSize: number,
  direction: ScrollDirection = 'up',
): number {
  if (!Number.isFinite(offset) || !Number.isFinite(contentSize) || contentSize <= 0) {
    return 0
  }
  let normalized = offset % contentSize
  if (normalized > 0) {
    normalized -= contentSize
  }
  if (normalized === 0) {
    return isReverseDirection(direction) ? -contentSize : 0
  }
  return normalized
}

/**
 * Calculate the number of clone tracks needed to fill `containerSize` with zero blank gaps.
 * Bounded to `[1, maxCopies]`.
 */
export function computeAutoCopyNum(
  containerSize: number,
  contentSize: number,
  maxCopies = MAX_AUTO_COPIES,
): number {
  if (!Number.isFinite(contentSize) || contentSize <= 0) {
    return 1
  }
  if (!Number.isFinite(containerSize) || containerSize <= 0) {
    return 1
  }
  return Math.min(maxCopies, Math.max(1, Math.ceil(containerSize / contentSize)))
}

/**
 * Check whether the optional `list` prop satisfies `limitScrollNum`.
 * When `list` is `undefined`, pure slot mode is enabled (`true`).
 */
export function meetsListLimit(
  list: readonly unknown[] | undefined,
  limitScrollNum: number,
): boolean {
  if (list === undefined) {
    return true
  }
  const threshold = Number.isFinite(limitScrollNum) && limitScrollNum > 0 ? limitScrollNum : 0
  return list.length > 0 && list.length >= threshold
}

/**
 * Measure an HTML element's rendered dimensions with fallbacks for non-layout test environments.
 */
export function measureElementSize(el: HTMLElement | null): { width: number; height: number } {
  if (!el) {
    return { width: 0, height: 0 }
  }
  const rect = typeof el.getBoundingClientRect === 'function' ? el.getBoundingClientRect() : null
  const width =
    rect && rect.width > 0 ? rect.width : el.offsetWidth || el.scrollWidth || 0
  const height =
    rect && rect.height > 0 ? rect.height : el.offsetHeight || el.scrollHeight || 0
  return { width, height }
}

/** SSR-safe `requestAnimationFrame` wrapper. */
export function requestFrame(callback: FrameRequestCallback): number {
  if (isClient() && typeof window.requestAnimationFrame === 'function') {
    return window.requestAnimationFrame(callback)
  }
  return setTimeout(() => callback(Date.now()), FRAME_DURATION_60FPS) as unknown as number
}

/** SSR-safe `cancelAnimationFrame` wrapper. */
export function cancelFrame(id: number): void {
  if (isClient() && typeof window.cancelAnimationFrame === 'function') {
    window.cancelAnimationFrame(id)
  } else {
    clearTimeout(id)
  }
}
