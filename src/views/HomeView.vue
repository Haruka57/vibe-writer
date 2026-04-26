<template>
  <div class="app-container">
    <Sidebar :collapsed="isSidebarCollapsed" @toggle="isSidebarCollapsed = !isSidebarCollapsed" />
    
    <div class="main-wrapper" :class="{ 'is-expanded': isExpanded }">
      <EditorPane v-model:isExpanded="isExpanded" />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import Sidebar from '../components/Sidebar.vue'
import EditorPane from '../components/EditorPane.vue'

const isSidebarCollapsed = ref(false)
const isExpanded = ref(false)
</script>

<style scoped>
.app-container { 
  display: flex; 
  height: 100vh; 
  width: 100vw; 
  overflow: hidden; 
  /* ★ 修复：设置为透明，透出最底层的背景壁纸 ★ */
  background: transparent; 
}
.main-wrapper { 
  flex: 1; 
  height: 100%;
  display: flex; 
  flex-direction: column; 
  position: relative; 
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}
</style>
