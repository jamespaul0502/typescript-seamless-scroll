<script lang="ts" setup>
import {ref, onMounted, onBeforeUnmount, watch, nextTick, defineProps, defineExpose} from "vue"

const props = defineProps({
  data: {
    type: Array,
    default: () => []
  },
  direction: {
    type: Number,
    default: 0
  },
  lineHeight: {
    type: [Number, String],
    default: 22
  },
  height: {
    type: Number,
    default: 400
  },
  width: {
    type: Number,
    default: 400
  }
})

const SCROLL_SPEED = 1000 / 50
const itemHeight = props.lineHeight
const count = ref(0)
const offset = ref(0)
const interval = ref(null)
const target = ref(null)
const markerElement = ref(null)
const stepData = ref([])
const isALongerThan = ref(false)
const callCount = ref(0)
const localData = ref(props.data)

watch(() => props.data, (newData) => {
  localData.value = newData
  reset()
})

const initializeData = () => {
  if (!target.value || localData.value.length === 0) return
  const size = target.value.clientHeight
  count.value = Math.floor(size / itemHeight)
  isALongerThan.value = localData.value.length > count.value
  // 如果数组 A 的长度小于等于 B 的长度

  const dataLength = localData.value.length;
  const requiredLength = count.value * 2;
  const halfLength = Math.floor(requiredLength / 2);
  const startIndex = (callCount.value * halfLength) % dataLength;
  if (dataLength > requiredLength) {
    const endIndex = startIndex + requiredLength;
    if (endIndex <= dataLength) {
      stepData.value = localData.value.slice(startIndex, endIndex);
    } else {
      stepData.value = [
        ...localData.value.slice(startIndex, dataLength),
        ...localData.value.slice(0, endIndex - dataLength),
      ];
    }
  } else {
    // Repeat the data array until we reach the required length
    const repeatCount = Math.ceil(requiredLength / dataLength);
    const extendedData = Array(repeatCount)
        .fill(localData.value)
        .flat();
    const dataLength2 = extendedData.length
    const startIndex2 = (callCount.value * halfLength) % dataLength2;
    const endIndex = startIndex2 + requiredLength;
    if (endIndex <= dataLength2) {
      stepData.value = extendedData.slice(startIndex2, endIndex);
    } else {
      stepData.value = [
        ...extendedData.slice(startIndex2, dataLength2),
        ...extendedData.slice(0, endIndex - dataLength2),
      ];
    }
  }
  callCount.value++;
}

const load = () => {
  if(props.direction === 0) {
    offset.value -= 1
  } else {
    offset.value += 1
  }
  console.log(markerElement.value)
  console.log(markerElement.value.getBoundingClientRect().top)
  console.log(target.value.getBoundingClientRect().top)
  if (markerElement.value && markerElement.value.getBoundingClientRect().top <= target.value.getBoundingClientRect().top) {
    initializeData();
    offset.value = 0;
  }
}

// const startScroll = () => {
//   if (!interval.value && target.value && localData.value.length > 0) {
//     markerElement.value = target.value.querySelector(`.item-marker`);
//     console.log(markerElement.value)
//     interval.value = setInterval(load, SCROLL_SPEED)
//   }
// }
//
// const stopScroll = () => {
//   if (interval.value) {
//     clearInterval(interval.value)
//     interval.value = null
//   }
// }

const animationFrameId = ref<number | null>(null)

const startScroll = () => {
  if (!animationFrameId.value && target.value && localData.value.length > 0) {
    markerElement.value = target.value.querySelector(`.item-marker`);
    const scroll = () => {
      load()
      animationFrameId.value = requestAnimationFrame(scroll)
    }
    animationFrameId.value = requestAnimationFrame(scroll)
  }
}

const stopScroll = () => {
  if (animationFrameId.value) {
    cancelAnimationFrame(animationFrameId.value)
    animationFrameId.value = null
  }
}

const reset = () => {
  stopScroll()
  offset.value = 0
  callCount.value = 0
  initializeData()
  nextTick(() => {
    startScroll()
  })
}

const getLineHeight = () => {
  // 确保 itemHeight 是一个有效的数字，默认值为 0
  const validItemHeight = typeof itemHeight === 'number' && !isNaN(itemHeight) ? itemHeight : 22;
  // 单位配置，方便后续修改
  const unit = 'px';
  return `${validItemHeight}${unit}`;
}


const setStyle = () => {
  document.documentElement.style.setProperty('--item-height', `${itemHeight}px`);
  document.documentElement.style.setProperty('--scroll-container-height', `${props.height}px`);
  document.documentElement.style.setProperty('--scroll-container-width', `${props.width}px`);
}

onMounted(() => {
  setStyle()
})

onBeforeUnmount(() => {
  stopScroll()
})

defineExpose({
  startScroll,
  stopScroll,
  reset
});
startScroll()

</script>

<template>
  <div class="scroll-container" ref="target">
    <div
        class="scroll-list"
        :style="{ transform: `translate3d(0,${offset}px,0)` }"
    >
      <div
          v-for="(item, index) in stepData"
          :key="index"
          class="item"
          :style="{lineHeight: getLineHeight()}"
          :class="{ 'item-marker': index === count }"
      >
        <div class="it">
          <span>{{ item.info }}</span> - <span>{{ index + 1}}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.scroll-container {
  margin: 2px auto 0;
  width: var(--scroll-container-width);
  height: var(--scroll-container-height);
  overflow: hidden;
  //border: 1px solid gray;
}

.scroll-list {
  .item {
    height: auto;
    line-height: var(--item-height);
  }
}
</style>
