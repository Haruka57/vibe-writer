<template>
  <div class="editor-pane-container" :class="{ 'is-expanded': isExpanded }">
    <div class="editor-card glass-card">
      
      <div class="editor-toolbar">
        <!-- 新增标题显示 -->
        <div class="note-info">
          <span class="note-title-display">{{ editorStore.currentNote?.title || '未命名章节' }}</span>
        </div>

        <div class="divider"></div>

        <div class="status-indicator">
          <span class="dot" :class="{ 'saving': isSaving || editorStore.saveStatus !== '已保存' }"></span>
          <span class="status-text" :class="{ 'unsaved': editorStore.saveStatus !== '已保存' }">
            {{ editorStore.saveStatus }}
          </span>
        </div>

        <div class="divider"></div>

        <div class="action-group">
          <button @mousedown.prevent="exec('undo')" title="撤销">↩</button>
          <button @mousedown.prevent="exec('redo')" title="重做">↪</button>
        </div>

        <div class="divider"></div>

        <div class="select-group">
          <div class="dropdown-wrapper custom-select-wrapper">
            <button @mousedown.prevent.stop="toggleMenu('block')" class="custom-select-btn">
              {{ currentBlockLabel }} <span class="arrow">▾</span>
            </button>
            <div class="dropdown-menu custom-select-menu" v-show="state.showBlockMenu">
              <div v-for="opt in blockOptions" :key="opt.value"
                   class="menu-item" :class="{ 'active-opt': state.currentBlock === opt.value }"
                   @mousedown.prevent.stop="applyBlock(opt.value)">
                {{ opt.label }}
              </div>
            </div>
          </div>

          <div class="dropdown-wrapper custom-select-wrapper">
            <button @mousedown.prevent.stop="toggleMenu('font')" class="custom-select-btn">
              {{ currentFontLabel }} <span class="arrow">▾</span>
            </button>
            <div class="dropdown-menu custom-select-menu" v-show="state.showFontMenu">
              <div v-for="opt in fontOptions" :key="opt.value"
                   class="menu-item" :class="{ 'active-opt': state.currentFontSize === opt.value }"
                   @mousedown.prevent.stop="applyFontSize(opt.value)">
                {{ opt.label }}
              </div>
            </div>
          </div>
        </div>

        <div class="divider"></div>

        <div class="style-group">
          <button :class="{ active: isBold }" @mousedown.prevent="exec('bold')"><b>B</b></button>
          <button :class="{ active: isItalic }" @mousedown.prevent="exec('italic')"><i>I</i></button>
          <button :class="{ active: isUnderline }" @mousedown.prevent="exec('underline')"><u>U</u></button>
        </div>

        <div class="divider"></div>

        <div class="color-group">
          <div class="color-picker-wrapper">
            <button @mousedown.prevent.stop="toggleMenu('foreColor')" class="menu-trigger" title="文字颜色">
              A <span style="font-size: 10px; margin-left: 2px;">▾</span>
              <span class="indicator-bar" :style="{ backgroundColor: state.foreColor }"></span>
            </button>
            <div class="dropdown-menu color-dropdown" v-show="state.showForeColor">
              <div class="color-label">文字颜色</div>
              <div class="color-grid">
                <div v-for="color in palette" :key="'f'+color" 
                     class="color-swatch" 
                     :class="{ 'is-transparent': color === 'transparent' }"
                     :style="{ background: color === 'transparent' ? '' : color }" 
                     @mousedown.prevent.stop="applyTextColor(color)">
                </div>
              </div>
            </div>
          </div>
          
          <div class="color-picker-wrapper">
            <button @mousedown.prevent.stop="toggleMenu('bgColor')" class="menu-trigger" title="背景高亮">
              🖍️ <span style="font-size: 10px; margin-left: 2px;">▾</span>
              <span class="indicator-bar" :style="{ backgroundColor: state.hiliteColor }"></span>
            </button>
            <div class="dropdown-menu color-dropdown" v-show="state.showBgColor">
              <div class="color-label">背景高亮</div>
              <div class="color-grid">
                <div v-for="color in palette" :key="'b'+color" 
                     class="color-swatch" 
                     :class="{ 'is-transparent': color === 'transparent' }"
                     :style="{ background: color === 'transparent' ? '' : color }" 
                     @mousedown.prevent.stop="applyBgColor(color)">
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="divider"></div>

        <div class="list-group">
          <button @mousedown.prevent="exec('insertOrderedList')">1.</button>
          <button @mousedown.prevent="exec('insertUnorderedList')">•</button>
          <button @mousedown.prevent="exec('removeFormat')">🧹</button>
        </div>

        <div style="flex: 1;"></div>

        <div class="right-actions">
          <button @click="isExpanded = !isExpanded" class="btn-icon" :title="isExpanded ? '还原大小' : '全屏放大'">
            {{ isExpanded ? '◮' : '⛶' }}
          </button>
          <button @click="forceSave" class="btn-save">💾 保存</button>
          
          <div class="export-wrapper">
            <button @mousedown.prevent.stop="toggleMenu('export')" class="btn-export">
              📤 <span style="font-size: 10px; margin-left: 2px;">▾</span>
            </button>
            <div class="dropdown-menu export-menu" v-show="state.showExport">
              <div class="menu-item" @click="requestExport('word')">导出 Word</div>
              <div class="menu-item" @click="requestExport('md')">导出 Markdown</div>
              <div class="menu-item" @click="requestExport('pdf')">打印 PDF</div>
            </div>
          </div>
        </div>
      </div>

      <div class="editor-body custom-lists" 
           contenteditable="true" 
           ref="editorRef" 
           @input="handleInput" 
           @keydown="handleKeydown"
           @keyup="checkActiveFormats"
           @mouseup="checkActiveFormats"
           @focus="checkActiveFormats"
           @click="checkActiveFormats"
           spellcheck="false"></div>
      
      <!-- 重新设计的右下角统计面板 -->
      <div class="word-count-panel glass-card-mini">
        <div class="mini-stats">
          <div class="stat-item">
            <span class="stat-value">{{ editorStore.wordCount }}</span>
            <span class="stat-label">/{{ dailyGoal }} 字</span>
          </div>
          <div class="mini-progress">
            <div class="mini-progress-fill" :style="{ width: goalPercent + '%' }"></div>
          </div>
          <div class="stat-item clickable" @click="editingGoal = !editingGoal">
            <span class="stat-value">🕒 {{ durationStr }}</span>
          </div>
        </div>
        
        <!-- 快速设置面板 -->
        <div v-if="editingGoal" class="mini-goal-editor">
          <input type="number" v-model.number="inputGoal" @keyup.enter="saveGoal" />
          <button @click="saveGoal">SET</button>
        </div>
      </div>
    </div>

    <div class="modal-overlay" v-if="showExportModal">
      <div class="modal-card glass-card">
        <h3>确认导出</h3>
        <p>确定要将当前内容导出吗？</p>
        <div class="modal-actions">
          <button class="btn-cancel" @click="showExportModal = false">取消</button>
          <button class="btn-confirm" @click="confirmExport">确认</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive, toRefs, watch, onBeforeUnmount, computed } from 'vue'
