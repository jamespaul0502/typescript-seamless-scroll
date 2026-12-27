import { effectScope, nextTick, ref } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useSeamlessScroll } from '../src/composables/useSeamlessScroll'
import type { CopyNumOption, ScrollDirection, ScrollEase, UseSeamlessScrollOptions } from '../src/types'
import {
  createMatchMediaMock,
  createMockTouchEvent,
  createRafController,
  createResizeObserverMock,
  mockElementSize,
  setDocumentHidden,
  type MatchMediaMockController,
  type RafController,
  type ResizeObserverMockController,
} from './testUtils'

interface HarnessOptions extends Omit<UseSeamlessScrollOptions, 'wrapRef' | 'slotRef'> {
  wrapSize?: { width: number; height: number }
  slotSize?: { width: number; height: number }
}

function createComposableHarness(options: HarnessOptions = {}) {
  const {
    wrapSize = { width: 400, height: 200 },
    slotSize = { width: 400, height: 100 },
    ...composableOptions
  } = options

  const wrapEl = document.createElement('div')
  const slotEl = document.createElement('div')
  mockElementSize(wrapEl, wrapSize)
  mockElementSize(slotEl, slotSize)

  const wrapRef = ref<HTMLElement | null>(wrapEl)
  const slotRef = ref<HTMLElement | null>(slotEl)

  const scope = effectScope()
  const result = scope.run(() =>
    useSeamlessScroll({
      wrapRef,
      slotRef,
      ...composableOptions,
    }),
  )!

  return {
    scope,
    wrapEl,
    slotEl,
    wrapRef,
    slotRef,
    ...result,
  }
}

