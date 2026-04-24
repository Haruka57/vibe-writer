<template>
  <aside class="sidebar glass-effect" :class="{ 'collapsed': collapsed }">
    <div class="sidebar-header">
      <div class="sidebar-title-area">
        <div class="sidebar-title" v-if="!collapsed">小记</div>
      </div>
      <button class="new-note-btn" @click="editorStore.createNewNote" title="新建" v-if="!collapsed">+</button>
    </div>

    <div class="sidebar-search" v-if="!collapsed">
      <span class="search-icon">🔍</span>
      <input type="text" v-model="editorStore.searchQuery" placeholder="搜索小记...">
    </div>
    
    <div class="nav-list" v-if="!collapsed">
      <div v-for="note in editorStore.filteredNotes" :key="note.id" 
           class="nav-item" :class="{ active: editorStore.currentNoteId === note.id }"
           @click="editorStore.currentNoteId = note.id">
        <div class="note-content-wrapper">
          <div class="note-top">
            <span class="nav-text">{{ note.title || '无内容' }}</span>
            <span class="delete-btn" @click.stop="openDeleteModal(note.id)" title="删除小记">🗑️</span>
          </div>
          <span class="note-time">{{ note.time }}</span>
        </div>
      </div>
    </div>
  </aside>

  <div class="modal-overlay" v-if="showModal">
    <div class="modal-card glass-effect">
      <h3>删除小记</h3>
      <p>确定要删除这篇小记吗？删除后将无法恢复。</p>
      <div class="modal-actions">
        <button class="btn-cancel" @click="showModal = false">取消</button>
        <button class="btn-confirm" @click="confirmDelete">确认删除</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useEditorStore } from '../stores/editor'
defineProps({ collapsed: Boolean })
const editorStore = useEditorStore()

// 自定义弹窗逻辑
const showModal = ref(false)
const noteToDelete = ref(null)

const openDeleteModal = (id) => {
  noteToDelete.value = id
  showModal.value = true
}

const confirmDelete = () => {
  if (noteToDelete.value) {
    editorStore.deleteNote(noteToDelete.value)
  }
  showModal.value = false
}
</script>

<style scoped>
.sidebar { width: 280px; height: 100vh; display: flex; flex-direction: column; border-right: 1px solid rgba(255,255,255,0.4); z-index: 100; transition: all 0.35s; position: relative;}
.sidebar.collapsed { width: 0; opacity: 0; border-right: none; }
.glass-effect { background: rgba(255, 255, 255, 0.5); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); }

.sidebar-header { padding: 24px 16px 12px; display: flex; justify-content: space-between; align-items: center; }
.sidebar-title { font-size: 20px; font-weight: 600; color: #2c3e50; }
.new-note-btn { background: transparent; border: 1px solid rgba(0,0,0,0.1); border-radius: 8px; width: 32px; height: 32px; cursor: pointer; font-size: 22px; transition: 0.2s; display: flex; align-items: center; justify-content: center;}
.new-note-btn:hover { background: rgba(255,255,255,0.5); }

.sidebar-search { margin: 0 16px 10px; padding: 8px 12px; display: flex; align-items: center; gap: 8px; background: rgba(255,255,255,0.5); border-radius: 8px; }
.sidebar-search input { flex: 1; background: transparent; border: none; font-size: 13px; color: #2c3e50; outline: none;}

.nav-list { flex: 1; overflow-y: auto; padding: 0 8px; }
.nav-item { padding: 12px; margin-bottom: 6px; border-radius: 8px; cursor: pointer; color: #2c3e50; transition: 0.2s; border: 1px solid transparent;}
.nav-item:hover { background: rgba(255,255,255,0.5); }
.nav-item.active { background: #fff; box-shadow: 0 2px 10px rgba(0,0,0,0.05); border-color: rgba(250, 173, 20, 0.3); }

.note-content-wrapper { display: flex; flex-direction: column; width: 100%; gap: 4px;}
.note-top { display: flex; justify-content: space-between; align-items: center; }
.nav-text { font-weight: 500; font-size: 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 170px; }
.delete-btn { font-size: 12px; opacity: 0; transition: 0.2s; padding: 4px; border-radius: 4px;}
.nav-item:hover .delete-btn { opacity: 0.6; }
.delete-btn:hover { opacity: 1 !important; background: rgba(255,0,0,0.1); }
.note-time { font-size: 12px; color: #8898aa; }

/* 弹窗样式 */
.modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.2); z-index: 1000; display: flex; justify-content: center; align-items: center; }
.modal-card { width: 320px; border-radius: 16px; padding: 24px; text-align: center; border: 1px solid rgba(255,255,255,0.8); box-shadow: 0 10px 40px rgba(0,0,0,0.1); background: rgba(255, 255, 255, 0.85); }
.modal-card h3 { margin: 0 0 10px; color: #2c3e50; font-size: 18px; }
.modal-card p { margin: 0 0 24px; color: #5c6c7d; font-size: 14px; }
.modal-actions { display: flex; gap: 12px; justify-content: center; }
.modal-actions button { padding: 8px 20px; border-radius: 6px; border: none; cursor: pointer; font-size: 14px; transition: 0.2s; }
.btn-cancel { background: rgba(0,0,0,0.05); color: #5c6c7d; }
.btn-cancel:hover { background: rgba(0,0,0,0.1); }
.btn-confirm { background: #ff4d4f; color: #fff; }
.btn-confirm:hover { background: #ff7875; }
</style>