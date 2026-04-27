<template>
  <div class="control-panel glass-card">

    <!-- ① 环境氛围 -->
    <div class="section">
      <span class="section-title">环境氛围</span>

      <!-- 场景下拉 -->
      <div class="dropdown-wrapper">
        <button class="dropdown-btn" @mousedown.prevent="activeAudioMenu = !activeAudioMenu">
          <span class="btn-text">背景场景</span>
          <span class="current-tag">
            {{ sceneStore.currentSceneData?.name }} {{ sceneStore.currentSceneData?.icon }}
          </span>
          <span class="arrow">▾</span>
        </button>
        <div class="dropdown-menu" v-if="activeAudioMenu" @mousedown.prevent>
          <div
            v-for="scene in sceneStore.scenes"
            :key="scene.id"
            class="menu-item"
            :class="{ active: sceneStore.currentScene === scene.id }"
            @click="sceneStore.currentScene = scene.id; activeAudioMenu = false"
          >
            <span>{{ scene.name }}</span>
            <span class="scene-icon">{{ scene.icon }}</span>
          </div>
        </div>
      </div>

      <!-- 音频控制 -->
      <div class="audio-row">
        <button class="icon-btn" @click="sceneStore.toggleAudio" title="播放/暂停">
          {{ sceneStore.isPlaying ? '⏸️' : '▶️' }}
        </button>
        <span class="vol-icon">🔊</span>
        <div class="slider-track">
          <input type="range" min="0" max="100" v-model="sceneStore.volume" />
          <div class="slider-fill" :style="{ width: sceneStore.volume + '%' }"></div>
        </div>
        <span class="vol-val">{{ sceneStore.volume }}</span>
      </div>
    </div>

    <div class="divider"></div>

    <!-- ② 番茄钟 -->
    <div class="section pomodoro-section">
      <span class="section-title">专注番茄钟</span>

      <!-- 预设切换 -->
      <div class="preset-tabs">
        <button
          v-for="(p, i) in sceneStore.pomodoroPresets"
          :key="i"
          class="preset-tab"
          :class="{ active: sceneStore.pomodoroPresetIdx === i, disabled: sceneStore.pomodoroStatus !== 'idle' }"
          @click="sceneStore.switchPreset(i)"
        >
          {{ p.label }}
        </button>
      </div>

      <!-- 状态标签 -->
      <div class="phase-badge" :class="sceneStore.pomodoroStatus">
        <span v-if="sceneStore.pomodoroStatus === 'idle'">准备好了吗？</span>
        <span v-else-if="sceneStore.pomodoroStatus === 'work'">🍅 专注中</span>
        <span v-else>☕ 休息中</span>
      </div>

      <!-- 时间显示 -->
      <div class="pomodoro-display">
        <span class="time-str" :class="sceneStore.pomodoroStatus">
          {{ sceneStore.pomodoroTimeStr }}
        </span>
        <button
          class="pomo-ctrl-btn"
          :class="sceneStore.pomodoroStatus !== 'idle' ? 'btn-stop' : 'btn-start'"
          @click="sceneStore.execPomodoro()"
        >
          {{ sceneStore.pomodoroStatus !== 'idle' ? '⏹' : '▶' }}
        </button>
      </div>

      <!-- 进度条 -->
      <div class="pomo-progress-track">
        <div
          class="pomo-progress-fill"
          :class="sceneStore.pomodoroStatus"
          :style="{ width: sceneStore.pomodoroProgress + '%' }"
        ></div>
      </div>

      <!-- 已完成轮数 -->
      <div class="rounds-row">
        <span class="rounds-label">今日完成</span>
        <div class="rounds-dots">
          <span
            v-for="n in Math.min(sceneStore.pomodoroRounds, 8)"
            :key="n"
            class="round-dot filled"
          ></span>
          <span
            v-for="n in Math.max(0, 4 - sceneStore.pomodoroRounds)"
            :key="'e'+n"
            class="round-dot"
          ></span>
        </div>
        <span class="rounds-count">{{ sceneStore.pomodoroRounds }} 🍅</span>
      </div>

      <!-- 当前预设信息 -->
      <div class="preset-info">
        专注 {{ sceneStore.currentPreset.work }} 分钟 · 休息 {{ sceneStore.currentPreset.rest }} 分钟
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useSceneStore } from '../stores/scene'

const sceneStore = useSceneStore()
const activeAudioMenu = ref(false)

onMounted(() => {
  document.addEventListener('mousedown', (e) => {
    if (!e.target.closest('.dropdown-wrapper')) activeAudioMenu.value = false
  })
})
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

