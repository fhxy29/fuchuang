<template>
  <div class="app-shell">
    <div class="ambient ambient--a"></div>
    <div class="ambient ambient--b"></div>
    <el-container class="shell">
      <el-aside v-if="!isMobile" class="sidebar glass-panel" width="296px">
        <div class="brand">
          <div class="brand__badge">
            <span class="brand__badge-ring"></span>
            <span class="brand__badge-core">A13</span>
          </div>
          <div>
            <div class="brand__title">职业规划智能体</div>
            <div class="brand__meta">Career Intelligence Console</div>
          </div>
        </div>

        <div class="sidebar__headline">
          <strong>规划流转</strong>
          <span class="soft-text">从简历识别到成长行动，保持同一条职业决策链路。</span>
        </div>

        <el-menu :default-active="activeMenuPath" class="menu" background-color="transparent" text-color="var(--text)" active-text-color="var(--text-strong)" router>
          <el-menu-item v-for="item in menuItems" :key="item.path" :index="item.path">
            <span class="menu-item__marker"></span>
            <div class="menu-item__text">
              <strong>{{ item.label }}</strong>
              <small>{{ item.hint }}</small>
            </div>
          </el-menu-item>
        </el-menu>

        <div class="sidebar__foot">
          <div class="sidebar__card">
            <div class="soft-text">当前用户</div>
            <strong>{{ authStore.userName }}</strong>
          </div>
          <div class="sidebar__hint">
            <span class="sidebar__hint-dot"></span>
            基于岗位要求、能力画像与行动计划，形成连续的个人职业成长视图。
          </div>
        </div>
      </el-aside>

      <el-container>
        <el-header class="topbar">
          <div class="topbar__left">
            <el-button v-if="isMobile" text @click="drawerVisible = true">菜单</el-button>
            <div>
              <div class="topbar__title">{{ currentLabel }}</div>
              <div class="topbar__meta">职业能力诊断、岗位映射、成长报告与 AI 咨询协同工作台</div>
            </div>
          </div>

          <div class="topbar__right">
            <div class="topbar__insight">
              <span class="topbar__insight-label">界面模式</span>
              <button class="theme-toggle" type="button" :aria-label="isDark ? '切换到浅色模式' : '切换到深色模式'" @click="toggleTheme">
                <span class="theme-toggle__track">
                  <span class="theme-toggle__label">Light</span>
                  <span class="theme-toggle__thumb" :class="{ 'theme-toggle__thumb--dark': isDark }"></span>
                  <span class="theme-toggle__label">Dark</span>
                </span>
              </button>
            </div>
            <el-input class="topbar__search" placeholder="全局搜索入口（规划中）" disabled />
            <el-button @click="handleLogout">退出登录</el-button>
          </div>
        </el-header>

        <el-main class="content">
          <RouterView />
        </el-main>
      </el-container>
    </el-container>

    <el-dialog v-model="welcomeVisible" width="min(520px, calc(100vw - 32px))" :show-close="false" class="welcome-dialog">
      <div class="welcome-card">
        <span class="status-pill">欢迎回来</span>
        <h2 class="welcome-card__title">{{ greeting }}，{{ welcomeUserName }}</h2>
        <p class="welcome-card__copy">新的职业决策从这里继续。愿你今天的每一步，都更接近理想中的自己。</p>
        <blockquote class="welcome-card__quote">“{{ welcomeQuote }}”</blockquote>
        <div class="welcome-card__actions">
          <el-button @click="refreshQuote">换一句鼓励</el-button>
          <el-button type="primary" @click="welcomeVisible = false">开始使用</el-button>
        </div>
      </div>
    </el-dialog>

    <el-drawer v-model="drawerVisible" direction="ltr" size="300px" :with-header="false">
      <div class="drawer">
        <div class="brand">
          <div class="brand__badge">
            <span class="brand__badge-ring"></span>
            <span class="brand__badge-core">A13</span>
          </div>
          <div>
            <div class="brand__title">职业规划智能体</div>
            <div class="brand__meta">Career Intelligence Console</div>
          </div>
        </div>
        <el-menu :default-active="activeMenuPath" class="menu" background-color="transparent" text-color="var(--text)" active-text-color="var(--text-strong)" router @select="drawerVisible = false">
          <el-menu-item v-for="item in menuItems" :key="item.path" :index="item.path">
            <span class="menu-item__marker"></span>
            <div class="menu-item__text">
              <strong>{{ item.label }}</strong>
              <small>{{ item.hint }}</small>
            </div>
          </el-menu-item>
        </el-menu>
      </div>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useTheme } from '@/composables/useTheme';
