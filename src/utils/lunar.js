/**
 * 农历 / 新历 互转工具
 * 依赖 lunar-javascript（无第三方依赖）
 */
import { Solar, Lunar } from 'lunar-javascript';

const SHENGXIAO_LIST = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪'];
const TIANGAN_LIST = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const DIZHI_LIST = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const NAYIN_LIST = [
  '海中金', '炉中火', '大林木', '路旁土', '剑锋金', '山头火',
  '涧下水', '城头土', '白蜡金', '杨柳木', '泉中水', '屋上土',
  '霹雳火', '松柏木', '长流水', '砂中金', '山下火', '平地木',
  '壁上土', '金箔金', '覆灯火', '天河水', '大驿土', '钗钏金',
  '桑柘木', '大溪水', '沙中土', '天上火', '石榴木', '大海水'
];

/**
 * 阳历 -> 农历信息
 * @param {Date} date
 */
export function solarToLunar(date) {
  const solar = Solar.fromDate(date);
  const lunar = solar.getLunar();
  return {
    // 农历显示文本
    yearInChinese: lunar.getYearInChinese(),
    monthInChinese: lunar.getMonthInChinese(),
    dayInChinese: lunar.getDayInChinese(),
    // 干支
    yearGanZhi: lunar.getYearInGanZhi(),
    monthGanZhi: lunar.getMonthInGanZhi(),
    dayGanZhi: lunar.getDayInGanZhi(),
    timeGanZhi: lunar.getTimeInGanZhi(),
    // 生肖
    shengxiao: lunar.getShengxiao(),
    // 五行纳音
    yearNaYin: lunar.getYearNaYin(),
    monthNaYin: lunar.getMonthNaYin(),
    dayNaYin: lunar.getDayNaYin(),
    timeNaYin: lunar.getTimeNaYin(),
    // 节日
    festivals: lunar.getFestivals(),
    otherFestivals: lunar.getOtherFestivals(),
    // 冲煞
    chong: lunar.getChong(),
    chongDesc: lunar.getChongDesc(),
    sha: lunar.getSha(),
    // 星宿
    xiu: lunar.getXiu(),
    zheng: lunar.getZheng(),
    // 彭祖百忌
    pengzuGan: lunar.getPengZuGan(),
    pengzuZhi: lunar.getPengZuZhi(),
    // 吉神凶煞方位
    xiShen: lunar.getDayPositionXi(),
    xiShenDesc: lunar.getDayPositionXiDesc(),
    fuShen: lunar.getDayPositionFu(),
    fuShenDesc: lunar.getDayPositionFuDesc(),
    caiShen: lunar.getDayPositionCai(),
    caiShenDesc: lunar.getDayPositionCaiDesc(),
    yangGui: lunar.getDayPositionYangGui(),
    yangGuiDesc: lunar.getDayPositionYangGuiDesc(),
    yinGui: lunar.getDayPositionYinGui(),
    yinGuiDesc: lunar.getDayPositionYinGuiDesc(),
    // 建除十二神
    zhiXing: lunar.getZhiXing(),
    // 黄道黑道
    tianShen: lunar.getDayTianShen(),
    // 宜忌
    yi: lunar.getDayYi(),
    ji: lunar.getDayJi(),
    // 月相
    yueXiang: lunar.getYueXiang(),
    // 节气
    jieQi: lunar.getJieQiTable() || {},
    // 原始对象
    raw: lunar,
    // 阳历对象
    solarRaw: solar
  };
}

/**
 * 农历 -> 阳历信息
 * @param {number} lunarYear 农历年（闰月为负）
 * @param {number} lunarMonth 农历月（1-12，闰月为负）
 * @param {number} lunarDay 农历日
 */
export function lunarToSolar(lunarYear, lunarMonth, lunarDay, hour = 12, minute = 0) {
  const lunar = Lunar.fromYmdHms(lunarYear, lunarMonth, lunarDay, hour, minute, 0);
  const solar = lunar.getSolar();
  return {
    year: solar.getYear(),
    month: solar.getMonth(),
    day: solar.getDay(),
    hour: solar.getHour(),
    minute: solar.getMinute(),
    week: solar.getWeek(),
    xingzuo: solar.getXingZuo(),
    raw: solar,
    lunarRaw: lunar
  };
}

/**
 * 获取时辰（2小时一个时辰）
 */
export function getShiChen(hour) {
  if (hour >= 23 || hour < 1) return { name: '子', range: '23:00-01:00', index: 0 };
  if (hour < 3) return { name: '丑', range: '01:00-03:00', index: 1 };
  if (hour < 5) return { name: '寅', range: '03:00-05:00', index: 2 };
  if (hour < 7) return { name: '卯', range: '05:00-07:00', index: 3 };
  if (hour < 9) return { name: '辰', range: '07:00-09:00', index: 4 };
  if (hour < 11) return { name: '巳', range: '09:00-11:00', index: 5 };
  if (hour < 13) return { name: '午', range: '11:00-13:00', index: 6 };
  if (hour < 15) return { name: '未', range: '13:00-15:00', index: 7 };
  if (hour < 17) return { name: '申', range: '15:00-17:00', index: 8 };
  if (hour < 19) return { name: '酉', range: '17:00-19:00', index: 9 };
  if (hour < 21) return { name: '戌', range: '19:00-21:00', index: 10 };
  return { name: '亥', range: '21:00-23:00', index: 11 };
}

/**
 * 获取五行（按年柱天干地支）
 */
export function getWuXing(yearGanZhi) {
  // 天干五行：甲乙木、丙丁火、戊己土、庚辛金、壬癸水
  const gan = yearGanZhi[0];
  const zhi = yearGanZhi[1];
  const ganWuXing = {
    '甲': '木', '乙': '木', '丙': '火', '丁': '火', '戊': '土',
    '己': '土', '庚': '金', '辛': '金', '壬': '水', '癸': '水'
  };
  const zhiWuXing = {
    '子': '水', '丑': '土', '寅': '木', '卯': '木', '辰': '土', '巳': '火',
    '午': '火', '未': '土', '申': '金', '酉': '金', '戌': '土', '亥': '水'
  };
  return {
    ganWuXing: ganWuXing[gan] || '',
    zhiWuXing: zhiWuXing[zhi] || '',
    gan: gan,
    zhi: zhi
  };
}

/**
 * 根据纳音查找五行纳音名称
 */
export function getNaYinWuXing(naYin) {
  // 纳音五行表
  const naYinWuXing = [
    '金', '火', '木', '土', '金', '火', '水', '土', '金', '木',
    '水', '土', '火', '木', '水', '金', '火', '木', '土', '金',
    '火', '水', '土', '金', '木', '水', '土', '火', '木', '水'
  ];
  const idx = NAYIN_LIST.indexOf(naYin);
  return idx >= 0 ? naYinWuXing[idx] : '';
}

export { SHENGXIAO_LIST, TIANGAN_LIST, DIZHI_LIST, NAYIN_LIST };