describe('useSeamlessScroll composable', () => {
  let raf: RafController
  let ro: ResizeObserverMockController
  let matchMedia: MatchMediaMockController

  beforeEach(() => {
    vi.useFakeTimers()
    setDocumentHidden(false, false)
    matchMedia = createMatchMediaMock(false)
    ro = createResizeObserverMock()
    raf = createRafController(0)
  })

  afterEach(() => {
    raf.restore()
    ro.restore()
    matchMedia.restore()
    setDocumentHidden(false, false)
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  describe('all 4 directions, wraparound remainder, and loop callbacks', () => {
    it('scrolls "up": starts at 0, moves negatively, preserves fractional remainder, and emits count & scroll-end', () => {
      const onCount = vi.fn()
      const onScrollEnd = vi.fn()
      const h = createComposableHarness({
        direction: 'up',
        step: 3,
        wrapSize: { width: 300, height: 200 },
        slotSize: { width: 300, height: 100 },
        onCount,
        onScrollEnd,
      })

      expect(h.xPos.value).toBe(0)
      expect(h.yPos.value).toBe(0)
      expect(h.isHorizontal.value).toBe(false)
      expect(h.isScrolling.value).toBe(true)

      // Frame 1 establishes initial timestamp baseline (0 delta)
      raf.flushCurrent(0)
      expect(h.yPos.value).toBe(0)

      // 33 frames at 60Hz -> 33 * 3 = 99px
      raf.advanceFrames(33, 1000 / 60)
      expect(h.yPos.value).toBeCloseTo(-99, 6)
      expect(h.loopCount.value).toBe(0)

      // Frame 34 -> moves 3px past -100 to -102, wraps cleanly to -2
      raf.advanceFrames(1, 1000 / 60)
      expect(h.yPos.value).toBeCloseTo(-2, 6)
      expect(h.xPos.value).toBe(0)
      expect(h.loopCount.value).toBe(1)
      expect(onCount).toHaveBeenCalledTimes(1)
      expect(onCount).toHaveBeenCalledWith(1)
      expect(onScrollEnd).toHaveBeenCalledWith(1)

      h.scope.stop()
    })

    it('scrolls "down": starts at -contentHeight, moves positively, preserves remainder, and emits callbacks', () => {
      const onCount = vi.fn()
      const onScrollEnd = vi.fn()
      const h = createComposableHarness({
        direction: 'down',
        step: 3,
        wrapSize: { width: 300, height: 200 },
        slotSize: { width: 300, height: 100 },
        onCount,
        onScrollEnd,
      })

      expect(h.xPos.value).toBe(0)
      expect(h.yPos.value).toBe(-100)

      raf.flushCurrent(0)
      raf.advanceFrames(33, 1000 / 60)
      expect(h.yPos.value).toBeCloseTo(-1, 6)
      expect(h.loopCount.value).toBe(0)

      // +3 -> +2 wraps to -98
      raf.advanceFrames(1, 1000 / 60)
      expect(h.yPos.value).toBeCloseTo(-98, 6)
      expect(h.loopCount.value).toBe(1)
      expect(onCount).toHaveBeenCalledWith(1)
      expect(onScrollEnd).toHaveBeenCalledWith(1)

      h.scope.stop()
    })

    it('scrolls "left": starts at 0, moves negatively along X, preserves remainder, and emits callbacks', () => {
      const onCount = vi.fn()
      const onScrollEnd = vi.fn()
      const h = createComposableHarness({
        direction: 'left',
        step: 3,
        wrapSize: { width: 400, height: 100 },
        slotSize: { width: 100, height: 100 },
        onCount,
        onScrollEnd,
      })

      expect(h.xPos.value).toBe(0)
      expect(h.yPos.value).toBe(0)
      expect(h.isHorizontal.value).toBe(true)

      raf.flushCurrent(0)
      raf.advanceFrames(34, 1000 / 60)

      expect(h.xPos.value).toBeCloseTo(-2, 6)
      expect(h.yPos.value).toBe(0)
      expect(h.loopCount.value).toBe(1)
      expect(onCount).toHaveBeenCalledWith(1)
      expect(onScrollEnd).toHaveBeenCalledWith(1)

      h.scope.stop()
    })

    it('scrolls "right": starts at -contentWidth, moves positively along X, preserves remainder, and emits callbacks', () => {
      const onCount = vi.fn()
      const onScrollEnd = vi.fn()
      const h = createComposableHarness({
        direction: 'right',
        step: 3,
        wrapSize: { width: 400, height: 100 },
        slotSize: { width: 100, height: 100 },
        onCount,
        onScrollEnd,
      })

      expect(h.xPos.value).toBe(-100)
      expect(h.yPos.value).toBe(0)

      // Advance horizontally in 'right' direction
      raf.flushCurrent(0)
      raf.advanceFrames(34, 1000 / 60)

      expect(h.xPos.value).toBeCloseTo(-98, 6)
      expect(h.yPos.value).toBe(0)
      expect(h.loopCount.value).toBe(1)
      expect(onCount).toHaveBeenCalledWith(1)
      expect(onScrollEnd).toHaveBeenCalledWith(1)

      h.scope.stop()
    })

    it('supports same-axis direction reversal ("up" <-> "down") while preserving current offset', async () => {
      const direction = ref<ScrollDirection>('up')
      const h = createComposableHarness({
        direction,
        step: 5,
        wrapSize: { width: 300, height: 200 },
        slotSize: { width: 300, height: 100 },
      })

      raf.flushCurrent(0)
      raf.advanceFrames(6, 1000 / 60)
      expect(h.yPos.value).toBeCloseTo(-30, 6)

      // Reverse to 'down' without axis reset
      direction.value = 'down'
      await nextTick()
      expect(h.yPos.value).toBeCloseTo(-30, 6)

      raf.flushCurrent(raf.now)
      raf.advanceFrames(2, 1000 / 60)
      expect(h.yPos.value).toBeCloseTo(-20, 6)

      h.scope.stop()
    })

    it('pauses when step is 0 and resumes when step becomes positive', async () => {
      const step = ref(0)
      const h = createComposableHarness({
        step,
        wrapSize: { width: 300, height: 200 },
        slotSize: { width: 300, height: 100 },
      })

      await nextTick()
      expect(h.isScrolling.value).toBe(false)

      step.value = 2
      await nextTick()
      expect(h.isScrolling.value).toBe(true)

      h.scope.stop()
    })
  })

  describe('delta-time normalization & dt clamping', () => {
    it('moves identical distance over 1000ms at 60Hz, 120Hz, and 144Hz', () => {
      const measureDistance = (hz: number): number => {
        const localRaf = createRafController(0)
        const h = createComposableHarness({
          direction: 'up',
          step: 2,
          wrapSize: { width: 300, height: 200 },
          slotSize: { width: 300, height: 1000 },
        })
        localRaf.flushCurrent(0)
        localRaf.advanceFrames(hz, 1000 / hz)
        const moved = Math.abs(h.yPos.value)
        h.scope.stop()
        localRaf.restore()
        return moved
      }

      // Restore default beforeEach raf temporarily while running isolated controllers
      raf.restore()
      const dist60 = measureDistance(60)
      const dist120 = measureDistance(120)
      const dist144 = measureDistance(144)
      raf = createRafController(0)

      // step = 2 -> 2 * 60 = 120 px/sec
      expect(dist60).toBeCloseTo(120, 5)
      expect(dist120).toBeCloseTo(120, 5)
      expect(dist144).toBeCloseTo(120, 5)
      expect(dist60).toBeCloseTo(dist120, 5)
      expect(dist60).toBeCloseTo(dist144, 5)
    })

    it('clamps dt at 100ms after a long tab sleep gap', () => {
      const h = createComposableHarness({
        direction: 'up',
        step: 2,
        wrapSize: { width: 300, height: 200 },
        slotSize: { width: 300, height: 1000 },
      })

      raf.flushCurrent(0)
      // Simulate 5000ms jump in rAF timestamp
      raf.step(5000)

      // Clamped dt = 100ms -> 2 * (100 / (1000/60)) = 12px (NOT 600px)
      expect(h.yPos.value).toBeCloseTo(-12, 6)

      h.scope.stop()
    })
  })

  describe('drift-free single-step pause (singleHeight / singleWidth / isRemUnit)', () => {
    it('aligns exactly at singleHeight even when not divisible by step, pauses for singleWaitTime, and resumes', () => {
      const h = createComposableHarness({
        direction: 'up',
        step: 3,
        singleHeight: 50,
        singleWaitTime: 1000,
        wrapSize: { width: 300, height: 200 },
        slotSize: { width: 300, height: 200 },
      })

      raf.flushCurrent(0)
      // 16 frames * 3px = 48px
      raf.advanceFrames(16, 1000 / 60)
      expect(h.yPos.value).toBeCloseTo(-48, 6)
      expect(h.isScrolling.value).toBe(true)

      // 17th frame clamps moveDelta from 3px to remaining 2px -> exact -50
      raf.advanceFrames(1, 1000 / 60)
      expect(h.yPos.value).toBe(-50)
      expect(h.isScrolling.value).toBe(false)
      expect(raf.pendingCount).toBe(0)

      // Remains paused during wait window
      vi.advanceTimersByTime(999)
      expect(h.isScrolling.value).toBe(false)
      expect(h.yPos.value).toBe(-50)

      // Resumes at 1000ms
      vi.advanceTimersByTime(1)
      expect(h.isScrolling.value).toBe(true)
      expect(raf.pendingCount).toBe(1)

      // Advance another 17 frames (+1 baseline frame) -> stops cleanly at exact -100
      raf.flushCurrent(raf.now + 1000)
      raf.advanceFrames(17, 1000 / 60)
      expect(h.yPos.value).toBe(-100)
      expect(h.isScrolling.value).toBe(false)

      h.scope.stop()
    })

    it('aligns exactly at singleHeight in reverse "down" direction', () => {
      const h = createComposableHarness({
        direction: 'down',
        step: 3,
        singleHeight: 50,
        singleWaitTime: 400,
        wrapSize: { width: 300, height: 200 },
        slotSize: { width: 300, height: 200 },
      })

      expect(h.yPos.value).toBe(-200)
      raf.flushCurrent(0)
      raf.advanceFrames(17, 1000 / 60)
      expect(h.yPos.value).toBe(-150)
      expect(h.isScrolling.value).toBe(false)

      vi.advanceTimersByTime(400)
      expect(h.isScrolling.value).toBe(true)

      h.scope.stop()
    })

    it('aligns exactly at singleWidth for horizontal scrolling', () => {
      const h = createComposableHarness({
        direction: 'left',
        step: 4,
        singleWidth: 70,
        singleWaitTime: 500,
        wrapSize: { width: 400, height: 100 },
        slotSize: { width: 280, height: 100 },
      })

      raf.flushCurrent(0)
      // 17 frames * 4 = 68; 18th frame clamps to 2 -> exact -70
      raf.advanceFrames(18, 1000 / 60)
      expect(h.xPos.value).toBe(-70)
      expect(h.isScrolling.value).toBe(false)

      vi.advanceTimersByTime(500)
      expect(h.isScrolling.value).toBe(true)

      h.scope.stop()
    })

    it('resolves singleHeight in rem units when isRemUnit is true', () => {
      vi.spyOn(window, 'getComputedStyle').mockReturnValue({
        fontSize: '20px',
      } as CSSStyleDeclaration)

      const h = createComposableHarness({
        direction: 'up',
        step: 3,
        singleHeight: 2.5, // 2.5rem * 20px = 50px
        isRemUnit: true,
        singleWaitTime: 300,
        wrapSize: { width: 300, height: 200 },
        slotSize: { width: 300, height: 200 },
      })

      raf.flushCurrent(0)
      raf.advanceFrames(17, 1000 / 60)
      expect(h.yPos.value).toBe(-50)
      expect(h.isScrolling.value).toBe(false)

      h.scope.stop()
    })

    it('resumes immediately if singleHeight is dynamically cleared to 0 during wait', async () => {
      const singleHeight = ref(50)
      const h = createComposableHarness({
        direction: 'up',
        step: 10,
        singleHeight,
        singleWaitTime: 2000,
        wrapSize: { width: 300, height: 200 },
        slotSize: { width: 300, height: 200 },
      })

      raf.flushCurrent(0)
      raf.advanceFrames(5, 1000 / 60)
      expect(h.yPos.value).toBe(-50)
      expect(h.isScrolling.value).toBe(false)

      singleHeight.value = 0
      await nextTick()
      expect(h.isScrolling.value).toBe(true)

      h.scope.stop()
    })
  })

  describe('hover, wheel, and touch interactions', () => {
    it('pauses on mouseenter and resumes on mouseleave when hover=true, emitting onHoverChange', () => {
      const onHoverChange = vi.fn()
      const h = createComposableHarness({
        hover: true,
        onHoverChange,
      })

      expect(h.isScrolling.value).toBe(true)
      h.handlers.onMouseenter()
      expect(h.isHovered.value).toBe(true)
      expect(h.isScrolling.value).toBe(false)
      expect(onHoverChange).toHaveBeenCalledWith(true)

      h.handlers.onMouseleave()
      expect(h.isHovered.value).toBe(false)
      expect(h.isScrolling.value).toBe(true)
      expect(onHoverChange).toHaveBeenCalledWith(false)

      h.scope.stop()
    })

    it('tracks isHovered and emits onHoverChange without pausing when hover=false', () => {
      const onHoverChange = vi.fn()
      const h = createComposableHarness({
        hover: false,
        onHoverChange,
      })

      h.handlers.onMouseenter()
      expect(h.isHovered.value).toBe(true)
      expect(h.isScrolling.value).toBe(true)
      expect(onHoverChange).toHaveBeenCalledWith(true)

      h.handlers.onMouseleave()
      expect(h.isHovered.value).toBe(false)
      expect(onHoverChange).toHaveBeenCalledWith(false)

      h.scope.stop()
    })

    it('shifts vertical & horizontal offsets on wheel with preventDefault and wraparound', () => {
      const direction = ref<ScrollDirection>('up')
      const h = createComposableHarness({
        direction,
        wheel: true,
        wheelStep: 30,
        wrapSize: { width: 300, height: 200 },
        slotSize: { width: 100, height: 100 },
      })

      const wheelDown = new WheelEvent('wheel', { deltaY: 120, cancelable: true })
      const preventSpy = vi.spyOn(wheelDown, 'preventDefault')
      h.handlers.onWheel(wheelDown)
      expect(preventSpy).toHaveBeenCalledTimes(1)
      expect(h.yPos.value).toBe(-30)

      // Wheel up wraps past 0 into [-100, 0] -> -30 + 30 = 0, then +30 -> -70
      h.handlers.onWheel(new WheelEvent('wheel', { deltaY: -120, cancelable: true }))
      expect(h.yPos.value).toBe(0)
      h.handlers.onWheel(new WheelEvent('wheel', { deltaY: -120, cancelable: true }))
      expect(h.yPos.value).toBe(-70)

      // Zero delta does nothing and does not call preventDefault
      const zeroWheel = new WheelEvent('wheel', { deltaY: 0, cancelable: true })
      const zeroPrevent = vi.spyOn(zeroWheel, 'preventDefault')
      h.handlers.onWheel(zeroWheel)
      expect(zeroPrevent).not.toHaveBeenCalled()

      // Switch to horizontal -> prefers deltaX, falls back to deltaY
      const hHoriz = createComposableHarness({
        direction: 'left',
        wheel: true,
        wheelStep: 25,
        wrapSize: { width: 300, height: 100 },
        slotSize: { width: 100, height: 100 },
      })
      hHoriz.handlers.onWheel(new WheelEvent('wheel', { deltaX: 50, deltaY: -50, cancelable: true }))
      expect(hHoriz.xPos.value).toBe(-25)

      hHoriz.handlers.onWheel(new WheelEvent('wheel', { deltaX: 0, deltaY: 50, cancelable: true }))
      expect(hHoriz.xPos.value).toBe(-50)

      h.scope.stop()
      hHoriz.scope.stop()
    })

    it('ignores wheel when wheel=false', () => {
      const h = createComposableHarness({ wheel: false })
      const event = new WheelEvent('wheel', { deltaY: 100, cancelable: true })
      const preventSpy = vi.spyOn(event, 'preventDefault')

      h.handlers.onWheel(event)
      expect(preventSpy).not.toHaveBeenCalled()
      expect(h.yPos.value).toBe(0)

      h.scope.stop()
    })

    it('supports touch drag/swipe: pauses on touchstart, 1:1 follow with wrap on touchmove, resumes on touchend/touchcancel', () => {
      const h = createComposableHarness({
        direction: 'up',
        touch: true,
        wrapSize: { width: 300, height: 200 },
        slotSize: { width: 300, height: 100 },
      })

      expect(h.isScrolling.value).toBe(true)

      h.handlers.onTouchstart(createMockTouchEvent('touchstart', [{ clientX: 0, clientY: 100 }]))
      expect(h.isScrolling.value).toBe(false)

      // Drag finger up 40px -> delta = -40 -> yPos = -40
      const move1 = createMockTouchEvent('touchmove', [{ clientX: 0, clientY: 60 }])
      const preventSpy = vi.spyOn(move1, 'preventDefault')
      h.handlers.onTouchmove(move1)
      expect(preventSpy).toHaveBeenCalledTimes(1)
      expect(h.yPos.value).toBe(-40)

      // Drag finger down 60px -> delta = +60 -> -40 + 60 = +20 -> wraps to -80
      h.handlers.onTouchmove(createMockTouchEvent('touchmove', [{ clientX: 0, clientY: 120 }]))
      expect(h.yPos.value).toBe(-80)

      h.handlers.onTouchend()
      expect(h.isScrolling.value).toBe(true)

      // Also verify touchcancel resumes
      h.handlers.onTouchstart(createMockTouchEvent('touchstart', [{ clientX: 0, clientY: 50 }]))
      expect(h.isScrolling.value).toBe(false)
      h.handlers.onTouchcancel()
      expect(h.isScrolling.value).toBe(true)

      h.scope.stop()
    })

    it('supports horizontal touch drag along clientX and ignores touch when touch=false', () => {
      const hHoriz = createComposableHarness({
        direction: 'left',
        touch: true,
        wrapSize: { width: 400, height: 100 },
        slotSize: { width: 200, height: 100 },
      })

      hHoriz.handlers.onTouchstart(createMockTouchEvent('touchstart', [{ clientX: 200, clientY: 0 }]))
      hHoriz.handlers.onTouchmove(createMockTouchEvent('touchmove', [{ clientX: 150, clientY: 10 }]))
      expect(hHoriz.xPos.value).toBe(-50)
      hHoriz.handlers.onTouchend()

      const hDisabled = createComposableHarness({ touch: false })
      hDisabled.handlers.onTouchstart(createMockTouchEvent('touchstart', [{ clientX: 0, clientY: 100 }]))
      expect(hDisabled.isScrolling.value).toBe(true)
      hDisabled.handlers.onTouchmove(createMockTouchEvent('touchmove', [{ clientX: 0, clientY: 40 }]))
      expect(hDisabled.yPos.value).toBe(0)

      hHoriz.scope.stop()
      hDisabled.scope.stop()
    })
  })

  describe('copyNum & limitScrollNum', () => {
    it('auto-calculates copyCount when copyNum="auto" (min 1, capped at 20) and supports explicit numbers', async () => {
      const copyNum = ref<CopyNumOption>('auto')
      const h = createComposableHarness({
        direction: 'left',
        copyNum,
        wrapSize: { width: 800, height: 100 },
        slotSize: { width: 150, height: 100 },
      })

      // ceil(800 / 150) = 6
      expect(h.copyCount.value).toBe(6)

      // Content larger than container -> min 1
      mockElementSize(h.slotEl, { width: 1000, height: 100 })
      h.measure()
      expect(h.copyCount.value).toBe(1)

      // Very tiny content -> capped at 20
      mockElementSize(h.slotEl, { width: 10, height: 100 })
      h.measure()
      expect(h.copyCount.value).toBe(20)

      // Explicit numeric copyNum
      copyNum.value = 3
      await nextTick()
      expect(h.copyCount.value).toBe(3)

      copyNum.value = 0
      await nextTick()
      expect(h.copyCount.value).toBe(0)

      h.scope.stop()
    })

    it('gates scrolling with limitScrollNum for list mode and allows pure slot mode when list is undefined', async () => {
      const list = ref<number[]>([])
      const hList = createComposableHarness({
        list,
        limitScrollNum: 3,
      })

      expect(hList.canScroll.value).toBe(false)
      expect(hList.copyCount.value).toBe(0)
      expect(hList.isScrolling.value).toBe(false)

      list.value = [1, 2]
      await nextTick()
      expect(hList.canScroll.value).toBe(false)

      list.value.push(3)
      await nextTick()
      expect(hList.canScroll.value).toBe(true)
      expect(hList.copyCount.value).toBeGreaterThanOrEqual(1)
      expect(hList.isScrolling.value).toBe(true)

      // Pure slot mode (list === undefined) ignores limitScrollNum
      const hSlot = createComposableHarness({
        list: undefined,
        limitScrollNum: 10,
      })
      expect(hSlot.canScroll.value).toBe(true)
      expect(hSlot.isScrolling.value).toBe(true)

      hList.scope.stop()
      hSlot.scope.stop()
    })
  })

  describe('delay, count limit, scrollTo, and start/stop/reset', () => {
    it('respects startup delay, cancels pending delay on stop(), and reapplies delay on reset()', () => {
      const h = createComposableHarness({
        delay: 500,
      })

      expect(h.isScrolling.value).toBe(false)
      expect(raf.pendingCount).toBe(0)

      vi.advanceTimersByTime(499)
      expect(h.isScrolling.value).toBe(false)

      vi.advanceTimersByTime(1)
      expect(h.isScrolling.value).toBe(true)
      expect(raf.pendingCount).toBe(1)

      // Reset reapplies delay
      h.reset()
      expect(h.isScrolling.value).toBe(false)
      vi.advanceTimersByTime(250)
      // Stopping during delay prevents start after remaining time
      h.stop()
      vi.advanceTimersByTime(500)
      expect(h.isScrolling.value).toBe(false)

      h.scope.stop()
    })

    it('auto-stops after reaching max count and emits update:modelValue(false); start() resets loopCount', () => {
      const onUpdateModelValue = vi.fn()
      const onCount = vi.fn()
      const h = createComposableHarness({
        direction: 'up',
        step: 50,
        count: 2,
        wrapSize: { width: 300, height: 200 },
        slotSize: { width: 300, height: 100 },
        onUpdateModelValue,
        onCount,
      })

      raf.flushCurrent(0)
      // 2 frames * 50px = 100px -> loop 1
      raf.advanceFrames(2, 1000 / 60)
      expect(h.loopCount.value).toBe(1)
      expect(h.isScrolling.value).toBe(true)

      // 2 more frames -> loop 2 -> auto-stop
      raf.advanceFrames(2, 1000 / 60)
      expect(h.loopCount.value).toBe(2)
      expect(h.isScrolling.value).toBe(false)
      expect(onCount).toHaveBeenCalledTimes(2)
      expect(onUpdateModelValue).toHaveBeenCalledWith(false)

      // Calling start() resets loopCount and resumes
      h.start()
      expect(h.loopCount.value).toBe(0)
      expect(h.isScrolling.value).toBe(true)
      expect(onUpdateModelValue).toHaveBeenCalledWith(true)

      h.scope.stop()
    })

    it('supports instant and animated scrollTo() with string and tuple ease', async () => {
      const ease = ref<ScrollEase>([0.22, 1, 0.36, 1])
      const h = createComposableHarness({
        direction: 'up',
        ease,
        wrapSize: { width: 300, height: 200 },
        slotSize: { width: 300, height: 200 },
      })

      // Instant jump (out-of-range offset -250 wraps to -50)
      h.scrollTo(-250)
      expect(h.yPos.value).toBe(-50)
      expect(h.trackStyle.value.transition).toBe('none')
      expect(h.isScrolling.value).toBe(true)

      // Animated jump pauses rAF, applies CSS transition, then resumes
      h.scrollTo(-120, { animate: true, duration: 400 })
      expect(h.yPos.value).toBe(-120)
      expect(h.isScrolling.value).toBe(false)
      expect(h.trackStyle.value.transition).toBe('transform 400ms cubic-bezier(0.22, 1, 0.36, 1)')

      vi.advanceTimersByTime(399)
      expect(h.isScrolling.value).toBe(false)

      vi.advanceTimersByTime(1)
      expect(h.trackStyle.value.transition).toBe('none')
      expect(h.isScrolling.value).toBe(true)

      // String ease
      ease.value = 'ease-in-out'
      await nextTick()
      h.scrollTo(-30, { animate: true, duration: 200 })
      expect(h.trackStyle.value.transition).toBe('transform 200ms ease-in-out')

      h.scope.stop()
    })

    it('handles start(), stop(), reset(), and reactive modelValue', async () => {
      const modelValue = ref(true)
      const onUpdateModelValue = vi.fn((val: boolean) => {
        modelValue.value = val
      })
      const h = createComposableHarness({
        direction: 'up',
        step: 10,
        modelValue,
        wrapSize: { width: 300, height: 200 },
        slotSize: { width: 300, height: 100 },
        onUpdateModelValue,
      })

      raf.flushCurrent(0)
      raf.advanceFrames(12, 1000 / 60)
      expect(h.loopCount.value).toBe(1)
      expect(h.yPos.value).toBeCloseTo(-20, 6)

      h.stop()
      expect(h.isScrolling.value).toBe(false)
      expect(onUpdateModelValue).toHaveBeenCalledWith(false)
      await nextTick()

      // External modelValue toggle back to true resumes scrolling
      modelValue.value = true
      await nextTick()
      expect(h.isScrolling.value).toBe(true)

      // Reset clears offset & loopCount and restarts
      h.reset()
      expect(h.yPos.value).toBe(0)
      expect(h.loopCount.value).toBe(0)
      expect(h.isScrolling.value).toBe(true)

      h.scope.stop()
    })
  })

  describe('ResizeObserver dynamic re-measurement', () => {
    it('re-measures dimensions on ResizeObserver callbacks and clamps offset if content shrinks', () => {
      const h = createComposableHarness({
        direction: 'up',
        step: 10,
        wrapSize: { width: 300, height: 200 },
        slotSize: { width: 300, height: 400 },
      })

      expect(ro.observedElements.has(h.wrapEl)).toBe(true)
      expect(ro.observedElements.has(h.slotEl)).toBe(true)
      expect(h.copyCount.value).toBe(1)

      // Scroll to -350
      h.scrollTo(-350)
      expect(h.yPos.value).toBe(-350)

      // Shrink slot height from 400 to 100 and expand container to 300
      mockElementSize(h.wrapEl, { width: 300, height: 300 })
      mockElementSize(h.slotEl, { width: 300, height: 100 })

      ro.trigger(h.slotEl)
      // ResizeObserver batches via rAF
      raf.flushCurrent(raf.now + 16)

      // copyCount updates to ceil(300 / 100) = 3, and yPos -350 normalizes to -50
      expect(h.copyCount.value).toBe(3)
      expect(h.yPos.value).toBe(-50)

      h.scope.stop()
    })
  })

  describe('visibilitychange & prefers-reduced-motion', () => {
    it('pauses on document.hidden and resumes cleanly without jump when pauseOnHidden=true', () => {
      const h = createComposableHarness({
        direction: 'up',
        step: 2,
        pauseOnHidden: true,
        wrapSize: { width: 300, height: 200 },
        slotSize: { width: 300, height: 500 },
      })

      raf.flushCurrent(0)
      raf.advanceFrames(5, 1000 / 60)
      const posBeforeHide = h.yPos.value
      expect(posBeforeHide).toBeCloseTo(-10, 6)

      // Hide tab
      setDocumentHidden(true)
      expect(h.isScrolling.value).toBe(false)
      expect(raf.pendingCount).toBe(0)

      // Return after 10 seconds -> first frame resets timestamp baseline (zero jump)
      setDocumentHidden(false)
      expect(h.isScrolling.value).toBe(true)
      raf.flushCurrent(10000)
      expect(h.yPos.value).toBeCloseTo(posBeforeHide, 6)

      // Next frame advances normally
      raf.step(1000 / 60)
      expect(h.yPos.value).toBeCloseTo(posBeforeHide - 2, 6)

      h.scope.stop()
    })

    it('keeps scrolling while document is hidden when pauseOnHidden=false', () => {
      const h = createComposableHarness({
        pauseOnHidden: false,
      })

      setDocumentHidden(true)
      expect(h.isScrolling.value).toBe(true)

      h.scope.stop()
    })

    it('respects prefers-reduced-motion initially and on live matchMedia changes', async () => {
      matchMedia.restore()
      matchMedia = createMatchMediaMock(true)

      const respectReducedMotion = ref(true)
      const h = createComposableHarness({
        respectReducedMotion,
      })

      expect(h.isScrolling.value).toBe(false)

      // User disables reduced motion
      matchMedia.setMatches(false)
      await nextTick()
      expect(h.isScrolling.value).toBe(true)

      // User re-enables reduced motion
      matchMedia.setMatches(true)
      await nextTick()
      expect(h.isScrolling.value).toBe(false)

      // Disabling respectReducedMotion resumes scrolling even while reduced motion is active
      respectReducedMotion.value = false
      await nextTick()
      expect(h.isScrolling.value).toBe(true)

      h.scope.stop()
    })

    it('supports legacy MediaQueryList addListener/removeListener fallback', async () => {
      matchMedia.restore()
      matchMedia = createMatchMediaMock(false, { legacyOnly: true })

      const h = createComposableHarness({ respectReducedMotion: true })
      await nextTick()
      expect(h.isScrolling.value).toBe(true)
      expect(matchMedia.listenerCount).toBe(1)

      matchMedia.setMatches(true)
      await nextTick()
      expect(h.isScrolling.value).toBe(false)

      h.scope.stop()
      expect(matchMedia.listenerCount).toBe(0)
    })
  })

  describe('inline structural styles & singleLine', () => {
    it('produces zero-CSS-import inline styles for vertical, horizontal, and singleLine modes', async () => {
      const direction = ref<ScrollDirection>('up')
      const singleLine = ref(false)
      const h = createComposableHarness({
        direction,
        singleLine,
      })

      expect(h.wrapStyle.value).toEqual({ overflow: 'hidden' })
      expect(h.trackStyle.value.flexDirection).toBe('column')
      expect(h.trackStyle.value.width).toBeUndefined()
      expect(h.slotStyle.value).toEqual({ flexShrink: 0 })

      direction.value = 'left'
      await nextTick()
      expect(h.trackStyle.value.flexDirection).toBe('row')
      expect(h.trackStyle.value.width).toBe('max-content')
      expect(h.slotStyle.value).toEqual({
        flexShrink: 0,
        display: 'inline-flex',
        flexDirection: 'row',
      })

      singleLine.value = true
      await nextTick()
      expect(h.slotStyle.value).toEqual({
        flexShrink: 0,
        display: 'inline-flex',
        flexDirection: 'row',
        flexWrap: 'nowrap',
        whiteSpace: 'nowrap',
      })

      h.scope.stop()
    })
  })

  describe('cleanup on scope dispose', () => {
    it('cancels rAF, clears timers, disconnects ResizeObserver, and removes DOM listeners', () => {
      const removeDocSpy = vi.spyOn(document, 'removeEventListener')
      const h = createComposableHarness({
        direction: 'up',
        step: 10,
        singleHeight: 50,
        singleWaitTime: 1000,
      })

      expect(matchMedia.listenerCount).toBe(1)
      expect(raf.pendingCount).toBe(1)
      expect(ro.observedElements.size).toBe(2)

      // Dispose while rAF is active
      h.scope.stop()

      expect(raf.pendingCount).toBe(0)
      expect(raf.cancelledCount).toBeGreaterThanOrEqual(1)
      expect(ro.observedElements.size).toBe(0)
      expect(ro.disconnectCount).toBeGreaterThanOrEqual(1)
      expect(matchMedia.listenerCount).toBe(0)
      expect(removeDocSpy).toHaveBeenCalledWith('visibilitychange', expect.any(Function))

      // Calling imperative APIs or advancing timers after dispose must remain inert
      h.start()
      h.reset()
      h.scrollTo(-20, { animate: true, duration: 200 })
      vi.advanceTimersByTime(5000)
      expect(raf.pendingCount).toBe(0)
      expect(h.isScrolling.value).toBe(false)
    })
  })
})
