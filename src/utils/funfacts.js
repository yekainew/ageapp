/**
 * 趣味数据指标计算
 * 基于已度过天数，估算人生 various 趣味统计
 * 所有估算基于平均值，仅供参考娱乐
 */

// 平均值常量（基于公开统计数据）
const AVERAGE = {
  waterPerDay: 2.5,        // 每人每天饮水约 2.5 升（含食物中的水）
  breathPerMin: 16,        // 每分钟呼吸约 16 次
  blinkPerMin: 15,        // 每分钟眨眼约 15 次（清醒时按 16h/天）
  awakeHoursPerDay: 16,   // 每天清醒约 16 小时
  heartRatePerMin: 75,    // 平均心率 75 次/分
  stepPerDay: 8000,        // 平均每天步数 8000 步
  strideLength: 0.7,     // 平均步幅 0.7 米
  hairGrowthPerDay: 0.35, // 头发每天生长约 0.35 毫米
  skinCellsPerDay: 0.0000000005, // 皮肤细胞更新（简化估算）
  stomachAcidPerDay: 1.5, // 胃酸约 1.5-2 升/天（取 1.5）
  salivaPerDay: 1.5,      // 唾液约 1-1.5 升/天
  bloodPerBody: 4.8,      // 成人全身血液约 4.8 升（心跳推动血液流动）
  wordsPerDay: 12000,    // 每天说约 12000 个字（平均）
  smilesPerDay: 15,      // 平均每天笑 15 次（儿童更多，成人约 15）
  dreamsPerNight: 4,      // 每晚做约 4 个梦
  sleepCyclesPerNight: 5, // 每晚约 5 个睡眠周期
  starsVisible: 2500,      // 肉眼可见恒星约 2500 颗（全年）
  lightSpeedKmPerSec: 299792, // 光速 km/s
  earthOrbitKmPerDay: 2570000, // 地球绕太阳公转每天约 257 万公里
  earthRotationKmPerHour: 1670, // 地球自转赤道线速度约 1670 km/h
  moonDistanceKm: 384400,  // 地月距离
  sunDistanceKm: 149600000 // 日地距离
};

/**
 * 计算趣味数据指标
 * @param {number} days 已度过天数
 * @param {number} ageYears 年龄（岁）
 * @returns {Array<{label, value, unit, icon}>} 趣味指标列表
 */
export function getFunFacts(days, ageYears) {
  const facts = [];
  const hours = days * 24;
  const minutes = days * 24 * 60;

  // 喝掉的水（升 -> 桶装水桶数，18.9L/桶）
  const waterLiters = Math.round(days * AVERAGE.waterPerDay);
  const waterBottles = Math.round(waterLiters / 18.9);
  facts.push({ label: '喝掉的水', value: formatNum(waterLiters), unit: `升（约${waterBottles}桶）`, icon: '💧' });

  // 呼吸次数（亿次）
  const breaths = Math.round(minutes * AVERAGE.breathPerMin);
  facts.push({ label: '呼吸次数', value: formatBigNum(breaths), unit: '次', icon: '🌬️' });

  // 眨眼次数（清醒时）
  const blinks = Math.round(days * AVERAGE.awakeHoursPerDay * 60 * AVERAGE.blinkPerMin);
  facts.push({ label: '眨眼次数', value: formatBigNum(blinks), unit: '次', icon: '👁️' });

  // 心跳次数（亿次）
  const heartbeats = Math.round(minutes * AVERAGE.heartRatePerMin);
  facts.push({ label: '心跳次数', value: formatBigNum(heartbeats), unit: '次', icon: '❤️' });

  // 行走距离（公里 -> 绕地球赤道圈数）
  const steps = Math.round(days * AVERAGE.stepPerDay);
  const walkKm = Math.round(steps * AVERAGE.strideLength / 1000);
  const earthCircumference = 40075; // 地球赤道周长 km
  const earthLaps = (walkKm / earthCircumference).toFixed(1);
  facts.push({ label: '行走距离', value: formatNum(walkKm), unit: `公里（绕赤道${earthLaps}圈）`, icon: '🚶' });

  // 头发长度（米）
  const hairMeters = (days * AVERAGE.hairGrowthPerDay / 1000).toFixed(1);
  facts.push({ label: '头发长过', value: hairMeters, unit: '米', icon: '💇' });

  // 说过的字（万字）
  const words = Math.round(days * AVERAGE.wordsPerDay);
  facts.push({ label: '说过的字', value: formatNum(Math.round(words / 10000)), unit: '万字', icon: '💬' });

  // 做过的梦（万个）
  const dreams = Math.round(days * AVERAGE.dreamsPerNight);
  facts.push({ label: '做过的梦', value: formatNum(dreams), unit: '个', icon: '💭' });

  // 胃酸分泌（升）
  const acid = Math.round(days * AVERAGE.stomachAcidPerDay);
  facts.push({ label: '胃酸分泌', value: formatNum(acid), unit: '升', icon: '🫗' });

  // 唾液分泌（升）
  const saliva = Math.round(days * AVERAGE.salivaPerDay);
  facts.push({ label: '唾液分泌', value: formatNum(saliva), unit: '升', icon: '💦' });

  // 地球公转距离（公里 -> 亿公里）
  const orbitKm = Math.round(days * AVERAGE.earthOrbitKmPerDay);
  facts.push({ label: '随地球公转', value: (orbitKm / 100000000).toFixed(1), unit: '亿公里', icon: '🌍' });

  // 地球自转距离（万公里）
  const rotationKm = Math.round(hours * AVERAGE.earthRotationKmPerHour);
  facts.push({ label: '随地球自转', value: formatNum(Math.round(rotationKm / 10000)), unit: '万公里', icon: '🌀' });

  // 看过的星空（晴夜估算，按每年 100 个可观测夜）
  const stargazeNights = Math.round(days / 365 * 100);
  facts.push({ label: '看过的星空', value: formatNum(stargazeNights), unit: '个夜晚', icon: '🌌' });

  // 收到的阳光（按每天 6 小时有效日照）
  const sunlightHours = Math.round(days * 6);
  facts.push({ label: '沐浴阳光', value: formatNum(sunlightHours), unit: '小时', icon: '☀️' });

  // 距离满月（地月距离往返，按每年 12 个望月）
  const moonTrips = Math.round(days / 365 * 12);
  const moonKm = Math.round(moonTrips * AVERAGE.moonDistanceKm * 2);
  facts.push({ label: '往返满月', value: formatBigNum(moonKm), unit: '公里', icon: '🌕' });

  // 距离太阳（日地距离，按每年 1 圈）
  const sunOrbits = days / 365.25;
  const sunKm = Math.round(sunOrbits * 2 * Math.PI * AVERAGE.sunDistanceKm);
  facts.push({ label: '绕太阳公转', value: sunOrbits.toFixed(1), unit: '圈', icon: '☀️' });

  return facts;
}

/**
 * 格式化普通数字（千分位）
 * @param {number} n
 * @returns {string}
 */
function formatNum(n) {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * 格式化大数字（亿/万 单位）
 * @param {number} n
 * @returns {string}
 */
function formatBigNum(n) {
  if (n >= 100000000) return (n / 100000000).toFixed(2) + '亿';
  if (n >= 10000) return (n / 10000).toFixed(1) + '万';
  return formatNum(n);
}

export { AVERAGE };