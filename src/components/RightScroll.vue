<script lang="ts" setup>
import { reactive, ref } from "vue";
import SeamlessScroll from "./SeamlessScroll.vue";
const baseList = ref([1, 2, 3, 4, 5, 6]);
const list = ref([]);
const classOptions = ref({
  limitMoveNum: 2,
  direction: 3,
});
const initTestData = (direction) => {
  list.value = [...baseList.value]
  classOptions.value.direction = direction
}

</script>

<template>
  <div class="demo">
    <SeamlessScroll
        class="scroll-wrap"
        :classOptions="classOptions"
        :dataList="list"
    >
      <ul class="ui-wrap">
        <li class="li-item" v-for="(item,i) of list" :key="i">
          <p>{{item.title}}</p>
        </li>
      </ul>
    </SeamlessScroll>
  </div>
  <div>
    <button @click="initTestData(3)">
      初始化数据-测试向右滚动
    </button>
    <button @click="initTestData(2)">
      初始化数据-测试向左滚动
    </button>
  </div>
</template>
<style scoped >
.demo {
  display: flex;
  align-items: center;
  justify-content: center;
}
.scroll-wrap {
  height:200px;
  width: 800px;
  overflow: hidden;
}
.ui-wrap {
  display: flex;
  list-style: none;
  margin:0;
  padding:0;
}
.li-item {
  padding:0;
  margin-top:0;
  margin-left: 20px;
  width: 200px;
  height: 200px;
  line-height: 200px;
  text-align: center;
  font-size: 28px;
  background-color: rgb(171, 167, 168);

}
</style>
