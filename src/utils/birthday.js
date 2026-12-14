/**
 * 生日倒计时工具
 * 计算下次新历生日、农历生日及倒计时天数
 */
import { Lunar } from 'lunar-javascript';

/**
 * 计算下次生日倒计时
 * @param {number} birthYear 出生年
 * @param {number} birthMonth 出生月（新历 1-12）
 * @param {number} birthDay 出生日（新历 1-31）
 * @param {Object} options
 * @param {number} options.lunarMonth 农历月（可选，用于农历生日）
 * @param {number} options.lunarDay 农历日（可选，用于农历生日）
 * @param {boolean} options.isLeapMonth 是否闰月
 * @returns {{solarNext, solarDays, lunarNext, lunarDays, isToday, ageOnNextBirthday}}
 */
export function getNextBirthday(birthYear, birthMonth, birthDay, options = {}) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // ===== 新历下次生日 =====
  let solarNext = new Date(today.getFullYear(), birthMonth - 1, birthDay);
  if (solarNext < today) {
    solarNext = new Date(today.getFullYear() + 1, birthMonth - 1, birthDay);
  }
  const solarDays = Math.round((solarNext - today) / 86400000);
  const isToday = solarDays === 0;

  // 下次生日时的年龄
  const ageOnNextBirthday = solarNext.getFullYear() - birthYear;

  // ===== 农历下次生日 =====
  let lunarNext = null;
  let lunarDays = null;

  if (options.lunarMonth && options.lunarDay) {
    const lunarMonth = options.isLeapMonth ? -options.lunarMonth : options.lunarMonth;
    try {
      // 从当前农历年开始查找下一个农历生日
      let found = false;
      for (let offset = 0; offset <= 2 && !found; offset++) {
        const tryYear = now.getFullYear() + offset;
        const lunar = Lunar.fromYmd(tryYear, lunarMonth, options.lunarDay);
        const solar = lunar.getSolar();
        const solarDate = new Date(solar.getYear(), solar.getMonth() - 1, solar.getDay());
        if (solarDate >= today) {
          lunarNext = solarDate;
          lunarDays = Math.round((solarDate - today) / 86400000);
          found = true;
        }
      }
    } catch (e) {
      // 该年可能没有这个农历月（如闰月），跳过
      lunarNext = null;
      lunarDays = null;
    }
  }

  return {
    solarNext: formatDate(solarNext),
    solarDays,
    lunarNext: lunarNext ? formatDate(lunarNext) : null,
    lunarDays,
    isToday,
    ageOnNextBirthday
  };
}

/**
 * 格式化日期为 YYYY-MM-DD
 * @param {Date} date
 * @returns {string}
 */
function formatDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * 获取倒计时友好文案
 * @param {number} days
 * @returns {string}
 */
export function countdownText(days) {
  if (days === 0) return '就是今天！🎂';
  if (days === 1) return '明天就生日啦！';
  if (days <= 7) return `还有 ${days} 天`;
  if (days <= 30) return `还有 ${Math.ceil(days / 7)} 周`;
  if (days <= 365) return `还有 ${Math.ceil(days / 30)} 个月`;
  return `还有 ${Math.floor(days / 365)} 年 ${days % 365} 天`;
}