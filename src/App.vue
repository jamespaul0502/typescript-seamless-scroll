<script setup>
import {ref} from "vue"
import Demo1 from "./components/demo1.vue"
import Demo2 from "./components/demo2.vue"
const flag = ref(1)
const swtichTab = (index) => {
  flag.value = index
}

</script>

<template>
  <div>
    <button @click="swtichTab(1)">tab 1</button>
    <button @click="swtichTab(2)">tab 2</button>
  </div>
  <div v-if="flag===1" class="tab-1" >
    <Demo1/>
  </div>
  <div v-else>
    <Demo2/>
  </div>

</template>

<style scoped lang="scss">
</style>
