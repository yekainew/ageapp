<template>
  <view class="container">
    <!-- 分享类型切换 -->
    <view class="type-row">
      <view
        class="type-item"
        :class="{ active: shareType === 'image' }"
        @tap="shareType = 'image'"
      >
        <u-icon name="photo-fill" :color="shareType === 'image' ? '#FFFFFF' : '#6C5CE7'" size="20"></u-icon>
        <text class="type-text">分享图片</text>
      </view>
      <view
        class="type-item"
        :class="{ active: shareType === 'link' }"
        @tap="shareType = 'link'"
      >
        <u-icon name="share" :color="shareType === 'link' ? '#FFFFFF' : '#6C5CE7'" size="20"></u-icon>
        <text class="type-text">分享链接</text>
      </view>
      <view
        class="type-item"
        :class="{ active: shareType === 'text' }"
        @tap="shareType = 'text'"
      >
        <u-icon name="file-text" :color="shareType === 'text' ? '#FFFFFF' : '#6C5CE7'" size="20"></u-icon>
        <text class="type-text">文字分享</text>
      </view>
    </view>

    <!-- 图片分享 -->
    <view v-if="shareType === 'image'" class="share-section">
      <view class="preview-card">
        <canvas id="shareCanvas" canvas-id="shareCanvas" class="share-canvas"></canvas>
        <image v-if="imageBase64" :src="imageBase64" mode="widthFix" class="share-image" />
        <view v-else class="canvas-placeholder">
          <u-icon name="photo" color="#B2BEC3" size="48"></u-icon>
          <text class="placeholder-text">点击上方按钮生成图片</text>
        </view>
      </view>
      <view class="btn-row">
        <u-button
          :text="generating ? '生成中...' : '生成分享图片'"
          type="primary"
          shape="circle"
          :loading="generating"
          custom-style="width:100%;"
          @click="doGenerateImage"
        />
        <u-button
          v-if="imageBase64"
          text="保存图片到相册"
          shape="circle"
          plain
          color="#6C5CE7"
          custom-style="width:100%;margin-top:20rpx;"
          @click="saveImage"
        />
      </view>
    </view>

    <!-- 链接分享 -->
    <view v-else-if="shareType === 'link'" class="share-section">
      <view class="link-card">
        <text class="link-label">分享链接</text>
        <view class="link-box" @tap="copyLink">
          <text class="link-text">{{ shareLink }}</text>
          <u-icon name="order" color="#6C5CE7" size="18"></u-icon>
        </view>
        <text class="link-hint">点击链接可复制，好友打开链接可直接查看计算结果</text>
      </view>
      <view class="btn-row">
        <u-button
          text="复制链接"
          type="primary"
          shape="circle"
          custom-style="width:100%;"
          @click="copyLink"
        />
        <u-button
          v-if="shareLink"
          text="打开链接预览"
          shape="circle"
          plain
          color="#00B894"
          custom-style="width:100%;margin-top:20rpx;"
          @click="openLink"
        />
      </view>
    </view>

    <!-- 文字分享 -->
    <view v-else class="share-section">
      <view class="text-card">
        <text class="text-label">分享文案</text>
        <view class="text-box">
          <text class="text-content">{{ shareText }}</text>
        </view>
      </view>
      <view class="btn-row">
        <u-button
          text="复制文案"
          type="primary"
          shape="circle"
          custom-style="width:100%;"
          @click="copyText"
        />
      </view>
    </view>

    <!-- 分享给好友（小程序） -->
    <!-- #ifndef H5 -->
    <view class="friend-row">
      <button class="friend-btn" open-type="share">
        <u-icon name="weixin-fill" color="#00B894" size="20"></u-icon>
        <text class="friend-text">分享给微信好友</text>
      </button>
    </view>
    <!-- #endif -->

    <view class="footer">
      <text class="footer-text">分享结果仅供参考 · 年龄计算器 v1.0</text>
    </view>
  </view>
</template>

<script>
import { generateShareImage, generateShareLink, copyToClipboard } from '../../utils/share.js';
import { getFunFacts } from '../../utils/funfacts.js';

