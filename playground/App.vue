<script setup lang="ts">
import { computed, defineAsyncComponent, markRaw, onBeforeUnmount, onMounted, ref } from 'vue'
import type { Component } from 'vue'
import LiveLabDemo from './demos/LiveLabDemo.vue'
import ControlWrapDemo from './demos/ControlWrapDemo.vue'
import ImageCardsDemo from './demos/ImageCardsDemo.vue'
import PoetryScrollDemo from './demos/PoetryScrollDemo.vue'
import RightCardsDemo from './demos/RightCardsDemo.vue'
import DynamicDataDemo from './demos/DynamicDataDemo.vue'
import SingleStepDemo from './demos/SingleStepDemo.vue'

const EchartsScrollDemo = defineAsyncComponent(() => import('./demos/EchartsScrollDemo.vue'))

interface DemoNavItem {
  id: string
  index: string
  title: string
  subtitle: string
  component: Component
}

const DEMOS: readonly DemoNavItem[] = [
  {
    id: 'live-lab',
    index: '01',
    title: '综合交互实验室',
    subtitle: '全参数调控与实时遥测',
    component: markRaw(LiveLabDemo),
  },
  {
    id: 'control-wrap',
    index: '02',
    title: '外部控制与多行换行',
    subtitle: '空态启动与不等高自适应',
    component: markRaw(ControlWrapDemo),
  },
  {
    id: 'image-cards',
    index: '03',
    title: '横向图片卡片与点击',
    subtitle: '短列表自动补齐与原生点击',
    component: markRaw(ImageCardsDemo),
  },
  {
    id: 'poetry-scroll',
    index: '04',
    title: '纵向诗词上下切换',
    subtitle: '水调歌头与数量门控',
    component: markRaw(PoetryScrollDemo),
  },
  {
    id: 'right-cards',
    index: '05',
    title: '横向向右卡片',
    subtitle: '反向零跳变起跑与切换',
    component: markRaw(RightCardsDemo),
  },
  {
    id: 'echarts-scroll',
    index: '06',
    title: 'ECharts 动态图表滚动',
    subtitle: '6 类交互图表与克隆同步',
    component: markRaw(EchartsScrollDemo),
  },
  {
    id: 'dynamic-data',
    index: '07',
    title: '原地更新与动态追加',
    subtitle: '响应式修改与 push 扩展',
    component: markRaw(DynamicDataDemo),
  },
  {
    id: 'single-step',
    index: '08',
    title: '单步停顿与 Composable',
    subtitle: '公告栏与无头组合式 API',
    component: markRaw(SingleStepDemo),
  },
]

