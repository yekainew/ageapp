<template>
  <view class="container">
    <!-- 结果头部 -->
    <view class="result-header">
      <view class="result-bg"></view>
      <view class="result-content">
        <text class="result-name" v-if="result.form.name">{{ result.form.name }}的年龄</text>
        <text class="result-age-main">{{ result.age.years }}岁{{ result.age.months }}个月{{ result.age.days }}天</text>
        <text class="result-age-sub">共 {{ result.age.totalDays }} 天 · 精确到日</text>
        <!-- 进度条 -->
        <view class="progress-bar">
          <view class="progress-fill" :style="{ width: progressWidth }"></view>
        </view>
        <text class="progress-label">人生进度（按80岁计）已走过 {{ lifePercent }}%</text>
        <view v-if="isPrivate" class="private-badge">
          <text class="private-badge-text">🔒 隐私模式 · 结果未保存</text>
        </view>
      </view>
    </view>

    <!-- 基本信息卡片 -->
    <view class="card">
      <view class="card-title">
        <u-icon name="calendar-fill" color="#6C5CE7" size="18"></u-icon>
        <text class="card-title-text">出生日期</text>
      </view>
      <view class="info-grid">
        <view class="info-item">
          <text class="info-label">新历</text>
          <text class="info-value">{{ result.fullInfo.solar.year }}年{{ result.fullInfo.solar.month }}月{{ result.fullInfo.solar.day }}日</text>
        </view>
        <view class="info-item">
          <text class="info-label">农历</text>
          <text class="info-value">{{ result.fullInfo.lunar.yearInChinese }}年{{ result.fullInfo.lunar.monthInChinese }}{{ result.fullInfo.lunar.dayInChinese }}</text>
        </view>
        <view class="info-item">
          <text class="info-label">星期</text>
          <text class="info-value">{{ weekNames[result.fullInfo.solar.week] }}</text>
        </view>
        <view class="info-item">
          <text class="info-label">时辰</text>
          <text class="info-value">{{ result.fullInfo.shiChen.name }}时（{{ result.fullInfo.shiChen.range }}）</text>
        </view>
      </view>
    </view>

    <!-- 星座信息 -->
    <view class="card">
      <view class="card-title">
        <u-icon name="star-fill" color="#FDCB6E" size="18"></u-icon>
        <text class="card-title-text">星座信息</text>
      </view>
      <view class="constellation-row">
        <view class="constellation-badge" :style="{ background: constellationColor }">
          <text class="constellation-name">{{ result.fullInfo.constellation.name }}</text>
        </view>
        <view class="constellation-detail">
          <text class="detail-line">日期范围：{{ constellationDateRange }}</text>
          <text class="detail-line">星座属性：{{ result.fullInfo.constellation.element }}象</text>
          <text class="detail-line">性格特点：{{ constellationTraits[result.fullInfo.constellation.name] || '' }}</text>
        </view>
      </view>
    </view>

    <!-- 五行八字 -->
    <view class="card">
      <view class="card-title">
        <u-icon name="grid-fill" color="#00B894" size="18"></u-icon>
        <text class="card-title-text">五行八字</text>
      </view>
      <!-- 四柱 -->
      <view class="bazhi-grid">
        <view class="bazhi-item" v-for="(pillar, idx) in baziPillars" :key="idx">
          <text class="bazhi-label">{{ pillar.label }}</text>
          <text class="bazhi-gan" :style="{ color: getWuXingColor(pillar.gan) }">{{ pillar.gan }}</text>
          <text class="bazhi-zhi" :style="{ color: getWuXingColor(pillar.zhi) }">{{ pillar.zhi }}</text>
          <text class="bazhi-wx">{{ pillar.wx }}</text>
        </view>
      </view>
      <!-- 纳音 -->
      <view class="nayin-row">
        <text class="nayin-label">年柱纳音：</text>
        <text class="nayin-value">{{ result.fullInfo.lunar.naYin }}（{{ result.fullInfo.fiveElements.naYinWuXing }}）</text>
      </view>
      <!-- 五行统计 -->
      <view class="wuxing-summary">
        <view class="wuxing-tag" v-for="(item, idx) in wuxingCount" :key="idx" :style="{ background: getWuXingBg(item.name) }">
          <text class="wuxing-tag-text">{{ item.name }}{{ item.count }}</text>
        </view>
      </view>
      <text class="wuxing-advice" v-if="result.fullInfo.fiveElements">{{ wuxingAdvice }}</text>
    </view>

    <!-- 生肖信息 -->
    <view class="card">
      <view class="card-title">
        <u-icon name="heart-fill" color="#E17055" size="18"></u-icon>
        <text class="card-title-text">生肖 {{ result.fullInfo.zodiac.name }}</text>
      </view>
      <view class="zodiac-info">
        <view class="zodiac-emoji">
          <text class="zodiac-emoji-text">{{ zodiacEmoji[result.fullInfo.zodiac.name] || '🐉' }}</text>
        </view>
        <view class="zodiac-detail">
          <text class="detail-line">五行属性：{{ result.fullInfo.zodiac.element }}</text>
          <text class="detail-line">性格特点：{{ result.fullInfo.zodiac.personality }}</text>
          <text class="detail-line">幸运颜色：{{ result.fullInfo.zodiac.lucky }}</text>
          <text class="detail-line">幸运数字：{{ result.fullInfo.zodiac.luckyNum }}</text>
        </view>
      </view>
    </view>

    <!-- 姓名打分 -->
    <view class="card" v-if="result.form.name && result.fullInfo.nameScore.score > 0">
      <view class="card-title">
        <u-icon name="account-fill" color="#6C5CE7" size="18"></u-icon>
        <text class="card-title-text">姓名打分</text>
      </view>
      <view class="score-row">
        <view class="score-circle" :style="{ borderColor: scoreColor }">
          <text class="score-num" :style="{ color: scoreColor }">{{ result.fullInfo.nameScore.score }}</text>
          <text class="score-unit">分</text>
        </view>
        <view class="score-detail">
          <text class="score-suggestion">{{ result.fullInfo.nameScore.suggestion }}</text>
          <view class="wuge-grid" v-if="result.fullInfo.nameScore.wuGe">
            <view class="wuge-item" v-for="(wg, key) in wuGeList" :key="key">
              <text class="wuge-label">{{ wg.label }}</text>
              <text class="wuge-num">{{ wg.num }}</text>
              <text class="wuge-wx" :style="{ color: getWuXingColor(wg.wuxing) }">{{ wg.wuxing }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 更多传统历法信息 -->
    <view class="card">
      <view class="card-title">
        <u-icon name="info-circle-fill" color="#636E72" size="18"></u-icon>
        <text class="card-title-text">更多历法信息</text>
      </view>
      <view class="more-grid">
        <view class="more-item">
          <text class="more-label">年干支</text>
          <text class="more-value">{{ result.fullInfo.lunar.yearGanZhi }}</text>
        </view>
        <view class="more-item">
          <text class="more-label">月干支</text>
          <text class="more-value">{{ result.fullInfo.lunar.monthGanZhi }}</text>
        </view>
        <view class="more-item">
          <text class="more-label">日干支</text>
          <text class="more-value">{{ result.fullInfo.lunar.dayGanZhi }}</text>
        </view>
        <view class="more-item">
          <text class="more-label">时干支</text>
          <text class="more-value">{{ result.fullInfo.lunar.timeGanZhi }}</text>
        </view>
        <view class="more-item" v-if="result.fullInfo.lunar.festivals.length">
          <text class="more-label">农历节日</text>
          <text class="more-value">{{ result.fullInfo.lunar.festivals.join('、') }}</text>
        </view>
        <view class="more-item" v-if="result.fullInfo.lunar.otherFestivals.length">
          <text class="more-label">新历节日</text>
          <text class="more-value">{{ result.fullInfo.lunar.otherFestivals.join('、') }}</text>
        </view>
      </view>
    </view>

    <!-- 节气与黄历 -->
    <view class="card">
      <view class="card-title">
        <u-icon name="clock-fill" color="#FDCB6E" size="18"></u-icon>
        <text class="card-title-text">节气与黄历</text>
      </view>
      <view class="jieqi-row">
        <view class="jieqi-item">
          <text class="jieqi-label">上一节气</text>
          <text class="jieqi-value">{{ result.fullInfo.jieQi.prev.name }}（{{ result.fullInfo.jieQi.prev.date }}）</text>
        </view>
        <view class="jieqi-item">
          <text class="jieqi-label">下一节气</text>
          <text class="jieqi-value">{{ result.fullInfo.jieQi.next.name }}（{{ result.fullInfo.jieQi.next.date }}）</text>
        </view>
        <view class="jieqi-item" v-if="result.fullInfo.jieQi.current">
          <text class="jieqi-label">当日节气</text>
          <text class="jieqi-value" style="color:#E17055;font-weight:bold;">{{ result.fullInfo.jieQi.current }}</text>
        </view>
      </view>
      <view class="huangli-row" v-if="result.fullInfo.yi && result.fullInfo.yi.length">
        <view class="huangli-col">
          <text class="huangli-label" style="color:#00B894">宜</text>
          <text class="huangli-value">{{ result.fullInfo.yi.slice(0, 6).join('、') }}</text>
        </view>
        <view class="huangli-col">
          <text class="huangli-label" style="color:#E17055">忌</text>
          <text class="huangli-value">{{ result.fullInfo.ji.slice(0, 6).join('、') }}</text>
        </view>
      </view>
      <view class="chongsha-row" v-if="result.fullInfo.chong">
        <text class="chongsha-text">冲煞：{{ result.fullInfo.chong.desc }} 煞{{ result.fullInfo.chong.sha }}</text>
        <text class="chongsha-text" v-if="result.fullInfo.xiu">星宿：{{ result.fullInfo.xiu.name }}（{{ result.fullInfo.xiu.luck }}）</text>
      </view>
      <text class="pengzu-text" v-if="result.fullInfo.pengzu">彭祖百忌：{{ result.fullInfo.pengzu }}</text>
    </view>

    <!-- 年龄趣味数据 -->
    <view class="card">
      <view class="card-title">
        <u-icon name="star" color="#6C5CE7" size="18"></u-icon>
        <text class="card-title-text">趣味数据</text>
      </view>
      <view class="fun-grid">
        <view class="fun-item">
          <text class="fun-num">{{ funStats.totalWeeks }}</text>
          <text class="fun-label">周</text>
        </view>
        <view class="fun-item">
          <text class="fun-num">{{ funStats.totalHours }}</text>
          <text class="fun-label">小时</text>
        </view>
        <view class="fun-item">
          <text class="fun-num">{{ funStats.totalHeartbeats }}</text>
          <text class="fun-label">万次心跳</text>
        </view>
        <view class="fun-item">
          <text class="fun-num">{{ funStats.sleepDays }}</text>
          <text class="fun-label">天睡眠</text>
        </view>
        <view class="fun-item">
          <text class="fun-num">{{ funStats.leapCount }}</text>
          <text class="fun-label">个闰年</text>
        </view>
        <view class="fun-item">
          <text class="fun-num">{{ funStats.birthWeekday }}</text>
          <text class="fun-label">出生星期</text>
        </view>
        <view class="fun-item">
          <text class="fun-num">{{ funStats.zodiacCycles }}</text>
          <text class="fun-label">轮生肖</text>
        </view>
        <view class="fun-item">
          <text class="fun-num">{{ funStats.lifeRemainDays }}</text>
          <text class="fun-label">天剩余(80岁)</text>
        </view>
        <view class="fun-item">
          <text class="fun-num">{{ funStats.lifeRemainYears }}</text>
          <text class="fun-label">年剩余(80岁)</text>
        </view>
      </view>
      <text class="fun-advice">您已经来到这个世界 {{ result.age.totalDays }} 天，约占人生 80 年旅程的 {{ lifePercent }}%。</text>

      <!-- 趣味指标列表 -->
      <view class="funfacts-list">
        <view class="funfact-item" v-for="(f, idx) in funFacts" :key="idx">
          <text class="funfact-label">{{ f.label }}</text>
          <view class="funfact-value-row">
            <text class="funfact-value">{{ f.value }}</text>
            <text class="funfact-unit">{{ f.unit }}</text>
          </view>
        </view>
      </view>
      <text class="funfacts-note">* 以上数据基于平均值估算，仅供参考娱乐</text>
    </view>

    <!-- 生日倒计时 -->
    <view class="card">
      <view class="card-title">
        <u-icon name="gift" color="#E17055" size="18"></u-icon>
        <text class="card-title-text">生日倒计时</text>
      </view>
      <view class="birthday-row">
        <view class="birthday-item">
          <text class="birthday-label">下次新历生日</text>
          <text class="birthday-value">{{ birthday.solarNext }}</text>
          <text class="birthday-count" :style="{ color: birthday.isToday ? '#E17055' : '#6C5CE7' }">{{ solarCountdownText }}</text>
          <text class="birthday-age">届时 {{ birthday.ageOnNextBirthday }} 岁</text>
        </view>
        <view class="birthday-item" v-if="birthday.lunarNext">
          <text class="birthday-label">下次农历生日</text>
          <text class="birthday-value">{{ birthday.lunarNext }}</text>
          <text class="birthday-count" :style="{ color: '#00B894' }">{{ lunarCountdownText }}</text>
        </view>
      </view>
      <text class="birthday-tip" v-if="birthday.isToday">🎂 今天是您的生日，祝您生日快乐！</text>
    </view>

    <!-- 年龄里程碑 -->
    <view class="card">
      <view class="card-title">
        <u-icon name="bell-fill" color="#00B894" size="18"></u-icon>
        <text class="card-title-text">人生里程碑</text>
      </view>
      <view class="milestone-list">
        <view class="milestone-item" v-for="(m, idx) in milestones" :key="idx" :class="{ passed: m.passed }">
          <view class="milestone-dot" :style="{ background: m.passed ? '#00B894' : '#DFE6E9' }"></view>
          <view class="milestone-info">
            <text class="milestone-name">{{ m.name }}</text>
            <text class="milestone-date">{{ m.date }}</text>
          </view>
          <text class="milestone-status">{{ m.passed ? '已过' : '待达' }}</text>
        </view>
      </view>
    </view>

    <!-- 操作按钮 -->
    <view class="action-row">
      <u-button text="生成分享图片" shape="circle" custom-style="background:#6C5CE7;border:none;" @click="goShare('image')"/>
      <u-button text="生成分享链接" shape="circle" custom-style="background:#00B894;border:none;margin-top:20rpx;" @click="goShare('link')"/>
      <u-button text="返回首页" shape="circle" plain color="#636E72" custom-style="margin-top:20rpx;" @click="goHome"/>
    </view>

    <view class="footer">
      <text class="footer-text">计算结果仅供参考 · 年龄计算器 v1.0</text>
    </view>
  </view>
</template>

<script>
import { generateShareLink, copyToClipboard } from '../../utils/share.js';
import { getNextBirthday, countdownText } from '../../utils/birthday.js';
import { getFunFacts } from '../../utils/funfacts.js';

const WEEK_NAMES = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

const CONSTELLATION_TRAITS = {
  '白羊座': '热情冲动，勇往直前，天生的领导者',
  '金牛座': '稳重务实，意志坚定，重视安全感',
  '双子座': '思维敏捷，口才出众，好奇心强',
  '巨蟹座': '情感丰富，重视家庭，直觉敏锐',
  '狮子座': '自信大方，领导才能，王者气质',
  '处女座': '完美主义，细心周到，分析力强',
  '天秤座': '优雅公正，善于社交，追求和谐',
  '天蝎座': '爱恨分明，洞察力强，意志坚定',
  '射手座': '乐观自由，热爱冒险，直言不讳',
  '摩羯座': '脚踏实地，责任感强，大器晚成',
  '水瓶座': '特立独行，创新思维，人道主义',
  '双鱼座': '浪漫感性，想象力丰富，慈悲为怀'
};

const CONSTELLATION_COLORS = {
  '白羊座': '#E17055', '金牛座': '#00B894', '双子座': '#FDCB6E', '巨蟹座': '#74B9FF',
  '狮子座': '#FDCB6E', '处女座': '#00B894', '天秤座': '#74B9FF', '天蝎座': '#6C5CE7',
  '射手座': '#E17055', '摩羯座': '#636E72', '水瓶座': '#74B9FF', '双鱼座': '#A29BFE'
};

const ZODIAC_EMOJI = {
  '鼠': '🐭', '牛': '🐮', '虎': '🐯', '兔': '🐰', '龙': '🐲', '蛇': '🐍',
  '马': '🐴', '羊': '🐑', '猴': '🐵', '鸡': '🐔', '狗': '🐶', '猪': '🐷'
};

const GAN_WUXING = { '甲': '木', '乙': '木', '丙': '火', '丁': '火', '戊': '土', '己': '土', '庚': '金', '辛': '金', '壬': '水', '癸': '水' };
const ZHI_WUXING = { '子': '水', '丑': '土', '寅': '木', '卯': '木', '辰': '土', '巳': '火', '午': '火', '未': '土', '申': '金', '酉': '金', '戌': '土', '亥': '水' };
const WUXING_COLORS = { '木': '#00B894', '火': '#E17055', '土': '#FDCB6E', '金': '#636E72', '水': '#74B9FF' };
const WUXING_BGS = { '木': 'rgba(0,184,148,0.15)', '火': 'rgba(225,112,85,0.15)', '土': 'rgba(253,203,110,0.2)', '金': 'rgba(99,110,114,0.15)', '水': 'rgba(116,185,255,0.15)' };

export default {
  data() {
    return {
      result: { form: {}, age: {}, fullInfo: {} },
      isPrivate: false,
      weekNames: WEEK_NAMES,
      constellationTraits: CONSTELLATION_TRAITS,
      zodiacEmoji: ZODIAC_EMOJI
    };
  },
  computed: {
    progressWidth() {
      return Math.min(100, Math.round((this.result.age.totalDays || 0) / (80 * 365.25) * 100)) + '%';
    },
    constellationColor() {
      return CONSTELLATION_COLORS[this.result.fullInfo.constellation?.name] || '#6C5CE7';
    },
    constellationDateRange() {
      const c = this.result.fullInfo.constellation;
      if (!c) return '';
      return `${c.startMonth}月${c.startDay}日 - ${c.endMonth}月${c.endDay}日`;
    },
    baziPillars() {
      const bz = this.result.fullInfo.baZi;
      if (!bz) return [];
      const parse = (gz) => ({ gan: gz[0], zhi: gz[1] });
      const pillars = [
        { label: '年柱', ...parse(bz.year) },
        { label: '月柱', ...parse(bz.month) },
        { label: '日柱', ...parse(bz.day) },
        { label: '时柱', ...parse(bz.time) }
      ];
      pillars.forEach(p => {
        p.wx = (GAN_WUXING[p.gan] || '') + (ZHI_WUXING[p.zhi] || '');
      });
      return pillars;
    },
    wuxingCount() {
      const count = { '木': 0, '火': 0, '土': 0, '金': 0, '水': 0 };
      this.baziPillars.forEach(p => {
        const g = GAN_WUXING[p.gan];
        const z = ZHI_WUXING[p.zhi];
        if (g) count[g]++;
        if (z) count[z]++;
      });
      return Object.entries(count).map(([name, cnt]) => ({ name, count: cnt }));
    },
    wuxingAdvice() {
      const counts = this.wuxingCount;
      const missing = counts.filter(item => item.count === 0).map(item => item.name);
      const sorted = [...counts].sort((a, b) => b.count - a.count);
      const strongest = sorted[0].name;
      if (missing.length) return `八字五行缺${missing.join('、')}，最旺为${strongest}。`;
      return `八字五行齐全，${strongest}最旺。`;
    },
    wuGeList() {
      const wg = this.result.fullInfo.nameScore?.wuGe;
      if (!wg) return [];
      return [
        { label: '天格', num: wg.tianGe.num, wuxing: wg.tianGe.wuXing },
        { label: '人格', num: wg.renGe.num, wuxing: wg.renGe.wuXing },
        { label: '地格', num: wg.diGe.num, wuxing: wg.diGe.wuXing },
        { label: '外格', num: wg.waiGe.num, wuxing: wg.waiGe.wuXing },
        { label: '总格', num: wg.zongGe.num, wuxing: wg.zongGe.wuXing }
      ];
    },
    scoreColor() {
      const s = this.result.fullInfo.nameScore?.score || 0;
      if (s >= 90) return '#00B894';
      if (s >= 80) return '#6C5CE7';
      if (s >= 70) return '#FDCB6E';
      if (s >= 60) return '#E17055';
      return '#B2BEC3';
    },
    milestones() {
      const age = this.result.age;
      const now = new Date();
      const birth = this.result.birthDate ? new Date(this.result.birthDate) : new Date(now.getFullYear() - age.years, now.getMonth(), now.getDate());
      const list = [
        { name: '18岁 成年礼', years: 18 },
        { name: '30岁 而立之年', years: 30 },
        { name: '40岁 不惑之年', years: 40 },
        { name: '50岁 知天命', years: 50 },
        { name: '60岁 花甲之年', years: 60 },
        { name: '70岁 古稀之年', years: 70 },
        { name: '80岁 耄耋之年', years: 80 },
        { name: '100岁 期颐之年', years: 100 }
      ];
      return list.map(m => {
        const target = new Date(birth);
        target.setFullYear(birth.getFullYear() + m.years);
        return {
          name: m.name,
          date: `${target.getFullYear()}年${target.getMonth() + 1}月${target.getDate()}日`,
          passed: target <= now
        };
      });
    },
    funStats() {
      const days = this.result.age.totalDays || 0;
      // 心跳按平均 75 次/分钟计算
      const heartbeats = Math.round(days * 24 * 60 * 75 / 10000);
      // 睡眠按每天 8 小时计算
      const sleepDays = Math.round(days * 8 / 24);
      // 闰年计数
      const birthYear = this.result.fullInfo?.solar?.year || new Date().getFullYear() - (this.result.age.years || 0);
      let leapCount = 0;
      for (let y = birthYear; y <= new Date().getFullYear(); y++) {
        if ((y % 4 === 0 && y % 100 !== 0) || y % 400 === 0) leapCount++;
      }
      const weekNames = ['日', '一', '二', '三', '四', '五', '六'];
      // 生肖轮回：每 12 年一轮
      const zodiacCycles = Math.floor((this.result.age.years || 0) / 12);
      // 一生剩余天数（按 80 岁平均寿命估算）
      const lifeExpectDays = Math.max(0, Math.round(80 * 365.25 - days));
      // 一生剩余年数
      const lifeRemainYears = Math.max(0, Math.round((80 * 365.25 - days) / 365.25));
      return {
        totalWeeks: Math.floor(days / 7),
        totalHours: days * 24,
        totalHeartbeats: heartbeats,
        sleepDays: sleepDays,
        leapCount: leapCount,
        birthWeekday: weekNames[this.result.fullInfo?.solar?.week ?? 0] || '?',
        zodiacCycles: zodiacCycles,
        lifeRemainDays: lifeRemainDays,
        lifeRemainYears: lifeRemainYears
      };
    },
    lifePercent() {
      const days = this.result.age.totalDays || 0;
      return (days / (80 * 365.25) * 100).toFixed(1);
    },
    funFacts() {
      const days = this.result.age.totalDays || 0;
      const ageYears = this.result.age.years || 0;
      return getFunFacts(days, ageYears);
    },
    birthday() {
      const s = this.result.fullInfo?.solar;
      const l = this.result.fullInfo?.lunar;
      if (!s) return { solarNext: '', solarDays: 0, lunarNext: null, lunarDays: null, isToday: false, ageOnNextBirthday: 0 };
      return getNextBirthday(s.year, s.month, s.day, {
        lunarMonth: l ? Math.abs(l.month) : null,
        lunarDay: l ? l.day : null,
        isLeapMonth: l ? l.month < 0 : false
      });
    },
    solarCountdownText() {
      return countdownText(this.birthday.solarDays);
    },
    lunarCountdownText() {
      return countdownText(this.birthday.lunarDays);
    }
  },
  onLoad(options) {
    try {
      const data = JSON.parse(decodeURIComponent(options.data));
      this.result = data;
      this.isPrivate = !!data.private;
      // 计算出生日期用于里程碑
      if (data.fullInfo?.solar) {
        const s = data.fullInfo.solar;
        this.result.birthDate = `${s.year}-${String(s.month).padStart(2, '0')}-${String(s.day).padStart(2, '0')}`;
      }
    } catch (e) {
      console.error('解析结果数据失败', e);
      uni.showToast({ title: '数据加载失败', icon: 'none' });
    }
  },
  methods: {
    getWuXingColor(wx) {
      return WUXING_COLORS[wx] || '#2D3436';
    },
    getWuXingBg(wx) {
      return WUXING_BGS[wx] || 'rgba(0,0,0,0.05)';
    },
    goShare(type) {
      if (this.isPrivate) {
        uni.showToast({ title: '隐私模式下不支持分享', icon: 'none' });
        return;
      }
      uni.navigateTo({
        url: `/pages/share/share?type=${type}&data=${encodeURIComponent(JSON.stringify({
          form: this.result.form,
          age: this.result.age,
          fullInfo: this.result.fullInfo
        }))}`
      });
    },
    goHome() {
      uni.navigateBack({
        fail: () => uni.reLaunch({ url: '/pages/index/index' })
      });
    },
    onShareAppMessage() {
      const f = this.result.fullInfo;
      const a = this.result.age;
      return {
        title: `${this.result.form.name || '我'}已经${a.years}岁${a.months}个月${a.days}天了`,
        path: `/pages/index/index?name=${encodeURIComponent(this.result.form.name || '')}&birth=${this.result.birthDate || ''}&hour=${this.result.form.hour}&minute=${this.result.form.minute}`
      };
    }
  }
};
</script>

<style lang="scss" scoped>
.container {
  min-height: 100vh;
  padding-bottom: 60rpx;
}

/* 结果头部 */
.result-header {
  position: relative;
  overflow: hidden;
}
.result-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 320rpx;
  background: linear-gradient(135deg, #6C5CE7 0%, #A29BFE 100%);
  border-radius: 0 0 48rpx 48rpx;
}
.result-content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 50rpx 40rpx 40rpx;
}
.result-name {
  font-size: 28rpx;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 16rpx;
}
.result-age-main {
  font-size: 52rpx;
  font-weight: bold;
  color: #FFFFFF;
  letter-spacing: 2rpx;
}
.result-age-sub {
  margin-top: 16rpx;
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.8);
}
.progress-bar {
  margin-top: 24rpx;
  width: 400rpx;
  height: 12rpx;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 6rpx;
  overflow: hidden;
}
.progress-fill {
  height: 100%;
  background: #FFFFFF;
  border-radius: 6rpx;
  transition: width 0.5s ease;
}
.progress-label {
  margin-top: 12rpx;
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.7);
}
.private-badge {
  margin-top: 16rpx;
  padding: 8rpx 24rpx;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 24rpx;
}
.private-badge-text {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.9);
}

