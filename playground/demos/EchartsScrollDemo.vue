<script setup lang="ts">
import { computed, ref } from 'vue'
import type { EChartsCoreOption } from 'echarts/core'
import { SeamlessScroll } from '../../src'
import type { ScrollDirection } from '../../src'
import ChartCard from './ChartCard.vue'
import type { ChartClickPayload } from './ChartCard.vue'

interface ChartItem {
  id: string
  title: string
  subtitle: string
  metric: string
  option: EChartsCoreOption
}

const seed = ref(1)
const direction = ref<Extract<ScrollDirection, 'left' | 'right'>>('left')
const isPlaying = ref(true)
const hover = ref(true)
const lastChartClick = ref<ChartClickPayload | null>(null)

function jitter(base: number, spread: number, factor: number): number {
  const wave = Math.sin(seed.value * 1.7 + factor * 2.3)
  return Math.max(4, Math.round(base + wave * spread))
}

const charts = computed<ChartItem[]>(() => {
  const barData = [120, 168, 145, 210, 192, 248].map((v, i) => jitter(v, 28, i + 1))
  const lineData = [59.8, 60.0, 59.9, 60.0, 59.7, 60.0, 59.9].map((v, i) =>
    Number((v - Math.abs(Math.sin(seed.value + i)) * 0.4).toFixed(1)),
  )
  const areaData = [24, 26, 25, 29, 27, 26, 25].map((v, i) => jitter(v, 5, i + 7))
  const pieValues = [
    { value: jitter(42, 8, 1), name: '布局测量' },
    { value: jitter(28, 6, 2), name: '合成变换' },
    { value: jitter(18, 4, 3), name: '事件调度' },
    { value: jitter(12, 3, 4), name: '空闲余量' },
  ]
  const radarValues = [
    jitter(94, 4, 1),
    jitter(91, 5, 2),
    jitter(96, 3, 3),
    jitter(89, 5, 4),
    jitter(95, 4, 5),
  ]
  const scatterData: [number, number][] = [
    [60, Number((16.5 + Math.sin(seed.value) * 0.3).toFixed(1))],
    [90, Number((11.1 + Math.cos(seed.value) * 0.2).toFixed(1))],
    [120, Number((8.3 + Math.sin(seed.value + 1) * 0.2).toFixed(1))],
    [144, Number((6.9 + Math.cos(seed.value + 2) * 0.2).toFixed(1))],
    [165, Number((6.1 + Math.sin(seed.value + 3) * 0.15).toFixed(1))],
    [240, Number((4.2 + Math.cos(seed.value + 4) * 0.15).toFixed(1))],
  ]

  return [
    {
      id: 'bar',
      title: '季度吞吐量（柱状图）',
      subtitle: 'Bar · 点击柱体测试交互',
      metric: `${barData[5]}k`,
      option: {
        tooltip: { trigger: 'axis', confine: true },
        grid: { top: 14, right: 12, bottom: 24, left: 34 },
        xAxis: {
          type: 'category',
          data: ['1月', '2月', '3月', '4月', '5月', '6月'],
          axisLine: { lineStyle: { color: '#d2d2d7' } },
          axisLabel: { color: '#6e6e73', fontSize: 11 },
        },
        yAxis: {
          type: 'value',
          splitLine: { lineStyle: { color: '#f0f0f3' } },
          axisLabel: { color: '#86868b', fontSize: 11 },
        },
        series: [
          {
            name: '吞吐量',
            type: 'bar',
            barWidth: 18,
            data: barData,
            itemStyle: { color: '#0066cc', borderRadius: [6, 6, 0, 0] },
          },
        ],
      },
    },
    {
      id: 'line',
      title: '帧率稳定性（折线图）',
      subtitle: 'Line · 60fps 基准曲线',
      metric: `${lineData[lineData.length - 1]} fps`,
      option: {
        tooltip: { trigger: 'axis', confine: true },
        grid: { top: 14, right: 12, bottom: 24, left: 36 },
        xAxis: {
          type: 'category',
          data: ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'],
          axisLine: { lineStyle: { color: '#d2d2d7' } },
          axisLabel: { color: '#6e6e73', fontSize: 11 },
        },
        yAxis: {
          type: 'value',
          min: 58,
          max: 61,
          splitLine: { lineStyle: { color: '#f0f0f3' } },
          axisLabel: { color: '#86868b', fontSize: 11 },
        },
        series: [
          {
            name: '帧率',
            type: 'line',
            smooth: true,
            symbolSize: 7,
            data: lineData,
            lineStyle: { color: '#5856d6', width: 2.5 },
            itemStyle: { color: '#5856d6' },
          },
        ],
      },
    },
    {
      id: 'area',
      title: '堆内存趋势（面积图）',
      subtitle: 'Area · 克隆销毁零泄漏',
      metric: `${areaData[areaData.length - 1]} MB`,
      option: {
        tooltip: { trigger: 'axis', confine: true },
        grid: { top: 14, right: 12, bottom: 24, left: 34 },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: ['00s', '10s', '20s', '30s', '40s', '50s', '60s'],
          axisLine: { lineStyle: { color: '#d2d2d7' } },
          axisLabel: { color: '#6e6e73', fontSize: 11 },
        },
        yAxis: {
          type: 'value',
          splitLine: { lineStyle: { color: '#f0f0f3' } },
          axisLabel: { color: '#86868b', fontSize: 11 },
        },
        series: [
          {
            name: '内存(MB)',
            type: 'line',
            smooth: true,
            data: areaData,
            lineStyle: { color: '#0f766e', width: 2 },
            itemStyle: { color: '#0f766e' },
            areaStyle: { color: 'rgba(15, 118, 110, 0.16)' },
          },
        ],
      },
    },
    {
      id: 'pie',
      title: '渲染耗时分布（环形图）',
      subtitle: 'Pie · 悬停查看实时 Tooltip',
      metric: '0.4 ms',
      option: {
        tooltip: { trigger: 'item', confine: true },
        legend: {
          bottom: 0,
          itemWidth: 8,
          itemHeight: 8,
          textStyle: { color: '#6e6e73', fontSize: 11 },
        },
        series: [
          {
            name: '耗时占比',
            type: 'pie',
            radius: ['42%', '68%'],
            center: ['50%', '42%'],
            label: { show: false },
            color: ['#0066cc', '#5856d6', '#1a8f4c', '#d2d2d7'],
            data: pieValues,
          },
        ],
      },
    },
    {
      id: 'radar',
      title: '组件综合能力（雷达图）',
      subtitle: 'Radar · 性能 / 类型 / 无障碍',
      metric: '94 / 100',
      option: {
        tooltip: { confine: true },
        radar: {
          radius: '64%',
          center: ['50%', '52%'],
          axisName: { color: '#6e6e73', fontSize: 11 },
          splitArea: { areaStyle: { color: ['#ffffff', '#f5f5f7'] } },
          indicator: [
            { name: '流畅度', max: 100 },
            { name: 'TS 类型', max: 100 },
            { name: '安全性', max: 100 },
            { name: '扩展性', max: 100 },
            { name: '无障碍', max: 100 },
          ],
        },
        series: [
          {
            name: '综合评分',
            type: 'radar',
            data: [
              {
                value: radarValues,
                name: 'v1.0',
                lineStyle: { color: '#0066cc', width: 2 },
                itemStyle: { color: '#0066cc' },
                areaStyle: { color: 'rgba(0, 102, 204, 0.16)' },
              },
            ],
          },
        ],
      },
    },
    {
      id: 'scatter',
      title: '刷新率与帧间隔（散点图）',
      subtitle: 'Scatter · 60Hz–240Hz 分布',
      metric: '4.2 ms',
      option: {
        tooltip: {
          trigger: 'item',
          confine: true,
          formatter: '{b} {c}',
        },
        grid: { top: 14, right: 16, bottom: 26, left: 36 },
        xAxis: {
          type: 'value',
          min: 50,
          max: 250,
          splitLine: { lineStyle: { color: '#f0f0f3' } },
          axisLabel: { color: '#6e6e73', fontSize: 11 },
        },
        yAxis: {
          type: 'value',
          min: 0,
          max: 20,
          splitLine: { lineStyle: { color: '#f0f0f3' } },
          axisLabel: { color: '#86868b', fontSize: 11 },
        },
        series: [
          {
            name: '帧间隔(ms)',
            type: 'scatter',
            symbolSize: 11,
            data: scatterData,
            itemStyle: { color: '#b25e09' },
          },
        ],
      },
    },
  ]
})

