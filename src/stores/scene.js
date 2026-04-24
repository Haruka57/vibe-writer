import { defineStore } from "pinia"
import { ref, watch } from "vue"
// “˝»Îƒ„µƒ“Ù∆µŒƒº˛
import afternoonAudio from "../assets/Paper_and_Sunlight.mp3"

export const useSceneStore = defineStore("scene", () => {
  const currentScene = ref("afternoon")
  const volume = ref(50)

  const scenes = [
    { id: "rain", name: "”ÍÃÏ∞◊‘Î“Ù", icon: "???", src: null },
    { id: "summer", name: "œƒ“π≤ı√˘", icon: "??", src: null },
    { id: "afternoon", name: "ŒÁ∫Û—Ùπ‚", icon: "??", src: afternoonAudio } 
  ]

  // “Ù¿÷≤•∑≈∆˜¬ﬂº≠
  const isPlaying = ref(false)
  const player = new Audio()
  player.loop = true

  watch(volume, (val) => { player.volume = val / 100 })

  const toggleAudio = () => {
    if (isPlaying.value) {
      player.pause()
      isPlaying.value = false
    } else {
      const scene = scenes.find(s => s.id === currentScene.value)
      if (scene && scene.src) {
        if (!player.src.includes(scene.src)) player.src = scene.src
        player.volume = volume.value / 100
        player.play().then(() => isPlaying.value = true).catch(e => console.warn(e))
      }
    }
  }

  // ∑¨«—÷”’ºŒª
  const pomodoroTimeStr = ref("25:00")

  return { currentScene, volume, scenes, isPlaying, toggleAudio, pomodoroTimeStr }
})
