<template>
  <div class="editor-pane-container" :class="{ 'is-expanded': isExpanded }">
    <div class="editor-card glass-card">
      
      <div class="editor-toolbar">
        
        <div class="status-indicator">
          <span class="dot" :class="{ 'saving': isSaving }"></span>
          <span class="status-text">{{ editorStore.saveStatus }}</span>
        </div>

        <div class="divider"></div>

        <div class="action-group">
          <button @mousedown.prevent="exec('undo')" title="撤销">↩</button>
          <button @mousedown.prevent="exec('redo')" title="重做">↪</button>
        </div>

        <div class="divider"></div>

        <div class="select-group">
          <select v-model="state.currentBlock" @change="applyBlock">
            <option value="p">正文</option>
            <option value="h1">标题 1</option>
            <option value="h2">标题 2</option>
            <option value="h3">标题 3</option>
            <option value="h4">标题 4</option>
            <option value="h5">标题 5</option>
            <option value="h6">标题 6</option>
          </select>
          <select v-model="state.currentFontSize" @change="applyFontSize">
            <option value="1">12px</option>
            <option value="2">14px</option>
            <option value="3">16px(默认)</option>
            <option value="4">18px</option>
            <option value="5">24px</option>
            <option value="6">32px</option>
          </select>
        </div>

        <div class="divider"></div>

        <div class="style-group">
          <button :class="{ active: isBold }" @mousedown.prevent="exec('bold')"><b>B</b></button>
          <button :class="{ active: isItalic }" @mousedown.prevent="exec('italic')"><i>I</i></button>
          <button :class="{ active: isUnderline }" @mousedown.prevent="exec('underline')"><u>U</u></button>
          <button :class="{ active: isStrike }" @mousedown.prevent="exec('strikeThrough')"><s>S</s></button>
        </div>

        <div class="divider"></div>

        <div class="color-group">
          <div class="color-picker-wrapper">
            <button @mousedown.prevent="toggleColorMenu('fore')" title="字体颜色">
              A <span style="font-size: 10px;">▾</span>
              <div class="color-indicator" :style="{ background: state.foreColor }"></div>
            </button>
            <div class="color-dropdown" v-show="state.showForeColor">
              <div class="color-label">字体颜色</div>
              <div class="color-grid">
                <div v-for="color in presetColors" :key="'f'+color" class="color-swatch" :style="{ background: color, border: color === '#ffffff' ? '1px solid #ddd' : 'none' }" @mousedown.prevent="applyTextColor(color)"></div>
              </div>
            </div>
          </div>
          <div class="color-picker-wrapper">
            <button @mousedown.prevent="toggleColorMenu('bg')" title="高亮背景">
              🖍️ <span style="font-size: 10px;">▾</span>
              <div class="color-indicator" :style="{ background: state.hiliteColor, border: state.hiliteColor === 'transparent' ? '1px solid #ddd' : 'none' }"></div>
            </button>
            <div class="color-dropdown" v-show="state.showBgColor">
              <div class="color-label">背景颜色</div>
              <div class="color-grid">
                <div v-for="color in presetColors" :key="'b'+color" class="color-swatch" :style="{ background: color, border: color === '#ffffff' ? '1px solid #ddd' : 'none' }" @mousedown.prevent="applyBgColor(color)"></div>
              </div>
            </div>
          </div>
        </div>

        <div class="divider"></div>

        <div class="list-group">
          <button @mousedown.prevent="exec('insertOrderedList')" title="有序列表">1. 列表</button>
          <button @mousedown.prevent="exec('insertUnorderedList')" title="无序列表">• 列表</button>
          <button @mousedown.prevent="exec('removeFormat')" title="清除格式">🧹</button>
        </div>

        <div style="flex: 1;"></div>

        <div class="right-actions">
          <button @click="isExpanded = !isExpanded" class="btn-icon" :title="isExpanded ? '还原大小' : '全屏放大'">
            {{ isExpanded ? '◮' : '⛶' }}
          </button>
          <button @click="forceSave" class="btn-save">💾 保存</button>
          <div class="dropdown-wrapper">
            <button @mousedown.prevent="state.showExport = !state.showExport" class="btn-export">📤 导出 ▾</button>
            <div class="dropdown-menu" v-show="state.showExport">
              <div class="menu-item" @mousedown.prevent="requestExport('word')">导出 Word (.doc)</div>
              <div class="menu-item" @mousedown.prevent="requestExport('md')">导出 Markdown (.md)</div>
              <div class="menu-item" @mousedown.prevent="requestExport('pdf')">导出 PDF (打印)</div>
            </div>
          </div>
        </div>
      </div>

      <div 
        class="editor-body custom-lists"
        contenteditable="true"
        ref="editorRef"
        @input="handleInput"
        @keydown="handleKeydown"
        @keyup="checkActiveFormats"
        @mouseup="checkActiveFormats"
        spellcheck="false"
      ></div>
    </div>

    <div class="modal-overlay" v-if="showExportModal">
      <div class="modal-card glass-card">
        <h3>确认导出</h3>
        <p>确定要将当前小记导出为 <strong>{{ getExportTypeName(pendingExportType) }}</strong> 格式吗？</p>
        <div class="modal-actions">
          <button class="btn-cancel" @click="showExportModal = false">取消</button>
          <button class="btn-confirm" @click="confirmExport">确认导出</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive, toRefs, watch, onBeforeUnmount } from 'vue'
