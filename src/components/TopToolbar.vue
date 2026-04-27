<template>
  <header class="header glass-card">
    <div class="left-section">
      <span class="brand-icon">✨</span>
      <strong class="brand-text">写作庇护所</strong>
    </div>

    <div class="center-info">
      <span class="note-title">{{ editorStore.currentNote?.title || '无标题' }}</span>
      <span class="save-badge" :class="{ unsaved: editorStore.saveStatus !== '已保存' }">
        {{ editorStore.saveStatus }}
      </span>
    </div>

    <div class="right-section">
      <span class="word-meta">{{ editorStore.wordCount }} 字</span>
    </div>
  </header>
</template>

<script setup>
import { useEditorStore } from '../stores/editor'
const editorStore = useEditorStore()
</script>

<style scoped>
.glass-card {
  background: rgba(40, 40, 40, 0.6);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
}

.header {
  height: 60px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 40px;
  min-width: 800px;
  margin-top: 20px;
}

.left-section {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 180px;
}

.brand-icon { font-size: 20px; }
.brand-text { font-size: 16px; color: #e0e0e0; }

.center-info {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  justify-content: center;
}

.note-title {
  font-size: 14px;
  color: #ccc;
  max-width: 280px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.save-badge {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 20px;
  background: rgba(82, 196, 26, 0.15);
  color: #52c41a;
  transition: all 0.3s;
}

.save-badge.unsaved {
  background: rgba(250, 173, 20, 0.15);
  color: #faad14;
}

.right-section {
  min-width: 180px;
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.word-meta {
  font-size: 12px;
  color: #888;
}
</style>
