<template>
  <view class="container">
    <!-- 头部统计 -->
    <view class="header">
      <view class="stat-item">
        <text class="stat-num">{{ history.length }}</text>
        <text class="stat-label">条记录</text>
      </view>
      <view class="stat-divider"></view>
      <view class="stat-item">
        <text class="stat-num">{{ historyCount }}</text>
        <text class="stat-label">已保存</text>
      </view>
      <view class="stat-divider"></view>
      <view class="stat-item" @tap="exportData">
        <u-icon name="download" color="#00B894" size="20"></u-icon>
        <text class="stat-label" style="color:#00B894">导出</text>
      </view>
      <view class="stat-divider"></view>
      <view class="stat-item" @tap="importData">
        <u-icon name="download" color="#6C5CE7" size="20"></u-icon>
        <text class="stat-label" style="color:#6C5CE7">导入</text>
      </view>
      <view class="stat-divider"></view>
      <view class="stat-item" @tap="clearAll">
        <u-icon name="trash" color="#E17055" size="20"></u-icon>
        <text class="stat-label" style="color:#E17055">清空</text>
      </view>
    </view>

    <!-- 空状态 -->
    <view v-if="history.length === 0" class="empty">
      <view class="empty-icon">
        <u-icon name="file-text" color="#B2BEC3" size="64"></u-icon>
      </view>
      <text class="empty-text">暂无历史记录</text>
      <text class="empty-hint">计算年龄后会自动保存在这里</text>
      <u-button
        text="去计算"
        type="primary"
        shape="circle"
        custom-style="margin-top:30rpx;width:240rpx;"
        @click="goHome"
      />
    </view>

    <!-- 历史列表 -->
    <view v-else class="list">
      <view
        class="history-item"
        v-for="(item, idx) in history"
        :key="item.id || idx"
        @tap="viewDetail(item)"
      >
        <!-- 左侧头像 -->
        <view class="avatar" :style="{ background: getAvatarColor(item) }">
          <text class="avatar-text">{{ (item.name || '匿名').slice(0, 1) }}</text>
        </view>

        <!-- 中间信息 -->
        <view class="item-info">
          <view class="item-top">
            <text class="item-name">{{ item.name || '匿名用户' }}</text>
            <view class="item-badge" :class="item.calendarType === 'lunar' ? 'badge-lunar' : 'badge-solar'">
              <text>{{ item.calendarType === 'lunar' ? '农历' : '新历' }}</text>
            </view>
          </view>
          <text class="item-birth">{{ item.birthDate }} {{ item.hour !== undefined ? formatTime(item.hour, item.minute) : '' }}</text>
          <view class="item-result" v-if="item.result">
            <text class="result-age">{{ item.result.years }}岁{{ item.result.months }}个月{{ item.result.days }}天</text>
            <text class="result-extra">{{ item.result.constellation }} · 属{{ item.result.zodiac }}</text>
          </view>
        </view>

        <!-- 右侧操作 -->
        <view class="item-actions">
          <view class="action-btn" @tap.stop="editItem(item)">
            <u-icon name="edit-pen" color="#6C5CE7" size="18"></u-icon>
          </view>
          <view class="action-btn" @tap.stop="deleteItem(item)">
            <u-icon name="trash" color="#E17055" size="18"></u-icon>
          </view>
        </view>
      </view>
    </view>

    <!-- 编辑弹窗 -->
    <u-popup :show="showEdit" mode="bottom" border-radius="24" @close="closeEdit">
      <view class="edit-popup">
        <view class="edit-header">
          <text class="edit-title">编辑记录</text>
          <view class="edit-close" @tap="closeEdit">
            <u-icon name="close" color="#B2BEC3" size="20"></u-icon>
          </view>
        </view>

        <view class="edit-form">
          <view class="edit-item">
            <text class="edit-label">姓名</text>
            <u-input
              v-model="editForm.name"
              placeholder="请输入姓名"
              border="surround"
              clearable
            />
          </view>

          <view class="edit-item">
            <text class="edit-label">出生日期（新历）</text>
            <u-datetime-picker
              :show="showEditPicker"
              v-model="editForm.birthDate"
              mode="date"
              :start-year="1900"
              :end-year="currentYear"
              :closeOnClickOverlay="true"
              @confirm="onEditDateConfirm"
              @close="showEditPicker = false"
            >
              <template v-slot:trigger>
                <view class="picker-display" @click="showEditPicker = true">
                  <text class="picker-text">{{ editForm.birthDate || '请选择' }}</text>
                  <u-icon name="calendar-fill" color="#6C5CE7" size="18"></u-icon>
                </view>
              </template>
            </u-datetime-picker>
          </view>

          <view class="edit-item">
            <text class="edit-label">出生时间</text>
            <view class="edit-time-row">
              <picker mode="selector" :range="hourRange" :value="editForm.hour" @change="onEditHourChange">
                <view class="time-picker">
                  <text class="time-text">{{ String(editForm.hour).padStart(2, '0') }}</text>
                  <text class="time-unit">时</text>
                </view>
              </picker>
              <text class="time-sep">:</text>
              <picker mode="selector" :range="minuteRange" :value="editForm.minute" @change="onEditMinuteChange">
                <view class="time-picker">
                  <text class="time-text">{{ String(editForm.minute).padStart(2, '0') }}</text>
                  <text class="time-unit">分</text>
                </view>
              </picker>
            </view>
          </view>
        </view>

        <view class="edit-actions">
          <u-button text="取消" shape="circle" plain color="#636E72" custom-style="flex:1;" @click="closeEdit" />
          <u-button text="保存" type="primary" shape="circle" custom-style="flex:1;margin-left:20rpx;" @click="saveEdit" />
        </view>
      </view>
    </u-popup>

    <!-- 删除确认 -->
    <u-modal
      :show="showDeleteConfirm"
      title="删除记录"
      :content="`确定要删除 ${deleteTarget?.name || '这条'} 的记录吗？`"
      show-cancel-button
      @confirm="confirmDelete"
      @cancel="cancelDelete"
    />
  </view>