import { useEditorStore } from '../stores/editor'
import { useSceneStore } from '../stores/scene'

const editorStore = useEditorStore()
const sceneStore = useSceneStore()
const editorRef = ref(null)
const isExpanded = ref(false)
const showExportModal = ref(false)
const pendingExportType = ref('')

// ★ 补齐后的 24 位色板数据 (正好 8x3) ★
const palette = [
  // 第一行：黑白灰阶
  '#000000', '#262626', '#595959', '#8c8c8c', '#bfbfbf', '#d9d9d9', '#f0f0f0', '#ffffff',
  // 第二行：鲜艳彩色
  '#f5222d', '#fa541c', '#fa8c16', '#faad14', '#fadb14', '#a0d911', '#52c41a', '#13c2c2',
  // 第三行：深色/莫兰迪色 + 透明
  '#1890ff', '#2f54eb', '#722ed1', '#eb2f96', '#ff4d4f', '#ff7a45', '#ffec3d', 'transparent'
]

const blockOptions = [
  { label: '正文', value: 'p' }, { label: '标题 1', value: 'h1' }, { label: '标题 2', value: 'h2' }, { label: '标题 3', value: 'h3' }, { label: '标题 4', value: 'h4' }
]
const fontOptions = [
  { label: '12px', value: '1' }, { label: '14px', value: '2' }, { label: '16px(默认)', value: '3' }, { label: '18px', value: '4' }, { label: '24px', value: '5' }, { label: '32px', value: '6' }
]

