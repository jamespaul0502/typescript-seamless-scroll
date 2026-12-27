/* eslint-disable vue/one-component-per-file */
import { createApp, defineComponent, h, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import plugin, {
  install,
  SeamlessScroll,
  VueSeamlessScroll,
  type SeamlessScrollExpose,
} from '../src/index'
import type { ScrollDirection } from '../src/types'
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

function applySizes(
  wrapper: ReturnType<typeof mount>,
  wrapSize: { width: number; height: number },
  slotSize: { width: number; height: number },
): void {
  const wrapEl = wrapper.find('.tss-wrap').element as HTMLElement
  const slotEl = wrapper.find('.tss-slot').element as HTMLElement
  mockElementSize(wrapEl, wrapSize)
  mockElementSize(slotEl, slotSize)
}

describe('SeamlessScroll component & package exports', () => {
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

  describe('real VNode track rendering (primary + clones, zero v-html)', () => {
    it('renders primary track (isClone=false, copyIndex=0) and clone tracks (isClone=true, copyIndex=1..N, aria-hidden="true")', async () => {
      const items = ref(['Alpha', 'Beta', '<b>SafeText</b>'])

      const wrapper = mount(SeamlessScroll, {
        props: {
          list: items.value,
          direction: 'left',
          copyNum: 'auto',
        },
        slots: {
          default: ({ isClone, copyIndex }: { isClone: boolean; copyIndex: number }) =>
            items.value.map((item, idx) =>
              h(
                'div',
                {
                  key: idx,
                  class: 'item',
                  'data-clone': String(isClone),
                  'data-copy-index': String(copyIndex),
                },
                item,
              ),
            ),
        },
      })

      // Container 600px, content 200px -> auto copyCount = 3
      applySizes(wrapper, { width: 600, height: 100 }, { width: 200, height: 100 })
      ro.trigger()
      raf.flushCurrent(0)
      await nextTick()

      const slots = wrapper.findAll('.tss-slot')
      expect(slots).toHaveLength(4) // 1 primary + 3 clones

      // Primary track
      expect(slots[0].classes()).not.toContain('tss-slot-clone')
      expect(slots[0].attributes('aria-hidden')).toBeUndefined()
      expect(slots[0].find('.item').attributes('data-clone')).toBe('false')
      expect(slots[0].find('.item').attributes('data-copy-index')).toBe('0')

      // Clone tracks 1..3
      for (let i = 1; i <= 3; i += 1) {
        expect(slots[i].classes()).toContain('tss-slot-clone')
        expect(slots[i].attributes('aria-hidden')).toBe('true')
        expect(slots[i].find('.item').attributes('data-clone')).toBe('true')
        expect(slots[i].find('.item').attributes('data-copy-index')).toBe(String(i))
      }

      // No v-html: raw HTML strings stay safely text-escaped (no <b> DOM element created)
      expect(wrapper.findAll('b')).toHaveLength(0)
      expect(slots[1].text()).toContain('<b>SafeText</b>')

      wrapper.unmount()
    })

    it('mounts and unmounts real Vue child components inside both primary and cloned tracks', async () => {
      const mountedInstances: string[] = []
      const unmountedInstances: string[] = []

      const ChildCard = defineComponent({
        props: {
          label: { type: String, required: true },
        },
        setup(props) {
          onMounted(() => mountedInstances.push(props.label))
          onBeforeUnmount(() => unmountedInstances.push(props.label))
          return () => h('span', { class: 'child-card' }, props.label)
        },
      })

      const wrapper = mount(SeamlessScroll, {
        props: {
          copyNum: 2,
        },
        slots: {
          default: ({ copyIndex }: { isClone: boolean; copyIndex: number }) =>
            h(ChildCard, { label: `track-${copyIndex}` }),
        },
      })

      applySizes(wrapper, { width: 300, height: 200 }, { width: 300, height: 150 })
      ro.trigger()
      raf.flushCurrent(0)
      await nextTick()

      expect(wrapper.findAll('.child-card')).toHaveLength(3)
      expect(mountedInstances).toEqual(['track-0', 'track-1', 'track-2'])

      wrapper.unmount()
      expect(unmountedInstances).toEqual(['track-0', 'track-1', 'track-2'])
    })
  })

  describe('native Vue @click events & reactive in-place list mutations', () => {
    it('fires native Vue @click handlers on BOTH primary and clone items', async () => {
      const clicked: Array<{ id: number; isClone: boolean; copyIndex: number }> = []

      const Host = defineComponent({
        components: { SeamlessScroll },
        setup() {
          const items = ref([
            { id: 1, label: 'Card 1' },
            { id: 2, label: 'Card 2' },
          ])
          const onSelect = (id: number, isClone: boolean, copyIndex: number) => {
            clicked.push({ id, isClone, copyIndex })
          }
          return { items, onSelect }
        },
        template: `
          <SeamlessScroll :list="items" :copy-num="2">
            <template #default="{ isClone, copyIndex }">
              <button
                v-for="item in items"
                :key="item.id"
                class="card-btn"
                @click="onSelect(item.id, isClone, copyIndex)"
              >
                {{ item.label }}
              </button>
            </template>
          </SeamlessScroll>
        `,
      })

      const wrapper = mount(Host)
      applySizes(wrapper, { width: 300, height: 200 }, { width: 300, height: 120 })
      ro.trigger()
      raf.flushCurrent(0)
      await nextTick()

      const slots = wrapper.findAll('.tss-slot')
      expect(slots).toHaveLength(3) // 1 primary + 2 clones

      // Click second item in primary track
      await slots[0].findAll('.card-btn')[1].trigger('click')
      // Click first item in clone track 1
      await slots[1].findAll('.card-btn')[0].trigger('click')
      // Click second item in clone track 2
      await slots[2].findAll('.card-btn')[1].trigger('click')

      expect(clicked).toEqual([
        { id: 2, isClone: false, copyIndex: 0 },
        { id: 1, isClone: true, copyIndex: 1 },
        { id: 2, isClone: true, copyIndex: 2 },
      ])

      wrapper.unmount()
    })

    it('updates BOTH primary and clone DOM immediately on in-place list mutation without calling reset()', async () => {
      const items = ref([
        { id: 1, title: 'Original 1' },
        { id: 2, title: 'Original 2' },
      ])

      const Host = defineComponent({
        components: { SeamlessScroll },
        setup() {
          return { items }
        },
        template: `
          <SeamlessScroll :list="items" :copy-num="1" :step="2">
            <template #default>
              <div v-for="item in items" :key="item.id" class="row">{{ item.title }}</div>
            </template>
          </SeamlessScroll>
        `,
      })

      const wrapper = mount(Host)
      applySizes(wrapper, { width: 300, height: 200 }, { width: 300, height: 200 })
      ro.trigger()
      raf.flushCurrent(0)
      await nextTick()

      // Advance several frames so scroll position is non-zero
      raf.flushCurrent(0)
      raf.advanceFrames(10, 1000 / 60)
      await nextTick()

      const trackBefore = wrapper.find('.tss-track').attributes('style') ?? ''
      const yMatch = trackBefore.match(/translate3d\(0px,\s*(-?[\d.]+)px,\s*0\)/)
      expect(yMatch).not.toBeNull()
      expect(Number(yMatch![1])).toBeCloseTo(-20, 5)

      // Mutate item in-place and append a new item without calling reset()
      items.value[1].title = 'Mutated 2'
      items.value.push({ id: 3, title: 'Appended 3' })
      await nextTick()

      const slots = wrapper.findAll('.tss-slot')
      expect(slots).toHaveLength(2)

      for (const slot of slots) {
        const texts = slot.findAll('.row').map((el) => el.text())
        expect(texts).toEqual(['Original 1', 'Mutated 2', 'Appended 3'])
      }

      // Position preserved (no sudden jump back to 0)
      expect(wrapper.find('.tss-track').attributes('style')).toBe(trackBefore)

      wrapper.unmount()
    })
  })

  describe('v-model two-way binding & defineExpose API', () => {
    it('syncs v-model via update:modelValue on stop(), start(), and max count auto-stop', async () => {
      const wrapper = mount(SeamlessScroll, {
        props: {
          modelValue: true,
          step: 50,
          count: 1,
        },
        slots: {
          default: () => h('div', 'Scroll content'),
        },
      })

      applySizes(wrapper, { width: 300, height: 200 }, { width: 300, height: 100 })
      ro.trigger()
      raf.flushCurrent(0)
      await nextTick()

      const exposed = wrapper.vm as unknown as {
        start: SeamlessScrollExpose['start']
        stop: SeamlessScrollExpose['stop']
        reset: SeamlessScrollExpose['reset']
        scrollTo: SeamlessScrollExpose['scrollTo']
        isScrolling: boolean
        loopCount: number
      }

      expect(exposed.isScrolling).toBe(true)
      expect(exposed.loopCount).toBe(0)

      // Exposed stop() emits update:modelValue(false)
      exposed.stop()
      await nextTick()
      expect(exposed.isScrolling).toBe(false)
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([false])

      await wrapper.setProps({ modelValue: false })

      // Exposed start() emits update:modelValue(true)
      exposed.start()
      await nextTick()
      expect(exposed.isScrolling).toBe(true)
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([true])
      await wrapper.setProps({ modelValue: true })

      // Complete 1 full loop -> emits count(1), scroll-end(1), and update:modelValue(false)
      raf.flushCurrent(0)
      raf.advanceFrames(2, 1000 / 60)
      await nextTick()

      expect(exposed.loopCount).toBe(1)
      expect(exposed.isScrolling).toBe(false)
      expect(wrapper.emitted('count')).toEqual([[1]])
      expect(wrapper.emitted('scroll-end')).toEqual([[1]])
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([false])

      // Verify scrollTo and reset via defineExpose
      await wrapper.setProps({ modelValue: true, count: 0 })
      exposed.scrollTo(-40)
      await nextTick()
      expect(wrapper.find('.tss-track').attributes('style')).toContain('translate3d(0px, -40px, 0)')

      exposed.reset()
      await nextTick()
      expect(exposed.loopCount).toBe(0)
      expect(wrapper.find('.tss-track').attributes('style')).toContain('translate3d(0px, 0px, 0)')

      wrapper.unmount()
    })
  })

  describe('runtime direction switching & DOM interactions', () => {
    it('resets perpendicular offset and updates layout styles when switching between vertical and horizontal directions', async () => {
      const direction = ref<ScrollDirection>('up')
      const wrapper = mount(SeamlessScroll, {
        props: {
          direction: direction.value,
          step: 5,
        },
        slots: {
          default: () => h('div', 'Track item'),
        },
      })

      applySizes(wrapper, { width: 300, height: 200 }, { width: 200, height: 150 })
      ro.trigger()
      raf.flushCurrent(0)
      await nextTick()

      // Scroll vertically so yPos is non-zero
      raf.flushCurrent(0)
      raf.advanceFrames(6, 1000 / 60)
      await nextTick()
      expect(wrapper.find('.tss-track').attributes('style')).toContain('flex-direction: column')
      expect(wrapper.find('.tss-track').attributes('style')).toContain('translate3d(0px, -30px, 0)')

      // Switch to 'right' (horizontal reverse): yPos resets to 0, xPos starts at -contentWidth (-200)
      await wrapper.setProps({ direction: 'right' })
      await nextTick()
      await nextTick()

      const trackStyleHoriz = wrapper.find('.tss-track').attributes('style')
      expect(trackStyleHoriz).toContain('flex-direction: row')
      expect(trackStyleHoriz).toContain('width: max-content')
      expect(trackStyleHoriz).toContain('translate3d(-200px, 0px, 0)')

      // Advance horizontally in 'right' direction
      raf.flushCurrent(raf.now)
      raf.advanceFrames(4, 1000 / 60)
      await nextTick()
      expect(wrapper.find('.tss-track').attributes('style')).toContain('translate3d(-180px, 0px, 0)')

      // Switch back to vertical 'down': xPos resets to 0, yPos starts at -contentHeight (-150)
      await wrapper.setProps({ direction: 'down' })
      await nextTick()
      await nextTick()

      const trackStyleVert = wrapper.find('.tss-track').attributes('style')
      expect(trackStyleVert).toContain('flex-direction: column')
      expect(trackStyleVert).toContain('translate3d(0px, -150px, 0)')

      wrapper.unmount()
    })

    it('handles DOM mouseenter/mouseleave, wheel, and touch events on .tss-wrap', async () => {
      const wrapper = mount(SeamlessScroll, {
        props: {
          hover: true,
          wheel: true,
          wheelStep: 25,
          touch: true,
        },
        slots: {
          default: () => h('div', 'Interactive content'),
        },
      })

      applySizes(wrapper, { width: 300, height: 200 }, { width: 300, height: 200 })
      ro.trigger()
      raf.flushCurrent(0)
      await nextTick()

      const wrap = wrapper.find('.tss-wrap')

      await wrap.trigger('mouseenter')
      expect(wrapper.emitted('hover-change')).toEqual([[true]])

      await wrap.trigger('wheel', { deltaY: 100 })
      expect(wrapper.find('.tss-track').attributes('style')).toContain('translate3d(0px, -25px, 0)')

      await wrap.trigger('mouseleave')
      expect(wrapper.emitted('hover-change')).toEqual([[true], [false]])

      // Touch drag directly on wrapper element
      wrap.element.dispatchEvent(createMockTouchEvent('touchstart', [{ clientX: 0, clientY: 100 }]))
      wrap.element.dispatchEvent(createMockTouchEvent('touchmove', [{ clientX: 0, clientY: 70 }]))
      await nextTick()
      expect(wrapper.find('.tss-track').attributes('style')).toContain('translate3d(0px, -55px, 0)')
      wrap.element.dispatchEvent(createMockTouchEvent('touchend', []))

      wrapper.unmount()
    })

    it('honors delay prop on mounted component when dimensions are available', async () => {
      const getRectSpy = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
        x: 0,
        y: 0,
        top: 0,
        left: 0,
        right: 300,
        bottom: 150,
        width: 300,
        height: 150,
        toJSON() {
          return this
        },
      } as DOMRect)

      const wrapper = mount(SeamlessScroll, {
        props: {
          delay: 300,
        },
        slots: {
          default: () => h('div', 'Delayed item'),
        },
      })

      await nextTick()
      const exposed = wrapper.vm as unknown as { isScrolling: boolean }
      expect(exposed.isScrolling).toBe(false)

      vi.advanceTimersByTime(299)
      expect(exposed.isScrolling).toBe(false)

      vi.advanceTimersByTime(1)
      expect(exposed.isScrolling).toBe(true)

      getRectSpy.mockRestore()
      wrapper.unmount()
    })
  })

  describe('VueSeamlessScroll alias & Vue plugin registration', () => {
    it('exports VueSeamlessScroll as an exact alias of SeamlessScroll', () => {
      expect(VueSeamlessScroll).toBe(SeamlessScroll)
      expect(SeamlessScroll.name).toBe('SeamlessScroll')
      expect(typeof install).toBe('function')
      expect(plugin.install).toBe(install)
    })

    it('registers both SeamlessScroll and VueSeamlessScroll via app.use(plugin)', () => {
      const container = document.createElement('div')
      const Root = defineComponent({
        template: `
          <div>
            <SeamlessScroll class="primary-alias"><span>A</span></SeamlessScroll>
            <VueSeamlessScroll class="compat-alias"><span>B</span></VueSeamlessScroll>
          </div>
        `,
      })

      const app = createApp(Root)
      app.use(plugin)

      expect(app.component('SeamlessScroll')).toBe(SeamlessScroll)
      expect(app.component('VueSeamlessScroll')).toBe(VueSeamlessScroll)

      app.mount(container)
      expect(container.querySelector('.primary-alias.tss-wrap')).not.toBeNull()
      expect(container.querySelector('.compat-alias.tss-wrap')).not.toBeNull()

      app.unmount()
    })
  })
})
