<template>
  <view class="container">
    <!-- 头部装饰 -->
    <view class="header">
      <view class="header-bg"></view>
      <view class="header-content">
        <text class="subtitle">精确计算您的年龄 · 新历农历互转</text>
      </view>
    </view>

    <!-- 今日生日提示 -->
    <view v-if="birthdayToday" class="birthday-banner" @tap="goHistory">
      <text class="birthday-banner-text">🎂 今天是 {{ birthdayToday }} 的生日！点击查看记录送上祝福</text>
    </view>

    <!-- 主表单卡片 -->
    <view class="card">
      <!-- 姓名输入 -->
      <view class="form-item">
        <view class="label-row">
          <text class="label">姓名</text>
          <text class="label-hint">选填</text>
        </view>
        <u-input
          v-model="form.name"
          placeholder="请输入姓名（用于姓名打分）"
          border="surround"
          clearable
        />
      </view>

      <!-- 日历类型切换 -->
      <view class="form-item">
        <view class="label-row">
          <text class="label">出生日期</text>
          <view class="tab-switch">
            <view
              class="tab-item"
              :class="{ active: form.calendarType === 'solar' }"
              @tap="switchCalendar('solar')"
            >
              <text>新历</text>
            </view>
            <view
              class="tab-item"
              :class="{ active: form.calendarType === 'lunar' }"
              @tap="switchCalendar('lunar')"
            >
              <text>农历</text>
            </view>
          </view>
        </view>

        <!-- 新历选择 -->
        <view v-if="form.calendarType === 'solar'" class="picker-row">
          <u-datetime-picker
            :show="showSolarPicker"
            v-model="form.solarDate"
            mode="date"
            :start-year="1900"
            :end-year="currentYear"
            :closeOnClickOverlay="true"
            @confirm="onSolarConfirm"
            @close="showSolarPicker = false"
          >
            <template v-slot:trigger>
              <view class="picker-display" @click="showSolarPicker = true">
                <text class="picker-text">{{ solarDateText }}</text>
                <u-icon name="calendar-fill" color="#6C5CE7" size="20"></u-icon>
              </view>
            </template>
          </u-datetime-picker>
        </view>

        <!-- 农历选择 -->
        <view v-else class="lunar-picker">
          <view class="lunar-row">
            <picker
              mode="selector"
              :range="lunarYearRange"
              :value="lunarYearIndex"
              @change="onLunarYearChange"
            >
              <view class="picker-display">
                <text class="picker-text">{{ lunarYearText }}</text>
                <u-icon name="arrow-down" color="#6C5CE7" size="16"></u-icon>
              </view>
            </picker>
            <picker
              mode="selector"
              :range="lunarMonthRange"
              :value="lunarMonthIndex"
              @change="onLunarMonthChange"
            >
              <view class="picker-display">
                <text class="picker-text">{{ lunarMonthText }}</text>
                <u-icon name="arrow-down" color="#6C5CE7" size="16"></u-icon>
              </view>
            </picker>
            <picker
              mode="selector"
              :range="lunarDayRange"
              :value="lunarDayIndex"
              @change="onLunarDayChange"
            >
              <view class="picker-display">
                <text class="picker-text">{{ lunarDayText }}</text>
                <u-icon name="arrow-down" color="#6C5CE7" size="16"></u-icon>
              </view>
            </picker>
          </view>
          <view class="leap-row">
            <u-checkbox
              :checked="form.isLeapMonth"
              label="闰月"
              active-color="#6C5CE7"
              @change="onLeapChange"
            />
          </view>
        </view>

        <!-- 同步显示 -->
        <view v-if="form.calendarType === 'solar' && syncedLunar" class="sync-row">
          <text class="sync-label">农历：</text>
          <text class="sync-value">{{ syncedLunar }}</text>
        </view>
        <view v-else-if="form.calendarType === 'lunar' && syncedSolar" class="sync-row">
          <text class="sync-label">新历：</text>
          <text class="sync-value">{{ syncedSolar }}</text>
        </view>
      </view>

      <!-- 出生时间 -->
      <view class="form-item">
        <view class="label-row">
          <text class="label">出生时间</text>
          <text class="label-hint">精确到分钟，选填</text>
        </view>
        <view class="time-row">
          <picker
            mode="selector"
            :range="hourRange"
            :value="form.hour"
            @change="onHourChange"
          >
            <view class="time-picker">
              <text class="time-text">{{ String(form.hour).padStart(2, '0') }}</text>
              <text class="time-unit">时</text>
            </view>
          </picker>
          <text class="time-sep">:</text>
          <picker
            mode="selector"
            :range="minuteRange"
            :value="form.minute"
            @change="onMinuteChange"
          >
            <view class="time-picker">
              <text class="time-text">{{ String(form.minute).padStart(2, '0') }}</text>
              <text class="time-unit">分</text>
            </view>
          </picker>
          <view class="shichen-tag" v-if="shichenInfo">
            <text>{{ shichenInfo.name }}时 {{ shichenInfo.range }}</text>
          </view>
        </view>
      </view>

      <!-- 计算按钮 -->
      <view class="btn-row">
        <u-button
          type="primary"
          text="立即计算"
          shape="circle"
          :loading="calculating"
          @click="doCalculate"
        />
      </view>
    </view>

    <!-- 快捷入口 -->
    <view class="quick-row">
      <view class="quick-item" @tap="goHistory">
        <u-icon name="clock" color="#6C5CE7" size="22"></u-icon>
        <text class="quick-text">历史记录</text>
        <view class="badge" v-if="historyCount > 0">{{ historyCount }}</view>
      </view>
      <view class="quick-item" @tap="toggleTheme">
        <u-icon :name="isDark ? 'star-fill' : 'star'" :color="isDark ? '#FDCB6E' : '#6C5CE7'" size="22"></u-icon>
        <text class="quick-text">{{ isDark ? '深色模式' : '浅色模式' }}</text>
      </view>
      <view class="quick-item" @tap="togglePrivate">
        <u-icon :name="privateMode ? 'eye-off' : 'eye'" :color="privateMode ? '#E17055' : '#6C5CE7'" size="22"></u-icon>
        <text class="quick-text">{{ privateMode ? '隐私模式' : '无痕计算' }}</text>
      </view>
      <view class="quick-item" @tap="clearAll">
        <u-icon name="trash" color="#E17055" size="22"></u-icon>
        <text class="quick-text">清空数据</text>
      </view>
    </view>

    <!-- 隐私模式提示 -->
    <view v-if="privateMode" class="private-tip">
      <text class="private-tip-text">🔒 隐私模式已开启：计算结果不会保存到历史记录</text>
    </view>

    <!-- 版本信息 -->
    <view class="footer">
      <text class="footer-text">年龄计算器 v1.0 · 新历农历互转</text>
    </view>
  </view>