const state = reactive({
  isBold: false, isItalic: false, isUnderline: false,
  currentBlock: 'p', currentFontSize: '3',
  foreColor: '#262626', hiliteColor: 'transparent',
  showForeColor: false, showBgColor: false, showExport: false, showBlockMenu: false, showFontMenu: false
})
const { isBold, isItalic, isUnderline } = toRefs(state)
const isSaving = ref(false)

// ── 统计面板逻辑 ────────────────────────────────────
const dailyGoal = ref(Number(localStorage.getItem('iw_goal')) || 1000)
const inputGoal = ref(dailyGoal.value)
const editingGoal = ref(false)
const sessionSeconds = ref(0)
let timer = null

const goalPercent = computed(() => Math.min(Math.round((editorStore.wordCount / dailyGoal.value) * 100), 100))

const durationStr = computed(() => {
  const m = Math.floor(sessionSeconds.value / 60)
  const s = sessionSeconds.value % 60
  return `${m}:${s.toString().padStart(2, '0')}`
})

const saveGoal = () => {
  if (inputGoal.value >= 100) {
    dailyGoal.value = inputGoal.value
    localStorage.setItem('iw_goal', inputGoal.value)
  }
  editingGoal.value = false
}

const currentBlockLabel = computed(() => blockOptions.find(o => o.value === state.currentBlock)?.label || '正文')
const currentFontLabel = computed(() => fontOptions.find(o => o.value === state.currentFontSize)?.label || '16px')

const toggleMenu = (name) => {
  const current = state['show' + name.charAt(0).toUpperCase() + name.slice(1) + (name.includes('Menu') ? '' : (['block','font'].includes(name) ? 'Menu' : ''))] || state['show' + name.charAt(0).toUpperCase() + name.slice(1)];
  state.showForeColor = false; state.showBgColor = false; state.showExport = false; state.showBlockMenu = false; state.showFontMenu = false;
  if (name === 'foreColor') state.showForeColor = !current;
  if (name === 'bgColor') state.showBgColor = !current;
  if (name === 'export') state.showExport = !current;
  if (name === 'block') state.showBlockMenu = !current;
  if (name === 'font') state.showFontMenu = !current;
}

const handleClickOutside = (e) => {
  if (!e.target.closest('.color-picker-wrapper') && !e.target.closest('.export-wrapper') && !e.target.closest('.custom-select-wrapper')) {
    state.showForeColor = false; state.showBgColor = false; state.showExport = false; state.showBlockMenu = false; state.showFontMenu = false;
  }
}

onMounted(() => {
  sceneStore.applyTheme()
  timer = setInterval(() => sessionSeconds.value++, 1000)
  if (editorRef.value) { editorRef.value.innerHTML = editorStore.currentNote.content || '<p><br></p>'; editorRef.value.focus(); }
  document.addEventListener('mousedown', handleClickOutside)
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
  document.removeEventListener('mousedown', handleClickOutside)
})

watch(() => editorStore.currentNoteId, () => {
  if (editorRef.value) editorRef.value.innerHTML = editorStore.currentNote.content || '<p><br></p>'
})

const handleInput = (e) => {
  isSaving.value = true; editorStore.currentNote.content = e.target.innerHTML;
  const text = e.target.innerText.trim(); editorStore.currentNote.title = text ? text.substring(0, 15) : '新建小记';
  setTimeout(() => isSaving.value = false, 800)
}

