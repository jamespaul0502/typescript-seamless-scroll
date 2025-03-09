<script setup>
import {ref} from "vue"
import Scroll from "./Scroll.vue"

const data = ref([])
const dataLength = ref(0)
const scrollComponent = ref(null);

const handleStart = () => {
  scrollComponent.value?.startScroll()
}

const handleStop = () => {
  scrollComponent.value?.stopScroll()
}

const initTestData = () => {
  // 生成测试数据
  data.value = Array.from({ length: dataLength.value }, (_, i) => ({
    info: `Vue3.0 无缝滚动组件展示数据第${i+1}条`
  }))
}

const initTestData2 = () => {
  handleStop()
  // 生成测试数据
  data.value = Array.from({ length: dataLength.value }, (_, i) => ({
    info: `Vue3.0 无缝滚动组件展示数据第${i+1}条，测试换行情况下的无缝滚动`
  }))
  scrollComponent.value?.reset()
}

const updateInput = (e) => {
  dataLength.value = Number(e.target.value)
}

const flag = ref(1)
const swtichTab = (index) => {
  flag.value = index
}

</script>

<template>
  <Scroll ref="scrollComponent" :data="data"/>
  <button @click="handleStart">外部开始滚动</button>
  <button @click="handleStop">外部停止滚动</button>
  <div>
    <input @change="updateInput">
    <button @click="initTestData">
      初始化数据
    </button>
  </div>
  <div>
    <button @click="initTestData2">
      初始化数据-测试换行
    </button>
  </div>
</template>

<style scoped lang="scss">
</style>