/* 卡片 */
.card {
  margin: 24rpx 30rpx 0;
  padding: 28rpx;
  background: var(--app-card, #FFFFFF);
  border-radius: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
  transition: background-color 0.3s ease;
}
.card-title {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 24rpx;
}
.card-title-text {
  font-size: 30rpx;
  font-weight: bold;
  color: var(--app-text, #2D3436);
}

/* 信息网格 */
.info-grid {
  display: flex;
  flex-wrap: wrap;
}
.info-item {
  width: 50%;
  display: flex;
  flex-direction: column;
  padding: 12rpx 0;
}
.info-label {
  font-size: 22rpx;
  color: var(--app-text-light, #B2BEC3);
  margin-bottom: 8rpx;
}
.info-value {
  font-size: 26rpx;
  color: var(--app-text, #2D3436);
  font-weight: 500;
}

/* 星座 */
.constellation-row {
  display: flex;
  gap: 24rpx;
  align-items: flex-start;
}
.constellation-badge {
  flex-shrink: 0;
  width: 120rpx;
  height: 120rpx;
  border-radius: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}
.constellation-name {
  font-size: 26rpx;
  font-weight: bold;
  color: #FFFFFF;
  text-align: center;
}
.constellation-detail {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}
.detail-line {
  font-size: 24rpx;
  color: var(--app-text-grey, #636E72);
  line-height: 1.5;
}

/* 八字 */
.bazhi-grid {
  display: flex;
  justify-content: space-between;
  margin-bottom: 24rpx;
}
.bazhi-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6rpx;
  padding: 16rpx 20rpx;
  background: var(--app-input-bg, #F8F9FD);
  border-radius: 16rpx;
  min-width: 100rpx;
}
.bazhi-label {
  font-size: 20rpx;
  color: var(--app-text-light, #B2BEC3);
}
.bazhi-gan {
  font-size: 36rpx;
  font-weight: bold;
}
.bazhi-zhi {
  font-size: 36rpx;
  font-weight: bold;
}
.bazhi-wx {
  font-size: 20rpx;
  color: var(--app-text-grey, #636E72);
}
.nayin-row {
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;
}
.nayin-label {
  font-size: 24rpx;
  color: var(--app-text-grey, #636E72);
}
.nayin-value {
  margin-left: 12rpx;
  font-size: 24rpx;
  color: var(--app-text, #2D3436);
  font-weight: 500;
}
.wuxing-summary {
  display: flex;
  gap: 12rpx;
  margin-bottom: 16rpx;
}
.wuxing-tag {
  padding: 8rpx 20rpx;
  border-radius: 16rpx;
}
.wuxing-tag-text {
  font-size: 22rpx;
  color: var(--app-text, #2D3436);
}
.wuxing-advice {
  font-size: 22rpx;
  color: #6C5CE7;
  line-height: 1.5;
}

/* 生肖 */
.zodiac-info {
  display: flex;
  gap: 24rpx;
  align-items: center;
}
.zodiac-emoji {
  width: 100rpx;
  height: 100rpx;
  background: rgba(225, 112, 85, 0.1);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.zodiac-emoji-text {
  font-size: 52rpx;
}
.zodiac-detail {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

/* 姓名打分 */
.score-row {
  display: flex;
  gap: 28rpx;
  align-items: flex-start;
}
.score-circle {
  flex-shrink: 0;
  width: 140rpx;
  height: 140rpx;
  border-radius: 50%;
  border: 6rpx solid #6C5CE7;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.score-num {
  font-size: 48rpx;
  font-weight: bold;
}
.score-unit {
  font-size: 20rpx;
  color: var(--app-text-grey, #636E72);
}
.score-detail {
  flex: 1;
}
.score-suggestion {
  display: block;
  font-size: 24rpx;
  color: #6C5CE7;
  margin-bottom: 16rpx;
  line-height: 1.5;
}
.wuge-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}
.wuge-item {
  display: flex;
  align-items: center;
  gap: 8rpx;
  padding: 8rpx 16rpx;
  background: var(--app-input-bg, #F8F9FD);
  border-radius: 12rpx;
}
.wuge-label {
  font-size: 20rpx;
  color: var(--app-text-light, #B2BEC3);
}
.wuge-num {
  font-size: 24rpx;
  font-weight: bold;
  color: var(--app-text, #2D3436);
}
.wuge-wx {
  font-size: 20rpx;
}

/* 更多历法 */
.more-grid {
  display: flex;
  flex-wrap: wrap;
}
.more-item {
  width: 50%;
  display: flex;
  flex-direction: column;
  padding: 10rpx 0;
}
.more-label {
  font-size: 22rpx;
  color: var(--app-text-light, #B2BEC3);
  margin-bottom: 6rpx;
}
.more-value {
  font-size: 26rpx;
  color: var(--app-text, #2D3436);
}

/* 节气与黄历 */
.jieqi-row {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-bottom: 20rpx;
}
.jieqi-item {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
  padding: 14rpx 20rpx;
  background: var(--app-input-bg, #F8F9FD);
  border-radius: 14rpx;
}
.jieqi-label {
  font-size: 20rpx;
  color: var(--app-text-light, #B2BEC3);
}
.jieqi-value {
  font-size: 24rpx;
  color: var(--app-text, #2D3436);
}
.huangli-row {
  display: flex;
  gap: 16rpx;
  margin-bottom: 16rpx;
}
.huangli-col {
  flex: 1;
  padding: 14rpx 18rpx;
  background: var(--app-input-bg, #F8F9FD);
  border-radius: 14rpx;
}
.huangli-label {
  display: block;
  font-size: 22rpx;
  font-weight: bold;
  margin-bottom: 8rpx;
}
.huangli-value {
  font-size: 22rpx;
  color: var(--app-text, #2D3436);
  line-height: 1.6;
}
.chongsha-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-bottom: 12rpx;
}
.chongsha-text {
  padding: 8rpx 16rpx;
  background: rgba(225, 112, 85, 0.08);
  border-radius: 12rpx;
  font-size: 22rpx;
  color: var(--app-text-grey, #636E72);
}
.pengzu-text {
  display: block;
  font-size: 22rpx;
  color: var(--app-text-light, #B2BEC3);
  line-height: 1.5;
}

/* 趣味数据 */
.fun-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-bottom: 20rpx;
}
.fun-item {
  width: calc(33.33% - 11rpx);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6rpx;
  padding: 18rpx 0;
  background: linear-gradient(135deg, rgba(108, 92, 231, 0.06) 0%, rgba(162, 155, 254, 0.1) 100%);
  border-radius: 16rpx;
}
.fun-num {
  font-size: 30rpx;
  font-weight: bold;
  color: #6C5CE7;
}
.fun-label {
  font-size: 20rpx;
  color: var(--app-text-grey, #636E72);
}
.fun-advice {
  display: block;
  font-size: 22rpx;
  color: var(--app-text-grey, #636E72);
  line-height: 1.6;
  text-align: center;
}

/* 趣味指标列表 */
.funfacts-list {
  margin-top: 20rpx;
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}
.funfact-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14rpx 20rpx;
  background: var(--app-input-bg, #F8F9FD);
  border-radius: 12rpx;
}
.funfact-label {
  font-size: 24rpx;
  color: var(--app-text-grey, #636E72);
  flex-shrink: 0;
}
.funfact-value-row {
  display: flex;
  align-items: baseline;
  gap: 8rpx;
  text-align: right;
}
.funfact-value {
  font-size: 26rpx;
  font-weight: bold;
  color: var(--app-primary, #6C5CE7);
}
.funfact-unit {
  font-size: 20rpx;
  color: var(--app-text-light, #B2BEC3);
}
.funfacts-note {
  display: block;
  margin-top: 16rpx;
  font-size: 20rpx;
  color: var(--app-text-light, #B2BEC3);
  text-align: center;
}

/* 生日倒计时 */
.birthday-row {
  display: flex;
  gap: 16rpx;
}
.birthday-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  padding: 20rpx;
  background: linear-gradient(135deg, rgba(225, 112, 85, 0.06) 0%, rgba(253, 203, 110, 0.1) 100%);
  border-radius: 16rpx;
}
.birthday-label {
  font-size: 22rpx;
  color: var(--app-text-light, #B2BEC3);
}
.birthday-value {
  font-size: 26rpx;
  font-weight: bold;
  color: var(--app-text, #2D3436);
}
.birthday-count {
  font-size: 24rpx;
  font-weight: bold;
}
.birthday-age {
  font-size: 20rpx;
  color: var(--app-text-grey, #636E72);
}
.birthday-tip {
  display: block;
  margin-top: 16rpx;
  text-align: center;
  font-size: 24rpx;
  color: #E17055;
  font-weight: bold;
}

/* 里程碑 */
.milestone-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}
.milestone-item {
  display: flex;
  align-items: center;
  gap: 16rpx;
}
.milestone-dot {
  width: 16rpx;
  height: 16rpx;
  border-radius: 50%;
  flex-shrink: 0;
}
.milestone-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}
.milestone-name {
  font-size: 24rpx;
  color: var(--app-text, #2D3436);
  font-weight: 500;
}
.milestone-date {
  font-size: 20rpx;
  color: var(--app-text-light, #B2BEC3);
}
.milestone-status {
  font-size: 20rpx;
  color: var(--app-text-light, #B2BEC3);
}
.milestone-item.passed .milestone-status {
  color: #00B894;
}

/* 操作 */
.action-row {
  margin: 40rpx 30rpx 0;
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