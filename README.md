# typescript-seamless-scroll

[![Vue 3](https://img.shields.io/badge/Vue-3.3%2B-42b883?logo=vuedotjs&logoColor=white)](https://vuejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![pnpm](https://img.shields.io/badge/Package%20Manager-pnpm-f69220?logo=pnpm&logoColor=white)](https://pnpm.io/)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-brightgreen)](./package.json)

基于 **Vue 3 + TypeScript** 打造的轻量级、零运行时依赖、高性能无缝滚动组件库与 Headless Composable 引擎。

告别传统 `v-html` 字符串克隆带来的事件丢失、响应式失效、Canvas/ECharts 空白与高刷屏倍速问题——全程采用 **真实 Vue VNode 渲染** 与 **帧率无关的 Delta-Time `requestAnimationFrame` 引擎**，开箱即用。

---

## 界面预览

内置基于 Vue 3 + TypeScript 打造的交互式 Playground，提供 **8 个完整场景示例**（执行 `pnpm dev` 即可在本地体验全部演示与实时调参）：

| 01 综合交互实验室（全参数调控与实时遥测） | 02 外部控制与多行换行（空态启动与不等高自适应） |
| :---: | :---: |
| ![综合交互实验室](./docs/assets/preview-live-lab.png) | ![外部控制与多行换行](./docs/assets/preview-control-wrap.png) |

| 03 横向图片卡片与原生点击（`copyNum="auto"`） | 04 纵向诗词上下切换（水调歌头与数量门控） |
| :---: | :---: |
| ![横向图片卡片与点击](./docs/assets/preview-image-cards.png) | ![纵向诗词上下切换](./docs/assets/preview-poetry-scroll.png) |

| 05 横向向右卡片（反向零跳变起跑与切换） | 06 ECharts 动态图表无缝滚动（主/克隆双轨道活图表） |
| :---: | :---: |
| ![横向向右卡片](./docs/assets/preview-right-cards.png) | ![ECharts 动态图表无缝滚动](./docs/assets/preview-echarts.png) |

| 07 原地更新与动态追加（响应式修改与 push 扩展） | 08 单步停顿公告栏 & Headless `useSeamlessScroll` |
| :---: | :---: |
| ![原地更新与动态追加](./docs/assets/preview-dynamic-data.png) | ![单步停顿公告栏与 Composable](./docs/assets/preview-single-step.png) |

---

## 核心特性

- **真实 VNode 渲染（告别 `v-html`）**：主轨道与克隆轨道均由 Vue 原生渲染，天然保留 `@click` 等原生事件、响应式数据原地更新以及子组件生命周期，彻底消除 XSS 风险。
- **高刷屏帧率无关动画**：基于 `requestAnimationFrame` 的 delta-time 归一化引擎（以 60fps 为基准，并对单帧间隔做 100ms 截断），在 60Hz / 120Hz / 144Hz / 240Hz 显示器上保持一致物理速度。
- **四方向无缝滚动与运行时切换**：支持 `up`、`down`、`left`、`right` 四个方向，可随时动态切换；反向滚动（`down` / `right`）自动以 `-contentSize` 初始化，首帧零跳变。
- **丰富人机交互**：内置悬停暂停（`hover`）、滚轮微调（`wheel` + `wheelStep`）及移动端触摸拖拽（`touch`）。
- **无漂移单步停顿**：通过步进累加器精准停靠 `singleHeight` / `singleWidth`（支持 `isRemUnit`），不再要求单步距离必须能被 `step` 整除。
- **短内容零白屏（`copyNum: 'auto'`）**：自动根据容器与内容尺寸计算所需克隆轨道数量（范围 `1 ~ 20`），即使仅有 1~2 条内容也能无缝铺满；克隆轨道自动添加 `aria-hidden="true"`。
- **完美支持 ECharts 与交互子组件**：在默认插槽中放置独立封装的图表或交互组件，主轨道与克隆轨道均拥有独立实例、真实 Tooltip 与自动 `dispose()` 清理，无需 `setTimeout` 或 `querySelectorAll` hack。
- **现代浏览器与无障碍友好**：
  - `ResizeObserver` 自动监听容器与内容尺寸变化，动态增删数据或多行换行无需手动计算高度。
  - 页面切至后台（`visibilitychange`）自动暂停，返回后无缝续播（`pauseOnHidden`）。
  - 默认尊重系统减弱动态效果偏好 `prefers-reduced-motion: reduce`（`respectReducedMotion`）。
  - 全链路浏览器全局对象守卫，**SSR 安全**。
- **零强制 CSS 与多格式产物**：关键布局样式通过内联 `style` 保证零 CSS 引入即可正常工作（也提供可选 `style.css`）；构建输出 ESM、CJS、UMD 与完整 `.d.ts` 类型声明。

---

## 安装

需要 `vue` 版本 `^3.3.0`（作为 `peerDependencies`）。

```bash
# 推荐使用 pnpm
pnpm add typescript-seamless-scroll

# npm
npm install typescript-seamless-scroll

# yarn
yarn add typescript-seamless-scroll
```

> **关于样式**：组件已将核心布局样式内联注入，无需引入额外 CSS 即可正常运行。如需保留 `.tss-wrap` / `.tss-track` / `.tss-slot` 基础类规则，可按需引入：
>
> ```ts
> import 'typescript-seamless-scroll/style.css'
> ```

---

## 目录结构

```text
TypescriptSeamlessScroll/
├── src/
│   ├── components/
│   │   └── SeamlessScroll.vue        # 核心无缝滚动组件
│   ├── composables/
│   │   └── useSeamlessScroll.ts      # Headless 滚动引擎 Composable
│   ├── types.ts                      # 完整 TypeScript 类型定义
│   ├── utils.ts                      # 纯工具函数与 SSR 安全守卫
│   └── index.ts                      # 库入口（组件、插件、Composable、类型导出）
├── playground/                       # 本地交互式演示站点（含 8 项多场景示例与 ECharts 演示）
├── docs/assets/                      # README 界面预览截图
├── tests/                            # Vitest 单元测试套件（utils / composable / component）
├── vite.config.ts                    # 库模式（ESM/CJS/UMD + d.ts）与演示站构建配置
├── vitest.config.ts                  # Vitest + happy-dom 测试配置
├── eslint.config.js                  # ESLint 9 Flat Config
├── tsconfig.lib.json                 # 组件库类型检查配置
├── tsconfig.app.json                 # Playground 与测试类型检查配置
├── package.json
├── LICENSE
└── README.md
```

---

## 本地开发、测试与构建

本项目使用 **pnpm** 管理依赖与脚本：

```bash
# 安装依赖
pnpm install

# 启动本地交互式 Playground 开发服务器
pnpm dev

# 运行单元测试（单次执行 / 监听模式）
pnpm test:run
pnpm test

# TypeScript 类型检查（同时校验组件库与 Playground/测试）
pnpm typecheck

# ESLint 代码规范检查
pnpm lint

# 构建组件库产物（输出至 dist/：index.js, index.cjs, index.umd.js, index.d.ts, style.css）
pnpm build:lib
# 或直接执行默认构建命令（等价于 pnpm build:lib）
pnpm build

# 构建交互式 Playground 静态站点（输出至 dist-demo/）
pnpm build:demo

# 本地预览构建后的 Playground
pnpm preview
```

---

## 快速上手

### 1. 按需引入组件（推荐）

组件库导出 `SeamlessScroll` 及其兼容别名 `VueSeamlessScroll`：

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { SeamlessScroll } from 'typescript-seamless-scroll'

const items = ref([
  '明月几时有？把酒问青天。',
  '不知天上宫阙，今夕是何年。',
  '我欲乘风归去，又恐琼楼玉宇，高处不胜寒。',
  '起舞弄清影，何似在人间。',
  '转朱阁，低绮户，照无眠。',
  '不应有恨，何事长向别时圆？',
])
</script>

<template>
  <SeamlessScroll :list="items" :hover="true" class="scroll-box">
    <div v-for="(text, index) in items" :key="index" class="scroll-item">
      {{ text }}
    </div>
  </SeamlessScroll>
</template>

<style scoped>
.scroll-box {
  height: 180px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
}

.scroll-item {
  padding: 10px 16px;
  line-height: 1.6;
}
</style>
```

### 2. 全局插件注册

使用默认导出的 Vue 3 插件（或具名导出 `install`），会自动全局注册 `<SeamlessScroll>` 与 `<VueSeamlessScroll>`：

```ts
import { createApp } from 'vue'
import TypescriptSeamlessScroll from 'typescript-seamless-scroll'
import App from './App.vue'

const app = createApp(App)
app.use(TypescriptSeamlessScroll)
app.mount('#app')
```

### 3. Headless Composition API（`useSeamlessScroll`）

如需完全自定义 DOM 结构、语义化标签或样式体系，可直接使用无头组合式函数 `useSeamlessScroll`：

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useSeamlessScroll } from 'typescript-seamless-scroll'

const wrapRef = ref<HTMLElement | null>(null)
const slotRef = ref<HTMLElement | null>(null)
const running = ref(true)
const notices = ref(['系统维护通知：本周日凌晨 02:00 升级', '新版本 v1.0.0 正式发布', '支持 120Hz/144Hz 高刷屏'])

const {
  copyCount,
  isScrolling,
  loopCount,
  wrapStyle,
  trackStyle,
  slotStyle,
  start,
  stop,
  reset,
  handlers,
} = useSeamlessScroll({
  wrapRef,
  slotRef,
  modelValue: running,
  list: notices,
  direction: 'left',
  step: 1.2,
  hover: true,
  singleLine: true,
  onUpdateModelValue: (val) => {
    running.value = val
  },
})
</script>

<template>
  <section
    ref="wrapRef"
    :style="wrapStyle"
    @mouseenter="handlers.onMouseenter"
    @mouseleave="handlers.onMouseleave"
    @wheel="handlers.onWheel"
    @touchstart.passive="handlers.onTouchstart"
    @touchmove="handlers.onTouchmove"
    @touchend="handlers.onTouchend"
    @touchcancel="handlers.onTouchcancel"
  >
    <div :style="trackStyle">
      <div ref="slotRef" :style="slotStyle">
        <span v-for="(item, i) in notices" :key="i" style="padding: 0 24px">
          {{ item }}
        </span>
      </div>
      <div v-for="idx in copyCount" :key="idx" :style="slotStyle" aria-hidden="true">
        <span v-for="(item, i) in notices" :key="i" style="padding: 0 24px">
          {{ item }}
        </span>
      </div>
    </div>
  </section>

  <div>
    <span>状态：{{ isScrolling ? '滚动中' : '已暂停' }} | 已完成圈数：{{ loopCount }}</span>
    <button @click="start">开始</button>
    <button @click="stop">暂停</button>
    <button @click="reset">重置</button>
  </div>
</template>
```

---

## 丰富使用示例

### 示例 1：基础纵向列表（`v-model`、`hover`、`step`）

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { SeamlessScroll } from 'typescript-seamless-scroll'

const active = ref(true)
const step = ref(1.5)
const rows = ref(
  Array.from({ length: 10 }, (_, i) => ({
    id: i + 1,
    title: `实时告警事件 #${i + 1}`,
    time: `10:${String(i).padStart(2, '0')}:18`,
  })),
)
</script>

<template>
  <button @click="active = !active">{{ active ? '暂停滚动' : '继续滚动' }}</button>

  <SeamlessScroll
    v-model="active"
    :list="rows"
    :step="step"
    :hover="true"
    :limit-scroll-num="5"
    style="height: 220px"
  >
    <div v-for="row in rows" :key="row.id" style="display: flex; justify-content: space-between; padding: 10px 12px">
      <span>{{ row.title }}</span>
      <span>{{ row.time }}</span>
    </div>
  </SeamlessScroll>
</template>
```

### 示例 2：横向单行卡片（`direction="right"`、`single-line`、`copy-num="auto"`）

即使 `cards` 只有 1~2 张，`copy-num="auto"` 也会自动计算足够的克隆轨道填满容器，避免右侧留白：

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { SeamlessScroll } from 'typescript-seamless-scroll'

const cards = ref([
  { id: 1, label: '卡片 A' },
  { id: 2, label: '卡片 B' },
])
</script>

<template>
  <SeamlessScroll
    :list="cards"
    direction="right"
    :single-line="true"
    copy-num="auto"
    :step="1.2"
    :hover="true"
    style="width: 100%; height: 120px"
  >
    <div
      v-for="card in cards"
      :key="card.id"
      style="width: 180px; height: 100px; margin-right: 16px; display: flex; align-items: center; justify-content: center; background: #f3f4f6; border-radius: 10px"
    >
      {{ card.label }}
    </div>
  </SeamlessScroll>
</template>
```

### 示例 3：单步停顿公告栏（`single-height`、`single-wait-time`、`wheel`）

每滚动一条高度（例如 `44px`）停顿 `1500ms`，同时支持鼠标悬停暂停与滚轮手动切换：

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { SeamlessScroll } from 'typescript-seamless-scroll'

const announcements = ref([
  '【公告】华东集群已完成弹性扩容，延迟降低 28%',
  '【更新】新增多方向运行时切换与单步无漂移停顿',
  '【提示】支持鼠标滚轮与移动端手势滑动控制',
  '【安全】全面采用真实 VNode 渲染，告别 v-html',
])
</script>

<template>
  <SeamlessScroll
    :list="announcements"
    :single-height="44"
    :single-wait-time="1500"
    :step="1.5"
    :hover="true"
    :wheel="true"
    :wheel-step="44"
    style="height: 44px; border: 1px solid #e5e7eb; border-radius: 8px"
  >
    <div
      v-for="(msg, index) in announcements"
      :key="index"
      style="height: 44px; line-height: 44px; padding: 0 16px"
    >
      {{ msg }}
    </div>
  </SeamlessScroll>
</template>
```

### 示例 4：作用域插槽 `{ isClone, copyIndex }`、原生 `@click` 与 ECharts 子组件模式

得益于真实 VNode 渲染，主轨道（`isClone === false, copyIndex === 0`）与每一个克隆轨道（`isClone === true, copyIndex >= 1`）都能响应原生 Vue `@click` 事件，并独立挂载和销毁子组件（例如 ECharts 图表）：

```vue
<!-- ChartCard.vue：独立封装 ECharts 子组件 -->
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import * as echarts from 'echarts'
import type { ECharts, EChartsOption } from 'echarts'

const props = defineProps<{ option: EChartsOption }>()
const chartEl = ref<HTMLElement | null>(null)
let chart: ECharts | null = null

onMounted(() => {
  if (!chartEl.value) return
  chart = echarts.init(chartEl.value)
  chart.setOption(props.option)
})

watch(
  () => props.option,
  (next) => chart?.setOption(next),
  { deep: true },
)

onBeforeUnmount(() => {
  chart?.dispose()
  chart = null
})
</script>

<template>
  <div ref="chartEl" style="width: 320px; height: 220px" />
</template>
```

```vue
<!-- 在 SeamlessScroll 中直接使用 ChartCard 与原生 @click -->
<script setup lang="ts">
import { ref } from 'vue'
import { SeamlessScroll } from 'typescript-seamless-scroll'
import ChartCard from './ChartCard.vue'

const charts = ref([
  { id: 'c1', title: '访问趋势', option: { xAxis: { type: 'category', data: ['Mon', 'Tue', 'Wed'] }, yAxis: { type: 'value' }, series: [{ type: 'line', data: [120, 200, 150] }] } },
  { id: 'c2', title: '成交分布', option: { xAxis: { type: 'category', data: ['A', 'B', 'C'] }, yAxis: { type: 'value' }, series: [{ type: 'bar', data: [80, 140, 110] }] } },
])

function handleCardClick(title: string, isClone: boolean, copyIndex: number) {
  console.log(`点击了「${title}」（${isClone ? `克隆轨道 #${copyIndex}` : '主轨道'}）`)
}
</script>

<template>
  <SeamlessScroll :list="charts" direction="left" :single-line="true" :hover="true" style="height: 260px">
    <template #default="{ isClone, copyIndex }">
      <div
        v-for="item in charts"
        :key="`${copyIndex}-${item.id}`"
        style="margin-right: 16px; cursor: pointer"
        @click="handleCardClick(item.title, isClone, copyIndex)"
      >
        <div>{{ item.title }}</div>
        <ChartCard :option="item.option" />
      </div>
    </template>
  </SeamlessScroll>
</template>
```

> **提示**：克隆轨道中如果渲染表单项或需要唯一 `id` 的 SVG（如 `linearGradient` / `clipPath`），可利用插槽提供的 `copyIndex` 拼接唯一标识（例如 `` `grad-${copyIndex}` ``），避免 DOM ID 冲突。

### 示例 5：动态 `push` / 原地数据更新与命令式 Ref 控制

原地修改数组项时，主轨道与所有克隆轨道会**立即同步更新且不产生滚动跳动**；向数组 `push` 新数据时，`ResizeObserver` 会自动重新测量内容尺寸并平滑接续：

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { SeamlessScroll } from 'typescript-seamless-scroll'
import type { SeamlessScrollExpose } from 'typescript-seamless-scroll'

const scrollRef = ref<SeamlessScrollExpose | null>(null)
const list = ref(['第 1 条记录', '第 2 条记录', '第 3 条记录', '第 4 条记录', '第 5 条记录'])

function updateInPlace() {
  list.value[1] = `第 2 条记录（已于 ${new Date().toLocaleTimeString()} 原地更新）`
}

function appendItem() {
  list.value.push(`动态追加记录 #${list.value.length + 1}`)
}

function jumpAnimated() {
  scrollRef.value?.scrollTo(-80, { animate: true, duration: 400 })
}
</script>

<template>
  <div style="display: flex; gap: 8px; margin-bottom: 12px">
    <button @click="scrollRef?.start()">开始 (start)</button>
    <button @click="scrollRef?.stop()">暂停 (stop)</button>
    <button @click="scrollRef?.reset()">重置 (reset)</button>
    <button @click="jumpAnimated">动画跳转 (scrollTo)</button>
    <button @click="updateInPlace">原地更新</button>
    <button @click="appendItem">动态 Push</button>
  </div>

  <p>
    当前运行状态：{{ scrollRef?.isScrolling ? '滚动中' : '已暂停' }}
    ｜ 已完成循环：{{ scrollRef?.loopCount ?? 0 }} 次
  </p>

  <SeamlessScroll ref="scrollRef" :list="list" style="height: 160px">
    <div v-for="(item, idx) in list" :key="idx" style="padding: 8px 12px">
      {{ item }}
    </div>
  </SeamlessScroll>
</template>
```

---

## API 参考

### Props (`SeamlessScrollProps`)

| 属性名 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `modelValue` | `boolean` | `true` | `v-model` 启停双向控制（`true` 运行，`false` 暂停） |
| `list` | `readonly unknown[]` | `undefined` | 可选的响应式数据源，用于配合 `limitScrollNum` 控制是否允许滚动及监听列表变更；不传时为纯插槽模式 |
| `direction` | `ScrollDirection` (`'up' \| 'down' \| 'left' \| 'right'`) | `'up'` | 滚动方向（`up`/`down` 为纵向，`left`/`right` 为横向），支持运行时动态切换 |
| `step` | `number` | `1` | 滚动速度，单位为等效 60fps 下的 `px/帧`（即 `step * 60` px/s），内部按 delta-time 自动适配任意屏幕刷新率 |
| `hover` | `boolean` | `false` | 是否开启鼠标移入（`mouseenter`）暂停、移出（`mouseleave`）恢复 |
| `wheel` | `boolean` | `false` | 是否开启鼠标滚轮沿滚动轴微调位移（可滚动状态下会调用 `event.preventDefault()`） |
| `wheelStep` | `number` | `30` | 开启 `wheel` 时，每次滚轮触发的位移像素 |
| `touch` | `boolean` | `false` | 是否开启移动端触摸拖拽滑动（触摸期间暂停自动滚动，1:1 跟随，松手后恢复） |
| `singleHeight` | `number` | `0` | 纵向单步停顿距离（`0` 表示连续滚动，无需被 `step` 整除） |
| `singleWidth` | `number` | `0` | 横向单步停顿距离（`0` 表示连续滚动，无需被 `step` 整除） |
| `singleWaitTime` | `number` | `1000` | 每次单步停顿的等待时间（单位 `ms`） |
| `singleLine` | `boolean` | `false` | 横向滚动时是否强制单行不换行（应用 `inline-flex`、`flex-wrap: nowrap`、`white-space: nowrap`） |
| `limitScrollNum` | `number` | `0` | 传入 `list` 时启用滚动所需的最少条数（需满足 `list.length > 0 && list.length >= limitScrollNum`） |
| `copyNum` | `CopyNumOption` (`number \| 'auto'`) | `'auto'` | 主轨道之后渲染的克隆轨道份数；`'auto'` 会按 `Math.min(20, Math.max(1, Math.ceil(containerSize / contentSize)))` 自动填满容器 |
| `delay` | `number` | `0` | 组件首次挂载或调用 `reset()` 后的启动延迟时间（单位 `ms`） |
| `ease` | `ScrollEase` (`string \| readonly [number, number, number, number]`) | `'ease'` | `scrollTo(offset, { animate: true })` 使用的缓动函数，支持 CSS 字符串或 4 元贝塞尔数组（自动转为 `cubic-bezier(...)`） |
| `isRemUnit` | `boolean` | `false` | 是否将 `singleHeight` 与 `singleWidth` 按 `rem` 单位换算（读取根节点 `fontSize`，回退值为 `16`） |
| `respectReducedMotion` | `boolean` | `true` | 当用户开启系统级 `prefers-reduced-motion: reduce` 时是否自动暂停，并响应系统偏好变更 |
| `pauseOnHidden` | `boolean` | `true` | 当页面不可见（`document.hidden`）时是否自动暂停，切回可见时自动恢复 |
| `count` | `number` | `0` | 最大循环圈数（`0` 表示无限循环）；达到上限后自动停止并触发 `update:modelValue(false)` |

### Events (`SeamlessScrollEmits`)

| 事件名 | 回调签名 | 说明 |
| :--- | :--- | :--- |
| `update:modelValue` | `(value: boolean) => void` | 调用 `start()`、`stop()` 或达到 `count` 上限自动停止时同步 `v-model` 状态 |
| `count` | `(loopCount: number) => void` | 每完整滚动一轮（`contentSize`）触发，参数为累计完成圈数（`1, 2, ...`） |
| `scroll-end` | `(loopCount: number) => void` | 与 `count` 同步在每轮循环结束时触发 |
| `hover-change` | `(isHovered: boolean) => void` | 鼠标指针移入（`true`）或移出（`false`）滚动容器时触发 |

### Slots (`SeamlessScrollSlots`)

| 插槽名 | 作用域参数 (`SeamlessScrollSlotProps`) | 说明 |
| :--- | :--- | :--- |
| `default` | `{ isClone: boolean; copyIndex: number }` | 主轨道传入 `{ isClone: false, copyIndex: 0 }`；克隆轨道依次传入 `{ isClone: true, copyIndex: 1..N }` |

### Expose 方法与响应式状态 (`SeamlessScrollExpose`)

通过模板 `ref` 访问：

| 名称 | 类型 | 说明 |
| :--- | :--- | :--- |
| `start` | `() => void` | 启动或恢复滚动（必要时触发 `update:modelValue(true)`；若已达 `count` 上限会自动清零 `loopCount` 后重启） |
| `stop` | `() => void` | 暂停滚动（必要时触发 `update:modelValue(false)`） |
| `reset` | `() => void` | 重置位移、循环圈数与单步累加器，重新测量尺寸并在激活状态下按 `delay` 重新启动 |
| `scrollTo` | `(offset: number, options?: ScrollToOptions) => void` | 立即或以过渡动画跳转至当前滚动轴上归一化后的像素偏移；`ScrollToOptions` 为 `{ animate?: boolean; duration?: number }`（默认 `animate: false`, `duration: 300`） |
| `isScrolling` | `Readonly<Ref<boolean>>` | 响应式只读状态，指示动画循环当前是否处于运行中 |
| `loopCount` | `Readonly<Ref<number>>` | 响应式只读状态，记录已完成的完整循环圈数 |

### Composable：`useSeamlessScroll`

#### 入参 (`UseSeamlessScrollOptions`)

| 参数名 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `wrapRef` | `Ref<HTMLElement \| null>` | 是 | 指向外层裁剪容器元素的模板引用 |
| `slotRef` | `Ref<HTMLElement \| null>` | 是 | 指向主内容轨道（Track 0）元素的模板引用 |
| `modelValue` | `MaybeRefOrGetter<boolean \| undefined>` | 否 | 启停控制（默认 `true`） |
| `list` | `MaybeRefOrGetter<readonly unknown[] \| undefined>` | 否 | 可选列表，用于 `limitScrollNum` 判定及变化监测 |
| `direction` | `MaybeRefOrGetter<ScrollDirection \| undefined>` | 否 | 滚动方向（默认 `'up'`） |
| `step` | `MaybeRefOrGetter<number \| undefined>` | 否 | 滚动速度（默认 `1`） |
| `hover` | `MaybeRefOrGetter<boolean \| undefined>` | 否 | 悬停暂停开关（默认 `false`） |
| `wheel` | `MaybeRefOrGetter<boolean \| undefined>` | 否 | 滚轮控制开关（默认 `false`） |
| `wheelStep` | `MaybeRefOrGetter<number \| undefined>` | 否 | 滚轮单次步进像素（默认 `30`） |
| `touch` | `MaybeRefOrGetter<boolean \| undefined>` | 否 | 触摸拖拽开关（默认 `false`） |
| `singleHeight` | `MaybeRefOrGetter<number \| undefined>` | 否 | 纵向单步停顿高度（默认 `0`） |
| `singleWidth` | `MaybeRefOrGetter<number \| undefined>` | 否 | 横向单步停顿宽度（默认 `0`） |
| `singleWaitTime` | `MaybeRefOrGetter<number \| undefined>` | 否 | 单步停顿时间，单位 `ms`（默认 `1000`） |
| `singleLine` | `MaybeRefOrGetter<boolean \| undefined>` | 否 | 横向单行不换行开关（默认 `false`） |
| `limitScrollNum` | `MaybeRefOrGetter<number \| undefined>` | 否 | 最少滚动条数（默认 `0`） |
| `copyNum` | `MaybeRefOrGetter<CopyNumOption \| undefined>` | 否 | 克隆轨道数或 `'auto'`（默认 `'auto'`） |
| `delay` | `MaybeRefOrGetter<number \| undefined>` | 否 | 启动延迟，单位 `ms`（默认 `0`） |
| `ease` | `MaybeRefOrGetter<ScrollEase \| undefined>` | 否 | `scrollTo` 动画缓动函数（默认 `'ease'`） |
| `isRemUnit` | `MaybeRefOrGetter<boolean \| undefined>` | 否 | `singleHeight` / `singleWidth` 是否使用 `rem`（默认 `false`） |
| `respectReducedMotion` | `MaybeRefOrGetter<boolean \| undefined>` | 否 | 是否遵循 `prefers-reduced-motion`（默认 `true`） |
| `pauseOnHidden` | `MaybeRefOrGetter<boolean \| undefined>` | 否 | 页面隐藏时是否自动暂停（默认 `true`） |
| `count` | `MaybeRefOrGetter<number \| undefined>` | 否 | 最大循环圈数，`0` 为无限（默认 `0`） |
| `onUpdateModelValue` | `(value: boolean) => void` | 否 | 启停状态变化回调 |
| `onCount` | `(loopCount: number) => void` | 否 | 每圈完成回调 |
| `onScrollEnd` | `(loopCount: number) => void` | 否 | 每圈结束回调 |
| `onHoverChange` | `(isHovered: boolean) => void` | 否 | 悬停状态变化回调 |

#### 返回值 (`UseSeamlessScrollReturn`)

| 属性 / 方法 | 类型 | 说明 |
| :--- | :--- | :--- |
| `xPos` | `Readonly<Ref<number>>` | 当前水平位移（px） |
| `yPos` | `Readonly<Ref<number>>` | 当前垂直位移（px） |
| `isHorizontal` | `ComputedRef<boolean>` | 当前是否为横向滚动（`'left'` 或 `'right'`） |
| `canScroll` | `ComputedRef<boolean>` | 当前是否满足滚动条件（通过 `limitScrollNum` 校验且 `contentSize > 0`） |
| `copyCount` | `ComputedRef<number>` | 需要渲染的克隆轨道数量（`!canScroll` 时为 `0`） |
| `isScrolling` | `Readonly<Ref<boolean>>` | 动画循环是否正在运行 |
| `isHovered` | `Readonly<Ref<boolean>>` | 指针当前是否悬停在容器上 |
| `loopCount` | `Readonly<Ref<number>>` | 已完成的完整循环圈数 |
| `wrapStyle` | `ComputedRef<CSSProperties>` | 外层容器内联结构样式 |
| `trackStyle` | `ComputedRef<CSSProperties>` | 运动轨道内联样式（包含 `translate3d` 与过渡控制） |
| `slotStyle` | `ComputedRef<CSSProperties>` | 单个内容轨道（Track 0 及克隆轨道）内联结构样式 |
| `start` | `() => void` | 启动或恢复滚动 |
| `stop` | `() => void` | 暂停滚动 |
| `reset` | `() => void` | 重置状态并重新测量启动 |
| `scrollTo` | `(offset: number, options?: ScrollToOptions) => void` | 跳转至归一化后的目标偏移量 |
| `measure` | `() => void` | 手动触发一次容器与内容尺寸测量 |
| `handlers` | `UseSeamlessScrollHandlers` | 需绑定到外层容器的交互事件处理器集合：`onMouseenter`、`onMouseleave`、`onWheel`、`onTouchstart`、`onTouchmove`、`onTouchend`、`onTouchcancel` |

### 导出符号与 TypeScript 类型一览（`src/index.ts`）

- **运行时导出**：
  - `SeamlessScroll`（主组件）
  - `VueSeamlessScroll`（`SeamlessScroll` 的兼容别名）
  - `useSeamlessScroll`（Headless Composable）
  - `install`（Vue 插件安装函数）
  - `default`（Vue `Plugin` 对象 `{ install }`）
- **TypeScript 类型导出**：
  - `ScrollDirection`
  - `ScrollEase`
  - `CopyNumOption`
  - `ScrollToOptions`
  - `SeamlessScrollProps`
  - `SeamlessScrollEmits`
  - `SeamlessScrollSlotProps`
  - `SeamlessScrollSlots`
  - `SeamlessScrollExpose`
  - `UseSeamlessScrollOptions`
  - `UseSeamlessScrollHandlers`
  - `UseSeamlessScrollReturn`

---

## 从旧版迁移（`dataList` + `classOptions` -> 扁平化 Props）

新版本将旧版嵌套对象 `classOptions` 与 `dataList` 全面重构为类型完备、支持运行时响应的扁平化 Props。对照关系如下：

| 旧版写法 | 新版写法 | 说明 |
| :--- | :--- | :--- |
| `:data-list="list"` / `:data="list"` | `:list="list"` | 可选，用于 `limitScrollNum` 控制及变更触发 |
| `classOptions.direction: 0 \| 1 \| 2 \| 3` | `direction="down" \| "up" \| "left" \| "right"` | 旧版 `0=下, 1=上, 2=左, 3=右`，新版改为语义化字符串并支持运行时切换 |
| `classOptions.step` | `:step="1"` | 新版已按 60fps delta-time 归一化，高刷屏不再加速 |
| `classOptions.hoverStop` | `:hover="true"` | 悬停暂停并新增 `hover-change` 事件 |
| `classOptions.limitMoveNum` | `:limit-scroll-num="5"` | 更名以语义更清晰 |
| `classOptions.singleHeight` / `singleWidth` | `:single-height="40"` / `:single-width="200"` | 不再受限于必须被 `step` 整除 |
| `classOptions.waitTime` | `:single-wait-time="1000"` | 单步停顿等待时长（ms） |
| `classOptions.isSingleRemUnit` | `:is-rem-unit="true"` | 启用 `rem` 单步单位换算 |
| `classOptions.autoPlay` | `v-model="isPlaying"` | 默认 `true`，支持响应式双向控制及 `start()` / `stop()` |
| `classOptions.openWatch` + 手动调用 `reset()` | 无需配置（原生响应式 + `ResizeObserver`） | 真实 VNode 渲染自动同步原地修改，容器/内容变化自动重测 |
| `v-html` 克隆导致 `@click` / ECharts 失效 | 原生 `@click` 与封装子组件开箱即用 | 可选通过 `#default="{ isClone, copyIndex }"` 区分轨道 |
| `import VueSeamlessScroll from '...'` | `import { SeamlessScroll } from 'typescript-seamless-scroll'` | 亦保留 `VueSeamlessScroll` 具名别名与默认插件导出 |

**迁移示例对比：**

```vue
<!-- 旧版 -->
<SeamlessScroll
  :data-list="list"
  :class-options="{
    direction: 1,
    step: 1,
    hoverStop: true,
    limitMoveNum: 5,
    singleHeight: 40,
    waitTime: 1000,
    openWatch: true,
  }"
>
  <div v-for="item in list" :key="item.id">{{ item.text }}</div>
</SeamlessScroll>

<!-- 新版 -->
<SeamlessScroll
  v-model="isPlaying"
  :list="list"
  direction="up"
  :step="1"
  :hover="true"
  :limit-scroll-num="5"
  :single-height="40"
  :single-wait-time="1000"
>
  <div v-for="item in list" :key="item.id" @click="onSelect(item)">
    {{ item.text }}
  </div>
</SeamlessScroll>
```

---

## 开源协议

本项目基于 [MIT License](./LICENSE) 开源。

`Copyright (c) 2026 jamespaul0502`
