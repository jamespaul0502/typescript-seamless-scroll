<script setup lang="ts">
import { ref } from 'vue'
import { useSeamlessScroll } from '../composables/useSeamlessScroll'
import type {
  SeamlessScrollEmits,
  SeamlessScrollExpose,
  SeamlessScrollProps,
  SeamlessScrollSlots,
} from '../types'

defineOptions({
  name: 'SeamlessScroll',
})

const props = withDefaults(defineProps<SeamlessScrollProps>(), {
  modelValue: true,
  list: undefined,
  direction: 'up',
  step: 1,
  hover: false,
  wheel: false,
  wheelStep: 30,
  touch: false,
  singleHeight: 0,
  singleWidth: 0,
  singleWaitTime: 1000,
  singleLine: false,
  limitScrollNum: 0,
  copyNum: 'auto',
  delay: 0,
  ease: 'ease',
  isRemUnit: false,
  respectReducedMotion: true,
  pauseOnHidden: true,
  count: 0,
})

const emit = defineEmits<SeamlessScrollEmits>()

defineSlots<SeamlessScrollSlots>()

const wrapRef = ref<HTMLElement | null>(null)
const slotRef = ref<HTMLElement | null>(null)

const {
  copyCount,
  isScrolling,
  loopCount,
  wrapStyle,
  trackStyle,
  slotStyle,
  start,
  stop,
  reset,
  scrollTo,
  handlers,
} = useSeamlessScroll({
  wrapRef,
  slotRef,
  modelValue: () => props.modelValue,
  list: () => props.list,
  direction: () => props.direction,
  step: () => props.step,
  hover: () => props.hover,
  wheel: () => props.wheel,
  wheelStep: () => props.wheelStep,
  touch: () => props.touch,
  singleHeight: () => props.singleHeight,
  singleWidth: () => props.singleWidth,
  singleWaitTime: () => props.singleWaitTime,
  singleLine: () => props.singleLine,
  limitScrollNum: () => props.limitScrollNum,
  copyNum: () => props.copyNum,
  delay: () => props.delay,
  ease: () => props.ease,
  isRemUnit: () => props.isRemUnit,
  respectReducedMotion: () => props.respectReducedMotion,
  pauseOnHidden: () => props.pauseOnHidden,
  count: () => props.count,
  onUpdateModelValue: (value) => emit('update:modelValue', value),
  onCount: (loops) => emit('count', loops),
  onScrollEnd: (loops) => emit('scroll-end', loops),
  onHoverChange: (hovered) => emit('hover-change', hovered),
})

defineExpose<SeamlessScrollExpose>({
  start,
  stop,
  reset,
  scrollTo,
  isScrolling,
  loopCount,
})
</script>

<template>
  <div
    ref="wrapRef"
    class="tss-wrap"
    :style="wrapStyle"
    @mouseenter="handlers.onMouseenter"
    @mouseleave="handlers.onMouseleave"
    @wheel="handlers.onWheel"
    @touchstart.passive="handlers.onTouchstart"
    @touchmove="handlers.onTouchmove"
    @touchend="handlers.onTouchend"
    @touchcancel="handlers.onTouchcancel"
  >
    <div class="tss-track" :style="trackStyle">
      <div ref="slotRef" class="tss-slot" :style="slotStyle">
        <slot :is-clone="false" :copy-index="0" />
      </div>
      <div
        v-for="idx in copyCount"
        :key="idx"
        class="tss-slot tss-slot-clone"
        :style="slotStyle"
        aria-hidden="true"
      >
        <slot :is-clone="true" :copy-index="idx" />
      </div>
    </div>
  </div>
</template>

<style>
.tss-wrap {
  overflow: hidden;
  box-sizing: border-box;
}

.tss-track {
  display: flex;
  will-change: transform;
}

.tss-slot {
  flex-shrink: 0;
}
</style>