</template>

<script>
import { getHistory, updateHistory, deleteHistory, clearHistory, formatTime, formatDate, exportHistory, importHistory, downloadJson } from '../../utils/history.js';
import { getFullBirthdayInfo, calcExactAge } from '../../utils/age.js';
import { solarToLunar, lunarToSolar } from '../../utils/lunar.js';

const AVATAR_COLORS = ['#6C5CE7', '#00B894', '#E17055', '#FDCB6E', '#74B9FF', '#A29BFE', '#FD79A8', '#00CEC9'];

export default {
  data() {
    return {
      history: [],
      historyCount: 10,
      currentYear: new Date().getFullYear(),
      hourRange: Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0')),
      minuteRange: Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0')),
      // 编辑
      showEdit: false,
      showEditPicker: false,
      editTarget: null,
      editForm: { name: '', birthDate: '', hour: 12, minute: 0 },
      // 删除
      showDeleteConfirm: false,
      deleteTarget: null
    };
  },
  onLoad() {
    this.loadHistory();
  },
  onShow() {
    this.loadHistory();
  },
  methods: {
    formatTime,
    loadHistory() {
      this.history = getHistory();
      this.historyCount = 10;
    },
    getAvatarColor(item) {
      const str = (item.name || '匿名') + (item.birthDate || '');
      let hash = 0;
      for (let i = 0; i < str.length; i++) {
        hash = ((hash << 5) - hash) + str.charCodeAt(i);
        hash |= 0;
      }
      return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
    },
    viewDetail(item) {
      // 重新计算并跳转结果
      try {
        let birthDate;
        if (item.calendarType === 'lunar') {
          const lunarMonth = item.isLeapMonth ? -item.lunarMonth : item.lunarMonth;
          const info = lunarToSolar(item.lunarYear, lunarMonth, item.lunarDay, item.hour, item.minute);
          birthDate = new Date(info.year, info.month - 1, info.day, item.hour, item.minute, 0);
        } else {
          birthDate = new Date(item.birthDate + 'T12:00:00');
        }
        const age = calcExactAge(birthDate);
        const fullInfo = getFullBirthdayInfo(birthDate, item.name, item.hour, item.minute);
        uni.navigateTo({
          url: `/pages/result/result?data=${encodeURIComponent(JSON.stringify({
            form: { name: item.name, hour: item.hour, minute: item.minute, calendarType: item.calendarType },
            age,
            fullInfo,
            birthDate: item.birthDate
          }))}`
        });
      } catch (e) {
        uni.showToast({ title: '加载失败', icon: 'none' });
      }
    },
    editItem(item) {
      this.editTarget = item;
      this.editForm = {
        name: item.name || '',
        birthDate: item.birthDate || '',
        hour: item.hour !== undefined ? item.hour : 12,
        minute: item.minute !== undefined ? item.minute : 0
      };
      this.showEdit = true;
    },
    closeEdit() {
      this.showEdit = false;
      this.editTarget = null;
    },
    onEditDateConfirm(e) {
      this.editForm.birthDate = e.value;
      this.showEditPicker = false;
    },
    onEditHourChange(e) {
      this.editForm.hour = e.detail.value;
    },
    onEditMinuteChange(e) {
      this.editForm.minute = e.detail.value;
    },
    saveEdit() {
      if (!this.editTarget) return;
      if (!this.editForm.birthDate) {
        uni.showToast({ title: '请选择出生日期', icon: 'none' });
        return;
      }
      // 重新计算结果
      try {
        const birthDate = new Date(this.editForm.birthDate + 'T12:00:00');
        const age = calcExactAge(birthDate);
        const fullInfo = getFullBirthdayInfo(birthDate, this.editForm.name, this.editForm.hour, this.editForm.minute);
        const updated = {
          name: this.editForm.name,
          birthDate: this.editForm.birthDate,
          hour: this.editForm.hour,
          minute: this.editForm.minute,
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
        updateHistory(this.editTarget.id, updated);
        this.loadHistory();
        this.closeEdit();
        uni.showToast({ title: '已更新', icon: 'success' });
      } catch (e) {
        uni.showToast({ title: '保存失败', icon: 'none' });
      }
    },
    deleteItem(item) {
      this.deleteTarget = item;
      this.showDeleteConfirm = true;
    },
    confirmDelete() {
      if (this.deleteTarget) {
        deleteHistory(this.deleteTarget.id);
        this.loadHistory();
        uni.showToast({ title: '已删除', icon: 'success' });
      }
      this.showDeleteConfirm = false;
      this.deleteTarget = null;
    },
    cancelDelete() {
      this.showDeleteConfirm = false;
      this.deleteTarget = null;
    },
    exportData() {
      if (this.history.length === 0) {
        uni.showToast({ title: '暂无记录可导出', icon: 'none' });
        return;
      }
      const json = exportHistory();
      const filename = `ageapp-history-${formatDate(new Date())}.json`;
      // #ifdef H5
      const ok = downloadJson(json, filename);
      if (ok) {
        uni.showToast({ title: '已导出 JSON 文件', icon: 'success' });
      } else {
        uni.showModal({ title: '导出失败', content: '请手动复制下方内容保存', showCancel: false });
      }
      // #endif
      // #ifndef H5
      // 小程序端：复制到剪贴板
      uni.setClipboardData({
        data: json,
        success: () => uni.showToast({ title: '已复制到剪贴板，请保存', icon: 'none', duration: 2000 }),
        fail: () => uni.showToast({ title: '导出失败', icon: 'none' })
      });
      // #endif
    },
    importData() {
      // #ifdef H5
      // H5 端：通过文件选择器导入
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json,application/json';
      input.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const result = importHistory(reader.result);
          if (result.success) {
            this.loadHistory();
            uni.showToast({ title: result.message, icon: 'success' });
          } else {
            uni.showToast({ title: result.message, icon: 'none' });
          }
        };
        reader.onerror = () => uni.showToast({ title: '文件读取失败', icon: 'none' });
        reader.readAsText(file);
      };
      input.click();
      // #endif
      // #ifndef H5
      // 小程序端：粘贴 JSON 导入
      uni.showModal({
        title: '导入记录',
        editable: true,
        placeholderText: '请粘贴之前导出的 JSON 内容',
        success: (res) => {
          if (res.confirm && res.content) {
            const result = importHistory(res.content);
            if (result.success) {
              this.loadHistory();
              uni.showToast({ title: result.message, icon: 'success' });
            } else {
              uni.showToast({ title: result.message, icon: 'none' });
            }
          }
        }
      });
      // #endif
    },
    clearAll() {
      if (this.history.length === 0) {
        uni.showToast({ title: '暂无记录', icon: 'none' });
        return;
      }
      uni.showModal({
        title: '清空记录',
        content: '确定要清空所有历史记录吗？此操作不可恢复。',
        confirmColor: '#E17055',
        success: (res) => {
          if (res.confirm) {
            clearHistory();
            this.loadHistory();
            uni.showToast({ title: '已清空', icon: 'success' });
          }
        }
      });
    },
    goHome() {
      uni.reLaunch({ url: '/pages/index/index' });
    }
  }
};
</script>