import { useEditorStore } from '../stores/editor'

const editorStore = useEditorStore()
const editorRef = ref(null)
const isExpanded = ref(false)

const showExportModal = ref(false)
const pendingExportType = ref('')

const presetColors = [
  '#000000', '#262626', '#595959', '#8c8c8c', '#bfbfbf', '#d9d9d9', '#f0f0f0', '#ffffff',
  '#f5222d', '#fa541c', '#fa8c16', '#faad14', '#fadb14', '#a0d911', '#52c41a', '#13c2c2',
  '#1890ff', '#2f54eb', '#722ed1', '#eb2f96', '#ff4d4f', '#ff7a45', '#ffa39e', 'transparent'
]

const state = reactive({
  isBold: false, isItalic: false, isUnderline: false, isStrike: false,
  currentBlock: 'p', currentFontSize: '3',
  foreColor: '#262626', hiliteColor: 'transparent',
  showForeColor: false, showBgColor: false, showExport: false
})
const { isBold, isItalic, isUnderline, isStrike, currentBlock } = toRefs(state)
const isSaving = ref(false)

watch(() => editorStore.currentNoteId, () => {
  if (editorRef.value) {
    editorRef.value.innerHTML = editorStore.currentNote.content || '<p><br></p>'
  }
})

const handleClickOutside = (e) => {
  if (!e.target.closest('.color-picker-wrapper') && !e.target.closest('.dropdown-wrapper')) {
    state.showForeColor = false; state.showBgColor = false; state.showExport = false
  }
}

onMounted(() => {
  if (editorRef.value) {
    editorRef.value.innerHTML = editorStore.currentNote.content || '<p><br></p>'
    editorRef.value.focus()
  }
  document.addEventListener('mousedown', handleClickOutside)
})

onBeforeUnmount(() => { document.removeEventListener('mousedown', handleClickOutside) })

const toggleColorMenu = (type) => {
  if (type === 'fore') { state.showForeColor = !state.showForeColor; state.showBgColor = false } 
  else { state.showBgColor = !state.showBgColor; state.showForeColor = false }
  state.showExport = false
}

const handleInput = (e) => {
  isSaving.value = true
  editorStore.currentNote.content = e.target.innerHTML
  const plainText = e.target.innerText.trim()
  editorStore.currentNote.title = plainText ? plainText.substring(0, 15).replace(/\n/g, ' ') : '新建小记'
  setTimeout(() => isSaving.value = false, 800)
}

const exec = (command, value = null) => {
  document.execCommand(command, false, value)
  editorRef.value.focus()
  checkActiveFormats()
}

const applyBlock = (e) => exec('formatBlock', e.target.value)
const applyFontSize = (e) => exec('fontSize', e.target.value)
const applyTextColor = (color) => { state.foreColor = color; exec('foreColor', color === 'transparent' ? '#262626' : color); state.showForeColor = false; }
const applyBgColor = (color) => { state.hiliteColor = color; exec('hiliteColor', color); state.showBgColor = false; }

const checkActiveFormats = () => {
  if (!editorRef.value) return
  state.isBold = document.queryCommandState('bold')
  state.isItalic = document.queryCommandState('italic')
  state.isUnderline = document.queryCommandState('underline')
  state.isStrike = document.queryCommandState('strikeThrough')
  state.currentBlock = document.queryCommandValue('formatBlock') || 'p'
  state.currentFontSize = document.queryCommandValue('fontSize') || '3'
}