import { getRandomWelcomeQuote } from '@/constants/welcomeQuotes';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const { isDark, toggleTheme } = useTheme();

const drawerVisible = ref(false);
const isMobile = ref(window.innerWidth < 1080);
const welcomeVisible = ref(false);
const welcomeUserName = ref('');
const welcomeQuote = ref('');

const menuItems = [
  { path: '/dashboard', label: '总览面板', hint: '核心状态与进度概览' },
  { path: '/resume/upload', label: '简历上传', hint: '启动解析任务' },
  { path: '/profile', label: '能力画像', hint: '校准个人能力模型' },
  { path: '/jobs', label: '岗位探索', hint: '查看岗位与路径' },
  { path: '/match', label: '人岗匹配', hint: '执行多维对比分析' },
  { path: '/report', label: '成长报告', hint: '沉淀结论与行动计划' },
  { path: '/agent', label: 'AI 职业咨询', hint: '继续追问与决策澄清' }
];

const currentLabel = computed(() => menuItems.find((item) => route.path.startsWith(item.path))?.label ?? '职业规划智能体');
const activeMenuPath = computed(() => menuItems.find((item) => route.path.startsWith(item.path))?.path ?? route.path);
const greeting = computed(() => {
  const hour = new Date().getHours();
  if (hour < 12) return '早上好';
  if (hour < 18) return '下午好';
  return '晚上好';
});

function syncViewport() {
  isMobile.value = window.innerWidth < 1080;
}

function consumeWelcomePayload() {
  const raw = window.sessionStorage.getItem('career-welcome-payload');
  if (!raw) {
    return;
  }
  try {
    const payload = JSON.parse(raw) as { username?: string; quote?: string };
    welcomeUserName.value = payload.username || authStore.userName;
    welcomeQuote.value = payload.quote || getRandomWelcomeQuote();
    welcomeVisible.value = true;
  } finally {
    window.sessionStorage.removeItem('career-welcome-payload');
  }
}

function refreshQuote() {
  let next = getRandomWelcomeQuote();
  if (next === welcomeQuote.value) {
    next = getRandomWelcomeQuote();
  }
  welcomeQuote.value = next;
}

async function handleLogout() {
  await authStore.logout();
  router.push('/auth/login');
}

onMounted(() => {
  window.addEventListener('resize', syncViewport);
  consumeWelcomePayload();
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', syncViewport);
});
</script>

<style scoped lang="scss">
.shell {
  position: relative;
  z-index: 1;
  min-height: 100vh;
}

.ambient {
  position: fixed;
  border-radius: 999px;
  pointer-events: none;
  filter: blur(12px);
  opacity: 0.8;
}

.ambient--a {
  top: 6vh;
  right: -120px;
  width: 340px;
  height: 340px;
  background: radial-gradient(circle, color-mix(in srgb, var(--primary) 20%, transparent 80%), transparent 70%);
}

.ambient--b {
  bottom: 10vh;
  left: -140px;
  width: 380px;
  height: 380px;
  background: radial-gradient(circle, color-mix(in srgb, var(--secondary) 16%, transparent 84%), transparent 72%);
}