const handleKeydown = (e) => {
  if (e.key === 'Enter') {
    // 延迟执行一次标准化，修复 Enter 可能引入的 <p> 嵌入 <li> 的问题
    setTimeout(normalizeListStructure, 10);
  }
}

const exec = (cmd, val = null) => { 
  if (cmd === 'fontSize') {
    // 强制先移除之前的字体大小标签，防止嵌套
    document.execCommand('removeFormat', false, 'fontSize');
  }
  
  if (cmd === 'insertOrderedList' || cmd === 'insertUnorderedList') {
    // 基础标准化：确保列表不会嵌套在 P 标签内（部分浏览器行为）
    // 或者在列表内部切换时，强制清理
    const selection = window.getSelection();
    if (selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      let container = range.commonAncestorContainer;
      if (container.nodeType === 3) container = container.parentNode;
      
      // 检查是否已经在另一种列表中
      const targetOpposite = cmd === 'insertOrderedList' ? 'UL' : 'OL';
      let node = container;
      while (node && node !== editorRef.value) {
        if (node.nodeName === targetOpposite) {
          // 如果在相反类型的列表中，先关掉它
          document.execCommand(cmd === 'insertOrderedList' ? 'insertUnorderedList' : 'insertOrderedList', false, null);
          break;
        }
        node = node.parentNode;
      }
    }
  }

  document.execCommand(cmd, false, val); 
  
  // 执行后清理：移除多余的嵌套和空的 P 标签
  if (cmd.includes('List')) {
    normalizeListStructure();
  }

  editorRef.value.focus(); 
  checkActiveFormats(); 
}

// 深度标准化 DOM 结构
const normalizeListStructure = () => {
  if (!editorRef.value) return;
  
  // 1. 移除多余的嵌套列表 (e.g. <ul><ul>...</ul></ul>)
  const lists = editorRef.value.querySelectorAll('ul, ol');
  lists.forEach(list => {
    // 如果列表直接子元素还是列表且没有 LI，则提升
    if (list.parentElement && (list.parentElement.tagName === 'UL' || list.parentElement.tagName === 'OL')) {
      if (list.parentElement.childNodes.length === 1) {
        // 这是一个冗余嵌套
        const parent = list.parentElement;
        const fragment = document.createDocumentFragment();
        while (list.firstChild) fragment.appendChild(list.firstChild);
        parent.parentNode.replaceChild(fragment, parent);
      }
    }
    
    // 修复 <li><p>Text</p></li> 这种冗余，这种常导致间距异常
    const items = list.querySelectorAll('li');
    items.forEach(li => {
      if (li.childNodes.length === 1 && li.firstChild.nodeName === 'P') {
        const p = li.firstChild;
        while (p.firstChild) li.appendChild(p.firstChild);
        li.removeChild(p);
      }
    });
  });
}

