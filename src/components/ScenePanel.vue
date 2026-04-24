<template>
  <div class="control-panel glass-card">
    <div class="section environment-control">
      <div class="section-header">
        <span class="section-title">环境氛围</span> </div>
      
      <div class="audio-dropdown-wrapper dropdown-wrapper">
        <button class="dropdown-btn audio-btn" @mousedown.prevent="activeAudioMenu = !activeAudioMenu">
          <span class="btn-text">背景音效</span> <span class="current-scene">
            {{ currentSceneData?.name }} {{ currentSceneData?.icon }}
          </span>
          <span class="dropdown-arrow">▾</span>
        </button>
        <div class="dropdown-menu menu-list" v-if="activeAudioMenu" @mousedown.prevent>
          <div 
            v-for="scene in sceneStore.scenes" 
            :key="scene.id"
            class="menu-item"
            :class="{ active: sceneStore.currentScene === scene.id }"
            @click="sceneStore.currentScene = scene.id; activeAudioMenu = false"
          >
            {{ scene.name }} <span class="scene-icon">{{ scene.icon }}</span>
          </div>
        </div>
      </div>
      
      <div class="volume-control" style="margin-top: 10px;">
        <button 
          class="play-audio-btn" 
          @click="sceneStore.toggleAudio"
          style="background: transparent; border: none; cursor: pointer; font-size: 16px;"
        >
          {{ sceneStore.isPlaying ? '⏸️' : '▶️' }}
        </button>
        <span>🔊</span>
        <div class="volume-slider">
          <input type="range" min="0" max="100" v-model="sceneStore.volume" />
          <div class="slider-bgprogress" :style="{ width: sceneStore.volume + '%' }"></div>
        </div>
      </div>
    </div>

    <div class="divider"></div>

    <div class="section pomodoro-panel">
      <div class="section-header">
        <span class="section-title">专注番茄钟</span> </div>
      <div class="pomodoro-display">
        <span class="time-str">{{ sceneStore.pomodoroTimeStr }}</span>
        <button class="pomodoro-btn" @mousedown.prevent="execPomodoro()">
          ▶️
        </button>
      </div>
      <div class="pomodoro-slider">
        <span class="slider-label">休息</span> <div class="slider-bar progress-bar">
          <div class="slider-progress progress-inner" style="width: 10%;"></div>
          <div class="slider-thumb" style="left: 10%;"></div>
        </div>
        <span class="slider-value">10分钟</span> </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useSceneStore } from '../stores/scene'

const sceneStore = useSceneStore()
const activeAudioMenu = ref(null)

// 计算当前选中的场景数据，用于在按钮上显示
const currentSceneData = computed(() => {
  return sceneStore.scenes.find(s => s.id === sceneStore.currentScene)
})

const execPomodoro = () => { /* 调用 Store 逻辑 */ }

onMounted(() => {
  document.addEventListener('mousedown', (e) => {
    if (!e.target.closest('.dropdown-wrapper')) {
      activeAudioMenu.value = false
    }
  })
})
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
  font-size: 11px;
  text-transform: uppercase;
  color: #888;
  margin-bottom: 12px;
  display: block;
}

.dropdown-wrapper { position: relative; }
.dropdown-btn {
  width: 100%;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 10px;
  color: #ccc;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
}

.current-scene { font-size: 12px; color: #1890ff; }
.dropdown-menu {
  position: absolute;
  bottom: 100%;
  left: 0;
  width: 100%;
  background: #2a2a2a;
  border: 1px solid #444;
  border-radius: 8px;
  margin-bottom: 5px;
  z-index: 100;
}

.menu-item {
  padding: 10px;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
}
.menu-item:hover { background: rgba(255,255,255,0.1); }
.menu-item.active { color: #1890ff; }

.volume-control {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 15px;
}
.volume-slider {
  flex: 1;
  position: relative;
  height: 4px;
}
.volume-slider input {
  width: 100%;
  opacity: 0;
  cursor: pointer;
  position: absolute;
  z-index: 2;
}
.slider-bgprogress {
  position: absolute;
  height: 100%;
  background: #1890ff;
  border-radius: 2px;
  z-index: 1;
}

.divider { height: 1px; background: rgba(255,255,255,0.1); margin: 15px 0; }

.pomodoro-display {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 24px;
  font-family: monospace;
}
.pomodoro-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  font-size: 20px;
}

.pomodoro-slider {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 10px;
  font-size: 12px;
}
.progress-bar {
  flex: 1;
  height: 4px;
  background: rgba(255,255,255,0.1);
  position: relative;
}
.progress-inner {
  height: 100%;
  background: #1890ff;
}
.slider-thumb {
  width: 10px;
  height: 10px;
  background: #fff;
  border-radius: 50%;
  position: absolute;
  top: -3px;
  transform: translateX(-50%);
}
</style>
