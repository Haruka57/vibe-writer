<template>
  <div class="sidebar-wrapper" :class="{ 'collapsed': collapsed }">
    <button class="side-toggle-btn" @click="$emit('toggle')" :title="collapsed ? '展开' : '收起'">
      {{ collapsed ? '▶' : '◀' }}
    </button>
    <aside class="sidebar glass-effect">
      <div class="sidebar-header">
        <div class="sidebar-title">小记</div>
        <button class="new-note-btn" @click="editorStore.createNewNote">+</button>
      </div>
      <div class="sidebar-search">
        <input type="text" v-model="editorStore.searchQuery" placeholder="搜索小记...">
      </div>
      <div class="nav-list">
        <div v-for="note in editorStore.filteredNotes" :key="note.id" 
             class="nav-item" :class="{ active: editorStore.currentNoteId === note.id }"
             @click="editorStore.currentNoteId = note.id">
          <div class="note-top">
            <span class="nav-text">{{ note.title || '无内容' }}</span>
            <span class="delete-btn" @click.stop="openDeleteModal(note.id)">🗑️</span>
          </div>
        </div>
      </div>
      <div class="sidebar-footer">
        <!-- 集成番茄钟与主题控制到侧边栏底部 -->
        <div class="sidebar-controls">
          <!-- 第一行：主题切换与音乐开关 -->
          <div class="control-row main-actions">
            <button class="theme-btn-new" @click="sceneStore.toggleTheme" :class="{ 'dark': sceneStore.isDarkMode }">
              <span class="icon">{{ sceneStore.isDarkMode ? '🌙' : '☀️' }}</span>
              <span class="label">{{ sceneStore.isDarkMode ? '雨夜蝉鸣' : '阳光午后' }}</span>
            </button>
            <button class="audio-toggle-new" @click="sceneStore.toggleAudio" :class="{ 'active': sceneStore.isPlaying }">
              {{ sceneStore.isPlaying ? '❙❙' : '▶' }}
            </button>
          </div>

          <!-- 第二行：音量调节 -->
          <div class="control-row volume-row">
            <span class="vol-icon">Vol</span>
            <input type="range" min="0" max="100" v-model="sceneStore.volume" class="vol-slider-new" />
          </div>

          <div class="section-divider"></div>

          <!-- 第三行：番茄钟简易显示 -->
          <div class="pomo-mini-container">
            <div class="pomo-top">
              <span class="pomo-label">番茄专注</span>
              <div class="pomo-dots">
                <span v-for="n in 4" :key="n" class="dot" :class="{ active: sceneStore.pomodoroRounds >= n }"></span>
              </div>
            </div>
            
            <div class="pomo-controls-new">
              <div class="time-display">{{ sceneStore.pomodoroTimeStr }}</div>
              <div class="pomo-actions">
                <button class="pomo-play-btn" @click="sceneStore.execPomodoro()">
                  {{ sceneStore.pomodoroStatus === 'idle' ? '开始' : '停止' }}
                </button>
              </div>
            </div>

            <div class="pomo-presets-new" v-if="sceneStore.pomodoroStatus === 'idle'">
              <button v-for="(p, i) in sceneStore.pomodoroPresets" :key="i" 
                      @click="sceneStore.switchPreset(i)"
                      :class="{ active: sceneStore.pomodoroPresetIdx === i }">
                {{ p.work }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </aside>

    <Teleport to="body">
      <div class="modal-overlay" v-if="showModal">
        <div class="modal-card">
          <h3>确认删除</h3>
          <p>删除后将无法找回这篇小记。</p>
          <div class="modal-actions">
            <button class="btn-cancel" @click="showModal = false">取消</button>
            <button class="btn-confirm" @click="confirmDelete">删除</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useEditorStore } from '../stores/editor'
import { useSceneStore } from '../stores/scene'

defineProps({ collapsed: Boolean })
defineEmits(['toggle'])
const editorStore = useEditorStore()
const sceneStore = useSceneStore()
const showModal = ref(false)
const noteToDelete = ref(null)

