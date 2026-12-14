/**
 * 深色模式主题管理
 * 支持：跟随系统 / 浅色 / 深色 三种模式，持久化到 localStorage
 * 通过 CSS 变量 + 根节点 class 实现全局主题切换
 */

const THEME_KEY = 'ageapp_theme_v1';
const THEME_MODES = ['auto', 'light', 'dark'];

/**
 * 获取保存的主题偏好
 * @returns {'auto'|'light'|'dark'}
 */
export function getThemeMode() {
  try {
    const mode = uni.getStorageSync(THEME_KEY);
    return THEME_MODES.includes(mode) ? mode : 'auto';
  } catch (e) {
    return 'auto';
  }
}

/**
 * 保存主题偏好
 * @param {'auto'|'light'|'dark'} mode
 */
export function setThemeMode(mode) {
  try {
    uni.setStorageSync(THEME_KEY, mode);
  } catch (e) {
    console.error('保存主题偏好失败', e);
  }
}

/**
 * 判断当前是否应为深色（解析 auto 模式）
 * @param {'auto'|'light'|'dark'} mode
 * @returns {boolean}
 */
export function isDarkMode(mode) {
  if (mode === 'dark') return true;
  if (mode === 'light') return false;
  // auto：跟随系统
  // #ifdef H5
  try {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch (e) {
    return false;
  }
  // #endif
  // #ifndef H5
  try {
    const info = uni.getSystemInfoSync();
    return info.theme === 'dark';
  } catch (e) {
    return false;
  }
  // #endif
}

/**
 * 应用主题到全局（切换 page.dark 类 + 导航栏颜色）
 * @param {'auto'|'light'|'dark'} mode
 */
export function applyTheme(mode) {
  const dark = isDarkMode(mode);
  // 导航栏
  const navColor = dark ? '#16213E' : '#6C5CE7';

  try {
    uni.setNavigationBarColor({
      frontColor: '#ffffff',
      backgroundColor: navColor,
      animation: { duration: 200, timingFunc: 'easeIn' }
    });
  } catch (e) {
    // 部分平台可能不支持，忽略
  }

  // 切换 page 根节点 class（CSS 变量由 App.vue 全局样式定义）
  // #ifdef H5
  try {
    const pageEl = document.querySelector('uni-page-wrapper') || document.body;
    if (dark) {
      pageEl.classList.add('dark');
      document.documentElement.classList.add('dark');
    } else {
      pageEl.classList.remove('dark');
      document.documentElement.classList.remove('dark');
    }
    document.documentElement.style.backgroundColor = dark ? '#1A1A2E' : '#F5F6FA';
    document.body.style.backgroundColor = dark ? '#1A1A2E' : '#F5F6FA';
  } catch (e) {
    // ignore
  }
  // #endif

  return { dark };
}

/**
 * 获取主题相关的 CSS 变量值
 * @param {boolean} dark
 * @returns {Object} CSS 变量映射
 */
export function getThemeVars(dark) {
  if (dark) {
    return {
      '--app-bg': '#1A1A2E',
      '--app-card': '#16213E',
      '--app-input-bg': '#0F3460',
      '--app-border': '#2A2A4A',
      '--app-text': '#EAEAEA',
      '--app-text-grey': '#A0A0B8',
      '--app-text-light': '#6C6C80',
      '--app-primary': '#A29BFE'
    };
  }
  return {
    '--app-bg': '#F5F6FA',
    '--app-card': '#FFFFFF',
    '--app-input-bg': '#F8F9FD',
    '--app-border': '#E8ECF4',
    '--app-text': '#2D3436',
    '--app-text-grey': '#636E72',
    '--app-text-light': '#B2BEC3',
    '--app-primary': '#6C5CE7'
  };
}

export { THEME_MODES };