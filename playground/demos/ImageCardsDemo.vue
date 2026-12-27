<script setup lang="ts">
import { computed, ref } from 'vue'
import { SeamlessScroll } from '../../src'
import type { ScrollDirection } from '../../src'
import { ARTWORK_CARDS } from '../data/samples'
import type { ArtworkCard } from '../data/samples'

interface ClickEventLog {
  title: string
  subtitle: string
  itemIndex: number
  isClone: boolean
  copyIndex: number
  time: string
}

const direction = ref<Extract<ScrollDirection, 'left' | 'right'>>('left')
const hover = ref(true)
const cardCountInput = ref(6)
const cardCount = ref(6)
const clickCount = ref(0)
const lastClick = ref<ClickEventLog | null>(null)

const visibleCards = computed<ArtworkCard[]>(() => {
  const safeCount = Math.max(1, Math.min(12, Math.floor(cardCount.value)))
  return Array.from({ length: safeCount }, (_, index) => {
    const base = ARTWORK_CARDS[index % ARTWORK_CARDS.length]
    return {
      ...base,
      id: index + 1,
      title: index >= ARTWORK_CARDS.length ? `${base.title} ${index + 1}` : base.title,
    }
  })
})

function setPreset(count: number): void {
  const safe = Math.max(1, Math.min(12, Math.floor(count || 1)))
  cardCountInput.value = safe
  cardCount.value = safe
}

function handleCardClick(card: ArtworkCard, itemIndex: number, isClone: boolean, copyIndex: number): void {
  clickCount.value += 1
  lastClick.value = {
    title: card.title,
    subtitle: card.subtitle,
    itemIndex: itemIndex + 1,
    isClone,
    copyIndex,
    time: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
  }
}
</script>