/* ── 场景下拉 ── */
.dropdown-wrapper { position: relative; }
.dropdown-btn {
  width: 100%;
  background: rgba(255, 255, 255, 0.5);
  border: 1px solid rgba(255, 255, 255, 0.8);
  border-radius: 12px;
  padding: 10px 14px;
  color: #444;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.3s ease;
}
.dropdown-btn:hover { background: rgba(255, 255, 255, 0.8); }
.btn-text { flex: 1; text-align: left; font-weight: 500; }
.current-tag { font-size: 13px; font-weight: 600; color: #faad14; }
.arrow { font-size: 11px; color: #999; }

.dropdown-menu {
  position: absolute;
  bottom: calc(100% + 8px);
  left: 0;
  width: 100%;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.5);
  border-radius: 15px;
  overflow: hidden;
  z-index: 200;
  box-shadow: 0 10px 25px rgba(0,0,0,0.1);
}
.menu-item {
  padding: 12px 16px;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  transition: all 0.2s;
  color: #555;
}
.menu-item:hover { background: rgba(250, 173, 20, 0.1); color: #faad14; }
.menu-item.active { color: #faad14; font-weight: 600; background: rgba(250, 173, 20, 0.05); }

/* ── 音频控制 ── */
.audio-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 15px;
}
.icon-btn {
  background: white;
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  font-size: 14px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  transition: transform 0.2s;
}
.icon-btn:hover { transform: scale(1.1); }
.vol-icon { font-size: 14px; color: #888; }
.vol-val { font-size: 12px; color: #999; min-width: 25px; text-align: right; }

.slider-track {
  flex: 1;
  height: 6px;
  background: rgba(0,0,0,0.05);
  border-radius: 3px;
  position: relative;
}
.slider-track input {
  position: absolute;
  inset: 0;
  width: 100%;
  opacity: 0;
  cursor: pointer;
  z-index: 2;
  margin: 0;
}
.slider-fill {
  position: absolute;
  height: 100%;
  background: #faad14;
  border-radius: 3px;
  pointer-events: none;
}

.divider { height: 1px; background: rgba(0,0,0,0.04); margin: 20px 0; }

/* ── 番茄钟 ── */
.preset-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 15px;
}
.preset-tab {
  flex: 1;
  padding: 6px 0;
  background: rgba(255, 255, 255, 0.5);
  border: 1px solid rgba(255, 255, 255, 0.8);
  border-radius: 8px;
  color: #888;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s;
}
.preset-tab:hover:not(.disabled) { background: white; color: #faad14; border-color: #faad14; }
.preset-tab.active { background: #faad14; border-color: #faad14; color: white; box-shadow: 0 4px 10px rgba(250, 173, 20, 0.2); }
.preset-tab.disabled { opacity: 0.5; cursor: not-allowed; }

.phase-badge {
  text-align: center;
  font-size: 12px;
  margin-bottom: 12px;
  padding: 4px 0;
  border-radius: 6px;
  font-weight: 500;
}
.phase-badge.work { color: #f5222d; background: rgba(245, 34, 45, 0.08); }
.phase-badge.rest { color: #52c41a; background: rgba(82, 196, 26, 0.08); }

.pomodoro-display {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}
.time-str {
  font-size: 42px;
  font-family: 'Inter', system-ui, sans-serif;
  font-weight: 300;
  color: #333;
  line-height: 1;
}
.time-str.work { color: #f5222d; }
.time-str.rest { color: #52c41a; }

.pomo-ctrl-btn {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  border: none;
  font-size: 18px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0,0,0,0.08);
}
.btn-start { background: #faad14; color: white; }
.btn-start:hover { transform: scale(1.1); box-shadow: 0 6px 16px rgba(250, 173, 20, 0.3); }
.btn-stop  { background: #f5222d; color: white; }
.btn-stop:hover  { transform: scale(1.1); box-shadow: 0 6px 16px rgba(245, 34, 45, 0.3); }

.pomo-progress-track {
  height: 6px;
  background: rgba(0,0,0,0.05);
  border-radius: 3px;
  margin-bottom: 18px;
}
.pomo-progress-fill { height: 100%; border-radius: 3px; transition: width 1s linear; }
.pomo-progress-fill.work { background: #f5222d; }
.pomo-progress-fill.rest { background: #52c41a; }
.pomo-progress-fill:not(.work):not(.rest) { background: #faad14; }

.rounds-row { display: flex; align-items: center; gap: 10px; margin-bottom: 15px; }
.rounds-label { font-size: 12px; color: #888; }
.rounds-dots { display: flex; gap: 6px; flex: 1; }
.round-dot { width: 8px; height: 8px; border-radius: 50%; background: rgba(0,0,0,0.05); }
.round-dot.filled { background: #faad14; }
.rounds-count { font-size: 12px; color: #666; font-weight: 500; }

.preset-info { font-size: 12px; color: #999; text-align: center; }
</style>
