<script setup lang="ts">
import { computed, ref } from 'vue'
import { SeamlessScroll } from '../../src'
import { createPoetryList } from '../data/samples'
import type { PoetryLine } from '../data/samples'

const EXTRA_LINES: readonly string[] = [
  '【动态追加】大江东去，浪淘尽，千古风流人物。',
  '【动态追加】竹杖芒鞋轻胜马，谁怕？一蓑烟雨任平生。',
  '【动态追加】回首向来萧瑟处，归去，也无风雨也无晴。',
  '【动态追加】欲把西湖比西子，淡妆浓抹总相宜。',
  '【动态追加】横看成岭侧成峰，远近高低各不同。',
]

const scrollerRef = ref<InstanceType<typeof SeamlessScroll> | null>(null)
const list = ref<PoetryLine[]>(createPoetryList())
const revision = ref(0)
const appendedCount = ref(0)
const lastAction = ref('尚未触发数据变更')

const loopCount = computed(() => Number(scrollerRef.value?.loopCount ?? 0))

function formatNow(): string {
  return new Date().toLocaleTimeString('zh-CN', { hour12: false })
}

function mutateInPlace(): void {
  revision.value += 1
  const now = formatNow()
  if (list.value[3]) {
    list.value[3].text = `【原地更新 #${revision.value}】起舞弄清影，何似在人间（Clone 轨道零跳变同步）`
    list.value[3].updatedAt = now
    list.value[3].revision = revision.value
  }
  if (list.value[5]) {
    list.value[5].text = `【原地更新 #${revision.value}】不应有恨，何事长向别时圆？（无需调用 reset()）`
    list.value[5].updatedAt = now
    list.value[5].revision = revision.value
  }
  lastAction.value = `原地修改 list[3] 与 list[5] · ${now}`
}

function pushItems(amount: number): void {
  const now = formatNow()
  for (let i = 0; i < amount; i += 1) {
    const nextId = list.value.length + 1
    const sample = EXTRA_LINES[appendedCount.value % EXTRA_LINES.length]
    appendedCount.value += 1
    list.value.push({
      id: nextId,
      text: `${sample} (#${nextId})`,
      updatedAt: now,
    })
  }
  lastAction.value = `向 list.push() 追加 ${amount} 条（总计 ${list.value.length} 条）· ${now}`
}

function restoreInitial(): void {
  list.value = createPoetryList()
  revision.value = 0
  appendedCount.value = 0
  lastAction.value = `已恢复初始 10 条数据 · ${formatNow()}`
}

function manualReset(): void {
  scrollerRef.value?.reset()
  lastAction.value = `已手动调用 reset() 重置位置 · ${formatNow()}`
}
</script>

<template>
  <section class="demo-section">
    <header class="demo-header">
      <div class="demo-header__meta">
        <span class="demo-eyebrow">07 · In-Place Mutation &amp; Dynamic Push</span>
        <h2 class="demo-title">原地更新与动态追加</h2>
        <p class="demo-desc">
          得益于真实 VNode 插槽与 <code>ResizeObserver</code>，直接原地修改 <code>list[3]</code> / <code>list[5]</code>
          会立刻同步到所有克隆轨道且无任何位置跳变；动态 <code>push()</code> 追加新数据时内容高度也会平滑扩展。
        </p>
      </div>
      <span class="status-pill status-pill--accent tabular-nums">
        当前 {{ list.length }} 条 · 已完成 {{ loopCount }} 轮
      </span>
    </header>

    <div class="surface-card dynamic-card">
      <div class="card-toolbar">
        <div class="toolbar-group">
          <button type="button" class="btn btn--primary" @click="mutateInPlace">
            原地更新 list[3] &amp; list[5]
          </button>
          <button type="button" class="btn btn--soft" @click="pushItems(1)">
            动态追加 1 条 push()
          </button>
          <button type="button" class="btn btn--soft" @click="pushItems(3)">
            批量追加 3 条
          </button>
        </div>

        <div class="toolbar-group">
          <button type="button" class="btn" @click="manualReset">
            可选：手动 reset()
          </button>
          <button type="button" class="btn btn--danger-soft" @click="restoreInitial">
            恢复初始数据
          </button>
        </div>
      </div>

      <div class="stage-frame dynamic-viewport">
        <SeamlessScroll
          ref="scrollerRef"
          :list="list"
          direction="up"
          :step="1.2"
          :hover="true"
          :wheel="true"
          class="dynamic-scroller"
        >
          <template #default="{ isClone, copyIndex }">
            <div
              v-for="(item, idx) in list"
              :key="`${copyIndex}-${item.id}`"
              class="dynamic-row"
              :class="{
                'dynamic-row--mutated': Boolean(item.revision),
                'dynamic-row--appended': item.id > 10,
              }"
            >
              <span class="dynamic-idx tabular-nums">list[{{ idx }}]</span>
              <span class="dynamic-text">{{ item.text }}</span>
              <span v-if="item.updatedAt" class="dynamic-time mono tabular-nums">
                {{ item.updatedAt }}
              </span>
              <span class="track-badge" :class="isClone ? 'track-badge--clone' : 'track-badge--primary'">
                {{ isClone ? `Clone #${copyIndex}` : 'Primary' }}
              </span>
            </div>
          </template>
        </SeamlessScroll>
      </div>

      <div class="telemetry-bar">
        <span class="telemetry-kv">
          <span>最近操作:</span>
          <strong>{{ lastAction }}</strong>
        </span>
        <span class="telemetry-kv">
          <span>原地更新次数:</span>
          <strong class="mono tabular-nums">{{ revision }}</strong>
        </span>
        <span class="telemetry-kv">
          <span>累计追加:</span>
          <strong class="mono tabular-nums">{{ appendedCount }} 条</strong>
        </span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.dynamic-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.dynamic-viewport {
  height: 310px;
}

.dynamic-scroller {
  width: 100%;
  height: 100%;
}

.dynamic-row {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 48px;
  padding: 10px 18px;
  border-bottom: 1px solid var(--color-border);
  background: var(--color-surface);
  transition: background-color 220ms var(--ease-out);
}

.dynamic-row--mutated {
  background: rgba(0, 102, 204, 0.06);
}

.dynamic-row--appended {
  background: rgba(26, 143, 76, 0.06);
}

.dynamic-idx {
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: var(--color-ink-tertiary);
  width: 54px;
  flex-shrink: 0;
}

.dynamic-text {
  flex: 1;
  font-size: 14px;
  color: var(--color-ink-primary);
}

.dynamic-time {
  font-size: 11.5px;
  color: var(--color-ink-secondary);
}
</style>
