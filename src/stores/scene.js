import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'

// 导入资源
import bgSunny from '../assets/阳光午后.jpg'
import bgRainy from '../assets/雨夜蝉鸣.jpg'
import audioCoffee from '../assets/Coffee_In_The_Dark.mp3'
import audioPaper from '../assets/Paper_and_Sunlight.mp3'
import audioPatterns from '../assets/Patterns_on_the_Window.mp3'
import audioSlow from '../assets/Slow_Turning_Page.mp3'

// 场景配置表
const SCENES = [
  { id: 'sunny', name: '阳光午后', icon: '☀️', bg: bgSunny, audio: audioPaper },
  { id: 'rainy', name: '雨夜蝉鸣', icon: '🌧️', bg: bgRainy, audio: audioCoffee },
  { id: 'forest', name: '森林清晨', icon: '🌿', bg: bgSunny, audio: audioPatterns },
  { id: 'candle', name: '烛光书房', icon: '🕯️', bg: bgRainy, audio: audioSlow },
]

// 番茄钟预设（分钟）
const POMODORO_PRESETS = [
  { label: '25 / 5', work: 25, rest: 5 },
  { label: '45 / 10', work: 45, rest: 10 },
  { label: '60 / 15', work: 60, rest: 15 },
]

export const useSceneStore = defineStore('scene', () => {

  // ── 场景 ──────────────────────────────────────────────
  const scenes = ref(SCENES)
  const currentScene = ref(localStorage.getItem('iw_scene') || 'sunny')
  const isDarkMode = ref(localStorage.getItem('iw_dark') === 'true')

  // 当前场景数据
  const currentSceneData = computed(() => SCENES.find(s => s.id === currentScene.value) || SCENES[0])

  // 切换背景图
  const applyTheme = () => {
    const html = document.documentElement
    document.body.style.backgroundImage = `url('${currentSceneData.value.bg}')`
    document.body.style.backgroundSize = 'cover'
    document.body.style.backgroundPosition = 'center'
    document.body.style.backgroundRepeat = 'no-repeat'

    if (isDarkMode.value) html.classList.add('dark-mode')
    else html.classList.remove('dark-mode')
  }

  const toggleTheme = () => {
    isDarkMode.value = !isDarkMode.value
    // 同步切换背景场景
    currentScene.value = isDarkMode.value ? 'rainy' : 'sunny'
    localStorage.setItem('iw_dark', isDarkMode.value)
    applyTheme()
  }

  watch(currentScene, () => {
    localStorage.setItem('iw_scene', currentScene.value)
    applyTheme()
    // 切换场景时同步换音乐
    if (isPlaying.value) {
      stopAudio()
      playAudio()
    }
  })

  // ── 音频 ──────────────────────────────────────────────
  const isPlaying = ref(false)
  const volume = ref(Number(localStorage.getItem('iw_vol')) || 50)
  let audioEl = null

  const getAudioSrc = () => currentSceneData.value.audio

  const playAudio = () => {
    if (!audioEl) {
      audioEl = new Audio(getAudioSrc())
      audioEl.loop = true
    } else {
      audioEl.src = getAudioSrc()
    }
    audioEl.volume = volume.value / 100
    // 监听加载完成后再播放
    audioEl.oncanplay = () => {
      if (isPlaying.value) {
        audioEl.play().catch((err) => {
          console.warn('Audio play auto-interrupted:', err)
        })
      }
    }
    // 尝试直接播放
    audioEl.play().catch((err) => {
      console.warn('User interaction required for audio playback')
    })
    isPlaying.value = true
  }

  const stopAudio = () => {
    if (audioEl) { audioEl.pause(); audioEl.currentTime = 0 }
    isPlaying.value = false
  }

  const toggleAudio = () => {
    isPlaying.value ? stopAudio() : playAudio()
  }

  watch(volume, (v) => {
    if (audioEl) audioEl.volume = v / 100
    localStorage.setItem('iw_vol', v)
  })

  // ── 番茄钟 ────────────────────────────────────────────
  // 状态：idle | work | rest
  const pomodoroStatus = ref('idle')       // 当前阶段
  const pomodoroPresetIdx = ref(0)           // 预设索引 0/1/2
  const pomodoroRemain = ref(25 * 60)      // 剩余秒数
  const pomodoroTotal = ref(25 * 60)      // 当前阶段总秒
  const pomodoroRounds = ref(0)            // 已完成番茄数

  let pomodoroTimer = null

  // 格式化显示 mm:ss
  const pomodoroTimeStr = computed(() => {
    const m = Math.floor(pomodoroRemain.value / 60).toString().padStart(2, '0')
    const s = (pomodoroRemain.value % 60).toString().padStart(2, '0')
    return `${m}:${s}`
  })

  // 当前预设
  const currentPreset = computed(() => POMODORO_PRESETS[pomodoroPresetIdx.value])

  // 进度百分比（0-100），给进度条用
  const pomodoroProgress = computed(() => {
    if (pomodoroTotal.value === 0) return 0
    return Math.round(((pomodoroTotal.value - pomodoroRemain.value) / pomodoroTotal.value) * 100)
  })

  // 切换预设（idle 状态才允许切换）
  const switchPreset = (idx) => {
    if (pomodoroStatus.value !== 'idle') return
    pomodoroPresetIdx.value = idx
    pomodoroRemain.value = currentPreset.value.work * 60
    pomodoroTotal.value = currentPreset.value.work * 60
  }

  // 内部：进入某阶段
  const enterPhase = (phase) => {
    if (pomodoroTimer) clearInterval(pomodoroTimer)
    pomodoroStatus.value = phase
    const secs = phase === 'work'
      ? currentPreset.value.work * 60
      : currentPreset.value.rest * 60
    pomodoroRemain.value = secs
    pomodoroTotal.value = secs

    pomodoroTimer = setInterval(() => {
      pomodoroRemain.value--
      if (pomodoroRemain.value <= 0) {
        clearInterval(pomodoroTimer)
        if (phase === 'work') {
          pomodoroRounds.value++
          // 工作结束 → 通知用户 → 自动进入休息
          notify('🍅 专注结束！休息一下吧', currentPreset.value.rest + ' 分钟休息开始')
          enterPhase('rest')
        } else {
          // 休息结束 → 回到 idle，等待用户手动开始下一轮
          notify('☕ 休息结束！准备好了吗？', '点击 ▶ 开始下一轮专注')
          pomodoroStatus.value = 'idle'
          pomodoroRemain.value = currentPreset.value.work * 60
          pomodoroTotal.value = currentPreset.value.work * 60
        }
      }
    }, 1000)
  }

  // 对外：点击播放/暂停/重置
  const execPomodoro = () => {
    if (pomodoroStatus.value === 'idle') {
      // 未开始 → 开始工作阶段
      enterPhase('work')
    } else {
      // 运行中 → 停止并重置
      if (pomodoroTimer) clearInterval(pomodoroTimer)
      pomodoroStatus.value = 'idle'
      pomodoroRemain.value = currentPreset.value.work * 60
      pomodoroTotal.value = currentPreset.value.work * 60
    }
  }

  // 系统通知（需用户授权，降级为 console）
  const notify = (title, body) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, { body, icon: '/vite.svg' })
    } else if ('Notification' in window && Notification.permission !== 'denied') {
      Notification.requestPermission().then(p => {
        if (p === 'granted') new Notification(title, { body })
      })
    }
  }

  // 暴露常量供组件使用
  const pomodoroPresets = POMODORO_PRESETS

  return {
    // 场景
    scenes, currentScene, currentSceneData, isDarkMode,
    applyTheme, toggleTheme,
    // 音频
    isPlaying, volume, toggleAudio,
    // 番茄钟
    pomodoroStatus, pomodoroRemain, pomodoroTotal,
    pomodoroProgress, pomodoroTimeStr,
    pomodoroRounds, pomodoroPresetIdx, pomodoroPresets,
    currentPreset, switchPreset, execPomodoro,
  }
})