const applyBlock = (val) => { 
  state.currentBlock = val; 
  
  // 记录动作前的字号
  const prevSize = document.queryCommandValue('fontSize');

  // 检查当前是否在列表内
  const selection = window.getSelection();
  if (selection.rangeCount > 0) {
    let node = selection.getRangeAt(0).startContainer;
    if (node.nodeType === 3) node = node.parentNode;
    let listNode = null;
    let tempNode = node;
    while (tempNode && tempNode !== editorRef.value) {
      if (tempNode.nodeName === 'UL' || tempNode.nodeName === 'OL') {
        listNode = tempNode;
        break;
      }
      tempNode = tempNode.parentNode;
    }
    
    if (listNode && val !== 'p') {
      const listType = listNode.nodeName === 'UL' ? 'insertUnorderedList' : 'insertOrderedList';
      document.execCommand(listType, false, null);
    }
  }

  const currentVal = document.queryCommandValue('formatBlock').toLowerCase().replace(/['"]/g, '');
  if (currentVal === val.toLowerCase() && val !== 'p') {
    document.execCommand('formatBlock', false, 'p');
  } else {
    document.execCommand('formatBlock', false, val);
  }
  
  // 关键修复：应用标题后，如果之前有特定字号干扰，清除它让其回归 CSS 定义的大小
  // 如果是切回正文(p)，确保它恢复到 3 (16px) 
  if (val === 'p') {
    document.execCommand('fontSize', false, '3');
  } else {
    // 移除标题内的显式字号，让 H1-H4 的 CSS 生效
    document.execCommand('removeFormat', false, 'fontSize');
  }

  state.showBlockMenu = false; 
  editorRef.value.focus();
  checkActiveFormats();
}
const applyFontSize = (val) => { 
  state.currentFontSize = val; 
  // 选中文本或对当前位置应用
  exec('fontSize', val); 
  state.showFontMenu = false; 
}
const applyTextColor = (c) => { state.foreColor = c; exec('foreColor', c === 'transparent' ? '#262626' : c); state.showForeColor = false; }
const applyBgColor = (c) => { state.hiliteColor = c; exec('hiliteColor', c); state.showBgColor = false; }
const forceSave = () => { isSaving.value = true; editorStore.saveNow(); setTimeout(() => isSaving.value = false, 500); }

const checkActiveFormats = () => {
  if (!editorRef.value) return
  state.isBold = document.queryCommandState('bold')
  state.isItalic = document.queryCommandState('italic')
  state.isUnderline = document.queryCommandState('underline')
  let b = document.queryCommandValue('formatBlock') || 'p'
  state.currentBlock = b.toLowerCase().replace(/['"]/g, '')
  state.currentFontSize = document.queryCommandValue('fontSize') || '3'
}

const requestExport = (t) => { state.showExport = false; pendingExportType.value = t; showExportModal.value = true; }
const confirmExport = () => {
  showExportModal.value = false; const content = editorRef.value.innerHTML; const title = editorStore.currentNote.title || '无标题';
  if (pendingExportType.value === 'word') {
    const blob = new Blob([String.fromCharCode(0xFEFF), "<html><body>" + content + "</body></html>"], { type: 'application/msword' })
    const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = title + '.doc'; link.click()
  } else if (pendingExportType.value === 'md') {
    const blob = new Blob([content.replace(/<[^>]+>/g, '')], { type: 'text/markdown' })
    const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = title + '.md'; link.click()
  } else window.print()
}
</script>

<style scoped>
.editor-pane-container { 
  flex: 1; 
  display: flex; 
  justify-content: center; 
  height: 100%; 
  width: 100%;
  transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.editor-card {
  width: 100%; 
  max-width: 1200px; 
  height: 100%; 
  border-radius: 16px;
  display: flex; 
  flex-direction: column; 
  position: relative;
  background: rgba(255, 255, 255, 0.65); 
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.6); 
  box-shadow: 0 10px 40px rgba(0,0,0,0.08);
  transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.editor-pane-container.is-expanded .editor-card { 
  max-width: 100%; 
  width: 100%;
  height: 100%;
  border-radius: 0; 
  border: none;
  box-shadow: none;
}

.editor-toolbar {
  padding: 10px 16px; border-bottom: 1px solid rgba(0,0,0,0.06);
  display: flex; gap: 8px; align-items: center; 
  background: rgba(255,255,255,0.4); z-index: 100;
  overflow: visible; white-space: nowrap; flex-shrink: 0;
}

.action-group, .select-group, .style-group, .color-group, .list-group, .right-actions { display: flex; align-items: center; gap: 4px; }
.divider { width: 1px; height: 16px; background: rgba(0,0,0,0.1); margin: 0 4px; }

.editor-toolbar button { background: transparent; border: none; cursor: pointer; padding: 6px 8px; border-radius: 6px; }
.editor-toolbar button:hover { background: rgba(255,255,255,0.8); }
.editor-toolbar button.active { color: #faad14; background: #fffbe6; }

.custom-select-wrapper { position: relative; }
.custom-select-btn { 
  display: flex; align-items: center; gap: 4px; padding: 4px 10px !important;
  background: rgba(255,255,255,0.6) !important; border: 1px solid rgba(0,0,0,0.08) !important; 
  font-size: 13px !important; color: #2c3e50 !important; border-radius: 6px;
}
.custom-select-menu { width: 110px; padding: 6px 4px !important; }

.color-picker-wrapper, .export-wrapper { position: relative; }
.menu-trigger { position: relative; display: flex; align-items: center; padding-bottom: 8px !important; }
.indicator-bar { position: absolute; bottom: 4px; left: 6px; right: 6px; height: 3px; border-radius: 1px; }

.dropdown-menu {
  position: absolute; top: 100%; left: 0; margin-top: 6px;
  background: white; border-radius: 8px; padding: 12px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.15); z-index: 9999;
  border: 1px solid rgba(0,0,0,0.05);
}
.color-dropdown { width: 220px; }
.color-label { font-size: 11px; color: #999; margin-bottom: 8px; text-align: left; }

.color-grid { display: grid; grid-template-columns: repeat(8, 1fr); gap: 6px; }
.color-swatch { 
  width: 20px; height: 20px; border-radius: 4px; cursor: pointer; 
  border: 1px solid rgba(0,0,0,0.05); transition: transform 0.1s;
}
.color-swatch:hover { transform: scale(1.15); box-shadow: 0 2px 4px rgba(0,0,0,0.1); }

.is-transparent {
  background-image: linear-gradient(45deg, #eee 25%, transparent 25%), 
                    linear-gradient(-45deg, #eee 25%, transparent 25%), 
                    linear-gradient(45deg, transparent 75%, #eee 75%), 
                    linear-gradient(-45deg, transparent 75%, #eee 75%);
  background-size: 10px 10px;
  background-position: 0 0, 0 5px, 5px -5px, -5px 0px;
  position: relative;
}
.is-transparent::after {
  content: ''; position: absolute; top: 0; left: 0; width: 100%; height: 100%;
  background: linear-gradient(to top right, transparent 48%, #ff4d4f 48%, #ff4d4f 52%, transparent 52%);
}

.menu-item { padding: 8px 12px; font-size: 13px; cursor: pointer; border-radius: 6px; color: #2c3e50; text-align: left; }
.menu-item:hover { background: #f7f7f7; }
.menu-item.active-opt { background: #fffbe6; color: #faad14; font-weight: 500; }

.editor-body { flex: 1; padding: 60px 100px; overflow-y: auto; outline: none; line-height: 1.8; text-align: left; font-size: 16px; }

/* 显式定义段落和 div 的字号，防止被 execCommand 残留的 font-size 覆盖 */
.editor-body :deep(p), .editor-body :deep(div) {
  font-size: 16px;
}

/* 为列表项实现悬挂缩进 (Hanging Indent) 样式 */
.custom-lists :deep(ul), 
.custom-lists :deep(ol) {
  padding-left: 0 !important;
  margin-left: 0 !important;
  list-style-position: outside !important; /* 符号悬挂在文本外 */
}

.custom-lists :deep(li) {
  margin-left: 1.5em !important; /* 使列表文字对齐上方普通段落的左边界 */
  padding-left: 0.5em !important; /* 符号与文本之间的间距 */
  margin-bottom: 6px !important;
  list-style-type: inherit; /* 确保继承 ul/ol 的样式 */
}

.custom-lists :deep(ul) {
  list-style-type: disc !important;
}

.custom-lists :deep(ol) {
  list-style-type: decimal !important;
}

/* 确保列表字符加粗 */
.custom-lists :deep(li::marker) {
  font-weight: bold;
}

/* 标题样式重置：确保 H1-H4 有明显的层级大小差异 */
.editor-body :deep(h1) { font-size: 32px !important; margin: 0.67em 0; font-weight: bold; line-height: 1.3; }
.editor-body :deep(h2) { font-size: 26px !important; margin: 0.75em 0; font-weight: bold; line-height: 1.4; }
.editor-body :deep(h3) { font-size: 20px !important; margin: 0.83em 0; font-weight: bold; line-height: 1.5; }
.editor-body :deep(h4) { font-size: 16px !important; margin: 1.12em 0; font-weight: bold; line-height: 1.6; }

/* 强制清除标题内部可能嵌套的 font 标签大小干扰 */
.editor-body :deep(h1 font), .editor-body :deep(h2 font), 
.editor-body :deep(h3 font), .editor-body :deep(h4 font) {
  font-size: inherit !important;
}

.note-info {
  display: flex;
  align-items: center;
  padding: 0 4px;
}
.note-title-display {
  font-size: 13px;
  font-weight: 500;
  color: #faad14;
  max-width: 150px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.status-indicator { display: flex; align-items: center; gap: 6px; font-size: 11px; color: #888; min-width: 60px; }
.status-text.unsaved { color: #faad14; }
.dot.saving { background: #faad14; box-shadow: 0 0 8px #faad14; animation: blink 1s infinite; }
@keyframes blink { 0% { opacity: 1; } 50% { opacity: 0.4; } 100% { opacity: 1; } }
.dot { width: 6px; height: 6px; border-radius: 50%; background: #52c41a; }
.dot.saving { background: #faad14; animation: pulse 1s infinite; }
@keyframes pulse { 50% { opacity: 0.5; } }
.word-count-panel {
  position: absolute;
  bottom: 20px;
  right: 20px;
  z-index: 100;
}
.glass-card-mini {
  background: rgba(255, 255, 255, 0.4);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.5);
  border-radius: 12px;
  padding: 8px 12px;
}
.mini-stats {
  display: flex;
  align-items: center;
  gap: 12px;
}
.stat-item {
  display: flex;
  align-items: baseline;
  gap: 4px;
}
.stat-item.clickable { cursor: pointer; }
.stat-value { font-size: 13px; font-weight: 600; color: #444; }
.stat-label { font-size: 10px; color: #999; }
.mini-progress {
  width: 40px;
  height: 4px;
  background: rgba(0,0,0,0.05);
  border-radius: 2px;
  overflow: hidden;
}
.mini-progress-fill {
  height: 100%;
  background: #faad14;
  border-radius: 2px;
  transition: width 0.3s;
}
.mini-goal-editor {
  margin-top: 8px;
  display: flex;
  gap: 4px;
}
.mini-goal-editor input {
  width: 60px;
  border: 1px solid #eee;
  border-radius: 4px;
  padding: 2px 4px;
  font-size: 11px;
}
.mini-goal-editor button {
  background: #faad14;
  color: white;
  border: none;
  border-radius: 4px;
  padding: 2px 6px;
  font-size: 10px;
  cursor: pointer;
}

.btn-export { display: flex; align-items: center; gap: 2px; }
.export-menu { right: 0; left: auto; width: 120px; }

/* ★ 暗色模式适配与文字颜色反转修复 ★ */
:global(html.dark-mode) .editor-card { background: rgba(25, 25, 30, 0.75); border-color: rgba(255,255,255,0.1); }
:global(html.dark-mode) .editor-toolbar { background: rgba(40, 40, 50, 0.6); }
:global(html.dark-mode) .editor-body { color: #d0d0d0; }
:global(html.dark-mode) .dropdown-menu { background: rgba(40, 40, 50, 0.95); border-color: rgba(255,255,255,0.1); }
:global(html.dark-mode) .menu-item { color: #ddd; }
:global(html.dark-mode) .custom-select-btn { background: rgba(0,0,0,0.3) !important; color: #ddd !important; }

/* 强制在暗色模式下将纯黑/深灰文字反转为浅灰，防止看不见 */
:global(html.dark-mode) .editor-body font[color="#000000"],
:global(html.dark-mode) .editor-body font[color="#262626"],
:global(html.dark-mode) .editor-body [style*="color: rgb(0, 0, 0)"],
:global(html.dark-mode) .editor-body [style*="color: #000000"],
:global(html.dark-mode) .editor-body [style*="color: #262626"] {
  color: #e2e8f0 !important;
}
</style>


