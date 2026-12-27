<script setup lang="ts">
import { computed, ref } from 'vue'
import { SeamlessScroll } from '../../src'
import type { CopyNumOption, ScrollDirection } from '../../src'

interface LabItem {
  id: number
  code: string
  title: string
  detail: string
  accent: string
}

const LAB_ITEMS: readonly LabItem[] = [
  { id: 1, code: '01', title: 'Delta-Time 恒速内核', detail: '60 / 120 / 144Hz 自动帧率归一化', accent: '#0066cc' },
  { id: 2, code: '02', title: '真实 VNode 克隆轨道', detail: '作用域插槽直出，事件与响应式同步', accent: '#5856d6' },
  { id: 3, code: '03', title: '自动补齐 copyNum: "auto"', detail: '短列表按容器宽度动态计算克隆数', accent: '#0f766e' },
  { id: 4, code: '04', title: '单步精准停顿', detail: '支持任意步长与停顿时长无漂移累积', accent: '#b25e09' },
  { id: 5, code: '05', title: '滚轮与触控拖拽', detail: '鼠标滚轮位移 + 移动端 1:1 滑动跟随', accent: '#1a8f4c' },
  { id: 6, code: '06', title: '无障碍与节能守护', detail: '遵循 reduced-motion 与页面后台暂停', accent: '#c9302c' },
]

const scrollerRef = ref<InstanceType<typeof SeamlessScroll> | null>(null)

const isPlaying = ref(true)
const direction = ref<ScrollDirection>('up')
const step = ref(1.2)
const hover = ref(true)
const wheel = ref(true)
const wheelStep = ref(40)
const touch = ref(true)
const singleHeight = ref(0)
const singleWidth = ref(0)
const singleWaitTime = ref(1200)
const copyNum = ref<CopyNumOption>('auto')
const delay = ref(0)
const count = ref(0)
const respectReducedMotion = ref(true)

const isHovered = ref(false)
const lastScrollEndAt = ref<string>('尚未完成一轮')

const isHorizontal = computed(() => direction.value === 'left' || direction.value === 'right')
const speedPxPerSec = computed(() => Math.round(step.value * 60))
const liveIsScrolling = computed(() => Boolean(scrollerRef.value?.isScrolling))
const liveLoopCount = computed(() => Number(scrollerRef.value?.loopCount ?? 0))

const directionOptions: readonly { value: ScrollDirection; label: string }[] = [
  { value: 'up', label: '向上 up' },
  { value: 'down', label: '向下 down' },
  { value: 'left', label: '向左 left' },
  { value: 'right', label: '向右 right' },
]

const copyNumOptions: readonly { value: CopyNumOption; label: string }[] = [
  { value: 'auto', label: 'auto' },
  { value: 1, label: '1' },
  { value: 2, label: '2' },
  { value: 3, label: '3' },
]

const countOptions: readonly { value: number; label: string }[] = [
  { value: 0, label: '无限' },
  { value: 1, label: '1 轮' },
  { value: 2, label: '2 轮' },
  { value: 3, label: '3 轮' },
  { value: 5, label: '5 轮' },
]

function formatTime(): string {
  return new Date().toLocaleTimeString('zh-CN', { hour12: false })
}

function handleScrollEnd(loops: number): void {
  lastScrollEndAt.value = `第 ${loops} 轮 · ${formatTime()}`
}

function handleHoverChange(hovered: boolean): void {
  isHovered.value = hovered
}

function toggleSingleStepPreset(): void {
  if (isHorizontal.value) {
    singleWidth.value = singleWidth.value > 0 ? 0 : 220
  } else {
    singleHeight.value = singleHeight.value > 0 ? 0 : 64
  }
}

function handleResetAll(): void {
  scrollerRef.value?.reset()
  lastScrollEndAt.value = '已重置'
}

function handleScrollTo(offset: number): void {
  scrollerRef.value?.scrollTo(offset, { animate: true, duration: 380 })
}
</script>