.sidebar {
  margin: 18px;
  padding: 24px 18px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.brand {
  display: flex;
  gap: 14px;
  align-items: center;
}

.brand__badge {
  position: relative;
  width: 58px;
  height: 58px;
  display: grid;
  place-items: center;
}

.brand__badge-ring,
.brand__badge-core {
  position: absolute;
  inset: 0;
  border-radius: 22px;
}

.brand__badge-ring {
  background: linear-gradient(135deg, color-mix(in srgb, var(--primary) 62%, white 38%), color-mix(in srgb, var(--secondary) 70%, transparent 30%));
  box-shadow: 0 0 0 1px color-mix(in srgb, white 16%, transparent 84%), 0 20px 40px color-mix(in srgb, var(--primary-strong) 20%, transparent 80%);
  opacity: 0.9;
}

.brand__badge-core {
  inset: 1px;
  display: grid;
  place-items: center;
  background: color-mix(in srgb, var(--bg-panel-strong) 90%, white 10%);
  color: var(--text-strong);
  font-weight: 800;
  letter-spacing: 0.06em;
}

.brand__title {
  font-size: 20px;
  font-weight: 750;
  color: var(--text-strong);
}

.brand__meta {
  margin-top: 5px;
  color: var(--muted);
  font-size: 12px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.sidebar__headline,
.sidebar__card,
.sidebar__hint {
  position: relative;
  padding: 16px;
  border-radius: var(--radius-sm);
  background: color-mix(in srgb, var(--bg-elevated) 74%, transparent 26%);
  border: 1px solid var(--line);
  line-height: 1.7;
}

.sidebar__headline {
  display: grid;
  gap: 6px;
}

.menu {
  flex: 1;
  padding: 6px 0;
}

.menu-item__marker {
  flex: 0 0 auto;
  width: 8px;
  height: 8px;
  margin-top: 6px;
  border-radius: 999px;
  background: linear-gradient(135deg, var(--primary), var(--secondary));
  box-shadow: 0 0 14px color-mix(in srgb, var(--primary) 46%, transparent 54%);
}

.menu-item__text {
  min-width: 0;
  flex: 1;
  display: grid;
  gap: 4px;
}

.menu-item__text strong {
  display: block;
  font-size: 14px;
  font-weight: 650;
  line-height: 1.35;
  color: var(--text-strong);
}

.menu-item__text small {
  display: block;
  color: var(--muted);
  font-size: 11px;
  letter-spacing: 0.03em;
  line-height: 1.45;
  white-space: normal;
}

.sidebar__foot {
  display: grid;
  gap: 16px;
}

.sidebar__hint {
  display: flex;
  gap: 10px;
  align-items: flex-start;
}

.sidebar__hint-dot {
  width: 10px;
  height: 10px;
  margin-top: 7px;
  border-radius: 999px;
  background: linear-gradient(135deg, var(--accent), var(--primary));
  box-shadow: 0 0 14px color-mix(in srgb, var(--accent) 42%, transparent 58%);
}

.topbar {
  height: auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 18px;
  margin: 18px 18px 0;
  padding: 20px 24px;
  border-radius: var(--radius-lg);
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--bg-panel-strong) 84%, white 16%), var(--bg-panel)),
    radial-gradient(circle at top right, color-mix(in srgb, var(--accent-warm) 16%, transparent 84%), transparent 34%);
  border: 1px solid var(--line);
  backdrop-filter: blur(20px);
  box-shadow: var(--shadow-soft);
}

.topbar__left,
.topbar__right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.topbar__title {
  color: var(--text-strong);
  font-size: 24px;
  font-weight: 760;
  letter-spacing: -0.02em;
}

.topbar__meta {
  margin-top: 6px;
  color: var(--muted);
  line-height: 1.7;
}

.topbar__right {
  flex-wrap: wrap;
  justify-content: flex-end;
}

