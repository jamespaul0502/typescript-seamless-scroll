<script setup>
import {ref} from "vue"
import Demo from "./components/Demo.vue"
import ImgScroll from "./components/ImgScroll.vue"
import DefaultScroll from "./components/DefaultScroll.vue"
import RightScroll from "./components/RightScroll.vue"
import EchartScroll from "./components/EchartScroll.vue"
import UpdataScroll from "./components/UpdataScroll.vue"
import PushDataScroll from "./components/PushDataScroll.vue"
const flag = ref(1)
const swtichTab = (index) => {
  flag.value = index
}

</script>

<template>
  <div>
    <button @click="swtichTab(1)">demo</button>
    <button @click="swtichTab(2)">图片</button>
    <button @click="swtichTab(3)">默认</button>
    <button @click="swtichTab(4)">向右</button>
    <button @click="swtichTab(5)">echarts</button>
    <button @click="swtichTab(6)">update</button>
    <button @click="swtichTab(7)">push</button>
  </div>
  <div v-if="flag===1" class="tab" >
    <Demo/>
  </div>
  <div v-else-if="flag===2" class="tab">
    <ImgScroll/>
  </div>
  <div v-else-if="flag===3" class="tab">
    <DefaultScroll/>
  </div>
  <div v-else-if="flag===4" class="tab">
    <RightScroll/>
  </div>
  <div v-else-if="flag===5" class="tab">
    <EchartScroll/>
  </div>
  <div v-else-if="flag===6" class="tab">
    <UpdataScroll/>
  </div>
  <div v-else-if="flag===7" class="tab">
    <PushDataScroll/>
  </div>
</template>

<style scoped lang="scss">
</style>