<template>
  <section class="demo-section">
    <header class="demo-header">
      <div class="demo-header__meta">
        <span class="demo-eyebrow">01 · Interactive Lab</span>
        <h2 class="demo-title">综合交互实验室</h2>
        <p class="demo-desc">
          实时切换全部核心属性与命令式方法，观察 Delta-Time 滚动、单步停顿、滚轮/触控介入、克隆轨道标识以及
          <code>isScrolling</code> / <code>loopCount</code> 遥测状态。
        </p>
      </div>
      <div class="toolbar-group">
        <span class="status-pill tabular-nums" :class="liveIsScrolling ? 'status-pill--running' : 'status-pill--paused'">
          <span class="status-dot" />
          {{ liveIsScrolling ? '滚动中' : '已暂停 / 等待中' }}
        </span>
        <span class="status-pill status-pill--accent tabular-nums">
          已完成 {{ liveLoopCount }} 轮
        </span>
      </div>
    </header>

    <div class="lab-grid">
      <!-- Preview Stage + Telemetry -->
      <div class="surface-card lab-stage-card">
        <div class="card-toolbar">
          <div class="toolbar-group">
            <button type="button" class="btn btn--primary" @click="scrollerRef?.start()">
              start()
            </button>
            <button type="button" class="btn" @click="scrollerRef?.stop()">
              stop()
            </button>
            <button type="button" class="btn" @click="handleResetAll">
              reset()
            </button>
            <button type="button" class="btn btn--soft" @click="handleScrollTo(0)">
              scrollTo(0)
            </button>
            <button type="button" class="btn btn--soft" @click="handleScrollTo(-192)">
              scrollTo(-192)
            </button>
          </div>
          <label class="toggle-row">
            <span>v-model 运行</span>
            <span class="toggle-switch">
              <input v-model="isPlaying" type="checkbox" aria-label="切换 v-model 播放状态" />
              <span class="toggle-track" />
            </span>
          </label>
        </div>

        <div class="stage-frame lab-viewport" :class="isHorizontal ? 'lab-viewport--horizontal' : 'lab-viewport--vertical'">
          <SeamlessScroll
            ref="scrollerRef"
            v-model="isPlaying"
            :list="LAB_ITEMS"
            :direction="direction"
            :step="step"
            :hover="hover"
            :wheel="wheel"
            :wheel-step="wheelStep"
            :touch="touch"
            :single-height="singleHeight"
            :single-width="singleWidth"
            :single-wait-time="singleWaitTime"
            :copy-num="copyNum"
            :delay="delay"
            :count="count"
            :respect-reduced-motion="respectReducedMotion"
            class="lab-scroller"
            @scroll-end="handleScrollEnd"
            @hover-change="handleHoverChange"
          >
            <template #default="{ isClone, copyIndex }">
              <div
                v-for="item in LAB_ITEMS"
                :key="`${copyIndex}-${item.id}`"
                :class="isHorizontal ? 'lab-card' : 'lab-row'"
              >
                <span class="lab-index tabular-nums" :style="{ backgroundColor: item.accent }">
                  {{ item.code }}
                </span>
                <div class="lab-copy">
                  <div class="lab-copy__title">{{ item.title }}</div>
                  <div class="lab-copy__detail">{{ item.detail }}</div>
                </div>
                <span class="track-badge tabular-nums" :class="isClone ? 'track-badge--clone' : 'track-badge--primary'">
                  {{ isClone ? `Clone #${copyIndex}` : 'Primary' }}
                </span>
              </div>
            </template>
          </SeamlessScroll>
        </div>

        <div class="telemetry-bar">
          <span class="telemetry-kv">
            <span>isScrolling:</span>
            <strong class="mono">{{ liveIsScrolling }}</strong>
          </span>
          <span class="telemetry-kv">
            <span>loopCount:</span>
            <strong class="mono tabular-nums">{{ liveLoopCount }}</strong>
          </span>
          <span class="telemetry-kv">
            <span>v-model:</span>
            <strong class="mono">{{ isPlaying }}</strong>
          </span>
          <span class="telemetry-kv">
            <span>悬停状态:</span>
            <strong>{{ isHovered ? '指针悬停中' : '未悬停' }}</strong>
          </span>
          <span class="telemetry-kv">
            <span>最近完成:</span>
            <strong class="tabular-nums">{{ lastScrollEndAt }}</strong>
          </span>
        </div>
      </div>

      <!-- Control Inspector Panel -->
      <aside class="surface-card lab-controls" aria-label="参数控制面板">
        <div class="control-block">
          <div class="control-label">
            <span>方向 direction</span>
            <span class="mono">{{ direction }}</span>
          </div>
          <div class="segmented segmented--full" role="group" aria-label="滚动方向">
            <button
              v-for="opt in directionOptions"
              :key="opt.value"
              type="button"
              class="segmented__item"
              :class="{ 'segmented__item--active': direction === opt.value }"
              @click="direction = opt.value"
            >
              {{ opt.label }}
            </button>
          </div>
        </div>

        <div class="control-block">
          <label class="control-label" for="lab-step">
            <span>速度 step</span>
            <span class="mono tabular-nums">{{ step.toFixed(1) }} ({{ speedPxPerSec }} px/s)</span>
          </label>
          <input
            id="lab-step"
            v-model.number="step"
            type="range"
            min="0.2"
            max="6"
            step="0.2"
            class="range-input"
          />
        </div>

        <div class="control-block control-switches">
          <label class="toggle-row">
            <span>悬停暂停 hover</span>
            <span class="toggle-switch">
              <input v-model="hover" type="checkbox" />
              <span class="toggle-track" />
            </span>
          </label>
          <label class="toggle-row">
            <span>滚轮控制 wheel</span>
            <span class="toggle-switch">
              <input v-model="wheel" type="checkbox" />
              <span class="toggle-track" />
            </span>
          </label>
          <label class="toggle-row">
            <span>触控拖拽 touch</span>
            <span class="toggle-switch">
              <input v-model="touch" type="checkbox" />
              <span class="toggle-track" />
            </span>
          </label>
          <label class="toggle-row">
            <span>减弱动态 respectReducedMotion</span>
            <span class="toggle-switch">
              <input v-model="respectReducedMotion" type="checkbox" />
              <span class="toggle-track" />
            </span>
          </label>
        </div>

        <div v-if="wheel" class="control-block">
          <label class="control-label" for="lab-wheel-step">
            <span>滚轮步进 wheelStep</span>
            <span class="mono tabular-nums">{{ wheelStep }} px</span>
          </label>
          <input
            id="lab-wheel-step"
            v-model.number="wheelStep"
            type="range"
            min="10"
            max="120"
            step="10"
            class="range-input"
          />
        </div>

        <div class="control-block">
          <div class="control-label">
            <span>单步停顿 {{ isHorizontal ? 'singleWidth' : 'singleHeight' }}</span>
            <button type="button" class="btn btn--sm btn--soft" @click="toggleSingleStepPreset">
              {{ (isHorizontal ? singleWidth : singleHeight) > 0 ? '切回连续' : '按单条停顿' }}
            </button>
          </div>
          <div class="control-inline">
            <label class="inline-field">
              <span>距离(px)</span>
              <input
                v-if="isHorizontal"
                v-model.number="singleWidth"
                type="number"
                min="0"
                max="400"
                step="10"
                class="field-input field-input--narrow tabular-nums"
              />
              <input
                v-else
                v-model.number="singleHeight"
                type="number"
                min="0"
                max="240"
                step="4"
                class="field-input field-input--narrow tabular-nums"
              />
            </label>
            <label class="inline-field">
              <span>停顿(ms)</span>
              <input
                v-model.number="singleWaitTime"
                type="number"
                min="0"
                max="4000"
                step="200"
                class="field-input field-input--narrow tabular-nums"
              />
            </label>
          </div>
        </div>

        <div class="control-block">
          <div class="control-label">
            <span>克隆份数 copyNum</span>
            <span class="mono">{{ copyNum }}</span>
          </div>
          <div class="segmented segmented--full" role="group" aria-label="克隆份数">
            <button
              v-for="opt in copyNumOptions"
              :key="String(opt.value)"
              type="button"
              class="segmented__item"
              :class="{ 'segmented__item--active': copyNum === opt.value }"
              @click="copyNum = opt.value"
            >
              {{ opt.label }}
            </button>
          </div>
        </div>

        <div class="control-block">
          <div class="control-label">
            <span>最大循环次数 count</span>
            <span class="mono tabular-nums">{{ count === 0 ? '无限' : `${count} 轮` }}</span>
          </div>
          <div class="segmented segmented--full" role="group" aria-label="最大循环次数">
            <button
              v-for="opt in countOptions"
              :key="opt.value"
              type="button"
              class="segmented__item"
              :class="{ 'segmented__item--active': count === opt.value }"
              @click="count = opt.value"
            >
              {{ opt.label }}
            </button>
          </div>
        </div>

        <div class="control-block">
          <label class="control-label" for="lab-delay">
            <span>启动延迟 delay（reset 时生效）</span>
            <span class="mono tabular-nums">{{ delay }} ms</span>
          </label>
          <input
            id="lab-delay"
            v-model.number="delay"
            type="range"
            min="0"
            max="2000"
            step="200"
            class="range-input"
          />
        </div>
      </aside>
    </div>
  </section>
