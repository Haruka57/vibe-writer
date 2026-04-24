<template>
  <div class="stats-panel glass-card">
    <div class="section stats-goals">
      <div class="section-header">
        <span class="section-title">统计与目标</span>
      </div>
      <div class="goal-display">
        <span class="label">字数统计</span>
        <div class="wordcount-slider progress-bar">
          <div class="progress-inner" :style="{ width: Math.min((editorStore.wordCount / 1000) * 100, 100) + '%' }"></div>
        </div>
        <span class="value">今日: {{ editorStore.wordCount }} 字 / 目标: 1000 字</span>
      </div>
    </div>

    <div class="divider"></div>

    <div class="section project-outline">
      <div class="dropdown-wrapper">
        <button class="dropdown-btn outline-btn" @mousedown.prevent="activeOutlineMenu = !activeOutlineMenu">
          项目大纲 📑
          <span class="dropdown-arrow">▾</span>
        </button>
        <div class="dropdown-menu menu-list" v-if="activeOutlineMenu" @mousedown.prevent>
          <div class="palette-title shortcut-guides">快捷键指南</div>
          <div class="menu-item">📁 项目 1</div>
          <div class="menu-item active">📁 项目 2 x</div>
          <div class="menu-item">📁 项目 3</div>
          <div class="menu-item">📁 项目 4</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useEditorStore } from '../stores/editor'

const editorStore = useEditorStore()
const activeOutlineMenu = ref(false)
</script>

<style scoped>
.glass-card {
  background: rgba(40, 40, 40, 0.6);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 15px;
  color: #ccc;
  width: 280px;
}

.section-title {
  font-size: 12px;
  text-transform: uppercase;
  color: #888;
  margin-bottom: 10px;
  display: block;
}

.progress-bar {
  height: 6px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
  margin: 10px 0;
  overflow: hidden;
}

.progress-inner {
  height: 100%;
  background: #1890ff;
  transition: width 0.3s;
}

.value {
  font-size: 12px;
  color: #aaa;
}

.divider {
  height: 1px;
  background: rgba(255, 255, 255, 0.1);
  margin: 15px 0;
}

.dropdown-btn {
  background: transparent;
  border: none;
  color: #ccc;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  width: 100%;
  font-size: 14px;
}

.menu-list {
  background: #2a2a2a;
  border-radius: 8px;
  padding: 5px;
  margin-top: 5px;
}

.menu-item {
  padding: 8px 12px;
  cursor: pointer;
  border-radius: 4px;
  font-size: 13px;
}

.menu-item:hover {
  background: rgba(255, 255, 255, 0.1);
}

.menu-item.active {
  color: #1890ff;
}

.palette-title {
  font-size: 11px;
  color: #666;
  padding: 5px 12px;
}
</style>
