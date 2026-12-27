<script setup lang="ts">
import { computed, ref } from 'vue'
import { SeamlessScroll } from '../../src'
import type { ScrollDirection } from '../../src'
import { createPoetryList } from '../data/samples'
import type { PoetryLine } from '../data/samples'

const LIMIT_SCROLL_NUM = 6

const scrollerRef = ref<InstanceType<typeof SeamlessScroll> | null>(null)
const direction = ref<Extract<ScrollDirection, 'up' | 'down'>>('up')
const hover = ref(true)
const list = ref<PoetryLine[]>(createPoetryList())

const isScrolling = computed(() => Boolean(scrollerRef.value?.isScrolling))
const meetsThreshold = computed(() => list.value.length >= LIMIT_SCROLL_NUM)

function initFullPoetry(): void {
  list.value = createPoetryList()
}

function loadShortPoetry(): void {
  list.value = createPoetryList().slice(0, 4)
}

function clearPoetry(): void {
  list.value = []
}
</script>

<template>
  <section class="demo-section">
    <header class="demo-header">
      <div class="demo-header__meta">
        <span class="demo-eyebrow">04 · Vertical Poetry Up / Down</span>
        <h2 class="demo-title">纵向诗词上下切换</h2>
        <p class="demo-desc">
          经典《水调歌头》10 句纵向列表，配置 <code>limitScrollNum: 6</code> 与 <code>step: 2</code>。
          支持初始化 / 短列表门控演示 / 清空，以及运行时无缝切换 <code>up</code> / <code>down</code> 方向。
        </p>
      </div>
      <div class="toolbar-group">
        <span class="status-pill tabular-nums" :class="isScrolling ? 'status-pill--running' : 'status-pill--paused'">
          <span class="status-dot" />
          {{ isScrolling ? `向${direction === 'up' ? '上' : '下'}滚动中` : meetsThreshold ? '已暂停' : '未达门控阈值' }}
        </span>
        <span class="status-pill tabular-nums">
          {{ list.length }} / limitScrollNum: {{ LIMIT_SCROLL_NUM }}
        </span>
      </div>
    </header>

    <div class="surface-card poetry-card">
      <div class="card-toolbar">
        <div class="toolbar-group">
          <button type="button" class="btn btn--primary" @click="initFullPoetry">
            初始化完整诗词 (10 句)
          </button>
          <button type="button" class="btn btn--soft" @click="loadShortPoetry">
            加载 4 句（触发不滚动门控）
          </button>
          <button type="button" class="btn btn--danger-soft" @click="clearPoetry">
            清空列表
          </button>
        </div>

        <div class="toolbar-group">
          <div class="segmented" role="group" aria-label="诗词滚动方向">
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
          <label class="toggle-row">
            <span>悬停暂停</span>
            <span class="toggle-switch">
              <input v-model="hover" type="checkbox" aria-label="悬停暂停" />
              <span class="toggle-track" />
            </span>
          </label>
        </div>
      </div>

      <div class="stage-frame poetry-viewport">
        <div v-if="list.length === 0" class="poetry-empty">
          列表已清空，点击「初始化完整诗词」恢复《水调歌头》滚动。
        </div>

        <SeamlessScroll
          v-else
          ref="scrollerRef"
          :list="list"
          :direction="direction"
          :limit-scroll-num="LIMIT_SCROLL_NUM"
          :step="2"
          :hover="hover"
          :wheel="true"
          class="poetry-scroller"
        >
          <template #default="{ isClone, copyIndex }">
            <div
              v-for="line in list"
              :key="`${copyIndex}-${line.id}`"
              class="poetry-row"
            >
              <span class="poetry-num tabular-nums">{{ String(line.id).padStart(2, '0') }}</span>
              <span class="poetry-text">{{ line.text }}</span>
              <span class="track-badge" :class="isClone ? 'track-badge--clone' : 'track-badge--primary'">
                {{ isClone ? `Clone #${copyIndex}` : 'Primary' }}
              </span>
            </div>
          </template>
        </SeamlessScroll>
      </div>
    </div>
  </section>
</template>

<style scoped>
.poetry-card {
  display: flex;
  flex-direction: column;
}

.poetry-viewport {
  height: 300px;
}

.poetry-scroller {
  width: 100%;
  height: 100%;
}

.poetry-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  font-size: 14px;
  color: var(--color-ink-secondary);
}

.poetry-row {
  display: flex;
  align-items: center;
  gap: 16px;
  min-height: 50px;
  padding: 12px 20px;
  border-bottom: 1px solid var(--color-border);
  background: var(--color-surface);
}

.poetry-num {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 600;
  color: var(--color-accent);
  width: 24px;
  flex-shrink: 0;
}

.poetry-text {
  flex: 1;
  font-size: 15px;
  letter-spacing: 0.02em;
  color: var(--color-ink-primary);
}
</style>