const handleKeydown = (e) => {
  if (e.key === 'Tab') {
    e.preventDefault()
    if (e.shiftKey) exec('outdent')
    else exec('indent')
  }
}

const forceSave = () => {
  isSaving.value = true; editorStore.saveNow(); setTimeout(() => isSaving.value = false, 500)
}

const requestExport = (type) => {
  state.showExport = false; pendingExportType.value = type; showExportModal.value = true
}

const getExportTypeName = (type) => {
  const map = { 'word': 'Word 文档 (.doc)', 'md': 'Markdown (.md)', 'pdf': 'PDF 文档' }
  return map[type] || type
}

const confirmExport = () => {
  showExportModal.value = false
  const type = pendingExportType.value
  const content = editorRef.value.innerHTML
  const title = editorStore.currentNote.title || '无标题'

  if (type === 'word') {
    const header = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Export</title></head><body>";
    const blob = new Blob(['\ufeff', header + content + "</body></html>"], { type: 'application/msword' })
    const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = `${title}.doc`; link.click()
  } else if (type === 'md') {
    let md = content.replace(/<h1>(.*?)<\/h1>/g, '# $1\n\n').replace(/<h2>(.*?)<\/h2>/g, '## $1\n\n').replace(/<h3>(.*?)<\/h3>/g, '### $1\n\n').replace(/<p>(.*?)<\/p>/g, '$1\n\n').replace(/<b>(.*?)<\/b>/g, '**$1**').replace(/<i>(.*?)<\/i>/g, '*$1*').replace(/<br>/g, '\n').replace(/<[^>]+>/g, '') 
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
    const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = `${title}.md`; link.click()
  } else if (type === 'pdf') {
    window.print() 
  }
}
</script>

<style scoped>
.editor-pane-container { flex: 1; display: flex; justify-content: center; padding: 15px 40px 40px; height: 100%; overflow: hidden; transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1); }

/* ★ 默认尺寸扩大到 1200px ★ */
.editor-card {
  width: 100%; max-width: 1200px; height: 100%; border-radius: 16px; display: flex; flex-direction: column; 
  background: rgba(255, 255, 255, 0.55); 
  backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.6);
  box-shadow: 0 10px 40px rgba(0,0,0,0.08); 
  overflow: hidden; transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

/* 点击放大按钮后撑满全屏 */
.editor-pane-container.is-expanded .editor-card {
  max-width: 100%; border-radius: 8px; 
}

/* ★ 修复工具栏堆叠的关键 CSS ★ */
.editor-toolbar { 
  padding: 10px 16px; border-bottom: 1px solid rgba(255,255,255,0.6); 
  display: flex; gap: 8px; align-items: center; 
  background: rgba(255,255,255,0.4); z-index: 10; 
  white-space: nowrap; overflow-x: auto; /* 防止屏幕极小时被挤压 */
}
.editor-toolbar::-webkit-scrollbar { height: 0px; } /* 隐藏滚动条 */

/* 给每个组加上 display:flex，彻底解决错位 */
.action-group, .select-group, .style-group, .color-group, .list-group, .right-actions {
  display: flex; align-items: center; gap: 2px;
}