export default {
  data() {
    return {
      shareType: 'image',
      generating: false,
      imageBase64: '',
      shareLink: '',
      shareText: '',
      shareData: null
    };
  },
  onLoad(options) {
    this.shareType = options.type || 'image';
    try {
      this.shareData = JSON.parse(decodeURIComponent(options.data));
      this.buildShareContent();
    } catch (e) {
      console.error('解析分享数据失败', e);
    }
  },
  onShareAppMessage() {
    return {
      title: this.shareText || '年龄计算器 - 精确计算您的年龄',
      path: this.shareLink ? this.buildMiniPath() : '/pages/index/index'
    };
  },
  methods: {
    buildShareContent() {
      if (!this.shareData) return;
      const { form, age, fullInfo } = this.shareData;
      const name = form.name || '匿名';

      // 链接
      this.shareLink = generateShareLink({
        name: form.name,
        birthDate: form.solarDate || '',
        hour: form.hour,
        minute: form.minute,
        calendarType: form.calendarType,
        lunarYear: form.lunarYear,
        lunarMonth: form.lunarMonth,
        lunarDay: form.lunarDay
      });

      // 趣味数据摘要（取最有亮点的 3 项）
      const facts = getFunFacts(age.totalDays || 0, age.years || 0);
      const highlight = facts.filter(f => ['喝掉的水', '心跳次数', '行走距离', '绕太阳公转', '看过的星空'].includes(f.label)).slice(0, 3);
      const factsText = highlight.map(f => `${f.label}${f.value}${f.unit.split('（')[0]}`).join('、');

      // 文字
      this.shareText = `【年龄计算器】\n${name}的年龄：${age.years}岁${age.months}个月${age.days}天（共${age.totalDays}天）\n` +
        `星座：${fullInfo.constellation.name} | 生肖：${fullInfo.zodiac.name}（${fullInfo.zodiac.element}）\n` +
        `农历：${fullInfo.lunar.yearInChinese}年${fullInfo.lunar.monthInChinese}${fullInfo.lunar.dayInChinese}\n` +
        `新历：${fullInfo.solar.year}年${fullInfo.solar.month}月${fullInfo.solar.day}日\n` +
        `八字：${fullInfo.baZi.year} ${fullInfo.baZi.month} ${fullInfo.baZi.day} ${fullInfo.baZi.time}\n` +
        (form.name && fullInfo.nameScore.score > 0 ? `姓名打分：${fullInfo.nameScore.score}分\n` : '') +
        (factsText ? `人生足迹：${factsText}\n` : '') +
        `查看详情：${this.shareLink}\n` +
        `—— 来自年龄计算器`;
    },
    buildMiniPath() {
      if (!this.shareData) return '/pages/index/index';
      const { form } = this.shareData;
      const params = [];
      if (form.name) params.push(`name=${encodeURIComponent(form.name)}`);
      if (form.solarDate) params.push(`birth=${form.solarDate}`);
      if (form.hour !== undefined) params.push(`hour=${form.hour}`);
      if (form.minute !== undefined) params.push(`minute=${form.minute}`);
      if (form.calendarType) params.push(`cal=${form.calendarType}`);
      return '/pages/index/index?' + params.join('&');
    },
    async doGenerateImage() {
      if (this.generating) return;
      this.generating = true;
      try {
        const { form, age, fullInfo } = this.shareData;
        const data = {
          title: '年龄计算器',
          subtitle: `${form.name || '匿名'}的年龄结果`,
          name: form.name || '',
          items: [
            { label: '年龄', value: `${age.years}岁${age.months}个月${age.days}天` },
            { label: '总天数', value: `${age.totalDays} 天` },
            { label: '星座', value: fullInfo.constellation.name },
            { label: '生肖', value: `${fullInfo.zodiac.name}（${fullInfo.zodiac.element}）` },
            { label: '新历', value: `${fullInfo.solar.year}年${fullInfo.solar.month}月${fullInfo.solar.day}日` },
            { label: '农历', value: `${fullInfo.lunar.yearInChinese}年${fullInfo.lunar.monthInChinese}${fullInfo.lunar.dayInChinese}` },
            { label: '八字', value: `${fullInfo.baZi.year} ${fullInfo.baZi.month} ${fullInfo.baZi.day} ${fullInfo.baZi.time}` },
            { label: '纳音', value: `${fullInfo.lunar.naYin}（${fullInfo.fiveElements.naYinWuXing}）` }
          ]
        };
        if (form.name && fullInfo.nameScore.score > 0) {
          data.items.push({ label: '姓名打分', value: `${fullInfo.nameScore.score} 分` });
        }
        // 二维码（H5 端支持，内容为分享链接）
        if (this.shareLink) {
          data.qrcode = this.shareLink;
        }
        this.imageBase64 = await generateShareImage(data);
        if (!this.imageBase64) {
          uni.showToast({ title: '生成失败，请重试', icon: 'none' });
        }
      } catch (e) {
        console.error('生成图片失败', e);
        uni.showToast({ title: '生成失败', icon: 'none' });
      } finally {
        this.generating = false;
      }
    },
    saveImage() {
      // #ifdef H5
      const link = document.createElement('a');
      link.href = this.imageBase64;
      link.download = 'age-result.png';
      link.click();
      uni.showToast({ title: '图片已下载', icon: 'success' });
      // #endif
      // #ifndef H5
      uni.saveImageToPhotosAlbum({
        filePath: this.imageBase64,
        success: () => uni.showToast({ title: '已保存到相册', icon: 'success' }),
        fail: () => uni.showToast({ title: '保存失败', icon: 'none' })
      });
      // #endif
    },
    copyLink() {
      copyToClipboard(this.shareLink).then(ok => {
        uni.showToast({ title: ok ? '链接已复制' : '复制失败', icon: ok ? 'success' : 'none' });
      });
    },
    copyText() {
      copyToClipboard(this.shareText).then(ok => {
        uni.showToast({ title: ok ? '文案已复制' : '复制失败', icon: ok ? 'success' : 'none' });
      });
    },
    openLink() {
      // #ifdef H5
      window.open(this.shareLink, '_blank');
      // #endif
      // #ifndef H5
      uni.setClipboardData({
        data: this.shareLink,
        success: () => uni.showToast({ title: '链接已复制，请在浏览器打开', icon: 'none' })
      });
      // #endif
    }
  }
};
</script>