<template>
  <section class="demo-section">
    <header class="demo-header">
      <div class="demo-header__meta">
        <span class="demo-eyebrow">03 · Horizontal Cards &amp; Native Click</span>
        <h2 class="demo-title">横向图片卡片与点击</h2>
        <p class="demo-desc">
          全部卡片采用本地内联矢量插画，彻底告别外链图裂图；当条数切换至 <code>1</code> 或 <code>2</code> 条时，
          <code>copyNum="auto"</code> 会自动计算克隆份数填满视口无留白，且原始轨道与克隆轨道均支持原生 <code>@click</code>。
        </p>
      </div>
      <span class="status-pill status-pill--accent tabular-nums">
        当前 {{ visibleCards.length }} 张卡片 · copyNum="auto"
      </span>
    </header>

    <div class="surface-card img-demo-card">
      <div class="card-toolbar">
        <div class="toolbar-group">
          <label class="count-label" for="img-count-input">
            <span>卡片数</span>
            <input
              id="img-count-input"
              v-model.number="cardCountInput"
              type="number"
              min="1"
              max="12"
              class="field-input field-input--narrow tabular-nums"
              @keyup.enter="setPreset(cardCountInput)"
            />
          </label>
          <button type="button" class="btn btn--primary" @click="setPreset(cardCountInput)">
            应用
          </button>
          <button type="button" class="btn btn--sm btn--soft" @click="setPreset(1)">1 张（极短测试）</button>
          <button type="button" class="btn btn--sm btn--soft" @click="setPreset(2)">2 张（短列表）</button>
          <button type="button" class="btn btn--sm btn--soft" @click="setPreset(4)">4 张</button>
          <button type="button" class="btn btn--sm btn--soft" @click="setPreset(6)">6 张（默认）</button>
        </div>

        <div class="toolbar-group">
          <div class="segmented" role="group" aria-label="横向滚动方向">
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

          <label class="toggle-row">
            <span>悬停暂停</span>
            <span class="toggle-switch">
              <input v-model="hover" type="checkbox" aria-label="悬停暂停" />
              <span class="toggle-track" />
            </span>
          </label>
        </div>
      </div>

      <div class="stage-frame img-viewport">
        <SeamlessScroll
          :list="visibleCards"
          :direction="direction"
          :step="1.1"
          :limit-scroll-num="1"
          :hover="hover"
          :wheel="true"
          :touch="true"
          copy-num="auto"
          class="img-scroller"
        >
          <template #default="{ isClone, copyIndex }">
            <button
              v-for="(card, index) in visibleCards"
              :key="`${copyIndex}-${card.id}`"
              type="button"
              class="art-card"
              @click="handleCardClick(card, index, isClone, copyIndex)"
            >
              <div class="art-card__visual">
                <svg
                  class="art-svg"
                  viewBox="0 0 240 132"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient :id="`grad-${copyIndex}-${card.id}`" x1="0" y1="0" x2="240" y2="132" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" :stop-color="card.palette[0]" />
                      <stop offset="55%" :stop-color="card.palette[1]" />
                      <stop offset="100%" :stop-color="card.palette[2]" />
                    </linearGradient>
                  </defs>
                  <rect width="240" height="132" :fill="`url(#grad-${copyIndex}-${card.id})`" />

                  <template v-if="card.motif === 'mountains'">
                    <circle cx="188" cy="34" r="18" fill="rgba(255,255,255,0.68)" />
                    <path d="M0 106 L58 54 L112 92 L166 42 L240 104 L240 132 L0 132 Z" fill="rgba(255,255,255,0.22)" />
                    <path d="M0 116 L84 68 L148 106 L204 74 L240 112 L240 132 L0 132 Z" fill="rgba(15,23,42,0.22)" />
                  </template>

                  <template v-else-if="card.motif === 'waves'">
                    <circle cx="52" cy="34" r="16" fill="rgba(255,255,255,0.65)" />
                    <path d="M0 78 C45 62, 82 96, 132 80 C174 66, 206 90, 240 76 L240 132 L0 132 Z" fill="rgba(255,255,255,0.26)" />
                    <path d="M0 98 C52 84, 96 114, 154 96 C194 84, 218 104, 240 94 L240 132 L0 132 Z" fill="rgba(3,105,161,0.34)" />
                  </template>

                  <template v-else-if="card.motif === 'prism'">
                    <polygon points="120,16 196,112 44,112" fill="rgba(255,255,255,0.24)" />
                    <polygon points="120,16 196,112 120,96" fill="rgba(255,255,255,0.38)" />
                    <circle cx="120" cy="72" r="24" fill="rgba(255,255,255,0.16)" />
                  </template>

                  <template v-else-if="card.motif === 'aurora'">
                    <circle cx="42" cy="24" r="2" fill="#e2e8f0" />
                    <circle cx="88" cy="18" r="1.5" fill="#e2e8f0" />
                    <circle cx="192" cy="28" r="2" fill="#e2e8f0" />
                    <circle cx="154" cy="16" r="1.4" fill="#cbd5e1" />
                    <path d="M0 72 C58 34, 118 86, 182 40 C208 22, 224 34, 240 28 L240 88 C184 96, 124 62, 64 98 L0 108 Z" fill="rgba(52,211,153,0.42)" />
                    <path d="M0 106 L72 86 L152 104 L240 82 L240 132 L0 132 Z" fill="rgba(15,23,42,0.52)" />
                  </template>

                  <template v-else-if="card.motif === 'dunes'">
                    <circle cx="184" cy="36" r="20" fill="rgba(255,251,235,0.75)" />
                    <path d="M0 86 Q76 54 148 86 T240 78 L240 132 L0 132 Z" fill="rgba(255,255,255,0.26)" />
                    <path d="M0 106 Q92 78 176 108 T240 100 L240 132 L0 132 Z" fill="rgba(120,53,15,0.26)" />
                  </template>

                  <template v-else>
                    <path d="M0 64 Q80 42 160 66 T240 58 L240 132 L0 132 Z" fill="rgba(255,255,255,0.2)" />
                    <path d="M0 84 Q96 62 174 86 T240 80 L240 132 L0 132 Z" fill="rgba(255,255,255,0.28)" />
                    <path d="M0 104 Q88 86 168 106 T240 98 L240 132 L0 132 Z" fill="rgba(6,78,59,0.28)" />
                  </template>
                </svg>

                <span
                  class="art-card__track track-badge tabular-nums"
                  :class="isClone ? 'track-badge--clone' : 'track-badge--primary'"
                >
                  {{ isClone ? `Clone #${copyIndex}` : 'Primary #0' }}
                </span>
              </div>

              <div class="art-card__footer">
                <div>
                  <div class="art-card__title">{{ card.title }}</div>
                  <div class="art-card__sub">{{ card.subtitle }}</div>
                </div>
                <span class="art-card__index tabular-nums">#{{ index + 1 }}</span>
              </div>
            </button>
          </template>
        </SeamlessScroll>
      </div>

      <div class="inspector-banner">
        <div v-if="lastClick" class="inspector-content">
          <span>最近点击：</span>
          <strong>{{ lastClick.title }}（{{ lastClick.subtitle }}，第 {{ lastClick.itemIndex }} 张）</strong>
          <span class="track-badge" :class="lastClick.isClone ? 'track-badge--clone' : 'track-badge--primary'">
            isClone: {{ lastClick.isClone }} · copyIndex: {{ lastClick.copyIndex }}
          </span>
        </div>
        <div v-else class="inspector-content">
          点击任意原始轨道或克隆轨道的插画卡片，验证原生 <code>@click</code> 响应与 <code>isClone</code> / <code>copyIndex</code> 传参。
        </div>
        <span class="mono tabular-nums inspector-meta">
          累计点击 {{ clickCount }} 次{{ lastClick ? ` · ${lastClick.time}` : '' }}
        </span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.img-demo-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.count-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--color-ink-secondary);
}

.img-viewport {
  padding: 18px 0;
}

.img-scroller {
  width: 100%;
}

.art-card {
  display: flex;
  flex-direction: column;
  width: 232px;
  margin-right: 16px;
  padding: 0;
  border-radius: 16px;
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  overflow: hidden;
  text-align: left;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  transition:
    transform 140ms var(--ease-out),
    box-shadow 180ms var(--ease-out),
    border-color 180ms var(--ease-out);
}

.art-card:hover {
  border-color: var(--color-accent);
  box-shadow: 0 8px 20px rgba(0, 102, 204, 0.12);
}

.art-card:active {
  transform: scale(0.98);
}

.art-card__visual {
  position: relative;
  width: 100%;
  height: 128px;
  overflow: hidden;
}

.art-svg {
  display: block;
  width: 100%;
  height: 100%;
}

.art-card__track {
  position: absolute;
  top: 10px;
  right: 10px;
  background: rgba(255, 255, 255, 0.88);
  color: var(--color-ink-primary);
  backdrop-filter: blur(8px);
}

.art-card__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 14px;
}

.art-card__title {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-ink-primary);
}

.art-card__sub {
  font-size: 12px;
  color: var(--color-ink-secondary);
}

.art-card__index {
  font-size: 12px;
  font-weight: 600;
  color: var(--color-ink-tertiary);
}

.inspector-content {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.inspector-meta {
  font-size: 12px;
  color: var(--color-ink-secondary);
}
</style>
