import { vi } from 'vitest'

export interface RafController {
  readonly now: number
  readonly pendingCount: number
  readonly requestedCount: number
  readonly cancelledCount: number
  step: (deltaMs: number) => void
  advanceFrames: (count: number, frameMs?: number) => void
  flushCurrent: (timestamp?: number) => void
  restore: () => void
}

/**
 * Deterministic controller for `window.requestAnimationFrame` & `window.cancelAnimationFrame`.
 * Maintains exact floating-point timestamps independently of timer granularity.
 */
export function createRafController(initialTime = 0): RafController {
  let currentTime = initialTime
  let nextId = 1
  let requestedCount = 0
  let cancelledCount = 0
  const queue = new Map<number, FrameRequestCallback>()

  const originalRaf = window.requestAnimationFrame
  const originalCaf = window.cancelAnimationFrame

  window.requestAnimationFrame = vi.fn((cb: FrameRequestCallback): number => {
    const id = nextId++
    requestedCount += 1
    queue.set(id, cb)
    return id
  })

  window.cancelAnimationFrame = vi.fn((id: number): void => {
    if (queue.delete(id)) {
      cancelledCount += 1
    }
  })

  function flushCurrent(timestamp?: number): void {
    if (timestamp !== undefined) {
      currentTime = timestamp
    }
    const entries = Array.from(queue.entries())
    queue.clear()
    for (const [, cb] of entries) {
      cb(currentTime)
    }
  }

  function step(deltaMs: number): void {
    currentTime += deltaMs
    flushCurrent(currentTime)
  }

  function advanceFrames(count: number, frameMs = 1000 / 60): void {
    for (let i = 0; i < count; i += 1) {
      step(frameMs)
    }
  }

  function restore(): void {
    queue.clear()
    window.requestAnimationFrame = originalRaf
    window.cancelAnimationFrame = originalCaf
  }

  return {
    get now() {
      return currentTime
    },
    get pendingCount() {
      return queue.size
    },
    get requestedCount() {
      return requestedCount
    },
    get cancelledCount() {
      return cancelledCount
    },
    step,
    advanceFrames,
    flushCurrent,
    restore,
  }
}

export interface ResizeObserverMockController {
  readonly instances: MockResizeObserverInstance[]
  readonly observedElements: Set<Element>
  readonly disconnectCount: number
  trigger: (target?: Element) => void
  restore: () => void
}

export interface MockResizeObserverInstance {
  callback: ResizeObserverCallback
  observed: Set<Element>
  disconnected: boolean
}

/**
 * Deterministic mock for `ResizeObserver`.
 */
export function createResizeObserverMock(): ResizeObserverMockController {
  const originalRO = globalThis.ResizeObserver
  const instances: MockResizeObserverInstance[] = []
  let disconnectCount = 0

  class MockResizeObserver implements ResizeObserver {
    private readonly record: MockResizeObserverInstance

    constructor(callback: ResizeObserverCallback) {
      this.record = {
        callback,
        observed: new Set(),
        disconnected: false,
      }
      instances.push(this.record)
    }

    observe(target: Element): void {
      this.record.observed.add(target)
    }

    unobserve(target: Element): void {
      this.record.observed.delete(target)
    }

    disconnect(): void {
      this.record.observed.clear()
      this.record.disconnected = true
      disconnectCount += 1
    }
  }

  globalThis.ResizeObserver = MockResizeObserver

  function trigger(target?: Element): void {
    for (const inst of instances) {
      if (inst.disconnected) continue
      const targets = target
        ? inst.observed.has(target)
          ? [target]
          : []
        : Array.from(inst.observed)
      if (targets.length === 0) continue
      const entries = targets.map(
        (el) =>
          ({
            target: el,
            contentRect: el.getBoundingClientRect(),
            borderBoxSize: [],
            contentBoxSize: [],
            devicePixelContentBoxSize: [],
          }) as unknown as ResizeObserverEntry,
      )
      inst.callback(entries, {} as ResizeObserver)
    }
  }

  function restore(): void {
    globalThis.ResizeObserver = originalRO
  }

  return {
    instances,
    get observedElements() {
      const all = new Set<Element>()
      for (const inst of instances) {
        if (!inst.disconnected) {
          for (const el of inst.observed) {
            all.add(el)
          }
        }
      }
      return all
    },
    get disconnectCount() {
      return disconnectCount
    },
    trigger,
    restore,
  }
}

