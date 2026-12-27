<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import * as echarts from 'echarts/core'
import {
  BarChart,
  LineChart,
  PieChart,
  RadarChart,
  ScatterChart,
} from 'echarts/charts'
import {
  GridComponent,
  LegendComponent,
  RadarComponent,
  TooltipComponent,
} from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import type { ECharts, EChartsCoreOption } from 'echarts/core'

echarts.use([
  BarChart,
  LineChart,
  PieChart,
  RadarChart,
  ScatterChart,
  GridComponent,
  LegendComponent,
  RadarComponent,
  TooltipComponent,
  CanvasRenderer,
])

export interface ChartClickPayload {
  title: string
  seriesName: string
  datumName: string
  value: string
  isClone: boolean
  copyIndex: number
}

const props = defineProps<{
  title: string
  subtitle: string
  metric: string
  option: EChartsCoreOption
  isClone: boolean
  copyIndex: number
}>()

const emit = defineEmits<{
  (e: 'chart-click', payload: ChartClickPayload): void
}>()

const chartContainerRef = ref<HTMLDivElement | null>(null)
let chartInstance: ECharts | null = null
let resizeObserver: ResizeObserver | null = null

onMounted(() => {
  if (!chartContainerRef.value) return

  chartInstance = echarts.init(chartContainerRef.value)
  chartInstance.setOption(props.option, true)

  chartInstance.on('click', (params) => {
    const rawValue = Array.isArray(params.value) ? params.value.join(', ') : String(params.value ?? '-')
    emit('chart-click', {
      title: props.title,
      seriesName: String(params.seriesName ?? ''),
      datumName: String(params.name ?? ''),
      value: rawValue,
      isClone: props.isClone,
      copyIndex: props.copyIndex,
    })
  })

  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => {
      chartInstance?.resize()
    })
    resizeObserver.observe(chartContainerRef.value)
  }
})

watch(
  () => props.option,
  (nextOption) => {
    chartInstance?.setOption(nextOption, true)
  },
  { deep: true },
)

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  resizeObserver = null
  chartInstance?.dispose()
  chartInstance = null
})
</script>

<template>
  <article class="chart-card">
    <header class="chart-card__header">
      <div>
        <div class="chart-card__title">{{ title }}</div>
        <div class="chart-card__sub">{{ subtitle }}</div>
      </div>
      <div class="chart-card__right">
        <span class="chart-card__metric tabular-nums">{{ metric }}</span>
        <span
          class="track-badge tabular-nums"
          :class="isClone ? 'track-badge--clone' : 'track-badge--primary'"
        >
          {{ isClone ? `Clone #${copyIndex}` : 'Primary' }}
        </span>
      </div>
    </header>
    <div ref="chartContainerRef" class="chart-card__canvas" />
  </article>
</template>

<style scoped>
.chart-card {
  display: flex;
  flex-direction: column;
  width: 340px;
  margin-right: 16px;
  padding: 16px;
  border-radius: 16px;
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
}

.chart-card__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 10px;
}

.chart-card__title {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-ink-primary);
}

.chart-card__sub {
  font-size: 12px;
  color: var(--color-ink-secondary);
}

.chart-card__right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  flex-shrink: 0;
}

.chart-card__metric {
  font-family: var(--font-display);
  font-size: 15px;
  font-weight: 600;
  color: var(--color-accent);
}

.chart-card__canvas {
  width: 100%;
  height: 186px;
}
</style>
