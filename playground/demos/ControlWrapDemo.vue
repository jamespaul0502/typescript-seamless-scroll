<script setup lang="ts">
import { computed, ref } from 'vue'
import { SeamlessScroll } from '../../src'
import type { ScrollDirection } from '../../src'
import { buildMultilineItems } from '../data/samples'
import type { MultilineItem } from '../data/samples'

const scrollerRef = ref<InstanceType<typeof SeamlessScroll> | null>(null)
const isPlaying = ref(true)
const direction = ref<ScrollDirection>('up')
const itemCountInput = ref(6)
const items = ref<MultilineItem[]>([])

const isScrolling = computed(() => Boolean(scrollerRef.value?.isScrolling))
const loopCount = computed(() => Number(scrollerRef.value?.loopCount ?? 0))

function applyCount(count: number): void {
  const clamped = Math.max(0, Math.min(40, Math.floor(count || 0)))
  itemCountInput.value = clamped
  items.value = buildMultilineItems(clamped)
}

function handleStart(): void {
  scrollerRef.value?.start()
}

function handleStop(): void {
  scrollerRef.value?.stop()
}

function handleReset(): void {
  scrollerRef.value?.reset()
}
</script>

<template>
  <section class="demo-section">
    <header class="demo-header">
      <div class="demo-header__meta">
        <span class="demo-eyebrow">02 · External Control &amp; Multiline</span>
        <h2 class="demo-title">外部控制与多行换行</h2>
        <p class="demo-desc">
          初始为空列表状态；生成不同长度的多行自适应文本后，验证 <code>ResizeObserver</code>
          自动测量不等高行，并可通过外部 <code>start()</code> / <code>stop()</code> / <code>reset()</code> 与
          <code>v-model</code> 协同控制。
        </p>
      </div>
      <div class="toolbar-group">
        <span class="status-pill tabular-nums" :class="isScrolling ? 'status-pill--running' : 'status-pill--paused'">
          <span class="status-dot" />
          {{ items.length === 0 ? '空列表待填充' : isScrolling ? '运行中' : '已暂停' }}
        </span>
        <span class="status-pill tabular-nums">共 {{ items.length }} 条 · {{ loopCount }} 轮</span>
      </div>
    </header>

    <div class="surface-card wrap-card">
      <div class="card-toolbar">
        <div class="toolbar-group">
          <label class="count-field" for="wrap-count-input">
            <span>条数</span>
            <input
              id="wrap-count-input"
              v-model.number="itemCountInput"
              type="number"
              min="0"
              max="40"
              class="field-input field-input--narrow tabular-nums"
              @keyup.enter="applyCount(itemCountInput)"
            />
          </label>
          <button type="button" class="btn btn--primary" @click="applyCount(itemCountInput)">
            生成列表
          </button>
          <button type="button" class="btn btn--sm btn--soft" @click="applyCount(4)">4 条</button>
          <button type="button" class="btn btn--sm btn--soft" @click="applyCount(8)">8 条</button>
          <button type="button" class="btn btn--sm btn--soft" @click="applyCount(15)">15 条</button>
          <button type="button" class="btn btn--sm btn--danger-soft" @click="applyCount(0)">清空</button>
        </div>

        <div class="toolbar-group">
          <div class="segmented" role="group" aria-label="纵向方向">
            <button
              type="button"
              class="segmented__item"
              :class="{ 'segmented__item--active': direction === 'up' }"
              @click="direction = 'up'"
            >
              向上 up
            </button>
            <button
              type="button"
              class="segmented__item"
              :class="{ 'segmented__item--active': direction === 'down' }"
              @click="direction = 'down'"
            >
              向下 down
            </button>
          </div>
          <button type="button" class="btn" :disabled="items.length === 0" @click="handleStart">
            start()
          </button>
          <button type="button" class="btn" :disabled="items.length === 0" @click="handleStop">
            stop()
          </button>
          <button type="button" class="btn" :disabled="items.length === 0" @click="handleReset">
            reset()
          </button>
          <label class="toggle-row">
            <span>v-model</span>
            <span class="toggle-switch">
              <input v-model="isPlaying" type="checkbox" aria-label="v-model 播放开关" />
              <span class="toggle-track" />
            </span>
          </label>
        </div>
      </div>

      <div class="stage-frame wrap-viewport">
        <div v-if="items.length === 0" class="empty-state">
          <div class="empty-state__title">当前列表为空（初始状态）</div>
          <p class="empty-state__hint">
            点击上方「生成列表」或快捷预设按钮注入多行长文本，组件将在 DOM 测量完成后自动开始无缝滚动。
          </p>
          <button type="button" class="btn btn--primary" @click="applyCount(6)">
            立即注入 6 条不等高多行文本
          </button>
        </div>

        <SeamlessScroll
          v-else
          ref="scrollerRef"
          v-model="isPlaying"
          :list="items"
          :direction="direction"
          :step="0.9"
          :hover="true"
          :wheel="true"
          class="wrap-scroller"
        >
          <template #default="{ isClone, copyIndex }">
            <article
              v-for="item in items"
              :key="`${copyIndex}-${item.id}`"
              class="multiline-item"
            >
              <div class="multiline-item__top">
                <div class="multiline-item__heading">
                  <span class="multiline-tag">{{ item.tag }}</span>
                  <strong class="multiline-title">{{ item.title }}</strong>
                </div>
                <span class="track-badge" :class="isClone ? 'track-badge--clone' : 'track-badge--primary'">
                  {{ isClone ? `Clone #${copyIndex}` : 'Primary' }}
                </span>
              </div>
              <p class="multiline-body">{{ item.body }}</p>
            </article>
          </template>
        </SeamlessScroll>
      </div>
    </div>
  </section>
</template>

<style scoped>
.wrap-card {
  display: flex;
  flex-direction: column;
}

.count-field {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--color-ink-secondary);
}

.wrap-viewport {
  height: 360px;
}

.wrap-scroller {
  width: 100%;
  height: 100%;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 24px;
  text-align: center;
  gap: 10px;
}

.empty-state__title {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-ink-primary);
}

.empty-state__hint {
  margin: 0 0 6px;
  max-width: 44ch;
  font-size: 13.5px;
  color: var(--color-ink-secondary);
}

.multiline-item {
  padding: 16px 20px;
  border-bottom: 1px solid var(--color-border);
  background: var(--color-surface);
}

.multiline-item__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 6px;
}

.multiline-item__heading {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.multiline-tag {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 6px;
  background: var(--color-surface-muted);
  color: var(--color-ink-secondary);
  font-size: 11.5px;
  font-weight: 500;
  flex-shrink: 0;
}

.multiline-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-ink-primary);
}

.multiline-body {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--color-ink-secondary);
  word-break: break-word;
}
</style>
