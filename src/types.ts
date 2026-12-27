import type { ComputedRef, CSSProperties, MaybeRefOrGetter, Ref } from 'vue'

/**
 * Scroll direction for SeamlessScroll.
 * - `'up'` / `'down'`: vertical axis
 * - `'left'` / `'right'`: horizontal axis
 */
export type ScrollDirection = 'up' | 'down' | 'left' | 'right'

/**
 * CSS timing function for animated `scrollTo()` transitions.
 * Accepts any CSS easing keyword/function string or a 4-number cubic-bezier tuple.
 */
export type ScrollEase = string | readonly [number, number, number, number]

/**
 * Number of clone tracks rendered after the primary slot track.
 * `'auto'` calculates enough clones to fill the container without blank gaps.
 */
export type CopyNumOption = number | 'auto'

/**
 * Options for imperative `scrollTo(offset, options)`.
 */
export interface ScrollToOptions {
  /**
   * Whether to animate to the target offset using CSS transition (`ease`).
   * @default false
   */
  animate?: boolean
  /**
   * Transition duration in milliseconds when `animate` is `true`.
   * @default 300
   */
  duration?: number
}

/**
 * Props accepted by the `<SeamlessScroll>` component.
 */
export interface SeamlessScrollProps {
  /**
   * `v-model` play/pause control (`true` = running, `false` = paused).
   * @default true
   */
  modelValue?: boolean
  /**
   * Optional reactive data list used for `limitScrollNum` gating and change tracking.
   * Pure slot mode works without passing `list`.
   */
  list?: readonly unknown[]
  /**
   * Scroll direction (`'up' | 'down' | 'left' | 'right'`). Reactive at runtime.
   * @default 'up'
   */
  direction?: ScrollDirection
  /**
   * Scroll speed in pixels per 60fps-equivalent frame (`step * 60` px/s).
   * Automatically delta-time normalized across 60/120/144/240Hz displays.
   * @default 1
   */
  step?: number
  /**
   * Pause scrolling on `mouseenter` and resume on `mouseleave`.
   * @default false
   */
  hover?: boolean
  /**
   * Enable mouse-wheel shifting along the active scroll axis.
   * Calls `preventDefault()` when active and scrollable.
   * @default false
   */
  wheel?: boolean
  /**
   * Pixels shifted per wheel tick when `wheel` is `true`.
   * @default 30
   */
  wheelStep?: number
  /**
   * Enable mobile touch drag/swipe along the active scroll axis.
   * @default false
   */
  touch?: boolean
  /**
   * Vertical single-step pause distance (`0` = continuous scrolling).
   * @default 0
   */
  singleHeight?: number
  /**
   * Horizontal single-step pause distance (`0` = continuous scrolling).
   * @default 0
   */
  singleWidth?: number
  /**
   * Pause duration in milliseconds at each single-step stop.
   * @default 1000
   */
  singleWaitTime?: number
  /**
   * Forces single-line nowrap layout for horizontal scrolling.
   * @default false
   */
  singleLine?: boolean
  /**
   * Minimum `list.length` required to enable scrolling when `list` is provided.
   * Requires `list.length > 0 && list.length >= limitScrollNum`.
   * @default 0
   */
  limitScrollNum?: number
  /**
   * Number of clone tracks rendered after the primary track, or `'auto'`.
   * @default 'auto'
   */
  copyNum?: CopyNumOption
  /**
   * Initial delay in milliseconds before starting on mount or `reset()`.
   * @default 0
   */
  delay?: number
  /**
   * Easing function used by animated `scrollTo()`.
   * @default 'ease'
   */
  ease?: ScrollEase
  /**
   * Interpret `singleHeight` and `singleWidth` values in `rem` units.
   * @default false
   */
  isRemUnit?: boolean
  /**
   * Automatically pause when `prefers-reduced-motion: reduce` is active.
   * @default true
   */
  respectReducedMotion?: boolean
  /**
   * Automatically pause when the page is hidden (`document.hidden`).
   * @default true
   */
  pauseOnHidden?: boolean
  /**
   * Maximum number of completed scroll loops before auto-stopping (`0` = infinite).
   * @default 0
   */
  count?: number
}

/**
 * Events emitted by `<SeamlessScroll>`.
 */
export interface SeamlessScrollEmits {
  /** Synced on `start()`, `stop()`, or max `count` auto-stop. */
  (e: 'update:modelValue', value: boolean): void
  /** Emitted each time a full scroll cycle (`contentSize`) completes (`1, 2, ...`). */
  (e: 'count', loopCount: number): void
  /** Emitted alongside `count` on each cycle completion. */
  (e: 'scroll-end', loopCount: number): void
  /** Emitted when the pointer enters or leaves the scroll container. */
  (e: 'hover-change', isHovered: boolean): void
}

/**
 * Scoped props passed to the default slot of `<SeamlessScroll>`.
 */
export interface SeamlessScrollSlotProps {
  /** `false` for the primary track (index `0`), `true` for cloned tracks (`1..N`). */
  isClone: boolean
  /** `0` for the primary track, `1..N` for cloned tracks. */
  copyIndex: number
}

/**
 * Slots exposed by `<SeamlessScroll>`.
 */