<style lang="scss" scoped>
.container {
  min-height: 100vh;
  padding: 24rpx 30rpx 40rpx;
}

/* 类型切换 */
.type-row {
  display: flex;
  gap: 16rpx;
  margin-bottom: 30rpx;
}
.type-item {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  padding: 20rpx 0;
  background: var(--app-card, #FFFFFF);
  border-radius: 16rpx;
  border: 2rpx solid #E8ECF4;
}
.type-item.active {
  background: #6C5CE7;
  border-color: #6C5CE7;
}
.type-text {
  font-size: 24rpx;
  color: var(--app-text-grey, #636E72);
}
.type-item.active .type-text {
  color: #FFFFFF;
  font-weight: bold;
}

/* 分享区域 */
.share-section {
  display: flex;
  flex-direction: column;
}
.share-card {
  background: var(--app-card, #FFFFFF);
  border-radius: 24rpx;
  padding: 28rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
}

/* 图片预览 */
.preview-card {
  background: var(--app-card, #FFFFFF);
  border-radius: 24rpx;
  padding: 20rpx;
  margin-bottom: 24rpx;
  min-height: 400rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}
.share-canvas {
  width: 600rpx;
  height: 800rpx;
  position: absolute;
  left: -9999rpx;
}
.share-image {
  width: 100%;
  border-radius: 16rpx;
}
.canvas-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
  padding: 80rpx 0;
}
.placeholder-text {
  font-size: 24rpx;
  color: var(--app-text-light, #B2BEC3);
}

/* 链接卡片 */
.link-card {
  background: var(--app-card, #FFFFFF);
  border-radius: 24rpx;
  padding: 28rpx;
  margin-bottom: 24rpx;
}
.link-label {
  display: block;
  font-size: 24rpx;
  color: var(--app-text-grey, #636E72);
  margin-bottom: 16rpx;
}
.link-box {
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 20rpx;
  background: var(--app-input-bg, #F8F9FD);
  border-radius: 14rpx;
  border: 2rpx solid #E8ECF4;
}
.link-text {
  flex: 1;
  font-size: 22rpx;
  color: #6C5CE7;
  word-break: break-all;
  line-height: 1.5;
}
.link-hint {
  display: block;
  margin-top: 16rpx;
  font-size: 22rpx;
  color: var(--app-text-light, #B2BEC3);
}

/* 文字卡片 */
.text-card {
  background: var(--app-card, #FFFFFF);
  border-radius: 24rpx;
  padding: 28rpx;
  margin-bottom: 24rpx;
}
.text-label {
  display: block;
  font-size: 24rpx;
  color: var(--app-text-grey, #636E72);
  margin-bottom: 16rpx;
}
.text-box {
  padding: 20rpx;
  background: var(--app-input-bg, #F8F9FD);
  border-radius: 14rpx;
  border: 2rpx solid #E8ECF4;
}
.text-content {
  font-size: 24rpx;
  color: var(--app-text, #2D3436);
  line-height: 1.8;
  white-space: pre-wrap;
}

/* 按钮 */
.btn-row {
  margin-top: 10rpx;
}

/* 好友分享 */
.friend-row {
  margin-top: 30rpx;
}
.friend-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  width: 100%;
  padding: 24rpx 0;
  background: var(--app-card, #FFFFFF);
  border: 2rpx solid #00B894;
  border-radius: 40rpx;
  font-size: 28rpx;
  color: #00B894;
}
.friend-btn::after {
  border: none;
}
.friend-text {
  font-size: 28rpx;
  color: #00B894;
}

/* 底部 */
.footer {
  margin-top: 50rpx;
  text-align: center;
}
.footer-text {
  font-size: 22rpx;
  color: var(--app-text-light, #B2BEC3);
}
</style>