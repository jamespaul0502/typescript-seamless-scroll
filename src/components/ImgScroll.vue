<script setup>
import { reactive, ref } from "vue";
import SeamlessScroll from "./SeamlessScroll.vue";
const list = ref([]);
const dataLength = ref(0);

const classOptions = ref({
  limitMoveNum: 1,
  direction: 3,
});
let handleCilck = (e) => {
  console.log(e.target);
};

const updateInput = (e) => {
  console.log(e.target);
  dataLength.value = Number(e.target.value)
}

const initTestData = (direction) => {
  list.value = Array.from({ length: dataLength.value }, (_, i) => (i))
  classOptions.value.direction = direction
}
</script>

<template>
  <div class="demo">
    <SeamlessScroll
      class="scroll-wrap"
      :classOptions="classOptions"
      :dataList="list"
      @click="handleCilck"
    >
      <ul class="ui-wrap">
        <li class="li-item" v-for="(item, i) of list" :key="i">
          <p>{{ item.title }} {{ i }}</p>
          <img
            :data-key="i"
            class="img"
            src="https://img2.baidu.com/it/u=2048195462,703560066&fm=253&fmt=auto&app=138&f=JPEG?w=500&h=333"
            alt=""
          />
        </li>
      </ul>
    </SeamlessScroll>
  </div>
  <div>
    <input @change="updateInput">
    <button @click="initTestData(3)">
      初始化数据-测试向右滚动
    </button>
    <button @click="initTestData(2)">
      初始化数据-测试向左滚动
    </button>
  </div>
</template>
<style scoped>
.demo {
  display: flex;
  align-items: center;
  justify-content: center;
}
.scroll-wrap {
  height: 200px;
  width: 800px;
  overflow: hidden;
}
.ui-wrap {
  display: flex;
  list-style: none;
  margin: 0;
  padding: 0;
}
.li-item {
  padding: 0;
  margin-top: 0;
  margin-left: 20px;
  width: 200px;
  height: 200px;
  /* line-height: 200px; */
  text-align: center;
  font-size: 28px;
  background-color: rgb(171, 167, 168);
}
.img {
  width: 50px;
  height: 50px;
}
</style>
