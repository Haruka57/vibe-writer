<template>
  <div class="stats-panel glass-card">

    <!-- 字数统计 -->
    <div class="section">
      <span class="section-title">字数统计</span>
      <div class="goal-display">
        <div class="count-row">
          <span class="big-count">{{ editorStore.wordCount }}</span>
          <span class="goal-txt">/ {{ dailyGoal }} 字</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" :style="{ width: goalPercent + '%' }"></div>
        </div>
        <div class="goal-meta">
          <span :class="{ done: goalPercent >= 100 }">
            {{ goalPercent >= 100 ? '🎉 今日目标达成！' : `还差 ${ Math.max(0, dailyGoal - editorStore.wordCount) } 字` }}
          </span>
          <button class="goal-edit-btn" @click="editingGoal = !editingGoal" title="修改目标">✏️</button>
        </div>
        <div v-if="editingGoal" class="goal-editor">
          <input
            type="number"
            v-model.number="inputGoal"
            min="100"
            max="50000"
            step="100"
            @keyup.enter="saveGoal"
          />
          <button @click="saveGoal">确定</button>
        </div>
      </div>
    </div>

    <div class="divider"></div>

    <!-- 写作时长 -->
    <div class="section">
      <span class="section-title">今日写作</span>
      <div class="duration-row">
        <span class="duration-icon">⏱️</span>
        <span class="duration-val">{{ durationStr }}</span>
      </div>
    </div>

    <div class="divider"></div>

    <!-- 笔记概览 -->
    <div class="section">
      <span class="section-title">笔记概览</span>
      <div class="notes-meta">
        <div class="meta-item">
          <span class="meta-val">{{ editorStore.notes.length }}</span>
          <span class="meta-label">篇笔记</span>
        </div>
        <div class="meta-sep"></div>
        <div class="meta-item">
          <span class="meta-val">{{ totalWords }}</span>
          <span class="meta-label">总字数</span>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useEditorStore } from '../stores/editor'

const editorStore = useEditorStore()

// ── 每日目标（可编辑）────────────────────────────────
const dailyGoal   = ref(Number(localStorage.getItem('iw_goal')) || 1000)
const inputGoal   = ref(dailyGoal.value)
const editingGoal = ref(false)

const goalPercent = computed(() =>
  Math.min(Math.round((editorStore.wordCount / dailyGoal.value) * 100), 100)
)

const saveGoal = () => {
  if (inputGoal.value >= 100) {
    dailyGoal.value = inputGoal.value
    localStorage.setItem('iw_goal', inputGoal.value)
  }
  editingGoal.value = false
}

// ── 写作时长计时 ──────────────────────────────────────
const sessionSeconds = ref(0)
let timer = null

const durationStr = computed(() => {
  const h = Math.floor(sessionSeconds.value / 3600)
  const m = Math.floor((sessionSeconds.value % 3600) / 60)
  const s = sessionSeconds.value % 60
  if (h > 0) return `${h}h ${m}m`
  if (m > 0) return `${m} 分 ${s} 秒`
  return `${s} 秒`
})

onMounted(() => { timer = setInterval(() => sessionSeconds.value++, 1000) })
onBeforeUnmount(() => clearInterval(timer))

// ── 全部笔记总字数 ───────────────────────────────────
const totalWords = computed(() =>
  editorStore.notes.reduce((sum, n) => {
    const text = (n.content || '').replace(/<[^>]*>/g, '').replace(/\s/g, '')
    return sum + text.length
  }, 0)
)
</script>

<style scoped>
.glass-card {
  background: rgba(255, 255, 255, 0.4);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.5);
  border-radius: 20px;
  padding: 20px;
  color: #444;
  width: 280px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.05);
}

.section-title {
  display: block;
  font-size: 11px;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  color: #888;
  margin-bottom: 15px;
  font-weight: 600;
}

.divider { height: 1px; background: rgba(0,0,0,0.04); margin: 20px 0; }

/* ── 字数目标 ── */
.count-row { display: flex; align-items: baseline; gap: 8px; margin-bottom: 12px; }
.big-count { font-size: 36px; font-weight: 300; color: #333; line-height: 1; }
.goal-txt  { font-size: 13px; color: #999; }

.progress-track {
  height: 6px;
  background: rgba(0,0,0,0.05);
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 10px;
}
.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #faad14, #ffec3d);
  border-radius: 3px;
  transition: width 0.5s ease;
}

.goal-meta { display: flex; align-items: center; justify-content: space-between; }
.goal-meta span { font-size: 12px; color: #888; }
.goal-meta .done { color: #52c41a; font-weight: 500; }

.goal-edit-btn {
  background: white;
  border: none;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  cursor: pointer;
  font-size: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 5px rgba(0,0,0,0.05);
  transition: all 0.2s;
}
.goal-edit-btn:hover { transform: scale(1.1); background: #faad14; color: white; }

.goal-editor {
  margin-top: 10px;
  display: flex;
  gap: 8px;
}
.goal-editor input {
  flex: 1;
  background: white;
  border: 1px solid rgba(0,0,0,0.1);
  border-radius: 8px;
  padding: 6px 12px;
  color: #444;
  font-size: 13px;
  outline: none;
}
.goal-editor button {
  background: #faad14;
  border: none;
  border-radius: 8px;
  padding: 6px 15px;
  color: white;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
}

/* ── 写作时长 ── */
.duration-row { display: flex; align-items: center; gap: 10px; }
.duration-icon { font-size: 16px; opacity: 0.7; }
.duration-val { font-size: 22px; font-weight: 300; color: #333; letter-spacing: 0.5px; }

/* ── 笔记概览 ── */
.notes-meta { display: flex; align-items: center; gap: 0; }
.meta-item { flex: 1; text-align: center; }
.meta-val { display: block; font-size: 24px; font-weight: 300; color: #333; }
.meta-label { display: block; font-size: 11px; color: #999; margin-top: 4px; font-weight: 500; }
.meta-sep { width: 1px; height: 35px; background: rgba(0,0,0,0.05); }
</style>
