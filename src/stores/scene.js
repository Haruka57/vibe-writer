import { defineStore } from "pinia"
import { ref, watch } from "vue"

import bgLight from '../assets/阳光午后.jpg'
import bgDark from '../assets/雨夜蝉鸣.jpg'
import lightTrack1 from '../assets/Paper_and_Sunlight.mp3'
import lightTrack2 from '../assets/Slow_Turning_Page.mp3'
import darkTrack1 from '../assets/Coffee_In_The_Dark.mp3'
import darkTrack2 from '../assets/Patterns_on_the_Window.mp3'

export const useSceneStore = defineStore("scene", () => {
  const isDarkMode = ref(false)
  const lightPlaylist = [lightTrack1, lightTrack2]
  const darkPlaylist = [darkTrack1, darkTrack2]
  const currentTrackIndex = ref(0)
  const isPlaying = ref(false)
  const volume = ref(50)
  const player = new Audio()
  player.src = lightPlaylist[0]

  player.addEventListener('ended', () => {
    const currentPlaylist = isDarkMode.value ? darkPlaylist : lightPlaylist
    currentTrackIndex.value = (currentTrackIndex.value + 1) % currentPlaylist.length
    player.src = currentPlaylist[currentTrackIndex.value]
    player.play()
  })

  watch(volume, (val) => { player.volume = val / 100 })

  const applyTheme = () => {
    const html = document.documentElement
    if (isDarkMode.value) {
      html.classList.add('dark-mode')
      // ★ 修复：只替换壁纸，没有任何多余的变黑遮罩 ★
      document.body.style.backgroundImage = "url('" + bgDark + "')"
    } else {
      html.classList.remove('dark-mode')
      document.body.style.backgroundImage = "url('" + bgLight + "')"
    }
    document.body.style.backgroundSize = 'cover'
    document.body.style.backgroundPosition = 'center'
    document.body.style.backgroundRepeat = 'no-repeat'
  }

  const toggleTheme = () => {
    isDarkMode.value = !isDarkMode.value
    applyTheme()
    currentTrackIndex.value = 0
    const newPlaylist = isDarkMode.value ? darkPlaylist : lightPlaylist
    player.src = newPlaylist[0]
    if (isPlaying.value) player.play()
  }

  const toggleAudio = () => {
    if (isPlaying.value) { player.pause(); isPlaying.value = false; } 
    else { player.volume = volume.value / 100; player.play().then(() => isPlaying.value = true).catch(e => console.error("Audio error:", e)); }
  }

  return { isDarkMode, toggleTheme, applyTheme, isPlaying, volume, toggleAudio }
})