</template>

<style scoped>
.lab-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(290px, 0.9fr);
  gap: 20px;
  align-items: start;
}

.lab-stage-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.lab-viewport {
  transition: height 220ms var(--ease-out);
}

.lab-viewport--vertical {
  height: 320px;
}

.lab-viewport--horizontal {
  height: 156px;
  padding: 16px 0;
}

.lab-scroller {
  width: 100%;
  height: 100%;
}

.lab-row {
  display: flex;
  align-items: center;
  gap: 14px;
  height: 64px;
  padding: 0 18px;
  border-bottom: 1px solid var(--color-border);
  background: var(--color-surface);
}

.lab-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 8px;
  width: 208px;
  height: 122px;
  margin-right: 12px;
  padding: 14px;
  border-radius: 14px;
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
}

.lab-index {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 9px;
  color: #ffffff;
  font-size: 12px;
  font-weight: 600;
  flex-shrink: 0;
}

.lab-copy {
  min-width: 0;
  flex: 1;
}

.lab-copy__title {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--color-ink-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.lab-copy__detail {
  font-size: 12px;
  color: var(--color-ink-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.lab-controls {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.control-block {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.control-switches {
  gap: 10px;
  padding: 12px;
  border-radius: 12px;
  background: var(--color-surface-subtle);
  border: 1px solid var(--color-border);
}

.control-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12.5px;
  font-weight: 500;
  color: var(--color-ink-secondary);
}

.segmented--full {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  width: 100%;
}

.segmented--full .segmented__item {
  padding: 0 6px;
}

.control-inline {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.inline-field {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 12.5px;
  color: var(--color-ink-secondary);
}

@media (max-width: 960px) {
  .lab-grid {
    grid-template-columns: 1fr;
  }
}
</style>
