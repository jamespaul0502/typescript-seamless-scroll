import type { App, Plugin } from 'vue'
import SeamlessScroll from './components/SeamlessScroll.vue'
import { useSeamlessScroll } from './composables/useSeamlessScroll'

const VueSeamlessScroll = SeamlessScroll

/**
 * Vue 3 plugin installer registering both `<SeamlessScroll>` and `<VueSeamlessScroll>`.
 */
export function install(app: App): void {
  app.component('SeamlessScroll', SeamlessScroll)
  app.component('VueSeamlessScroll', VueSeamlessScroll)
}

const plugin: Plugin = {
  install,
}

export { SeamlessScroll, VueSeamlessScroll, useSeamlessScroll }

export type {
  CopyNumOption,
  ScrollDirection,
  ScrollEase,
  ScrollToOptions,
  SeamlessScrollEmits,
  SeamlessScrollExpose,
  SeamlessScrollProps,
  SeamlessScrollSlotProps,
  SeamlessScrollSlots,
  UseSeamlessScrollHandlers,
  UseSeamlessScrollOptions,
  UseSeamlessScrollReturn,
} from './types'

export default plugin