.status-indicator { display: flex; align-items: center; gap: 6px; color: #5c6c7d; font-size: 13px; min-width: 70px;}
.dot { width: 8px; height: 8px; border-radius: 50%; background: #52c41a; }
.dot.saving { background: #faad14; animation: blink 1s infinite; }
@keyframes blink { 50% { opacity: 0.5; } }

.editor-toolbar button { padding: 6px 8px; border-radius: 6px; color: #4a5568; font-size: 14px; border: none; background: transparent; cursor: pointer; transition: 0.2s; display: flex; align-items: center;}
.editor-toolbar button:hover { background: rgba(255,255,255,0.9); color: #1a202c; }
.editor-toolbar button.active { background: #fffbe6; color: #faad14; font-weight: bold; }
.divider { width: 1px; height: 16px; background: rgba(0,0,0,0.1); margin: 0 4px; }

.select-group select { padding: 4px 8px; border-radius: 6px; border: 1px solid rgba(0,0,0,0.1); background: rgba(255,255,255,0.6); outline: none; font-size: 13px; cursor: pointer; color: #2c3e50;}
.select-group select:hover { background: rgba(255,255,255,0.9); }

.color-picker-wrapper, .dropdown-wrapper { position: relative; display: flex; align-items: center;}
.color-indicator { display: inline-block; width: 14px; height: 3px; position: absolute; bottom: 4px; left: 50%; transform: translateX(-50%); border-radius: 2px;}
.color-dropdown, .dropdown-menu { position: absolute; top: 100%; right: 0; margin-top: 8px; background: rgba(255,255,255,0.95); backdrop-filter: blur(10px); border-radius: 8px; padding: 12px; box-shadow: 0 8px 24px rgba(0,0,0,0.12); z-index: 200; border: 1px solid rgba(0,0,0,0.05);}
.color-dropdown { left: 0; right: auto; width: 220px; }
.color-label { font-size: 12px; color: #888; margin-bottom: 8px; }
.color-grid { display: grid; grid-template-columns: repeat(8, 1fr); gap: 6px; }
.color-swatch { width: 20px; height: 20px; border-radius: 4px; border: 1px solid rgba(0,0,0,0.05); cursor: pointer; transition: 0.1s; }
.color-swatch:hover { transform: scale(1.15); box-shadow: 0 2px 6px rgba(0,0,0,0.15); }

.menu-item { padding: 8px 12px; font-size: 13px; cursor: pointer; border-radius: 4px; white-space: nowrap; color: #2c3e50;}
.menu-item:hover { background: rgba(0,0,0,0.05); color: #1890ff;}

.right-actions { gap: 6px; }
.btn-save, .btn-export { background: rgba(255,255,255,0.8) !important; border: 1px solid rgba(0,0,0,0.05) !important; padding: 4px 12px !important; border-radius: 16px !important; font-size: 13px !important; color: #2c3e50 !important; font-weight: 500 !important; box-shadow: 0 2px 6px rgba(0,0,0,0.02);}
.btn-save:hover, .btn-export:hover { background: #fff !important; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(0,0,0,0.05);}
.btn-icon { font-size: 16px !important; padding: 4px 8px !important; }

/* 输入区 */
.editor-body { flex: 1; padding: 50px 100px; overflow-y: auto; outline: none; color: #1a202c; text-align: left; }
:deep(font[size="1"]) { font-size: 12px; } :deep(font[size="2"]) { font-size: 14px; } :deep(font[size="3"]) { font-size: 16px; } :deep(font[size="4"]) { font-size: 18px; } :deep(font[size="5"]) { font-size: 24px; } :deep(font[size="6"]) { font-size: 32px; }

/* 列表排版 */
.custom-lists :deep(ul) { list-style-type: disc; padding-left: 2em; margin: 0.5em 0;}
.custom-lists :deep(ul ul) { list-style-type: circle; }
.custom-lists :deep(ul ul ul) { list-style-type: square; }
.custom-lists :deep(ol) { counter-reset: list-counter; list-style-type: none; padding-left: 2.5em; margin: 0.5em 0; }
.custom-lists :deep(ol > li) { position: relative; margin-bottom: 6px; line-height: 1.8;}
.custom-lists :deep(ol > li::before) { content: counters(list-counter, ".") "."; counter-increment: list-counter; position: absolute; left: -3em; width: 2.5em; text-align: right; color: #faad14; font-weight: 600; font-family: ui-monospace, Consolas, monospace; }

/* 弹窗样式 */
.modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.2); z-index: 1000; display: flex; justify-content: center; align-items: center; }
.modal-card { width: 340px; border-radius: 16px; padding: 24px; text-align: center; border: 1px solid rgba(255,255,255,0.8); box-shadow: 0 10px 40px rgba(0,0,0,0.1); background: rgba(255, 255, 255, 0.9); }
.modal-card h3 { margin: 0 0 10px; color: #2c3e50; font-size: 18px; }
.modal-card p { margin: 0 0 24px; color: #5c6c7d; font-size: 14px; line-height: 1.5;}
.modal-actions { display: flex; gap: 12px; justify-content: center; }
.modal-actions button { padding: 8px 20px; border-radius: 8px; border: none; cursor: pointer; font-size: 14px; transition: 0.2s; font-weight: 500;}
.btn-cancel { background: rgba(0,0,0,0.05); color: #5c6c7d; }
.btn-cancel:hover { background: rgba(0,0,0,0.1); }
.btn-confirm { background: #1890ff; color: #fff; }
.btn-confirm:hover { background: #40a9ff; }

@media print {
  body * { visibility: hidden; }
  .editor-body, .editor-body * { visibility: visible; }
  .editor-body { position: absolute; left: 0; top: 0; width: 100%; padding: 0; }
}
</style>