function handleChartClick(payload: ChartClickPayload): void {
  lastChartClick.value = payload
}

function randomizeData(): void {
  seed.value += 1
}
</script>

<template>
  <section class="demo-section">
    <header class="demo-header">
      <div class="demo-header__meta">
        <span class="demo-eyebrow">06 · Live ECharts in Real VNode Clones</span>
        <h2 class="demo-title">ECharts 动态图表无缝滚动</h2>
        <p class="demo-desc">
          每个图表封装为独立的 <code>&lt;ChartCard&gt;</code> 子组件，在 <code>onMounted</code> 初始化实例、通过
          <code>ResizeObserver</code> 自适应尺寸并在 <code>onBeforeUnmount</code> 清理销毁；原始轨道与克隆轨道均具备完整
          Canvas 渲染、实时 Tooltip、点击事件与响应式数据同步。
        </p>
      </div>
      <span class="status-pill status-pill--accent">6 类 ECharts 真实实例</span>
    </header>

    <div class="surface-card echarts-demo-card">
      <div class="card-toolbar">
        <div class="toolbar-group">
          <button type="button" class="btn btn--primary" @click="randomizeData">
            刷新实时数据（同步原始 &amp; 克隆）
          </button>
          <div class="segmented" role="group" aria-label="图表滚动方向">
            <button
              type="button"
              class="segmented__item"
              :class="{ 'segmented__item--active': direction === 'left' }"
              @click="direction = 'left'"
            >
              向左 left
            </button>
            <button
              type="button"
              class="segmented__item"
              :class="{ 'segmented__item--active': direction === 'right' }"
              @click="direction = 'right'"
            >
              向右 right
            </button>
          </div>
        </div>

        <div class="toolbar-group">
          <label class="toggle-row">
            <span>悬停暂停（便于查看 Tooltip）</span>
            <span class="toggle-switch">
              <input v-model="hover" type="checkbox" aria-label="悬停暂停" />
              <span class="toggle-track" />
            </span>
          </label>
          <label class="toggle-row">
            <span>运行</span>
            <span class="toggle-switch">
              <input v-model="isPlaying" type="checkbox" aria-label="切换运行" />
              <span class="toggle-track" />
            </span>
          </label>
        </div>
      </div>

      <div class="stage-frame echarts-viewport">
        <SeamlessScroll
          v-model="isPlaying"
          :list="charts"
          :direction="direction"
          :step="0.8"
          :hover="hover"
          :wheel="true"
          :touch="true"
          class="echarts-scroller"
        >
          <template #default="{ isClone, copyIndex }">
            <ChartCard
              v-for="chart in charts"
              :key="`${copyIndex}-${chart.id}`"
              :title="chart.title"
              :subtitle="chart.subtitle"
              :metric="chart.metric"
              :option="chart.option"
              :is-clone="isClone"
              :copy-index="copyIndex"
              @chart-click="handleChartClick"
            />
          </template>
        </SeamlessScroll>
      </div>

      <div class="inspector-banner">
        <div v-if="lastChartClick" class="chart-inspector">
          <span>图表点击捕获：</span>
          <strong>{{ lastChartClick.title }}</strong>
          <span>· {{ lastChartClick.seriesName }}</span>
          <span v-if="lastChartClick.datumName">({{ lastChartClick.datumName }})</span>
          <span class="mono tabular-nums">= {{ lastChartClick.value }}</span>
          <span
            class="track-badge"
            :class="lastChartClick.isClone ? 'track-badge--clone' : 'track-badge--primary'"
          >
            {{ lastChartClick.isClone ? `Clone #${lastChartClick.copyIndex}` : 'Primary #0' }}
          </span>
        </div>
        <div v-else class="chart-inspector">
          将鼠标悬停在任意原始或克隆图表上即可查看 ECharts 实时 Tooltip，点击数据点将在此显示捕获轨道来源。
        </div>
        <span class="mono tabular-nums chart-seed">数据版本 v{{ seed }}</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.echarts-demo-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.echarts-viewport {
  padding: 18px 0;
}

.echarts-scroller {
  width: 100%;
}

.chart-inspector {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.chart-seed {
  font-size: 12px;
  color: var(--color-ink-secondary);
}
</style>