</template>

<script>
import { getFullBirthdayInfo, calcExactAge } from '../../utils/age.js';
import { Solar, Lunar } from 'lunar-javascript';
import { solarToLunar, lunarToSolar, getShiChen } from '../../utils/lunar.js';
import { getHistory, addHistory, clearHistory, formatDate } from '../../utils/history.js';
import { getThemeMode, setThemeMode, applyTheme, isDarkMode } from '../../utils/theme.js';

const LUNAR_MONTH_NAMES = ['', '正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '腊月'];
const LUNAR_DAY_NAMES = ['初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
  '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
  '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十'];

export default {
  data() {
    const now = new Date();
    return {
      currentYear: now.getFullYear(),
      form: {
        name: '',
        calendarType: 'solar', // solar | lunar
        solarDate: this.formatDateForPicker(now),
        lunarYear: 1990,
        lunarMonth: 1,
        lunarDay: 1,
        isLeapMonth: false,
        hour: 12,
        minute: 0
      },
      // 农历范围
      lunarYearRange: this.buildYearRange(1900, now.getFullYear()),
      lunarMonthRange: Array.from({ length: 12 }, (_, i) => LUNAR_MONTH_NAMES[i + 1]),
      hourRange: Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0')),
      minuteRange: Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0')),
      // 同步显示
      syncedLunar: '',
      syncedSolar: '',
      // 状态
      calculating: false,
      historyCount: 0,
      shichenInfo: null,
      // 主题
      isDark: false,
      themeMode: 'auto',
      // 隐私模式（无痕计算，不保存历史记录）
      privateMode: false,
      // 今日生日提示
      birthdayToday: '',
      // 新历日期选择器显隐
      showSolarPicker: false
    };
  },
  computed: {
    solarDateText() {
      if (!this.form.solarDate) return '请选择日期';
      return this.form.solarDate;
    },
    lunarYearText() {
      return this.form.lunarYear + '年';
    },
    lunarMonthText() {
      const m = this.form.isLeapMonth ? '闰' + this.form.lunarMonth : this.form.lunarMonth;
      return LUNAR_MONTH_NAMES[m] || (m + '月');
    },
    lunarDayText() {
      return LUNAR_DAY_NAMES[this.form.lunarDay - 1] || (this.form.lunarDay + '日');
    },
    lunarYearIndex() {
      return this.lunarYearRange.indexOf(this.form.lunarYear);
    },
    lunarMonthIndex() {
      return this.form.lunarMonth - 1;
    },
    lunarDayIndex() {
      return this.form.lunarDay - 1;
    },
    lunarMaxDay() {
      // 动态获取当前选中农历月的实际天数（29或30天）
      // 通过阳历反推：从农历月初开始，逐日检查直到月份变化
      try {
        const m = this.form.isLeapMonth ? -this.form.lunarMonth : this.form.lunarMonth;
        const l1 = Lunar.fromYmd(this.form.lunarYear, m, 1);
        const solar1 = l1.getSolar();
        let d = new Date(solar1.getYear(), solar1.getMonth() - 1, solar1.getDay());
        for (let i = 0; i < 35; i++) {
          const check = Solar.fromDate(d).getLunar();
          if (check.getMonth() !== m || check.getYear() !== this.form.lunarYear) {
            return i; // 前一天是月底
          }
          d.setDate(d.getDate() + 1);
        }
        return 30;
      } catch (e) {
        return 30;
      }
    },
    lunarDayRange() {
      return LUNAR_DAY_NAMES.slice(0, this.lunarMaxDay);
    }
  },
  watch: {
    lunarMaxDay(newMax) {
      // 切换农历月/闰月时，若当前日超出该月天数则自动修正
      if (this.form.lunarDay > newMax) {
        this.form.lunarDay = newMax;
        this.updateSync();
      }
    }
  },
  onLoad() {
    this.historyCount = getHistory().length;
    this.updateSync();
    this.updateShichen();
    // 初始化主题
    this.themeMode = getThemeMode();
    this.isDark = isDarkMode(this.themeMode);
    // 检测今日生日
    this.checkBirthdayToday();
    // 检查 URL 参数（分享链接进入）
    this.checkShareParams();
  },
  methods: {
    togglePrivate() {
      this.privateMode = !this.privateMode;
      uni.showToast({
        title: this.privateMode ? '隐私模式已开启' : '隐私模式已关闭',
        icon: 'none'
      });
    },
    toggleTheme() {
      // 循环切换：auto -> light -> dark -> auto
      const cycle = { auto: 'light', light: 'dark', dark: 'auto' };
      this.themeMode = cycle[this.themeMode] || 'auto';
      setThemeMode(this.themeMode);
      const result = applyTheme(this.themeMode);
      this.isDark = result.dark;
      const labelMap = { auto: '跟随系统', light: '浅色模式', dark: '深色模式' };
      uni.showToast({ title: labelMap[this.themeMode], icon: 'none' });
    },
    formatDateForPicker(date) {
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, '0');
      const d = String(date.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    },
    checkBirthdayToday() {
      // 检测历史记录中今天是否某人生日（新历或农历）
      const history = getHistory();
      if (history.length === 0) return;
      const now = new Date();
      const todayM = now.getMonth() + 1;
      const todayD = now.getDate();
      const todayStr = formatDate(now); // YYYY-MM-DD
      for (const item of history) {
        if (!item.birthDate) continue;
        // 新历生日：月日匹配
        if (item.calendarType !== 'lunar') {
          const parts = item.birthDate.split('-');
          if (parts.length === 3 && parseInt(parts[1]) === todayM && parseInt(parts[2]) === todayD) {
            this.birthdayToday = item.name || '一位好友';
            return;
          }
        } else {
          // 农历生日：转换今年农历月日对比
          try {
            const lunar = Lunar.fromDate(now);
            if (lunar.getMonth() === item.lunarMonth && lunar.getDay() === item.lunarDay) {
              this.birthdayToday = item.name || '一位好友';
              return;
            }
          } catch (e) { /* ignore */ }
        }
      }
      this.birthdayToday = '';
    },
    buildYearRange(start, end) {
      const arr = [];
      for (let y = end; y >= start; y--) arr.push(y);
      return arr;
    },
    switchCalendar(type) {
      this.form.calendarType = type;
      this.updateSync();
    },
    onSolarConfirm(e) {
      this.form.solarDate = e.value;
      this.showSolarPicker = false;
      this.updateSync();
    },
    onLunarYearChange(e) {
      this.form.lunarYear = this.lunarYearRange[e.detail.value];
      this.updateSync();
    },
    onLunarMonthChange(e) {
      this.form.lunarMonth = e.detail.value + 1;
      this.updateSync();
    },
    onLunarDayChange(e) {
      this.form.lunarDay = e.detail.value + 1;
      this.updateSync();
    },
    onLeapChange(e) {
      this.form.isLeapMonth = e.detail.checked;
      this.updateSync();
    },
    onHourChange(e) {
      this.form.hour = e.detail.value;
      this.updateShichen();
    },
    onMinuteChange(e) {
      this.form.minute = e.detail.value;
    },
    updateShichen() {
      this.shichenInfo = getShiChen(this.form.hour);
    },
    updateSync() {
      try {
        if (this.form.calendarType === 'solar') {
          const date = new Date(this.form.solarDate + 'T12:00:00');
          const info = solarToLunar(date);
          this.syncedLunar = `${info.yearInChinese}年${info.monthInChinese}${info.dayInChinese}`;
        } else {
          const lunarMonth = this.form.isLeapMonth ? -this.form.lunarMonth : this.form.lunarMonth;
          const info = lunarToSolar(this.form.lunarYear, lunarMonth, this.form.lunarDay);
          this.syncedSolar = `${info.year}-${String(info.month).padStart(2, '0')}-${String(info.day).padStart(2, '0')}`;
        }
      } catch (e) {
        this.syncedLunar = '';
        this.syncedSolar = '';
      }
    },
    checkShareParams() {
      // #ifdef H5
      const params = new URLSearchParams(window.location.search);
      if (params.get('birth') || params.get('ly')) {
        // 从分享链接进入，自动填充
        const name = params.get('name');
        const birth = params.get('birth');
        const hour = parseInt(params.get('hour')) || 12;
        const minute = parseInt(params.get('minute')) || 0;
        const cal = params.get('cal');
        const ly = params.get('ly');
        const lm = params.get('lm');
        const ld = params.get('ld');
        if (name) this.form.name = name;
        if (cal === 'lunar' && ly && lm && ld) {
          this.form.calendarType = 'lunar';
          this.form.lunarYear = parseInt(ly);
          this.form.lunarMonth = parseInt(lm);
          this.form.lunarDay = parseInt(ld);
        } else if (birth) {
          this.form.solarDate = birth;
        }
        this.form.hour = hour;
        this.form.minute = minute;
        this.updateSync();
        this.updateShichen();
      }
      // #endif
    },
    doCalculate() {
      if (this.calculating) return;
      this.calculating = true;

      try {
        let birthDate;
        if (this.form.calendarType === 'solar') {
          birthDate = new Date(this.form.solarDate + 'T12:00:00');
          if (isNaN(birthDate.getTime())) {
            uni.showToast({ title: '请选择有效的出生日期', icon: 'none' });
            this.calculating = false;
            return;
          }
        } else {
          const lunarMonth = this.form.isLeapMonth ? -this.form.lunarMonth : this.form.lunarMonth;
          const info = lunarToSolar(this.form.lunarYear, lunarMonth, this.form.lunarDay, this.form.hour, this.form.minute);
          birthDate = new Date(info.year, info.month - 1, info.day, this.form.hour, this.form.minute, 0);
        }

        // 计算年龄
        const age = calcExactAge(birthDate);
        const fullInfo = getFullBirthdayInfo(
          birthDate,
          this.form.name,
          this.form.hour,
          this.form.minute
        );

        // 保存历史记录（隐私模式下跳过）
        if (!this.privateMode) {
          const record = {
            name: this.form.name,
            birthDate: this.form.calendarType === 'solar'
              ? this.form.solarDate
              : `${this.form.lunarYear}-${this.form.lunarMonth}-${this.form.lunarDay}`,
            calendarType: this.form.calendarType,
            lunarYear: this.form.lunarYear,
            lunarMonth: this.form.lunarMonth,
            lunarDay: this.form.lunarDay,
            isLeapMonth: this.form.isLeapMonth,
            hour: this.form.hour,
            minute: this.form.minute,
            result: {
              years: age.years,
              months: age.months,
              days: age.days,
              totalDays: age.totalDays,
              constellation: fullInfo.constellation.name,
              zodiac: fullInfo.zodiac.name,
              fiveElements: fullInfo.fiveElements,
              nameScore: fullInfo.nameScore.score,
              lunarDisplay: `${fullInfo.lunar.yearInChinese}年${fullInfo.lunar.monthInChinese}${fullInfo.lunar.dayInChinese}`,
              solarDisplay: `${fullInfo.solar.year}-${String(fullInfo.solar.month).padStart(2, '0')}-${String(fullInfo.solar.day).padStart(2, '0')}`
            }
          };
          addHistory(record);
        }

        // 跳转到结果页（携带隐私标记）
        uni.navigateTo({
          url: `/pages/result/result?data=${encodeURIComponent(JSON.stringify({
            form: this.form,
            age,
            fullInfo,
            private: this.privateMode
          }))}`
        });
      } catch (e) {
        console.error('计算失败', e);
        uni.showToast({ title: '计算出错，请检查输入', icon: 'none' });
      } finally {
        this.calculating = false;
        this.historyCount = getHistory().length;
      }
    },
    goHistory() {
      uni.navigateTo({ url: '/pages/history/history' });
    },
    clearAll() {
      uni.showModal({
        title: '提示',
        content: '确定要清空所有历史记录吗？',
        success: (res) => {
          if (res.confirm) {
            clearHistory();
            this.historyCount = 0;
            uni.showToast({ title: '已清空', icon: 'success' });
          }
        }
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.container {
  min-height: 100vh;
  padding-bottom: 40rpx;
}

/* 头部 */
.header {
  position: relative;
  height: 160rpx;
  overflow: hidden;
}
.header-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 160rpx;
  background: linear-gradient(135deg, #6C5CE7 0%, #A29BFE 100%);
  border-radius: 0 0 32rpx 32rpx;
}
.header-content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 160rpx;
}
.title {
  font-size: 36rpx;
  font-weight: bold;
  color: #FFFFFF;
  letter-spacing: 3rpx;
}
.subtitle {
  margin-top: 8rpx;
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.85);
}

/* 卡片 */
.card {
  margin: -30rpx 30rpx 0;
  padding: 30rpx;
  background: var(--app-card, #FFFFFF);
  border-radius: 24rpx;
  box-shadow: 0 8rpx 30rpx rgba(108, 92, 231, 0.12);
  transition: background-color 0.3s ease;
}

/* 表单 */
.form-item {
  margin-bottom: 36rpx;
}
.label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16rpx;
}
.label {
  font-size: 28rpx;
  font-weight: bold;
  color: var(--app-text, #2D3436);
}
.label-hint {
  font-size: 22rpx;
  color: var(--app-text-light, #B2BEC3);
}

/* Tab 切换 */
.tab-switch {
  display: flex;
  background: var(--app-bg, #F5F6FA);
  border-radius: 16rpx;
  padding: 4rpx;
}
.tab-item {
  padding: 10rpx 28rpx;
  border-radius: 12rpx;
  font-size: 24rpx;
  color: var(--app-text-grey, #636E72);
  transition: all 0.2s;
}
.tab-item.active {
  background: #6C5CE7;
  color: #FFFFFF;
  font-weight: bold;
}

/* 日期选择 */
.picker-row {
  .picker-display {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20rpx 24rpx;
    background: var(--app-input-bg, #F8F9FD);
    border-radius: 16rpx;
    border: 2rpx solid var(--app-border, #E8ECF4);
  }
  .picker-text {
    font-size: 28rpx;
    color: var(--app-text, #2D3436);
  }
}

/* 农历选择 */
.lunar-picker {
  .lunar-row {
    display: flex;
    gap: 16rpx;
    .picker-display {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8rpx;
      padding: 20rpx 12rpx;
      background: var(--app-input-bg, #F8F9FD);
      border-radius: 16rpx;
      border: 2rpx solid var(--app-border, #E8ECF4);
    }
    .picker-text {
      font-size: 24rpx;
      color: var(--app-text, #2D3436);
      white-space: nowrap;
    }
  }
  .leap-row {
    margin-top: 16rpx;
    display: flex;
    justify-content: flex-start;
  }
}

/* 同步显示 */
.sync-row {
  margin-top: 20rpx;
  padding: 16rpx 24rpx;
  background: linear-gradient(90deg, rgba(108, 92, 231, 0.08) 0%, rgba(162, 155, 254, 0.08) 100%);
  border-radius: 12rpx;
  display: flex;
  align-items: center;
}
.sync-label {
  font-size: 24rpx;
  color: var(--app-primary, #6C5CE7);
  font-weight: bold;
}
.sync-value {
  margin-left: 12rpx;
  font-size: 24rpx;
  color: var(--app-text, #2D3436);
}

/* 时间选择 */
.time-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
}
.time-picker {
  display: flex;
  align-items: baseline;
  justify-content: center;
  padding: 20rpx 32rpx;
  background: var(--app-input-bg, #F8F9FD);
  border-radius: 16rpx;
  border: 2rpx solid var(--app-border, #E8ECF4);
  min-width: 120rpx;
}
.time-text {
  font-size: 36rpx;
  font-weight: bold;
  color: var(--app-text, #2D3436);
}
.time-unit {
  margin-left: 8rpx;
  font-size: 24rpx;
  color: var(--app-text-grey, #636E72);
}
.time-sep {
  font-size: 36rpx;
  font-weight: bold;
  color: var(--app-primary, #6C5CE7);
}
.shichen-tag {
  margin-left: auto;
  padding: 10rpx 20rpx;
  background: rgba(108, 92, 231, 0.1);
  border-radius: 20rpx;
  font-size: 22rpx;
  color: var(--app-primary, #6C5CE7);
}

/* 按钮 */
.btn-row {
  margin-top: 20rpx;
}

/* 快捷入口 */
.quick-row {
  margin: 30rpx 30rpx 0;
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
}
.quick-item {
  position: relative;
  width: calc(50% - 10rpx);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  padding: 24rpx 12rpx;
  background: var(--app-card, #FFFFFF);
  border-radius: 20rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
  transition: background-color 0.3s ease;
  overflow: hidden;
}
.quick-text {
  font-size: 26rpx;
  color: var(--app-text, #2D3436);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.badge {
  position: absolute;
  top: 12rpx;
  right: 24rpx;
  min-width: 32rpx;
  height: 32rpx;
  line-height: 32rpx;
  text-align: center;
  background: #E17055;
  color: #FFFFFF;
  font-size: 20rpx;
  border-radius: 16rpx;
  padding: 0 8rpx;
}

/* 今日生日横幅 */
.birthday-banner {
  margin: 20rpx 30rpx 0;
  padding: 18rpx 24rpx;
  background: linear-gradient(90deg, rgba(253, 203, 110, 0.25) 0%, rgba(225, 112, 85, 0.15) 100%);
  border-radius: 14rpx;
  text-align: center;
}
.birthday-banner-text {
  font-size: 24rpx;
  color: #E17055;
  font-weight: 500;
}

/* 隐私模式提示 */
.private-tip {
  margin: 20rpx 30rpx 0;
  padding: 16rpx 24rpx;
  background: rgba(225, 112, 85, 0.08);
  border-radius: 12rpx;
  text-align: center;
}
.private-tip-text {
  font-size: 22rpx;
  color: #E17055;
}

/* 底部 */
.footer {
  margin-top: 60rpx;
  text-align: center;
}
.footer-text {
  font-size: 22rpx;
  color: var(--app-text-light, #B2BEC3);
}
</style>