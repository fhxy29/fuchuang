import { computed, ref } from 'vue';

export type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'career-theme-mode';
const theme = ref<ThemeMode>('dark');

export function initializeTheme() {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  theme.value = stored === 'light' || stored === 'dark' ? stored : (systemPrefersDark ? 'dark' : 'light');
  applyTheme(theme.value);
}

export function useTheme() {
  const isDark = computed(() => theme.value === 'dark');

  function setTheme(next: ThemeMode) {
    theme.value = next;
    applyTheme(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  }

  function toggleTheme() {
    setTheme(theme.value === 'dark' ? 'light' : 'dark');
  }

  return {
    theme,
    isDark,
    setTheme,
    toggleTheme
  };
}

function applyTheme(next: ThemeMode) {
  const root = document.documentElement;
  root.dataset.theme = next;
  root.style.colorScheme = next;
}
