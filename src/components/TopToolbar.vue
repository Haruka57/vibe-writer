<template>
  <header class="header glass-card">
    <div class="left-section">
      <span class="brand-icon">✨</span>
      <strong class="brand-text">写作庇护所</strong>
    </div>
    
    <nav class="center-navmenu menu-list">
      <div class="menu-item active">🏠 工作台</div>
      <div class="menu-item">📚 知识库</div>
      <div class="menu-item">🎯 目标</div>
      <div class="menu-item">👤 我的</div>
    </nav>
    
    </header>
</template>

<style scoped>
.glass-card {
  background: rgba(40, 40, 40, 0.6);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
}
.header { height: 60px; display: flex; justify-content: space-between; align-items: center; padding: 0 40px; min-width: 800px; margin-top: 20px; }
.left-section, .center-navmenu { display: flex; align-items: center; gap: 15px; color: #ccc; font-size: 14px; }
.brand-icon { font-size: 20px; }
.brand-text { font-size: 16px; color: #e0e0e0; }
.menu-list { gap: 30px; }
.menu-item { display: flex; align-items: center; gap: 6px; cursor: pointer; transition: all 0.2s; }
.menu-item:hover { color: #fff; }
.menu-item.active { color: #1890ff; font-weight: 500; }
</style>