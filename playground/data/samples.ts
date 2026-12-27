export interface PoetryLine {
  id: number
  text: string
  updatedAt?: string
  revision?: number
}

export const POETRY_SHUIDIAOGETOU: readonly string[] = [
  '明月几时有？把酒问青天。',
  '不知天上宫阙，今夕是何年。',
  '我欲乘风归去，又恐琼楼玉宇，高处不胜寒。',
  '起舞弄清影，何似在人间。',
  '转朱阁，低绮户，照无眠。',
  '不应有恨，何事长向别时圆？',
  '人有悲欢离合，月有阴晴圆缺，此事古难全。',
  '但愿人长久，千里共婵娟。',
  '丙辰中秋，欢饮达旦，大醉，作此篇，兼怀子由。',
  '宋 · 苏轼《水调歌头》',
]

export function createPoetryList(): PoetryLine[] {
  return POETRY_SHUIDIAOGETOU.map((text, index) => ({
    id: index + 1,
    text,
  }))
}

export interface MultilineItem {
  id: number
  tag: string
  title: string
  body: string
}

const MULTILINE_TEMPLATES: readonly Omit<MultilineItem, 'id'>[] = [
  {
    tag: '单行',
    title: '轻量化引擎',
    body: '零第三方运行时依赖，基于 Vue 3 Composition API 与严格 TypeScript 类型系统构建。',
  },
  {
    tag: '双行自适应',
    title: 'ResizeObserver 动态行高测量',
    body: '告别固定 lineHeight 假设：无论文本是一行摘要还是多行长段落，内容区域的高度都会由 ResizeObserver 实时感知，在窗口缩放或字体变化后依然严丝合缝。',
  },
  {
    tag: '三行长文',
    title: '真实 VNode 克隆轨道架构',
    body: '组件不再通过 v-html 拼接原始 DOM 字符串，而是利用 Vue 作用域插槽渲染真实组件子树；这意味着所有 @click 事件监听器、响应式数据绑定以及子组件生命周期在原始轨道与克隆轨道上完全一致，彻底规避 XSS 风险与事件丢失。',
  },
  {
    tag: '高刷适配',
    title: 'Delta-Time 跨刷新率恒速算法',
    body: '通过 requestAnimationFrame 时间戳增量归一化（自动钳制上限 100ms），在 60Hz、120Hz ProMotion 及 144Hz 电竞屏上保持一致的物理移动速度。',
  },
  {
    tag: '短列表无缝',
    title: 'copyNum: "auto" 智能补齐',
    body: '当列表内容总尺寸小于容器可视宽度或高度时，自动按容器与内容比值计算所需克隆份数，彻底消除旧版组件在 1~2 条数据时出现的空白断层。',
  },
]

export function buildMultilineItems(count: number): MultilineItem[] {
  const safeCount = Math.max(0, Math.min(60, Math.floor(count)))
  return Array.from({ length: safeCount }, (_, index) => {
    const tpl = MULTILINE_TEMPLATES[index % MULTILINE_TEMPLATES.length]
    return {
      id: index + 1,
      tag: tpl.tag,
      title: `${tpl.title} #${index + 1}`,
      body: tpl.body,
    }
  })
}

export interface ArtworkCard {
  id: number
  title: string
  subtitle: string
  palette: [string, string, string]
  accent: string
  motif: 'mountains' | 'waves' | 'prism' | 'aurora' | 'dunes' | 'terraces'
}

export const ARTWORK_CARDS: readonly ArtworkCard[] = [
  {
    id: 1,
    title: '晨曦山岚',
    subtitle: 'Alpine Mist',
    palette: ['#dbeafe', '#93c5fd', '#1d4ed8'],
    accent: '#ffffff',
    motif: 'mountains',
  },
  {
    id: 2,
    title: '静谧海湾',
    subtitle: 'Pacific Cove',
    palette: ['#cffafe', '#38bdf8', '#0369a1'],
    accent: '#f0f9ff',
    motif: 'waves',
  },
  {
    id: 3,
    title: '几何棱镜',
    subtitle: 'Optical Prism',
    palette: ['#e0e7ff', '#818cf8', '#4338ca'],
    accent: '#eef2ff',
    motif: 'prism',
  },
  {
    id: 4,
    title: '极光夜空',
    subtitle: 'Nordic Aurora',
    palette: ['#0f172a', '#0f766e', '#34d399'],
    accent: '#a7f3d0',
    motif: 'aurora',
  },
  {
    id: 5,
    title: '暖阳沙丘',
    subtitle: 'Golden Dunes',
    palette: ['#fef3c7', '#f59e0b', '#b45309'],
    accent: '#fffbeb',
    motif: 'dunes',
  },
  {
    id: 6,
    title: '青翠梯田',
    subtitle: 'Emerald Hills',
    palette: ['#dcfce7', '#34d399', '#047857'],
    accent: '#ecfdf5',
    motif: 'terraces',
  },
]

export interface NoticeItem {
  id: number
  category: '发布' | '性能' | '体验' | '安全' | '架构'
  time: string
  content: string
}

export const NOTICE_ITEMS: readonly NoticeItem[] = [
  {
    id: 1,
    category: '发布',
    time: '09:30',
    content: 'TypescriptSeamlessScroll v1.0 正式发布：支持 Vue 3.3+ 与零 CSS 引入开箱即用。',
  },
  {
    id: 2,
    category: '性能',
    time: '10:15',
    content: 'Delta-Time 动画循环已上线，120Hz 与 144Hz 显示器下滚动速度与 60Hz 完全一致。',
  },
  {
    id: 3,
    category: '架构',
    time: '11:00',
    content: '新增 Headless Composable `useSeamlessScroll`，自由定制轨道与交互逻辑。',
  },
  {
    id: 4,
    category: '体验',
    time: '13:45',
    content: '单步停顿支持任意步长与刷新率，移除旧版对内容高度整除的严格限制。',
  },
  {
    id: 5,
    category: '安全',
    time: '15:20',
    content: '彻底移除 v-html 字符串复制，采用真实 VNode 作用域插槽，消除 XSS 隐患。',
  },
  {
    id: 6,
    category: '体验',
    time: '16:50',
    content: '默认遵循 prefers-reduced-motion 与页面后台自动暂停，兼顾无障碍与续航。',
  },
]
