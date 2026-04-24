import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'

export const useEditorStore = defineStore('editor', () => {
  const notes = ref(JSON.parse(localStorage.getItem('iw_notes')) || [
    { id: 1, title: '午后阳光灵感', time: '15:43', content: '<h1>午后写作</h1><p>阳光透过窗棂，洒在键盘上...</p>' }
  ])

  const currentNoteId = ref(Number(localStorage.getItem('iw_current_id')) || notes.value[0]?.id)
  const saveStatus = ref('已保存')

  const currentNote = computed(() => notes.value.find(n => n.id === currentNoteId.value) || notes.value[0])
  const wordCount = computed(() => {
    const text = currentNote.value?.content.replace(/<[^>]*>/g, '').replace(/\s/g, '') || ''
    return text.length
  })

  const createNewNote = () => {
    if (notes.value.length > 0) {
      const firstNote = notes.value[0]
      if (firstNote.title === '新建小记' && (!firstNote.content || firstNote.content === '<p><br></p>')) {
        currentNoteId.value = firstNote.id
        return
      }
    }
    const newId = Date.now()
    notes.value.unshift({ id: newId, title: '新建小记', time: '刚刚', content: '<p><br></p>' })
    currentNoteId.value = newId
  }

  const deleteNote = (id) => {
    const index = notes.value.findIndex(n => n.id === id)
    if (index > -1) {
      notes.value.splice(index, 1)
      if (notes.value.length === 0) createNewNote()
      else if (currentNoteId.value === id) currentNoteId.value = notes.value[0].id
    }
  }

  const searchQuery = ref('')
  const filteredNotes = computed(() => {
    const query = searchQuery.value.toLowerCase().trim()
    if (!query) return notes.value
    return notes.value.filter(note => 
      (note.title && note.title.toLowerCase().includes(query)) || 
      (note.content && note.content.toLowerCase().includes(query))
    )
  })

  // 内部执行保存
  const saveNow = () => {
    localStorage.setItem('iw_notes', JSON.stringify(notes.value))
    localStorage.setItem('iw_current_id', currentNoteId.value.toString())
    saveStatus.value = '已保存'
  }

  let timeout = null
  watch([notes, currentNoteId], () => {
    saveStatus.value = '未保存'
    clearTimeout(timeout)
    timeout = setTimeout(() => saveNow(), 1500) // 打字停止 1.5 秒后自动保存
  }, { deep: true })

  return { notes, currentNoteId, currentNote, wordCount, saveStatus, searchQuery, filteredNotes, createNewNote, deleteNote, saveNow }
})