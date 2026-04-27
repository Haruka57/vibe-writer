<template>
  <div class="app-container">
    <Sidebar :collapsed="isSidebarCollapsed" @toggle="isSidebarCollapsed = !isSidebarCollapsed" />
    
    <div class="main-wrapper" :class="{ 'is-expanded': isExpanded }">
      <EditorPane v-model:isExpanded="isExpanded" />
    </div>

    <!-- 右侧悬浮面板已移除，内容已分散集成 -->
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import Sidebar from '../components/Sidebar.vue'
import EditorPane from '../components/EditorPane.vue'
import { useSceneStore } from '../stores/scene'

const sceneStore = useSceneStore()
const isSidebarCollapsed = ref(false)
const isExpanded = ref(false)

onMounted(() => {
  sceneStore.applyTheme()
})
</script>

<style scoped>
.app-container { 
  display: flex; 
  height: 100vh; 
  width: 100vw; 
  overflow: hidden; 
  background: transparent; 
}

.app-container.is-expanded {
  background: white;
}

.main-wrapper { 
  flex: 1; 
  height: 100vh;
  display: flex; 
  flex-direction: column; 
  position: relative; 
  transition: padding 0.4s cubic-bezier(0.16, 1, 0.3, 1);
  padding: 20px 40px;
  min-width: 0;
}

.main-wrapper.is-expanded {
  padding: 0;
}
</style>