const openDeleteModal = (id) => { noteToDelete.value = id; showModal.value = true; }
const confirmDelete = () => { if (noteToDelete.value) editorStore.deleteNote(noteToDelete.value); showModal.value = false; }
</script>

<style scoped>
.sidebar-wrapper { height: 100vh; width: 280px; transition: width 0.35s ease; position: relative; z-index: 500; }
.sidebar-wrapper.collapsed { width: 0; }
.sidebar { width: 280px; height: 100%; display: flex; flex-direction: column; background: rgba(255, 255, 255, 0.7); backdrop-filter: blur(20px); border-right: 1px solid rgba(255,255,255,0.4); position: absolute; left: 0; transition: transform 0.35s ease; }
.sidebar-wrapper.collapsed .sidebar { transform: translateX(-280px); }

.side-toggle-btn {
  position: absolute; right: -15px; top: 20px; width: 30px; height: 30px; 
  border-radius: 50%; background: #fff; border: 1px solid rgba(0,0,0,0.1);
  display: flex; align-items: center; justify-content: center; z-index: 1000;
  cursor: pointer; box-shadow: 0 2px 8px rgba(0,0,0,0.1); color: #888;
}
.side-toggle-btn:hover { color: #faad14; background: #fffbe6; }

.sidebar-header { padding: 24px 16px 12px; display: flex; justify-content: space-between; align-items: center; }
.sidebar-title { font-size: 20px; font-weight: 600; color: #2c3e50; }
.new-note-btn { background: #faad14; border: none; border-radius: 8px; width: 32px; height: 32px; color: #fff; font-size: 20px; cursor: pointer; }

.sidebar-search { margin: 0 16px 12px; padding: 8px 12px; background: rgba(0,0,0,0.04); border-radius: 8px; }
.sidebar-search input { border: none; background: transparent; width: 100%; outline: none; font-size: 13px; }

.nav-list { flex: 1; overflow-y: auto; padding: 0 8px; }
.nav-item { padding: 12px 14px; margin-bottom: 4px; border-radius: 10px; cursor: pointer; transition: 0.2s; }
.nav-item:hover { background: rgba(255, 255, 255, 0.5); }
.nav-item.active { background: #fff; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }

.note-top { display: flex; justify-content: space-between; align-items: center; }
.nav-text { font-size: 14px; font-weight: 500; color: #2c3e50; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 180px; }
.delete-btn { font-size: 12px; opacity: 0; transition: 0.2s; }
.nav-item:hover .delete-btn { opacity: 0.5; }

.sidebar-footer { padding: 16px; border-top: 1px solid rgba(0,0,0,0.05); }

/* ── 侧边栏底部控制区重构 ── */
.sidebar-controls {
  padding: 16px;
  background: rgba(0, 0, 0, 0.03);
  border-radius: 16px;
  margin-top: auto;
}

.control-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.main-actions {
  justify-content: space-between;
}

/* 主题按钮 */
.theme-btn-new {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border: 1px solid rgba(0,0,0,0.06);
  border-radius: 10px;
  background: white;
  cursor: pointer;
  transition: all 0.2s ease;
}
.theme-btn-new .icon { font-size: 16px; }
.theme-btn-new .label { font-size: 13px; font-weight: 500; color: #444; }
.theme-btn-new:hover { background: #fffbe6; border-color: #faad14; }

/* 音乐开关 */
.audio-toggle-new {
  width: 50px;
  height: 38px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  border: none;
  background: #f0f0f0;
  font-size: 14px;
  color: #666;
  cursor: pointer;
  transition: all 0.2s;
}
.audio-toggle-new.active {
  background: #faad14;
  color: white;
}

/* 音量条 */
.volume-row {
  gap: 12px;
  padding: 0 4px;
}
.vol-icon { font-size: 10px; color: #999; font-weight: bold; text-transform: uppercase; }
.vol-slider-new {
  flex: 1;
  height: 4px;
  accent-color: #faad14;
  cursor: pointer;
}

.section-divider {
  height: 1px;
  background: rgba(0,0,0,0.05);
  margin: 12px 0;
}

/* 番茄钟部分 */
.pomo-mini-container {
  display: flex;
  flex-direction: column;
}
.pomo-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
.pomo-label { font-size: 12px; color: #888; font-weight: 600; }
.pomo-dots { display: flex; gap: 4px; }
.pomo-dots .dot { width: 6px; height: 6px; border-radius: 50%; background: rgba(0,0,0,0.05); }
.pomo-dots .dot.active { background: #faad14; box-shadow: 0 0 5px rgba(250,173,20,0.5); }

.pomo-controls-new {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.time-display {
  font-size: 24px;
  font-family: 'Inter', system-ui, sans-serif;
  font-weight: 300;
  color: #333;
}
.pomo-play-btn {
  padding: 6px 16px;
  border-radius: 20px;
  border: none;
  background: #faad14;
  color: white;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.pomo-presets-new {
  display: flex;
  gap: 6px;
  margin-top: 12px;
}
.pomo-presets-new button {
  flex: 1;
  padding: 4px 0;
  border: 1px solid rgba(0,0,0,0.05);
  background: white;
  border-radius: 6px;
  font-size: 11px;
  color: #999;
  cursor: pointer;
}
.pomo-presets-new button.active {
  background: #faad14;
  border-color: #faad14;
  color: white;
}

/* 暗色模式适配 */
:global(html.dark-mode) .sidebar-controls { background: rgba(255, 255, 255, 0.05); }
:global(html.dark-mode) .theme-btn-new { background: #333; border-color: rgba(255,255,255,0.1); }
:global(html.dark-mode) .theme-btn-new .label { color: #ccc; }
:global(html.dark-mode) .time-display { color: #eee; }
:global(html.dark-mode) .pomo-presets-new button { background: #444; border-color: transparent; color: #888; }
:global(html.dark-mode) .audio-toggle-new { background: #444; color: #aaa; }

:global(html.dark-mode) .sidebar { background: rgba(15, 15, 20, 0.85); border-right-color: rgba(255, 255, 255, 0.05); }
:global(html.dark-mode) .sidebar-title, :global(html.dark-mode) .nav-text { color: #ccc; }
:global(html.dark-mode) .nav-item.active { background: rgba(255, 255, 255, 0.08); }
:global(html.dark-mode) .audio-panel { background: rgba(0, 0, 0, 0.3); border-color: rgba(255,255,255,0.1); }
:global(html.dark-mode) .audio-title { color: #888; }
:global(html.dark-mode) .vol-icon { color: #888; }

/* 暗色模式的弹窗 */
:global(html.dark-mode) .modal-card { background: #2a2a35; color: #eee; border: 1px solid rgba(255,255,255,0.05); }
/* ★ 暗色模式下的暖黄色适配 ★ */
:global(html.dark-mode) .btn-confirm { background: #d48806; color: #eee; }
:global(html.dark-mode) .btn-confirm:hover { background: #e6a23c; }
:global(html.dark-mode) .btn-cancel { background: rgba(255,255,255,0.1); color: #ccc; }
:global(html.dark-mode) .btn-cancel:hover { background: rgba(255,255,255,0.2); }

/* 弹窗样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.modal-card {
  background: white;
  padding: 24px;
  border-radius: 20px;
  width: 320px;
  box-shadow: 0 20px 40px rgba(0,0,0,0.2);
  text-align: center;
}

.modal-card h3 {
  margin: 0 0 12px;
  font-size: 18px;
  color: #2c3e50;
}

.modal-card p {
  font-size: 14px;
  color: #666;
  margin-bottom: 24px;
}

.modal-actions {
  display: flex;
  gap: 12px;
}

.modal-actions button {
  flex: 1;
  padding: 10px;
  border-radius: 12px;
  border: none;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s;
}

.btn-cancel {
  background: #f5f5f5;
  color: #666;
}

.btn-cancel:hover {
  background: #eeeeee;
}

.btn-confirm {
  background: #ff4d4f;
  color: white;
}

.btn-confirm:hover {
  background: #ff7875;
}
</style>
