<script setup lang="ts">
import { computed, ref } from 'vue'
import { SeamlessScroll } from '../../src'
import type { ScrollDirection } from '../../src'

interface MetricCard {
  id: number
  badge: string
  metric: string
  unit: string
  title: string
  desc: string
  tint: string
}

const CARDS: readonly MetricCard[] = [
  { id: 1, badge: 'ENGINE', metric: '0', unit: 'ms jump', title: '无缝向右起跑', desc: '首帧自动定位至 -contentWidth，彻底消除反向初始化跳变', tint: '#0066cc' },
  { id: 2, badge: 'TIMING', metric: '60–240', unit: 'Hz', title: '跨刷新率恒速', desc: '基于时间增量的帧步进归一化，高刷屏不加速', tint: '#5856d6' },
  { id: 3, badge: 'CLONES', metric: 'Auto', unit: 'tracks', title: '智能轨道克隆', desc: '按容器尺寸自动补齐份数，短列表无空白缝隙', tint: '#0f766e' },
  { id: 4, badge: 'LAYOUT', metric: '100%', unit: 'Flex', title: '现代弹性布局', desc: '内置 inline-flex 与 max-content，摆脱 float 约束', tint: '#b25e09' },
  { id: 5, badge: 'SAFETY', metric: 'SSR', unit: 'ready', title: '服务端渲染友好', desc: '全量守卫 window / document / ResizeObserver 调用', tint: '#1a8f4c' },
  { id: 6, badge: 'TYPES', metric: 'Strict', unit: 'TS', title: '完整类型导出', desc: 'Props / Emits / Slots / Expose / Composable 全覆盖', tint: '#c9302c' },
]

const scrollerRef = ref<InstanceType<typeof SeamlessScroll> | null>(null)
const direction = ref<Extract<ScrollDirection, 'right' | 'left'>>('right')
const step = ref(1.4)
const hover = ref(true)
const isPlaying = ref(true)

const isScrolling = computed(() => Boolean(scrollerRef.value?.isScrolling))
const loopCount = computed(() => Number(scrollerRef.value?.loopCount ?? 0))

const speedPresets = [
  { label: '慢速 0.8', value: 0.8 },
  { label: '标准 1.4', value: 1.4 },
  { label: '疾速 2.8', value: 2.8 },
]
</script>

<template>
  <section class="demo-section">
    <header class="demo-header">
      <div class="demo-header__meta">
        <span class="demo-eyebrow">05 · Right-to-Left &amp; Left-to-Right</span>
        <h2 class="demo-title">横向向右卡片</h2>
        <p class="demo-desc">
          默认以 <code>direction="right"</code> 启动（<code>limitScrollNum: 2</code>），在首次完成尺寸测量后直接从
          <code>-contentWidth</code> 平滑向右推进，零首帧闪烁，并支持运行时即时在 <code>right</code> 与 <code>left</code> 间切换。
        </p>
      </div>
      <div class="toolbar-group">
        <span class="status-pill tabular-nums" :class="isScrolling ? 'status-pill--running' : 'status-pill--paused'">
          <span class="status-dot" />
          {{ isScrolling ? `向${direction === 'right' ? '右' : '左'}滚动` : '已暂停' }}
        </span>
        <span class="status-pill tabular-nums">已完成 {{ loopCount }} 轮</span>
      </div>
    </header>

    <div class="surface-card right-demo-card">
      <div class="card-toolbar">
        <div class="toolbar-group">
          <div class="segmented" role="group" aria-label="横向方向">
            <button
              type="button"
              class="segmented__item"
              :class="{ 'segmented__item--active': direction === 'right' }"
              @click="direction = 'right'"
            >
              向右 right（默认）
            </button>
            <button
              type="button"
              class="segmented__item"
              :class="{ 'segmented__item--active': direction === 'left' }"
              @click="direction = 'left'"
            >
              向左 left
            </button>
          </div>

          <div class="segmented" role="group" aria-label="速度预设">
            <button
              v-for="preset in speedPresets"
              :key="preset.value"
              type="button"
              class="segmented__item tabular-nums"
              :class="{ 'segmented__item--active': step === preset.value }"
              @click="step = preset.value"
            >
              {{ preset.label }}
            </button>
          </div>
        </div>

        <div class="toolbar-group">
          <button type="button" class="btn btn--sm" @click="scrollerRef?.reset()">
            reset() 重新起跑
          </button>
          <label class="toggle-row">
            <span>悬停暂停</span>
            <span class="toggle-switch">
              <input v-model="hover" type="checkbox" aria-label="悬停暂停" />
              <span class="toggle-track" />
            </span>
          </label>
          <label class="toggle-row">
            <span>运行</span>
            <span class="toggle-switch">
              <input v-model="isPlaying" type="checkbox" aria-label="运行状态" />
              <span class="toggle-track" />
            </span>
          </label>
        </div>
      </div>

      <div class="stage-frame right-viewport">
        <SeamlessScroll
          ref="scrollerRef"
          v-model="isPlaying"
          :list="CARDS"
          :direction="direction"
          :step="step"
          :limit-scroll-num="2"
          :hover="hover"
          :wheel="true"
          :touch="true"
          class="right-scroller"
        >
          <template #default="{ isClone, copyIndex }">
            <article
              v-for="card in CARDS"
              :key="`${copyIndex}-${card.id}`"
              class="metric-card"
            >
              <div class="metric-card__top">
                <span class="metric-badge" :style="{ color: card.tint, backgroundColor: `${card.tint}16` }">
                  {{ card.badge }}
                </span>
                <span class="track-badge tabular-nums" :class="isClone ? 'track-badge--clone' : 'track-badge--primary'">
                  {{ isClone ? `Clone #${copyIndex}` : 'Primary' }}
                </span>
              </div>

              <div class="metric-card__value tabular-nums">
                <strong>{{ card.metric }}</strong>
                <span>{{ card.unit }}</span>
              </div>

              <div class="metric-card__title">{{ card.title }}</div>
              <p class="metric-card__desc">{{ card.desc }}</p>
            </article>
          </template>
        </SeamlessScroll>
      </div>
    </div>
  </section>
</template>

<style scoped>
.right-demo-card {
  display: flex;
  flex-direction: column;
}

.right-viewport {
  padding: 20px 0;
}

.right-scroller {
  width: 100%;
}

.metric-card {
  display: flex;
  flex-direction: column;
  width: 248px;
  min-height: 184px;
  margin-right: 16px;
  padding: 18px;
  border-radius: 16px;
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.03);
}

.metric-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 14px;
}

.metric-badge {
  display: inline-flex;
  align-items: center;
  padding: 3px 8px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.metric-card__value {
  display: flex;
  align-items: baseline;
  gap: 6px;
  margin-bottom: 8px;
}

.metric-card__value strong {
  font-family: var(--font-display);
  font-size: 28px;
  font-weight: 600;
  line-height: 1.1;
  letter-spacing: -0.02em;
  color: var(--color-ink-primary);
}

.metric-card__value span {
  font-size: 13px;
  color: var(--color-ink-secondary);
}

.metric-card__title {
  font-size: 14.5px;
  font-weight: 600;
  color: var(--color-ink-primary);
  margin-bottom: 4px;
}

.metric-card__desc {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--color-ink-secondary);
}
</style>
