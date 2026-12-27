import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  cancelFrame,
  clamp,
  computeAutoCopyNum,
  formatEase,
  FRAME_DURATION_60FPS,
  getPrefersReducedMotion,
  getRootFontSize,
  hasMatchMedia,
  hasResizeObserver,
  isClient,
  isHorizontalDirection,
  isReverseDirection,
  MAX_AUTO_COPIES,
  MAX_FRAME_DELTA_MS,
  measureElementSize,
  meetsListLimit,
  normalizeOffset,
  requestFrame,
  resolveUnitSize,
} from '../src/utils'

describe('src/utils.ts', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  describe('constants', () => {
    it('exports expected engine constants', () => {
      expect(MAX_AUTO_COPIES).toBe(20)
      expect(FRAME_DURATION_60FPS).toBeCloseTo(1000 / 60, 10)
      expect(MAX_FRAME_DELTA_MS).toBe(100)
    })
  })

  describe('SSR & environment guards', () => {
    it('detects client environment when window and document exist', () => {
      expect(isClient()).toBe(true)
    })

    it('returns false for isClient when window or document is undefined', () => {
      vi.stubGlobal('window', undefined)
      expect(isClient()).toBe(false)

      vi.unstubAllGlobals()
      vi.stubGlobal('document', undefined)
      expect(isClient()).toBe(false)
    })

    it('detects ResizeObserver availability', () => {
      vi.stubGlobal('ResizeObserver', class {})
      expect(hasResizeObserver()).toBe(true)

      vi.stubGlobal('ResizeObserver', undefined)
      expect(hasResizeObserver()).toBe(false)
    })

    it('detects matchMedia availability and reduced-motion preference', () => {
      const matchMediaMock = vi.fn().mockReturnValue({ matches: true })
      vi.spyOn(window, 'matchMedia').mockImplementation(matchMediaMock)

      expect(hasMatchMedia()).toBe(true)
      expect(getPrefersReducedMotion()).toBe(true)
      expect(matchMediaMock).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)')

      matchMediaMock.mockReturnValue({ matches: false })
      expect(getPrefersReducedMotion()).toBe(false)
    })

    it('returns false for hasMatchMedia and getPrefersReducedMotion when matchMedia is missing or SSR', () => {
      const original = window.matchMedia
      Object.defineProperty(window, 'matchMedia', {
        configurable: true,
        value: undefined,
      })
      expect(hasMatchMedia()).toBe(false)
      expect(getPrefersReducedMotion()).toBe(false)

      Object.defineProperty(window, 'matchMedia', {
        configurable: true,
        value: original,
      })

      vi.stubGlobal('window', undefined)
      expect(hasMatchMedia()).toBe(false)
      expect(getPrefersReducedMotion()).toBe(false)
    })
  })

  describe('clamp', () => {
    it('clamps values within [min, max]', () => {
      expect(clamp(50, 0, 100)).toBe(50)
      expect(clamp(-10, 0, 100)).toBe(0)
      expect(clamp(150, 0, 100)).toBe(100)
      expect(clamp(0, 0, 100)).toBe(0)
      expect(clamp(100, 0, 100)).toBe(100)
    })

    it('returns min for non-finite inputs (NaN, Infinity, -Infinity)', () => {
      expect(clamp(Number.NaN, 5, 10)).toBe(5)
      expect(clamp(Number.POSITIVE_INFINITY, 5, 10)).toBe(5)
      expect(clamp(Number.NEGATIVE_INFINITY, 5, 10)).toBe(5)
    })
  })

  describe('getRootFontSize & resolveUnitSize', () => {
    it('reads root fontSize from computed style and converts rem values', () => {
      vi.spyOn(window, 'getComputedStyle').mockReturnValue({
        fontSize: '20px',
      } as CSSStyleDeclaration)

      expect(getRootFontSize()).toBe(20)
      expect(resolveUnitSize(2.5, true)).toBe(50)
      expect(resolveUnitSize(2.5, false)).toBe(2.5)
    })

    it('falls back to 16px when computed fontSize is invalid, zero, negative, or SSR', () => {
      vi.spyOn(window, 'getComputedStyle').mockReturnValue({
        fontSize: '',
      } as CSSStyleDeclaration)
      expect(getRootFontSize()).toBe(16)
      expect(resolveUnitSize(2, true)).toBe(32)

      vi.spyOn(window, 'getComputedStyle').mockReturnValue({
        fontSize: '0px',
      } as CSSStyleDeclaration)
      expect(getRootFontSize()).toBe(16)

      vi.spyOn(window, 'getComputedStyle').mockReturnValue({
        fontSize: '-12px',
      } as CSSStyleDeclaration)
      expect(getRootFontSize()).toBe(16)

      vi.stubGlobal('window', undefined)
      expect(getRootFontSize()).toBe(16)
      expect(resolveUnitSize(3, true)).toBe(48)
    })

    it('returns 0 for non-positive or non-finite values', () => {
      expect(resolveUnitSize(0, false)).toBe(0)
      expect(resolveUnitSize(-10, false)).toBe(0)
      expect(resolveUnitSize(-2, true)).toBe(0)
      expect(resolveUnitSize(Number.NaN, true)).toBe(0)
      expect(resolveUnitSize(Number.POSITIVE_INFINITY, false)).toBe(0)
    })
  })

  describe('formatEase', () => {
    it('formats valid CSS timing function strings and trims whitespace', () => {
      expect(formatEase('linear')).toBe('linear')
      expect(formatEase('  ease-in-out  ')).toBe('ease-in-out')
      expect(formatEase('cubic-bezier(0.25, 0.1, 0.25, 1)')).toBe(
        'cubic-bezier(0.25, 0.1, 0.25, 1)',
      )
    })

    it('falls back to "ease" for empty or whitespace-only strings', () => {
      expect(formatEase('')).toBe('ease')
      expect(formatEase('   ')).toBe('ease')
    })

    it('converts 4-number tuples into cubic-bezier() strings', () => {
      expect(formatEase([0.42, 0, 0.58, 1])).toBe('cubic-bezier(0.42, 0, 0.58, 1)')
      expect(formatEase([0.1, -0.6, 0.2, 1.5])).toBe('cubic-bezier(0.1, -0.6, 0.2, 1.5)')
    })

    it('falls back to "ease" when a tuple contains non-finite numbers', () => {
      expect(formatEase([Number.NaN, 0, 1, 1])).toBe('ease')
      expect(formatEase([0, Number.POSITIVE_INFINITY, 1, 1])).toBe('ease')
    })
  })

  describe('direction helpers', () => {
    it('identifies horizontal vs vertical directions', () => {
      expect(isHorizontalDirection('left')).toBe(true)
      expect(isHorizontalDirection('right')).toBe(true)
      expect(isHorizontalDirection('up')).toBe(false)
      expect(isHorizontalDirection('down')).toBe(false)
    })

    it('identifies reverse (positive movement) directions', () => {
      expect(isReverseDirection('down')).toBe(true)
      expect(isReverseDirection('right')).toBe(true)
      expect(isReverseDirection('up')).toBe(false)
      expect(isReverseDirection('left')).toBe(false)
    })
  })

  describe('normalizeOffset', () => {
    it('normalizes offsets for forward directions ("up" and "left") into (-contentSize, 0]', () => {
      expect(Object.is(normalizeOffset(0, 100, 'up'), 0)).toBe(true)
      expect(Object.is(normalizeOffset(-100, 100, 'up'), 0)).toBe(true)
      expect(Object.is(normalizeOffset(100, 100, 'left'), 0)).toBe(true)
      expect(normalizeOffset(-30, 100, 'up')).toBe(-30)
      expect(normalizeOffset(-130, 100, 'left')).toBe(-30)
      expect(normalizeOffset(30, 100, 'up')).toBe(-70)
      expect(normalizeOffset(230, 100, 'up')).toBe(-70)
    })

    it('normalizes offsets for reverse directions ("down" and "right") into [-contentSize, 0)', () => {
      expect(normalizeOffset(0, 100, 'down')).toBe(-100)
      expect(normalizeOffset(-100, 100, 'right')).toBe(-100)
      expect(normalizeOffset(100, 100, 'down')).toBe(-100)
      expect(normalizeOffset(-30, 100, 'down')).toBe(-30)
      expect(normalizeOffset(-250, 100, 'right')).toBe(-50)
      expect(normalizeOffset(30, 100, 'down')).toBe(-70)
    })

    it('returns 0 for non-finite inputs or non-positive contentSize', () => {
      expect(normalizeOffset(Number.NaN, 100, 'up')).toBe(0)
      expect(normalizeOffset(50, 0, 'down')).toBe(0)
      expect(normalizeOffset(50, -100, 'left')).toBe(0)
      expect(normalizeOffset(50, Number.NaN, 'right')).toBe(0)
    })
  })

  describe('computeAutoCopyNum', () => {
    it('calculates exact clone count to cover container without gaps', () => {
      expect(computeAutoCopyNum(200, 500)).toBe(1)
      expect(computeAutoCopyNum(500, 500)).toBe(1)
      expect(computeAutoCopyNum(800, 200)).toBe(4)
      expect(computeAutoCopyNum(800, 150)).toBe(6)
    })

    it('clamps clone count to [1, MAX_AUTO_COPIES] and respects custom maxCopies', () => {
      expect(computeAutoCopyNum(5000, 10)).toBe(MAX_AUTO_COPIES)
      expect(computeAutoCopyNum(5000, 10, 5)).toBe(5)
    })

    it('falls back to 1 when sizes are non-positive or non-finite', () => {
      expect(computeAutoCopyNum(0, 100)).toBe(1)
      expect(computeAutoCopyNum(-100, 100)).toBe(1)
      expect(computeAutoCopyNum(200, 0)).toBe(1)
      expect(computeAutoCopyNum(200, -50)).toBe(1)
      expect(computeAutoCopyNum(Number.NaN, 100)).toBe(1)
      expect(computeAutoCopyNum(200, Number.POSITIVE_INFINITY)).toBe(1)
    })
  })

  describe('meetsListLimit', () => {
    it('enables pure slot mode when list is undefined', () => {
      expect(meetsListLimit(undefined, 0)).toBe(true)
      expect(meetsListLimit(undefined, 5)).toBe(true)
      expect(meetsListLimit(undefined, 999)).toBe(true)
    })

    it('gates scrolling by list length and limitScrollNum when list is provided', () => {
      expect(meetsListLimit([], 0)).toBe(false)
      expect(meetsListLimit([], 1)).toBe(false)
      expect(meetsListLimit([1, 2], 3)).toBe(false)
      expect(meetsListLimit([1, 2, 3], 3)).toBe(true)
      expect(meetsListLimit([1, 2, 3, 4], 3)).toBe(true)
      expect(meetsListLimit([1], 0)).toBe(true)
      expect(meetsListLimit([1], -5)).toBe(true)
      expect(meetsListLimit([1], Number.NaN)).toBe(true)
    })
  })

  describe('measureElementSize', () => {
    it('returns zeros for null elements', () => {
      expect(measureElementSize(null)).toEqual({ width: 0, height: 0 })
    })

    it('prefers getBoundingClientRect when dimensions are positive', () => {
      const el = document.createElement('div')
      el.getBoundingClientRect = () =>
        ({
          width: 320.5,
          height: 140.25,
        }) as DOMRect
      expect(measureElementSize(el)).toEqual({ width: 320.5, height: 140.25 })
    })

    it('falls back to offsetWidth/offsetHeight and scrollWidth/scrollHeight', () => {
      const el = document.createElement('div')
      el.getBoundingClientRect = () => ({ width: 0, height: 0 }) as DOMRect
      Object.defineProperty(el, 'offsetWidth', { configurable: true, get: () => 240 })
      Object.defineProperty(el, 'offsetHeight', { configurable: true, get: () => 0 })
      Object.defineProperty(el, 'scrollHeight', { configurable: true, get: () => 180 })

      expect(measureElementSize(el)).toEqual({ width: 240, height: 180 })

      const el2 = document.createElement('div')
      el2.getBoundingClientRect = () => ({ width: 0, height: 0 }) as DOMRect
      Object.defineProperty(el2, 'offsetWidth', { configurable: true, get: () => 0 })
      Object.defineProperty(el2, 'scrollWidth', { configurable: true, get: () => 310 })
      Object.defineProperty(el2, 'offsetHeight', { configurable: true, get: () => 0 })
      Object.defineProperty(el2, 'scrollHeight', { configurable: true, get: () => 0 })

      expect(measureElementSize(el2)).toEqual({ width: 310, height: 0 })
    })
  })

  describe('requestFrame & cancelFrame', () => {
    it('delegates to window.requestAnimationFrame and cancelAnimationFrame when available', () => {
      const rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(42)
      const cafSpy = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {})

      const cb = vi.fn()
      const id = requestFrame(cb)
      expect(id).toBe(42)
      expect(rafSpy).toHaveBeenCalledWith(cb)

      cancelFrame(id)
      expect(cafSpy).toHaveBeenCalledWith(42)
    })

    it('falls back to setTimeout/clearTimeout in non-browser or missing-rAF environments', () => {
      vi.useFakeTimers()
      vi.stubGlobal('window', undefined)

      const cb = vi.fn()
      requestFrame(cb)
      vi.advanceTimersByTime(Math.ceil(FRAME_DURATION_60FPS))
      expect(cb).toHaveBeenCalledTimes(1)

      const cb2 = vi.fn()
      const id2 = requestFrame(cb2)
      cancelFrame(id2)
      vi.advanceTimersByTime(100)
      expect(cb2).not.toHaveBeenCalled()
    })
  })
})
