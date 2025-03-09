<script lang="ts" setup>
import { reactive, ref } from "vue";
import SeamlessScroll from "./SeamlessScroll.vue";
const list = ref([]);
const baseList = ref([{
  'title': '水调歌头·明月几时有',
}, {
  'title': '苏轼 〔宋代〕',
}, {
  'title': '明月几时有？把酒问青天。',
}, {
  'title': '不知天上宫阙，今夕是何年。',
}, {
  'title': '我欲乘风归去，又恐琼楼玉宇，高处不胜寒',
}, {
  'title': '起舞弄清影，何似在人间。',
}, {
  'title': '转朱阁，低绮户，照无眠。',
}, {
  'title': '不应有恨，何事长向别时圆？',
}, {
  'title': '人有悲欢离合，月有阴晴圆缺，此事古难全。',
}, {
  'title': '但愿人长久，千里共婵娟。',
}
]);

const classOptions = ref({
  limitMoveNum: 6,
  direction: 1,
  step: 2,
  hoverStop: false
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
    <button @click="initTestData(1)">
      初始化数据-测试向上滚动
    </button>
    <button @click="initTestData(0)">
      初始化数据-测试向下滚动
    </button>
  </div>
</template>
<style>
.demo {
  display: flex;
  align-items: center;
  justify-content: center;
}
.scroll-wrap {
  height:400px;
  width: 360px;
  margin: 0 auto;
  overflow: hidden;
}
.ui-wrap {
  list-style: none;
  padding: 0;
  margin: 0 auto;
}
.li-item {
  display: flex;
  align-items: center;
  width: 100%;
  text-align: center;
}
</style>