function resolveDemoIdFromHash(): string {
  if (typeof window === 'undefined') return DEMOS[0].id
  const hash = window.location.hash.replace(/^#/, '')
  return DEMOS.some((item) => item.id === hash) ? hash : DEMOS[0].id
}

const activeId = ref<string>(resolveDemoIdFromHash())

const activeIndex = computed(() =>
  Math.max(0, DEMOS.findIndex((item) => item.id === activeId.value)),
)

const activeDemo = computed(() => DEMOS[activeIndex.value] ?? DEMOS[0])

function selectDemo(id: string): void {
  activeId.value = id
  if (typeof window !== 'undefined' && window.location.hash !== `#${id}`) {
    window.history.replaceState(null, '', `#${id}`)
  }
}

function stepDemo(delta: number): void {
  const nextIndex = (activeIndex.value + delta + DEMOS.length) % DEMOS.length
  selectDemo(DEMOS[nextIndex].id)
}

function onHashChange(): void {
  activeId.value = resolveDemoIdFromHash()
}

onMounted(() => {
  window.addEventListener('hashchange', onHashChange)
})

onBeforeUnmount(() => {
  window.removeEventListener('hashchange', onHashChange)
})
</script>

<template>
  <div class="playground-shell">
    <!-- Sticky Translucent Topbar -->
    <header class="topbar liquid-glass">
      <div class="topbar__inner">
        <div class="brand">
          <span class="brand__mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
              <rect x="3" y="4" width="18" height="4" rx="2" fill="currentColor" opacity="0.35" />
              <rect x="3" y="10" width="18" height="4" rx="2" fill="currentColor" />
              <rect x="3" y="16" width="12" height="4" rx="2" fill="currentColor" opacity="0.68" />
            </svg>
          </span>
          <div class="brand__copy">
            <h1 class="brand__title">TypescriptSeamlessScroll</h1>
            <span class="brand__sub">Vue 3 + TypeScript 无缝滚动组件库</span>
          </div>
        </div>

        <div class="topbar__right">
          <div class="topbar__badges" aria-hidden="true">
            <span class="meta-chip">零运行时依赖</span>
            <span class="meta-chip">真实 VNode 克隆</span>
            <span class="meta-chip">60–240Hz 恒速</span>
          </div>
          <div class="stepper" role="group" aria-label="切换上下示例">
            <button
              type="button"
              class="btn btn--sm"
              aria-label="上一个示例"
              @click="stepDemo(-1)"
            >
              上一项
            </button>
            <button
              type="button"
              class="btn btn--sm"
              aria-label="下一个示例"
              @click="stepDemo(1)"
            >
              下一项
            </button>
          </div>
        </div>
      </div>

      <!-- Mobile & Tablet Pill Navigation -->
      <nav class="mobile-nav" aria-label="示例导航">
        <button
          v-for="demo in DEMOS"
          :key="demo.id"
          type="button"
          class="mobile-pill"
          :class="{ 'mobile-pill--active': demo.id === activeDemo.id }"
          :aria-current="demo.id === activeDemo.id ? 'page' : undefined"
          @click="selectDemo(demo.id)"
        >
          <span class="mobile-pill__idx tabular-nums">{{ demo.index }}</span>
          <span>{{ demo.title }}</span>
        </button>
      </nav>
    </header>

    <!-- Main Layout -->
    <div class="workspace">
      <aside class="sidebar" aria-label="示例目录">
        <nav class="sidebar__nav">
          <div class="sidebar__label">交互示例 · {{ DEMOS.length }} 项</div>
          <button
            v-for="demo in DEMOS"
            :key="demo.id"
            type="button"
            class="nav-item"
            :class="{ 'nav-item--active': demo.id === activeDemo.id }"
            :aria-current="demo.id === activeDemo.id ? 'page' : undefined"
            @click="selectDemo(demo.id)"
          >
            <span class="nav-item__idx tabular-nums">{{ demo.index }}</span>
            <span class="nav-item__text">
              <span class="nav-item__title">{{ demo.title }}</span>
              <span class="nav-item__sub">{{ demo.subtitle }}</span>
            </span>
          </button>
        </nav>
      </aside>

      <main class="stage-main">
        <component :is="activeDemo.component" :key="activeDemo.id" />
      </main>
    </div>
  </div>
</template>

<style scoped>
.playground-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.topbar {
  position: sticky;
  top: 0;
  z-index: 30;
}

.topbar__inner {
  max-width: 1360px;
  margin: 0 auto;
  height: 60px;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.brand__mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: var(--color-accent);
  color: #ffffff;
  flex-shrink: 0;
}

.brand__copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.brand__title {
  margin: 0;
  font-family: var(--font-display);
  font-size: 15.5px;
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: -0.015em;
  color: var(--color-ink-primary);
}

.brand__sub {
  font-size: 12px;
  color: var(--color-ink-secondary);
}

.topbar__right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.topbar__badges {
  display: flex;
  align-items: center;
  gap: 6px;
}

.meta-chip {
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 10px;
  border-radius: var(--radius-pill);
  background: var(--color-surface-muted);
  color: var(--color-ink-secondary);
  font-size: 11.5px;
  font-weight: 500;
}

.stepper {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.mobile-nav {
  display: none;
  gap: 8px;
  overflow-x: auto;
  padding: 8px 16px 12px;
  border-top: 1px solid var(--color-border);
  scrollbar-width: none;
}

.mobile-nav::-webkit-scrollbar {
  display: none;
}

.mobile-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 13px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  color: var(--color-ink-secondary);
  font-size: 12.5px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  flex-shrink: 0;
  transition:
    background-color 150ms var(--ease-out),
    color 150ms var(--ease-out),
    border-color 150ms var(--ease-out);
}

.mobile-pill--active {
  background: var(--color-accent);
  border-color: var(--color-accent);
  color: #ffffff;
}

.mobile-pill__idx {
  font-family: var(--font-mono);
  font-size: 11px;
  opacity: 0.78;
}

.workspace {
  width: 100%;
  max-width: 1360px;
  margin: 0 auto;
  padding: 24px;
  display: grid;
  grid-template-columns: 264px minmax(0, 1fr);
  gap: 28px;
  align-items: start;
}

.sidebar {
  position: sticky;
  top: 84px;
}

.sidebar__nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px;
  border-radius: var(--radius-card);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  box-shadow: var(--shadow-subtle);
}

.sidebar__label {
  padding: 4px 10px 8px;
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.03em;
  color: var(--color-ink-tertiary);
}

.nav-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  width: 100%;
  padding: 10px 12px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  text-align: left;
  cursor: pointer;
  transition:
    background-color 150ms var(--ease-out),
    transform 100ms var(--ease-out);
}

.nav-item:hover {
  background: var(--color-surface-muted);
}

.nav-item:active {
  transform: scale(0.985);
}

.nav-item--active {
  background: var(--color-accent-soft);
}

.nav-item--active:hover {
  background: var(--color-accent-soft);
}

.nav-item__idx {
  font-family: var(--font-mono);
  font-size: 11.5px;
  font-weight: 600;
  color: var(--color-ink-tertiary);
  padding-top: 2px;
  flex-shrink: 0;
}

.nav-item--active .nav-item__idx {
  color: var(--color-accent);
}

.nav-item__text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.nav-item__title {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--color-ink-primary);
  line-height: 1.3;
}

.nav-item--active .nav-item__title {
  color: var(--color-accent);
}

.nav-item__sub {
  font-size: 11.5px;
  color: var(--color-ink-secondary);
  line-height: 1.35;
}

.stage-main {
  min-width: 0;
  padding-bottom: 40px;
}

@media (max-width: 1024px) {
  .topbar__badges {
    display: none;
  }

  .mobile-nav {
    display: flex;
  }

  .workspace {
    grid-template-columns: 1fr;
    padding: 16px;
  }

  .sidebar {
    display: none;
  }
}

@media (max-width: 640px) {
  .topbar__inner {
    padding: 0 16px;
  }

  .brand__sub {
    display: none;
  }
}
</style>
