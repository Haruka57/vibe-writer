<template>
  <div class="home-view" :style="bgStyle">
    <Sidebar :collapsed="sidebarCollapsed" />
    <div class="main-wrapper" :class="{ 'sidebar-collapsed': sidebarCollapsed }">
      <header class="top-header">
        <button class="toggle-sidebar-btn" @click="sidebarCollapsed = !sidebarCollapsed">
          {{ sidebarCollapsed ? '▶' : '◀' }}
        </button>
        <div class="header-actions">
          <button class="icon-btn" title="通知">🔔</button>
          <button class="icon-btn" title="用户">👤</button>
          <button class="save-btn">保存</button>
        </div>
      </header>

      <main class="editor-area">
        <EditorPane />
      </main>
      
      <!-- 临时保留这些面板，但可以根据需要隐藏或整合 -->
      <div v-if="showOldPanels" class="panel-left-bottom">
        <ScenePanel />
      </div>
      <div v-if="showOldPanels" class="panel-right-bottom">
        <StatsPanel />
      </div>
      
      <div class="star-icon">✨</div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import Sidebar from '../components/Sidebar.vue'
import EditorPane from '../components/EditorPane.vue'
import ScenePanel from '../components/ScenePanel.vue'
import StatsPanel from '../components/StatsPanel.vue'

// ★ 使用 import 引入本地图片
import bgImage from '../assets/阳光午后.jpg'

const sidebarCollapsed = ref(false)
const showOldPanels = ref(true) // 可以通过控制这个变量来切换显隐

const bgStyle = computed(() => {
  return {
    backgroundImage: `url(${bgImage})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat'
  }
})
</script>

<style scoped>
.home-view {
  display: flex;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
}

.main-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
  background: linear-gradient(to bottom, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0));
}

.top-header {
  height: 60px;
  padding: 0 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: linear-gradient(to bottom, rgba(255, 255, 255, 0.4), rgba(255, 255, 255, 0));
  z-index: 50;
}

.toggle-sidebar-btn {
  background: rgba(255, 255, 255, 0.4);
  border: none;
  border-radius: 8px;
  width: 32px;
  height: 32px;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  color: #8c8c8c;
  transition: all 0.2s;
}

.toggle-sidebar-btn:hover {
  background: rgba(255, 255, 255, 0.6);
  color: #262626 linear-gradient(to bottom, rgba(255, 255, 255, 0.4), rgba(255, 255, 255, 0));
  z-index: 50;
}

.project-title {
  font-size: 16px;
  font-weight: 500;
  color: #2c3e50;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.icon-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 18px;
  opacity: 0.6;
  transition: opacity 0.2s;
}

.icon-btn:hover {
  opacity: 1;
}

.save-btn {
  background: rgba(255, 255, 255, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.5);
  padding: 6px 20px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  backdrop-filter: blur(10px);
  transition: all 0.2s;
  color: #2c3e50;
}

.save-btn:hover {
  background: rgba(255, 255, 255, 0.95);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.editor-area {
  flex: 1;
  display: flex;
  justify-content: center;
  padding: 0 40px 40px 40px;
  overflow: hidden;
}

.panel-left-bottom { position: absolute; bottom: 20px; left: 20px; z-index: 10; transform: scale(0.9); transform-origin: left bottom; }
.panel-right-bottom { position: absolute; bottom: 20px; right: 20px; z-index: 10; transform: scale(0.9); transform-origin: right bottom; }
.star-icon { position: absolute; bottom: 30px; right: 30px; font-size: 24px; opacity: 0.8; z-index: 100; cursor: default; color: white; text-shadow: 0 2px 10px rgba(0,0,0,0.1); }
</style>