.topbar__insight {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--bg-elevated) 70%, transparent 30%);
  border: 1px solid var(--line-soft);
}

.topbar__insight-label {
  color: var(--muted);
  font-size: 12px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.theme-toggle {
  padding: 0;
  border: none;
  background: transparent;
  cursor: pointer;
}

.theme-toggle__track {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 116px;
  padding: 6px 10px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--bg-elevated) 86%, transparent 14%);
  border: 1px solid var(--line);
  box-shadow: inset 0 1px 0 color-mix(in srgb, white 18%, transparent 82%);
}

.theme-toggle__label {
  position: relative;
  z-index: 1;
  width: 34px;
  text-align: center;
  color: var(--muted);
  font-size: 12px;
  font-weight: 650;
}

.theme-toggle__thumb {
  position: absolute;
  left: 6px;
  width: 48px;
  height: calc(100% - 12px);
  border-radius: 999px;
  background: linear-gradient(135deg, color-mix(in srgb, var(--accent-warm) 68%, white 32%), color-mix(in srgb, var(--primary) 54%, white 46%));
  box-shadow: 0 12px 24px color-mix(in srgb, var(--primary-strong) 18%, transparent 82%);
  transition: transform var(--transition-base), background var(--transition-base);
}

.theme-toggle__thumb--dark {
  transform: translateX(52px);
  background: linear-gradient(135deg, color-mix(in srgb, var(--primary) 72%, white 28%), color-mix(in srgb, var(--secondary) 70%, transparent 30%));
}

.topbar__search {
  min-width: 250px;
}

.content {
  padding: 18px;
  width: 100%;
  max-width: 1680px;
}

.drawer {
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.welcome-card {
  display: grid;
  gap: 16px;
}

.welcome-card__title {
  margin: 0;
  color: var(--text-strong);
  font-size: clamp(26px, 2.2vw, 32px);
  letter-spacing: -0.03em;
}

.welcome-card__copy {
  margin: 0;
  color: var(--muted);
  line-height: 1.8;
}

.welcome-card__quote {
  margin: 0;
  padding: 18px 20px;
  border-radius: 20px;
  background: color-mix(in srgb, var(--primary) 10%, transparent 90%);
  border: 1px solid color-mix(in srgb, var(--primary) 18%, transparent 82%);
  color: var(--text-strong);
  line-height: 1.9;
  font-size: 15px;
}

.welcome-card__actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  flex-wrap: wrap;
}

:deep(.welcome-dialog .el-dialog) {
  border-radius: 28px;
}

:deep(.el-menu-item) {
  margin-bottom: 8px;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  height: auto;
  min-height: 72px;
  padding: 14px 16px !important;
  line-height: 1.4 !important;
  border-radius: 18px;
  border: 1px solid transparent;
  transition: transform var(--transition-fast), background var(--transition-base), border-color var(--transition-base);
}

:deep(.el-menu-item:hover) {
  transform: translateX(4px);
  background: color-mix(in srgb, var(--primary) 10%, transparent 90%) !important;
  border-color: var(--line-soft);
}

:deep(.el-menu-item.is-active) {
  background: linear-gradient(90deg, color-mix(in srgb, var(--primary) 16%, transparent 84%), color-mix(in srgb, var(--secondary) 8%, transparent 92%)) !important;
  border-color: var(--line);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, white 3%, transparent 97%);
}

@media (max-width: 1080px) {
  .topbar {
    margin: 14px 14px 0;
    padding: 16px 18px;
    flex-direction: column;
    align-items: stretch;
  }

  .topbar__left,
  .topbar__right {
    justify-content: space-between;
  }

  .topbar__search {
    min-width: 0;
    flex: 1;
  }

  .content {
    padding: 14px;
  }
}

@media (max-width: 720px) {
  .topbar__right {
    flex-direction: column;
    align-items: stretch;
  }

  .topbar__insight {
    justify-content: space-between;
  }
}
</style>
