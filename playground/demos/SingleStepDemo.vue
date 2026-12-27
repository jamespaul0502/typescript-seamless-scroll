<script setup lang="ts">
import { computed, ref } from 'vue'
import { SeamlessScroll, useSeamlessScroll } from '../../src'
import type { ScrollDirection } from '../../src'
import { NOTICE_ITEMS } from '../data/samples'

// Panel A: Single-Step Notice Ticker (<SeamlessScroll>)
const tickerRef = ref<InstanceType<typeof SeamlessScroll> | null>(null)
const tickerDirection = ref<Extract<ScrollDirection, 'up' | 'down'>>('up')
const waitTime = ref(1800)
const tickerHovered = ref(false)
const tickerPlaying = ref(true)

const tickerScrolling = computed(() => Boolean(tickerRef.value?.isScrolling))
const tickerLoops = computed(() => Number(tickerRef.value?.loopCount ?? 0))

const waitPresets = [
  { label: '0.8s', value: 800 },
  { label: '1.8s', value: 1800 },
  { label: '3.0s', value: 3000 },
]

// Panel B: Headless Composable (useSeamlessScroll)
const headlessItems = [
  'useSeamlessScroll()',
  'wrapStyle / trackStyle / slotStyle',
  'copyCount 自动补齐',
  'Delta-Time 恒速',
  'scrollTo(offset, { animate: true })',
  '零 CSS 引入依赖',
]

const headlessWrapRef = ref<HTMLElement | null>(null)
const headlessSlotRef = ref<HTMLElement | null>(null)
const headlessDirection = ref<Extract<ScrollDirection, 'left' | 'right'>>('left')
const headlessStep = ref(1)

const headless = useSeamlessScroll({
  wrapRef: headlessWrapRef,
  slotRef: headlessSlotRef,
  list: () => headlessItems,
  direction: () => headlessDirection.value,
  step: () => headlessStep.value,
  hover: true,
  wheel: true,
  touch: true,
})

const categoryColorMap: Record<string, string> = {
  发布: '#0066cc',
  性能: '#5856d6',
  架构: '#0f766e',
  体验: '#1a8f4c',
  安全: '#c9302c',
}
</script>