export interface SeamlessScrollSlots {
  default?(props: SeamlessScrollSlotProps): unknown
}

/**
 * Imperative methods and reactive state exposed via template ref (`defineExpose`).
 */
export interface SeamlessScrollExpose {
  /** Start or resume scrolling (emits `update:modelValue(true)` if needed). */
  start: () => void
  /** Pause scrolling (emits `update:modelValue(false)` if needed). */
  stop: () => void
  /** Reset offset, loop count, and step accumulator, re-measure, and restart if active. */
  reset: () => void
  /** Jump or animate to a normalized pixel offset along the active scroll axis. */
  scrollTo: (offset: number, options?: ScrollToOptions) => void
  /** Reactive indicator of whether the animation loop is actively ticking. */
  isScrolling: Readonly<Ref<boolean>>
  /** Reactive count of completed scroll cycles. */
  loopCount: Readonly<Ref<number>>
}

/**
 * Options for the headless `useSeamlessScroll` composable.
 */
export interface UseSeamlessScrollOptions {
  /** Template ref pointing to the outer clipping wrapper element. */
  wrapRef: Ref<HTMLElement | null>
  /** Template ref pointing to the primary (Track 0) slot wrapper element. */
  slotRef: Ref<HTMLElement | null>
  modelValue?: MaybeRefOrGetter<boolean | undefined>
  list?: MaybeRefOrGetter<readonly unknown[] | undefined>
  direction?: MaybeRefOrGetter<ScrollDirection | undefined>
  step?: MaybeRefOrGetter<number | undefined>
  hover?: MaybeRefOrGetter<boolean | undefined>
  wheel?: MaybeRefOrGetter<boolean | undefined>
  wheelStep?: MaybeRefOrGetter<number | undefined>
  touch?: MaybeRefOrGetter<boolean | undefined>
  singleHeight?: MaybeRefOrGetter<number | undefined>
  singleWidth?: MaybeRefOrGetter<number | undefined>
  singleWaitTime?: MaybeRefOrGetter<number | undefined>
  singleLine?: MaybeRefOrGetter<boolean | undefined>
  limitScrollNum?: MaybeRefOrGetter<number | undefined>
  copyNum?: MaybeRefOrGetter<CopyNumOption | undefined>
  delay?: MaybeRefOrGetter<number | undefined>
  ease?: MaybeRefOrGetter<ScrollEase | undefined>
  isRemUnit?: MaybeRefOrGetter<boolean | undefined>
  respectReducedMotion?: MaybeRefOrGetter<boolean | undefined>
  pauseOnHidden?: MaybeRefOrGetter<boolean | undefined>
  count?: MaybeRefOrGetter<number | undefined>
  onUpdateModelValue?: (value: boolean) => void
  onCount?: (loopCount: number) => void
  onScrollEnd?: (loopCount: number) => void
  onHoverChange?: (isHovered: boolean) => void
}

/**
 * Event handler bindings returned by `useSeamlessScroll`.
 */
export interface UseSeamlessScrollHandlers {
  onMouseenter: () => void
  onMouseleave: () => void
  onWheel: (event: WheelEvent) => void
  onTouchstart: (event: TouchEvent) => void
  onTouchmove: (event: TouchEvent) => void
  onTouchend: () => void
  onTouchcancel: () => void
}

/**
 * Return value of the headless `useSeamlessScroll` composable.
 */
export interface UseSeamlessScrollReturn {
  /** Current horizontal translation in pixels. */
  xPos: Readonly<Ref<number>>
  /** Current vertical translation in pixels. */
  yPos: Readonly<Ref<number>>
  /** Whether the current direction is horizontal (`'left'` or `'right'`). */
  isHorizontal: ComputedRef<boolean>
  /** Whether scrolling prerequisites (`list` limit & non-zero `contentSize`) are met. */
  canScroll: ComputedRef<boolean>
  /** Number of clone tracks to render after Track 0 (`0` when `!canScroll`). */
  copyCount: ComputedRef<number>
  /** Whether the rAF loop is actively ticking. */
  isScrolling: Readonly<Ref<boolean>>
  /** Whether the pointer is currently hovering over the container. */
  isHovered: Readonly<Ref<boolean>>
  /** Number of completed full scroll cycles. */
  loopCount: Readonly<Ref<number>>
  /** Inline structural styles for the outer wrapper element. */
  wrapStyle: ComputedRef<CSSProperties>
  /** Inline structural styles for the moving track element. */
  trackStyle: ComputedRef<CSSProperties>
  /** Inline structural styles for each slot wrapper (Track 0 and clones). */
  slotStyle: ComputedRef<CSSProperties>
  /** Start or resume scrolling. */
  start: () => void
  /** Pause scrolling. */
  stop: () => void
  /** Reset position, loop count, and step accumulator, then re-measure and restart if active. */
  reset: () => void
  /** Jump or animate to a normalized offset along the active scroll axis. */
  scrollTo: (offset: number, options?: ScrollToOptions) => void
  /** Manually trigger DOM dimension measurement for wrapper and primary slot. */
  measure: () => void
  /** Pointer, wheel, and touch handlers to bind onto the wrapper element. */
  handlers: UseSeamlessScrollHandlers
}