export interface MatchMediaMockController {
  readonly matches: boolean
  readonly listenerCount: number
  setMatches: (value: boolean) => void
  restore: () => void
}

/**
 * Deterministic mock for `window.matchMedia('(prefers-reduced-motion: reduce)')`.
 */
export function createMatchMediaMock(
  initialMatches = false,
  options?: { legacyOnly?: boolean },
): MatchMediaMockController {
  const originalMatchMedia = window.matchMedia
  let currentMatches = initialMatches
  const listeners = new Set<(event: MediaQueryListEvent) => void>()

  const mql: MediaQueryList = {
    get matches() {
      return currentMatches
    },
    media: '(prefers-reduced-motion: reduce)',
    onchange: null,
    addEventListener: options?.legacyOnly
      ? (undefined as unknown as MediaQueryList['addEventListener'])
      : vi.fn((_type: string, listener: EventListenerOrEventListenerObject) => {
          if (typeof listener === 'function') {
            listeners.add(listener as (event: MediaQueryListEvent) => void)
          }
        }),
    removeEventListener: options?.legacyOnly
      ? (undefined as unknown as MediaQueryList['removeEventListener'])
      : vi.fn((_type: string, listener: EventListenerOrEventListenerObject) => {
          if (typeof listener === 'function') {
            listeners.delete(listener as (event: MediaQueryListEvent) => void)
          }
        }),
    addListener: vi.fn((listener: ((this: MediaQueryList, ev: MediaQueryListEvent) => unknown) | null) => {
      if (listener) {
        listeners.add(listener as (event: MediaQueryListEvent) => void)
      }
    }),
    removeListener: vi.fn((listener: ((this: MediaQueryList, ev: MediaQueryListEvent) => unknown) | null) => {
      if (listener) {
        listeners.delete(listener as (event: MediaQueryListEvent) => void)
      }
    }),
    dispatchEvent: vi.fn(() => true),
  }

  window.matchMedia = vi.fn(() => mql)

  function setMatches(value: boolean): void {
    currentMatches = value
    const event = {
      matches: value,
      media: mql.media,
    } as MediaQueryListEvent
    for (const listener of Array.from(listeners)) {
      listener(event)
    }
  }

  function restore(): void {
    listeners.clear()
    window.matchMedia = originalMatchMedia
  }

  return {
    get matches() {
      return currentMatches
    },
    get listenerCount() {
      return listeners.size
    },
    setMatches,
    restore,
  }
}

/**
 * Mock layout dimensions (`getBoundingClientRect`, `offsetWidth`, `offsetHeight`) on an element.
 */
export function mockElementSize(
  el: HTMLElement,
  size: { width: number; height: number },
): void {
  const rect: DOMRect = {
    x: 0,
    y: 0,
    top: 0,
    left: 0,
    right: size.width,
    bottom: size.height,
    width: size.width,
    height: size.height,
    toJSON() {
      return this
    },
  }
  el.getBoundingClientRect = () => rect
  Object.defineProperty(el, 'offsetWidth', {
    configurable: true,
    get: () => size.width,
  })
  Object.defineProperty(el, 'offsetHeight', {
    configurable: true,
    get: () => size.height,
  })
}

/**
 * Override `document.hidden` and optionally fire `visibilitychange`.
 */
export function setDocumentHidden(hidden: boolean, dispatch = true): void {
  Object.defineProperty(document, 'hidden', {
    configurable: true,
    get: () => hidden,
  })
  if (dispatch) {
    document.dispatchEvent(new Event('visibilitychange'))
  }
}

/**
 * Create a lightweight mock `TouchEvent` compatible with `happy-dom`.
 */
export function createMockTouchEvent(
  type: 'touchstart' | 'touchmove' | 'touchend' | 'touchcancel',
  points: Array<{ clientX: number; clientY: number }>,
  cancelable = true,
): TouchEvent {
  const event = new Event(type, { bubbles: true, cancelable }) as TouchEvent
  Object.defineProperty(event, 'touches', {
    configurable: true,
    value: points.map((p, idx) => ({
      identifier: idx,
      clientX: p.clientX,
      clientY: p.clientY,
    })),
  })
  return event
}
