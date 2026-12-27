import {
  computed,
  getCurrentInstance,
  getCurrentScope,
  nextTick,
  onBeforeUnmount,
  onMounted,
  onScopeDispose,
  readonly,
  ref,
  toValue,
  watch,
} from 'vue'
import type { CSSProperties } from 'vue'
import type {
  CopyNumOption,
  ScrollDirection,
  ScrollEase,
  ScrollToOptions,
  UseSeamlessScrollOptions,
  UseSeamlessScrollReturn,
} from '../types'
import {
  cancelFrame,
  clamp,
  computeAutoCopyNum,
  formatEase,
  FRAME_DURATION_60FPS,
  getPrefersReducedMotion,
  hasMatchMedia,
  hasResizeObserver,
  isClient,
  isHorizontalDirection,
  isReverseDirection,
  MAX_FRAME_DELTA_MS,
  measureElementSize,
  meetsListLimit,
  normalizeOffset,
  requestFrame,
  resolveUnitSize,
} from '../utils'

/**
 * Headless Composition API engine for seamless infinite scrolling.
 */
export function useSeamlessScroll(
  options: UseSeamlessScrollOptions,
): UseSeamlessScrollReturn {
  const { wrapRef, slotRef } = options

  // Reactive option accessors with spec defaults
  const direction = computed<ScrollDirection>(() => toValue(options.direction) ?? 'up')
  const isHorizontal = computed(() => isHorizontalDirection(direction.value))
  const isReverse = computed(() => isReverseDirection(direction.value))

  const step = computed(() => {
    const raw = toValue(options.step)
    if (raw === undefined) return 1
    return Number.isFinite(raw) && raw >= 0 ? raw : 1
  })
  const hoverEnabled = computed(() => toValue(options.hover) ?? false)
  const wheelEnabled = computed(() => toValue(options.wheel) ?? false)
  const wheelStep = computed(() => {
    const raw = toValue(options.wheelStep)
    return raw !== undefined && Number.isFinite(raw) && raw > 0 ? raw : 30
  })
  const touchEnabled = computed(() => toValue(options.touch) ?? false)
  const singleHeight = computed(() => toValue(options.singleHeight) ?? 0)
  const singleWidth = computed(() => toValue(options.singleWidth) ?? 0)
  const singleWaitTime = computed(() => {
    const raw = toValue(options.singleWaitTime) ?? 1000
    return Number.isFinite(raw) && raw >= 0 ? raw : 1000
  })
  const singleLine = computed(() => toValue(options.singleLine) ?? false)
  const limitScrollNum = computed(() => {
    const raw = toValue(options.limitScrollNum) ?? 0
    return Number.isFinite(raw) && raw > 0 ? raw : 0
  })
  const copyNumOption = computed<CopyNumOption>(() => toValue(options.copyNum) ?? 'auto')
  const delay = computed(() => {
    const raw = toValue(options.delay) ?? 0
    return Number.isFinite(raw) && raw > 0 ? raw : 0
  })
  const ease = computed<ScrollEase>(() => toValue(options.ease) ?? 'ease')
  const isRemUnit = computed(() => toValue(options.isRemUnit) ?? false)
  const respectReducedMotion = computed(() => toValue(options.respectReducedMotion) ?? true)
  const pauseOnHidden = computed(() => toValue(options.pauseOnHidden) ?? true)
  const maxCount = computed(() => {
    const raw = toValue(options.count) ?? 0
    return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 0
  })

  // Core reactive state
  const xPos = ref(0)
  const yPos = ref(0)
  const containerWidth = ref(0)
  const containerHeight = ref(0)
  const contentWidth = ref(0)
  const contentHeight = ref(0)

  const internalActive = ref(toValue(options.modelValue) ?? true)
  const isScrolling = ref(false)
  const isHovered = ref(false)
  const isDragging = ref(false)
  const isWaiting = ref(false)
  const isTransitioning = ref(false)
  const transitionDuration = ref(0)
  const loopCount = ref(0)
  const isHidden = ref(isClient() ? document.hidden : false)
  const isReducedMotion = ref(getPrefersReducedMotion())

  // Derived dimensions & eligibility
  const activeContentSize = computed(() =>
    isHorizontal.value ? contentWidth.value : contentHeight.value,
  )
  const activeContainerSize = computed(() =>
    isHorizontal.value ? containerWidth.value : containerHeight.value,
  )

  const listAllowed = computed(() =>
    meetsListLimit(toValue(options.list), limitScrollNum.value),
  )

  const canScroll = computed(() => listAllowed.value && activeContentSize.value > 0)

  const copyCount = computed(() => {
    if (!canScroll.value) return 0
    const opt = copyNumOption.value
    if (opt === 'auto') {
      return computeAutoCopyNum(activeContainerSize.value, activeContentSize.value)
    }
    const parsed = Math.floor(Number(opt))
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 1
  })

  const shouldRun = computed(() => {
    if (!internalActive.value) return false
    if (!canScroll.value) return false
    if (step.value <= 0) return false
    if (hoverEnabled.value && isHovered.value) return false
    if (isDragging.value) return false
    if (pauseOnHidden.value && isHidden.value) return false
    if (respectReducedMotion.value && isReducedMotion.value) return false
    if (maxCount.value > 0 && loopCount.value >= maxCount.value) return false
    return true
  })

  // Internal engine handles
  let rafId: number | null = null
  let resizeRafId: number | null = null
  let waitTimer: ReturnType<typeof setTimeout> | null = null
  let delayTimer: ReturnType<typeof setTimeout> | null = null
  let transitionTimer: ReturnType<typeof setTimeout> | null = null
  let lastTimestamp: number | null = null
  let stepAccumulated = 0
  let hasInitializedPosition = false
  let touchLastCoord = 0
  let isDisposed = false
  let resizeObserver: ResizeObserver | null = null
  let mediaQueryList: MediaQueryList | null = null
  let listenersAttached = false

  function getActivePos(): number {
    return isHorizontal.value ? xPos.value : yPos.value
  }

  function setActivePos(value: number): void {
    const cleanValue = Object.is(value, -0) ? 0 : value
    if (isHorizontal.value) {
      xPos.value = cleanValue
    } else {
      yPos.value = cleanValue
    }
  }

  function getSingleStopSize(): number {
    const raw = isHorizontal.value ? singleWidth.value : singleHeight.value
    return resolveUnitSize(raw, isRemUnit.value)
  }

  function clearWaitTimer(): void {
    if (waitTimer !== null) {
      clearTimeout(waitTimer)
      waitTimer = null
    }
    isWaiting.value = false
  }

  function clearDelayTimer(): void {
    if (delayTimer !== null) {
      clearTimeout(delayTimer)
      delayTimer = null
    }
  }

  function clearTransitionTimer(): void {
    if (transitionTimer !== null) {
      clearTimeout(transitionTimer)
      transitionTimer = null
    }
    isTransitioning.value = false
    transitionDuration.value = 0
  }

  function stopLoop(): void {
    if (rafId !== null) {
      cancelFrame(rafId)
      rafId = null
    }
    lastTimestamp = null
    isScrolling.value = false
  }

  function clearAllTimers(): void {
    clearWaitTimer()
    clearDelayTimer()
    clearTransitionTimer()
  }

  function advancePosition(delta: number, contentSize: number): number {
    if (delta <= 0 || contentSize <= 0) return 0

    let loops = 0
    if (isReverse.value) {
      let nextPos = getActivePos() + delta
      while (nextPos >= 0) {
        nextPos -= contentSize
        loops += 1
      }
      setActivePos(nextPos === 0 ? -contentSize : nextPos)
    } else {
      let nextPos = getActivePos() - delta
      while (nextPos <= -contentSize) {
        nextPos += contentSize
        loops += 1
      }
      setActivePos(nextPos === 0 ? 0 : nextPos)
    }

    return loops
  }

  function tick(timestamp: number): void {
    rafId = null

    if (isDisposed || !shouldRun.value || isWaiting.value || isTransitioning.value) {
      isScrolling.value = false
      lastTimestamp = null
      return
    }

    if (lastTimestamp === null) {
      lastTimestamp = timestamp
      rafId = requestFrame(tick)
      isScrolling.value = true
      return
    }

    const dt = clamp(timestamp - lastTimestamp, 0, MAX_FRAME_DELTA_MS)
    lastTimestamp = timestamp

    const contentSize = activeContentSize.value
    if (contentSize <= 0) {
      isScrolling.value = false
      lastTimestamp = null
      return
    }

    const rawDelta = step.value * (dt / FRAME_DURATION_60FPS)
    const singleStopSize = getSingleStopSize()

    let moveDelta = rawDelta
    let reachedSingleStop = false

    if (singleStopSize > 0) {
      const remaining = singleStopSize - stepAccumulated
      if (moveDelta >= remaining) {
        moveDelta = Math.max(0, remaining)
        stepAccumulated = 0
        reachedSingleStop = true
      } else {
        stepAccumulated += moveDelta
      }
    }

    const completedLoops = advancePosition(moveDelta, contentSize)

    if (completedLoops > 0) {
      for (let i = 0; i < completedLoops; i += 1) {
        loopCount.value += 1
        options.onCount?.(loopCount.value)
        options.onScrollEnd?.(loopCount.value)
        if (maxCount.value > 0 && loopCount.value >= maxCount.value) {
          internalActive.value = false
          clearAllTimers()
          stopLoop()
          options.onUpdateModelValue?.(false)
          return
        }
      }
    }

    if (reachedSingleStop && singleWaitTime.value > 0) {
      stopLoop()
      isWaiting.value = true
      waitTimer = setTimeout(() => {
        waitTimer = null
        isWaiting.value = false
        if (!isDisposed && shouldRun.value && !isTransitioning.value && delayTimer === null) {
          startLoop()
        }
      }, singleWaitTime.value)
      return
    }

    if (shouldRun.value) {
      rafId = requestFrame(tick)
      isScrolling.value = true
    } else {
      isScrolling.value = false
      lastTimestamp = null
    }
  }

  function startLoop(): void {
    if (isDisposed || !shouldRun.value || isWaiting.value || isTransitioning.value) {
      return
    }
    if (rafId !== null) {
      return
    }
    lastTimestamp = null
    isScrolling.value = true
    rafId = requestFrame(tick)
  }

  function scheduleStartWithDelay(): void {
    clearDelayTimer()
    if (isDisposed || !shouldRun.value) {
      return
    }
    if (delay.value > 0) {
      delayTimer = setTimeout(() => {
        delayTimer = null
        if (!isDisposed && shouldRun.value && !isWaiting.value && !isTransitioning.value) {
          startLoop()
        }
      }, delay.value)
    } else {
      startLoop()
    }
  }

  function initPositionForDirection(): void {
    const contentSize = activeContentSize.value
    if (isHorizontal.value) {
      yPos.value = 0
      xPos.value = contentSize > 0 && isReverse.value ? -contentSize : 0
    } else {
      xPos.value = 0
      yPos.value = contentSize > 0 && isReverse.value ? -contentSize : 0
    }
    hasInitializedPosition = contentSize > 0
  }

  function measure(withInitialDelay = false): void {
    if (isDisposed) return

    const wrapSize = measureElementSize(wrapRef.value)
    const slotSize = measureElementSize(slotRef.value)

    containerWidth.value = wrapSize.width
    containerHeight.value = wrapSize.height
    contentWidth.value = slotSize.width
    contentHeight.value = slotSize.height

    const contentSize = activeContentSize.value

    if (!canScroll.value || contentSize <= 0) {
      stopLoop()
      clearWaitTimer()
      hasInitializedPosition = false
      xPos.value = 0
      yPos.value = 0
      stepAccumulated = 0
      return
    }

    if (!hasInitializedPosition) {
      initPositionForDirection()
      if (shouldRun.value && !isWaiting.value && !isTransitioning.value) {
        if (withInitialDelay) {
          scheduleStartWithDelay()
        } else if (delayTimer === null) {
          startLoop()
        }
      }
      return
    }

    // Clamp/normalize only if content shrank past current offset
    const currentPos = getActivePos()
    if (currentPos < -contentSize || currentPos > 0) {
      setActivePos(normalizeOffset(currentPos, contentSize, direction.value))
    }

    if (shouldRun.value && !isWaiting.value && !isTransitioning.value && delayTimer === null) {
      startLoop()
    }
  }

  // Imperative API
  function start(): void {
    if (isDisposed) return
    clearDelayTimer()
    if (maxCount.value > 0 && loopCount.value >= maxCount.value) {
      loopCount.value = 0
    }
    const wasActive = internalActive.value
    internalActive.value = true
    if (!wasActive || toValue(options.modelValue) === false) {
      options.onUpdateModelValue?.(true)
    }
    if (activeContentSize.value <= 0) {
      measure()
    }
    if (shouldRun.value && !isWaiting.value && !isTransitioning.value) {
      startLoop()
    }
  }

  function stop(): void {
    const wasActive = internalActive.value
    internalActive.value = false
    clearDelayTimer()
    clearWaitTimer()
    stopLoop()
    if (wasActive || toValue(options.modelValue) === true) {
      options.onUpdateModelValue?.(false)
    }
  }

  function reset(): void {
    if (isDisposed) return
    clearAllTimers()
    stopLoop()
    loopCount.value = 0
    stepAccumulated = 0
    hasInitializedPosition = false

    const wrapSize = measureElementSize(wrapRef.value)
    const slotSize = measureElementSize(slotRef.value)
    containerWidth.value = wrapSize.width
    containerHeight.value = wrapSize.height
    contentWidth.value = slotSize.width
    contentHeight.value = slotSize.height

    initPositionForDirection()

    if (shouldRun.value) {
      scheduleStartWithDelay()
    }
  }

  function scrollTo(offset: number, scrollOptions?: ScrollToOptions): void {
    if (isDisposed) return
    if (activeContentSize.value <= 0) {
      measure()
    }
    const contentSize = activeContentSize.value
    const target = contentSize > 0 ? normalizeOffset(offset, contentSize, direction.value) : 0

    clearTransitionTimer()
    clearWaitTimer()
    stepAccumulated = 0
    lastTimestamp = null

    const animate = Boolean(scrollOptions?.animate)
    const duration = Math.max(0, scrollOptions?.duration ?? 300)

    if (animate && duration > 0) {
      stopLoop()
      transitionDuration.value = duration
      isTransitioning.value = true
      setActivePos(target)
      hasInitializedPosition = contentSize > 0
      transitionTimer = setTimeout(() => {
        transitionTimer = null
        isTransitioning.value = false
        transitionDuration.value = 0
        if (!isDisposed && shouldRun.value && delayTimer === null) {
          startLoop()
        }
      }, duration)
      return
    }

    setActivePos(target)
    hasInitializedPosition = contentSize > 0
    if (shouldRun.value && !isWaiting.value && delayTimer === null) {
      startLoop()
    }
  }

  // Interaction handlers
  function onMouseenter(): void {
    if (!isHovered.value) {
      isHovered.value = true
      options.onHoverChange?.(true)
    }
    if (hoverEnabled.value) {
      stopLoop()
    }
  }

  function onMouseleave(): void {
    if (isHovered.value) {
      isHovered.value = false
      options.onHoverChange?.(false)
    }
    if (shouldRun.value && !isWaiting.value && !isTransitioning.value && delayTimer === null) {
      startLoop()
    }
  }

  function onWheel(event: WheelEvent): void {
    if (!wheelEnabled.value || !canScroll.value) {
      return
    }
    const contentSize = activeContentSize.value
    if (contentSize <= 0) {
      return
    }

    const rawDelta = isHorizontal.value
      ? event.deltaX !== 0
        ? event.deltaX
        : event.deltaY
      : event.deltaY

    if (rawDelta === 0) {
      return
    }

    event.preventDefault()
    clearTransitionTimer()

    const shift = rawDelta > 0 ? -wheelStep.value : wheelStep.value
    const nextPos = normalizeOffset(getActivePos() + shift, contentSize, direction.value)
    setActivePos(nextPos)
    stepAccumulated = 0
    lastTimestamp = null
  }

  function onTouchstart(event: TouchEvent): void {
    if (!touchEnabled.value || !canScroll.value || event.touches.length === 0) {
      return
    }
    clearTransitionTimer()
    clearWaitTimer()
    isDragging.value = true
    stopLoop()
    const touchPoint = event.touches[0]
    touchLastCoord = isHorizontal.value ? touchPoint.clientX : touchPoint.clientY
  }

  function onTouchmove(event: TouchEvent): void {
    if (
      !isDragging.value ||
      !touchEnabled.value ||
      !canScroll.value ||
      event.touches.length === 0
    ) {
      return
    }
    const contentSize = activeContentSize.value
    if (contentSize <= 0) {
      return
    }

    const touchPoint = event.touches[0]
    const currentCoord = isHorizontal.value ? touchPoint.clientX : touchPoint.clientY
    const delta = currentCoord - touchLastCoord
    touchLastCoord = currentCoord

    if (event.cancelable) {
      event.preventDefault()
    }

    const nextPos = normalizeOffset(getActivePos() + delta, contentSize, direction.value)
    setActivePos(nextPos)
    stepAccumulated = 0
  }

  function finishTouchDrag(): void {
    if (!isDragging.value) return
    isDragging.value = false
    lastTimestamp = null
    if (shouldRun.value && !isWaiting.value && !isTransitioning.value && delayTimer === null) {
      startLoop()
    }
  }

  // Inline styles for zero-CSS-import resilience
  const wrapStyle = computed<CSSProperties>(() => ({
    overflow: 'hidden',
  }))

  const trackStyle = computed<CSSProperties>(() => {
    const style: CSSProperties = {
      display: 'flex',
      flexDirection: isHorizontal.value ? 'row' : 'column',
      willChange: 'transform',
      transform: `translate3d(${xPos.value}px, ${yPos.value}px, 0)`,
      transition: isTransitioning.value
        ? `transform ${transitionDuration.value}ms ${formatEase(ease.value)}`
        : 'none',
    }
    if (isHorizontal.value) {
      style.width = 'max-content'
    }
    return style
  })

  const slotStyle = computed<CSSProperties>(() => {
    if (!isHorizontal.value) {
      return {
        flexShrink: 0,
      }
    }
    if (singleLine.value) {
      return {
        flexShrink: 0,
        display: 'inline-flex',
        flexDirection: 'row',
        flexWrap: 'nowrap',
        whiteSpace: 'nowrap',
      }
    }
    return {
      flexShrink: 0,
      display: 'inline-flex',
      flexDirection: 'row',
    }
  })

  // Browser environment observers & listeners
  function handleVisibilityChange(): void {
    if (!isClient()) return
    isHidden.value = document.hidden
    if (isHidden.value && pauseOnHidden.value) {
      stopLoop()
    } else if (
      !isHidden.value &&
      shouldRun.value &&
      !isWaiting.value &&
      !isTransitioning.value &&
      delayTimer === null
    ) {
      startLoop()
    }
  }

  function handleReducedMotionChange(event: MediaQueryListEvent): void {
    isReducedMotion.value = event.matches
  }

  function disconnectResizeObserver(): void {
    if (resizeRafId !== null) {
      cancelFrame(resizeRafId)
      resizeRafId = null
    }
    if (resizeObserver) {
      resizeObserver.disconnect()
      resizeObserver = null
    }
  }

  function observeElements(): void {
    disconnectResizeObserver()
    if (!hasResizeObserver() || isDisposed) return

    const wrapEl = wrapRef.value
    const slotEl = slotRef.value
    if (!wrapEl && !slotEl) return

    resizeObserver = new ResizeObserver(() => {
      if (isDisposed || resizeRafId !== null) return
      resizeRafId = requestFrame(() => {
        resizeRafId = null
        measure()
      })
    })

    if (wrapEl) resizeObserver.observe(wrapEl)
    if (slotEl) resizeObserver.observe(slotEl)
  }

  function attachBrowserListeners(): void {
    if (listenersAttached || !isClient()) return
    listenersAttached = true

    isHidden.value = document.hidden
    document.addEventListener('visibilitychange', handleVisibilityChange)

    if (hasMatchMedia()) {
      mediaQueryList = window.matchMedia('(prefers-reduced-motion: reduce)')
      isReducedMotion.value = mediaQueryList.matches
      if (typeof mediaQueryList.addEventListener === 'function') {
        mediaQueryList.addEventListener('change', handleReducedMotionChange)
      } else if (typeof mediaQueryList.addListener === 'function') {
        mediaQueryList.addListener(handleReducedMotionChange)
      }
    }
  }

  function detachBrowserListeners(): void {
    if (!listenersAttached || !isClient()) return
    listenersAttached = false

    document.removeEventListener('visibilitychange', handleVisibilityChange)

    if (mediaQueryList) {
      if (typeof mediaQueryList.removeEventListener === 'function') {
        mediaQueryList.removeEventListener('change', handleReducedMotionChange)
      } else if (typeof mediaQueryList.removeListener === 'function') {
        mediaQueryList.removeListener(handleReducedMotionChange)
      }
      mediaQueryList = null
    }
  }

  function cleanup(): void {
    if (isDisposed) return
    isDisposed = true
    clearAllTimers()
    stopLoop()
    disconnectResizeObserver()
    detachBrowserListeners()
  }

  // Reactive watchers
  watch(
    () => toValue(options.modelValue),
    (val) => {
      if (val === undefined) return
      const nextActive = Boolean(val)
      if (nextActive === internalActive.value) return
      internalActive.value = nextActive
      if (nextActive) {
        if (maxCount.value > 0 && loopCount.value >= maxCount.value) {
          loopCount.value = 0
        }
        if (shouldRun.value && !isWaiting.value && !isTransitioning.value && delayTimer === null) {
          startLoop()
        }
      } else {
        clearDelayTimer()
        clearWaitTimer()
        stopLoop()
      }
    },
  )

  watch(shouldRun, (running) => {
    if (running) {
      if (!isWaiting.value && !isTransitioning.value && delayTimer === null) {
        startLoop()
      }
    } else {
      stopLoop()
    }
  })

  watch(direction, async (newDir, oldDir) => {
    clearWaitTimer()
    clearTransitionTimer()
    stepAccumulated = 0
    lastTimestamp = null

    const axisChanged = isHorizontalDirection(newDir) !== isHorizontalDirection(oldDir)
    if (axisChanged) {
      stopLoop()
      xPos.value = 0
      yPos.value = 0
      hasInitializedPosition = false
      await nextTick()
      if (isDisposed) return
      measure()
      return
    }

    const contentSize = activeContentSize.value
    if (contentSize > 0) {
      setActivePos(normalizeOffset(getActivePos(), contentSize, newDir))
    }
    if (shouldRun.value && delayTimer === null) {
      startLoop()
    }
  })

  watch(
    [() => toValue(options.list), () => toValue(options.list)?.length, limitScrollNum],
    () => {
      measure()
    },
    { flush: 'post' },
  )

  watch([singleHeight, singleWidth, isRemUnit], () => {
    stepAccumulated = 0
    if (getSingleStopSize() <= 0 && isWaiting.value) {
      clearWaitTimer()
      if (shouldRun.value && !isTransitioning.value && delayTimer === null) {
        startLoop()
      }
    }
  })

  watch(
    [wrapRef, slotRef],
    () => {
      observeElements()
      measure()
    },
    { flush: 'post' },
  )

  // Lifecycle integration (works inside components and standalone effectScope)
  if (getCurrentInstance()) {
    onMounted(() => {
      attachBrowserListeners()
      observeElements()
      measure(true)
    })
    onBeforeUnmount(cleanup)
  } else {
    attachBrowserListeners()
    observeElements()
    if (wrapRef.value || slotRef.value) {
      measure(true)
    }
  }

  if (getCurrentScope()) {
    onScopeDispose(cleanup)
  }

  return {
    xPos: readonly(xPos),
    yPos: readonly(yPos),
    isHorizontal,
    canScroll,
    copyCount,
    isScrolling: readonly(isScrolling),
    isHovered: readonly(isHovered),
    loopCount: readonly(loopCount),
    wrapStyle,
    trackStyle,
    slotStyle,
    start,
    stop,
    reset,
    scrollTo,
    measure: () => measure(false),
    handlers: {
      onMouseenter,
      onMouseleave,
      onWheel,
      onTouchstart,
      onTouchmove,
      onTouchend: finishTouchDrag,
      onTouchcancel: finishTouchDrag,
    },
  }
}