<template>
  <section class="demo-section">
    <header class="demo-header">
      <div class="demo-header__meta">
        <span class="demo-eyebrow">08 · Single-Step Ticker &amp; Headless Composable</span>
        <h2 class="demo-title">单步停顿公告栏 &amp; Composable</h2>
        <p class="demo-desc">
          上方演示真实业务场景中的单步停顿系统公告栏（<code>singleHeight: 52</code> + <code>singleWaitTime</code> +
          <code>hover</code> + <code>wheel</code>）；下方演示直接使用无头组合式函数 <code>useSeamlessScroll</code> 构建自定义轨道。
        </p>
      </div>
    </header>

    <!-- Panel A: Single-Step Notice Ticker -->
    <div class="surface-card ticker-card">
      <div class="card-toolbar">
        <div class="toolbar-group">
          <strong class="panel-heading">单步停顿系统公告栏</strong>
          <span class="status-pill tabular-nums" :class="tickerScrolling ? 'status-pill--running' : 'status-pill--paused'">
            <span class="status-dot" />
            {{ tickerHovered ? '悬停暂停中' : tickerScrolling ? '步进移动中' : '停顿阅读中 / 暂停' }}
          </span>
        </div>

        <div class="toolbar-group">
          <div class="segmented" role="group" aria-label="停顿时长">
            <button
              v-for="preset in waitPresets"
              :key="preset.value"
              type="button"
              class="segmented__item tabular-nums"
              :class="{ 'segmented__item--active': waitTime === preset.value }"
              @click="waitTime = preset.value"
            >
              停顿 {{ preset.label }}
            </button>
          </div>
          <div class="segmented" role="group" aria-label="公告栏方向">
            <button
              type="button"
              class="segmented__item"
              :class="{ 'segmented__item--active': tickerDirection === 'up' }"
              @click="tickerDirection = 'up'"
            >
              向上
            </button>
            <button
              type="button"
              class="segmented__item"
              :class="{ 'segmented__item--active': tickerDirection === 'down' }"
              @click="tickerDirection = 'down'"
            >
              向下
            </button>
          </div>
          <label class="toggle-row">
            <span>运行</span>
            <span class="toggle-switch">
              <input v-model="tickerPlaying" type="checkbox" aria-label="公告栏运行状态" />
              <span class="toggle-track" />
            </span>
          </label>
        </div>
      </div>

      <div class="ticker-bar">
        <span class="ticker-bar__label">系统动态</span>
        <div class="ticker-bar__viewport">
          <SeamlessScroll
            ref="tickerRef"
            v-model="tickerPlaying"
            :list="NOTICE_ITEMS"
            :direction="tickerDirection"
            :step="1.6"
            :single-height="52"
            :single-wait-time="waitTime"
            :hover="true"
            :wheel="true"
            class="ticker-scroller"
            @hover-change="tickerHovered = $event"
          >
            <template #default="{ copyIndex }">
              <div
                v-for="notice in NOTICE_ITEMS"
                :key="`${copyIndex}-${notice.id}`"
                class="notice-row"
              >
                <span
                  class="notice-cat"
                  :style="{
                    color: categoryColorMap[notice.category],
                    backgroundColor: `${categoryColorMap[notice.category]}16`,
                  }"
                >
                  {{ notice.category }}
                </span>
                <span class="notice-content">{{ notice.content }}</span>
                <span class="notice-time mono tabular-nums">{{ notice.time }}</span>
              </div>
            </template>
          </SeamlessScroll>
        </div>
        <span class="ticker-bar__meta mono tabular-nums">第 {{ tickerLoops }} 轮</span>
      </div>
    </div>

    <!-- Panel B: Headless useSeamlessScroll Composable -->
    <div class="surface-card headless-card">
      <div class="card-toolbar">
        <div class="toolbar-group">
          <strong class="panel-heading">Headless 组合式 API · <code class="mono">useSeamlessScroll</code></strong>
          <span class="status-pill status-pill--accent tabular-nums">
            copyCount: {{ headless.copyCount.value }}
          </span>
        </div>

        <div class="toolbar-group">
          <div class="segmented" role="group" aria-label="Headless 方向">
            <button
              type="button"
              class="segmented__item"
              :class="{ 'segmented__item--active': headlessDirection === 'left' }"
              @click="headlessDirection = 'left'"
            >
              向左 left
            </button>
            <button
              type="button"
              class="segmented__item"
              :class="{ 'segmented__item--active': headlessDirection === 'right' }"
              @click="headlessDirection = 'right'"
            >
              向右 right
            </button>
          </div>
          <button type="button" class="btn btn--sm btn--primary" @click="headless.start()">start()</button>
          <button type="button" class="btn btn--sm" @click="headless.stop()">stop()</button>
          <button type="button" class="btn btn--sm btn--soft" @click="headless.scrollTo(0, { animate: true, duration: 360 })">
            scrollTo(0)
          </button>
        </div>
      </div>

      <div
        ref="headlessWrapRef"
        class="stage-frame headless-viewport"
        :style="headless.wrapStyle.value"
        @mouseenter="headless.handlers.onMouseenter"
        @mouseleave="headless.handlers.onMouseleave"
        @wheel="headless.handlers.onWheel"
        @touchstart.passive="headless.handlers.onTouchstart"
        @touchmove="headless.handlers.onTouchmove"
        @touchend="headless.handlers.onTouchend"
        @touchcancel="headless.handlers.onTouchcancel"
      >
        <div :style="headless.trackStyle.value">
          <div ref="headlessSlotRef" :style="headless.slotStyle.value">
            <span v-for="(label, idx) in headlessItems" :key="`p-${idx}`" class="headless-chip">
              <span class="headless-chip__dot" />
              {{ label }}
            </span>
          </div>
          <div
            v-for="cloneIdx in headless.copyCount.value"
            :key="cloneIdx"
            :style="headless.slotStyle.value"
            aria-hidden="true"
          >
            <span v-for="(label, idx) in headlessItems" :key="`c-${cloneIdx}-${idx}`" class="headless-chip headless-chip--clone">
              <span class="headless-chip__dot" />
              {{ label }}
            </span>
          </div>
        </div>
      </div>

      <div class="telemetry-bar">
        <span class="telemetry-kv">
          <span>xPos:</span>
          <strong class="mono tabular-nums">{{ headless.xPos.value.toFixed(1) }} px</strong>
        </span>
        <span class="telemetry-kv">
          <span>canScroll:</span>
          <strong class="mono">{{ headless.canScroll.value }}</strong>
        </span>
        <span class="telemetry-kv">
          <span>isScrolling:</span>
          <strong class="mono">{{ headless.isScrolling.value }}</strong>
        </span>
        <span class="telemetry-kv">
          <span>isHovered:</span>
          <strong class="mono">{{ headless.isHovered.value }}</strong>
        </span>
        <span class="telemetry-kv">
          <span>loopCount:</span>
          <strong class="mono tabular-nums">{{ headless.loopCount.value }}</strong>
        </span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.ticker-card,
.headless-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.panel-heading {
  font-size: 15px;
  font-weight: 600;
  color: var(--color-ink-primary);
}

.ticker-bar {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 0 16px;
  height: 54px;
  border-radius: 14px;
  background: var(--color-surface-subtle);
  border: 1px solid var(--color-border);
}

.ticker-bar__label {
  display: inline-flex;
  align-items: center;
  height: 26px;
  padding: 0 10px;
  border-radius: var(--radius-pill);
  background: var(--color-accent);
  color: #ffffff;
  font-size: 12px;
  font-weight: 600;
  flex-shrink: 0;
}

.ticker-bar__viewport {
  flex: 1;
  min-width: 0;
  height: 52px;
  overflow: hidden;
}

.ticker-scroller {
  width: 100%;
  height: 52px;
}

.notice-row {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 52px;
  padding: 0 4px;
}

.notice-cat {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 11.5px;
  font-weight: 600;
  flex-shrink: 0;
}

.notice-content {
  flex: 1;
  min-width: 0;
  font-size: 13.5px;
  color: var(--color-ink-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.notice-time {
  font-size: 12px;
  color: var(--color-ink-tertiary);
  flex-shrink: 0;
}

.ticker-bar__meta {
  font-size: 12px;
  color: var(--color-ink-secondary);
  flex-shrink: 0;
}

.headless-viewport {
  padding: 16px 0;
}

.headless-chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 38px;
  margin-right: 12px;
  padding: 0 16px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  font-size: 13px;
  font-weight: 500;
  color: var(--color-ink-primary);
  white-space: nowrap;
}

.headless-chip--clone {
  background: var(--color-surface-muted);
  color: var(--color-ink-secondary);
}

.headless-chip__dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--color-accent);
}

@media (max-width: 640px) {
  .ticker-bar {
    gap: 8px;
    padding: 0 10px;
  }

  .ticker-bar__meta {
    display: none;
  }
}
</style>