<style lang="scss" scoped>
.container {
  min-height: 100vh;
  padding-bottom: 40rpx;
}

/* 头部统计 */
.header {
  display: flex;
  align-items: center;
  justify-content: space-around;
  margin: 24rpx 30rpx;
  padding: 28rpx;
  background: linear-gradient(135deg, #6C5CE7 0%, #A29BFE 100%);
  border-radius: 24rpx;
}
.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}
.stat-num {
  font-size: 40rpx;
  font-weight: bold;
  color: #FFFFFF;
}
.stat-label {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.8);
}
.stat-divider {
  width: 2rpx;
  height: 60rpx;
  background: rgba(255, 255, 255, 0.3);
}

/* 空状态 */
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 120rpx 40rpx;
}
.empty-icon {
  margin-bottom: 30rpx;
}
.empty-text {
  font-size: 30rpx;
  color: var(--app-text-grey, #636E72);
  margin-bottom: 12rpx;
}
.empty-hint {
  font-size: 24rpx;
  color: var(--app-text-light, #B2BEC3);
}

/* 历史列表 */
.list {
  padding: 0 30rpx;
}
.history-item {
  display: flex;
  align-items: center;
  gap: 20rpx;
  margin-bottom: 20rpx;
  padding: 24rpx;
  background: var(--app-card, #FFFFFF);
  border-radius: 20rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.04);
}
.avatar {
  flex-shrink: 0;
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.avatar-text {
  font-size: 32rpx;
  font-weight: bold;
  color: #FFFFFF;
}
.item-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  min-width: 0;
}
.item-top {
  display: flex;
  align-items: center;
  gap: 12rpx;
}
.item-name {
  font-size: 28rpx;
  font-weight: bold;
  color: var(--app-text, #2D3436);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.item-badge {
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
  font-size: 18rpx;
}
.badge-solar {
  background: rgba(108, 92, 231, 0.1);
  color: #6C5CE7;
}
.badge-lunar {
  background: rgba(253, 203, 110, 0.2);
  color: #E17055;
}
.item-birth {
  font-size: 22rpx;
  color: var(--app-text-light, #B2BEC3);
}
.item-result {
  display: flex;
  align-items: baseline;
  gap: 16rpx;
}
.result-age {
  font-size: 24rpx;
  font-weight: bold;
  color: #6C5CE7;
}
.result-extra {
  font-size: 20rpx;
  color: var(--app-text-light, #B2BEC3);
}
.item-actions {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}
.action-btn {
  padding: 8rpx;
}

/* 编辑弹窗 */
.edit-popup {
  padding: 30rpx;
}
.edit-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 30rpx;
}
.edit-title {
  font-size: 32rpx;
  font-weight: bold;
  color: var(--app-text, #2D3436);
}
.edit-close {
  padding: 8rpx;
}
.edit-form {
  margin-bottom: 30rpx;
}
.edit-item {
  margin-bottom: 24rpx;
}
.edit-label {
  display: block;
  font-size: 24rpx;
  color: var(--app-text-grey, #636E72);
  margin-bottom: 12rpx;
}
.picker-display {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18rpx 24rpx;
  background: var(--app-input-bg, #F8F9FD);
  border-radius: 14rpx;
  border: 2rpx solid #E8ECF4;
}
.picker-text {
  font-size: 26rpx;
  color: var(--app-text, #2D3436);
}
.edit-time-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
}
.time-picker {
  display: flex;
  align-items: baseline;
  justify-content: center;
  padding: 18rpx 28rpx;
  background: var(--app-input-bg, #F8F9FD);
  border-radius: 14rpx;
  border: 2rpx solid #E8ECF4;
  min-width: 100rpx;
}
.time-text {
  font-size: 32rpx;
  font-weight: bold;
  color: var(--app-text, #2D3436);
}
.time-unit {
  margin-left: 6rpx;
  font-size: 22rpx;
  color: var(--app-text-grey, #636E72);
}
.time-sep {
  font-size: 32rpx;
  font-weight: bold;
  color: #6C5CE7;
}
.edit-actions {
  display: flex;
}
</style>