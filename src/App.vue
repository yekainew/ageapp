<script>
import { getThemeMode, applyTheme } from './utils/theme.js';

export default {
  onLaunch: function () {
    console.log('App Launch');
    // 启动时应用保存的主题偏好
    const mode = getThemeMode();
    applyTheme(mode);
  },
  onShow: function () {
    console.log('App Show');
  },
  onHide: function () {
    console.log('App Hide');
  }
};
</script>

<style lang="scss">
@import 'uview-plus/index.scss';

/* 全局主题 CSS 变量（浅色为默认，深色由 JS 覆盖） */
page {
  /* 浅色主题（默认） */
  --app-bg: #F5F6FA;
  --app-card: #FFFFFF;
  --app-input-bg: #F8F9FD;
  --app-border: #E8ECF4;
  --app-text: #2D3436;
  --app-text-grey: #636E72;
  --app-text-light: #B2BEC3;
  --app-primary: #6C5CE7;

  background-color: var(--app-bg);
  color: var(--app-text);
  transition: background-color 0.3s ease, color 0.3s ease;
}

/* 深色主题覆盖（通过 page.dark 类触发，由 JS 设置） */
page.dark {
  --app-bg: #1A1A2E;
  --app-card: #16213E;
  --app-input-bg: #0F3460;
  --app-border: #2A2A4A;
  --app-text: #EAEAEA;
  --app-text-grey: #A0A0B8;
  --app-text-light: #6C6C80;
  --app-primary: #A29BFE;
}
</style>