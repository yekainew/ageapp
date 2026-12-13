/**
 * 年龄计算工具
 * 精确到：岁、月、天
 * 支持：新历/农历输入
 */
import { Solar, Lunar } from 'lunar-javascript';
import { getShiChen, getWuXing, solarToLunar } from './lunar.js';
import { getStroke } from './kangxi.js';

/**
 * 获取当前时间
 */
export function getNow() {
  return new Date();
}

/**
 * 计算两个日期之间的精确年龄（岁、月、天）
 * @param {Date} birthDate 出生日期
 * @param {Date} nowDate 当前日期（默认今天）
 * @returns {{years, months, days, totalDays, totalMonths}}
 */
export function calcExactAge(birthDate, nowDate = new Date()) {
  const y = nowDate.getFullYear() - birthDate.getFullYear();
  const m = nowDate.getMonth() - birthDate.getMonth();
  const d = nowDate.getDate() - birthDate.getDate();

  // 先计算日，若不够则向月借位
  let finalYears = y;
  let finalMonths = m;
  let finalDays = d;

  // 处理日不够的情况
  if (finalDays < 0) {
    finalMonths -= 1;
    // 借位：取上一个月的天数
    const prevMonth = new Date(nowDate.getFullYear(), nowDate.getMonth(), 0);
    finalDays += prevMonth.getDate();
  }

  // 处理月不够的情况
  if (finalMonths < 0) {
    finalYears -= 1;
    finalMonths += 12;
  }

  // 计算总天数
  const diffTime = Math.abs(nowDate.getTime() - birthDate.getTime());
  const totalDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  // 计算总月数（用于显示）
  const totalMonths = finalYears * 12 + finalMonths;

  return {
    years: finalYears,
    months: finalMonths,
    days: finalDays,
    totalDays,
    totalMonths
  };
}

/**
 * 获取星座
 * @param {number} month 1-12
 * @param {number} day 1-31
 * @returns {{name, startDay, endDay, element}}
 */
export function getConstellation(month, day) {
  const constellations = [
    { name: '摩羯座', start: [12, 22], end: [1, 19], element: '土' },
    { name: '水瓶座', start: [1, 20], end: [2, 18], element: '风' },
    { name: '双鱼座', start: [2, 19], end: [3, 20], element: '水' },
    { name: '白羊座', start: [3, 21], end: [4, 19], element: '火' },
    { name: '金牛座', start: [4, 20], end: [5, 20], element: '土' },
    { name: '双子座', start: [5, 21], end: [6, 21], element: '风' },
    { name: '巨蟹座', start: [6, 22], end: [7, 22], element: '水' },
    { name: '狮子座', start: [7, 23], end: [8, 22], element: '火' },
    { name: '处女座', start: [8, 23], end: [9, 22], element: '土' },
    { name: '天秤座', start: [9, 23], end: [10, 23], element: '风' },
    { name: '天蝎座', start: [10, 24], end: [11, 22], element: '水' },
    { name: '射手座', start: [11, 23], end: [12, 21], element: '火' }
  ];

  for (const c of constellations) {
    const [sm, sd] = c.start;
    const [em, ed] = c.end;
    if (month === sm && day >= sd) return { ...c, startDay: sd, endDay: ed, startMonth: sm, endMonth: em };
    if (month === em && day <= ed) return { ...c, startDay: sd, endDay: ed, startMonth: sm, endMonth: em };
  }
  return constellations[0];
}

/**
 * 获取生肖信息（详细）
 * @param {number} year 农历年
 * @returns {{name, element, years}}
 */
export function getZodiacInfo(lunarYear) {
  const zodiacs = [
    { name: '鼠', years: '1900,1912,1924,1936,1948,1960,1972,1984,1996,2008,2020', element: '水', personality: '机智灵敏，适应力强，善于交际', lucky: '蓝色、金色', luckyNum: '2、3' },
    { name: '牛', years: '1901,1913,1925,1937,1949,1961,1973,1985,1997,2009,2021', element: '土', personality: '勤奋踏实，意志坚定，任劳任怨', lucky: '白色、红色', luckyNum: '1、4' },
    { name: '虎', years: '1902,1914,1926,1938,1950,1962,1974,1986,1998,2010,2022', element: '木', personality: '勇敢果断，有冒险精神，领导才能', lucky: '绿色、蓝色', luckyNum: '1、3' },
    { name: '兔', years: '1903,1915,1927,1939,1951,1963,1975,1987,1999,2011,2023', element: '木', personality: '温柔善良，机智灵活，人缘极佳', lucky: '绿色、红色', luckyNum: '3、4' },
    { name: '龙', years: '1904,1916,1928,1940,1952,1964,1976,1988,2000,2012,2024', element: '土', personality: '权力尊贵，积极向上，有远大理想', lucky: '金色、银色', luckyNum: '1、6' },
    { name: '蛇', years: '1905,1917,1929,1941,1953,1965,1977,1989,2001,2013,2025', element: '火', personality: '聪明智慧，外表冷漠内心热情', lucky: '红色、黄色', luckyNum: '2、8' },
    { name: '马', years: '1906,1918,1930,1942,1954,1966,1978,1990,2002,2014,2026', element: '火', personality: '精力旺盛，自由奔放，乐观积极', lucky: '黄色、绿色', luckyNum: '3、4' },
    { name: '羊', years: '1907,1919,1931,1943,1955,1967,1979,1991,2003,2015,2027', element: '土', personality: '温和有礼，艺术天赋，外柔内刚', lucky: '绿色、红色', luckyNum: '2、7' },
    { name: '猴', years: '1908,1920,1932,1944,1956,1968,1980,1992,2004,2016,2028', element: '金', personality: '聪明活泼，机智过人，自信心强', lucky: '白色、蓝色', luckyNum: '4、9' },
    { name: '鸡', years: '1909,1921,1933,1945,1957,1969,1981,1993,2005,2017,2029', element: '金', personality: '勤奋努力，能言善辩，表现力强', lucky: '金色、黄色', luckyNum: '5、7' },
    { name: '狗', years: '1910,1922,1934,1946,1958,1970,1982,1994,2006,2018,2030', element: '土', personality: '忠诚正直，重情重义，警惕性高', lucky: '绿色、红色', luckyNum: '3、4' },
    { name: '猪', years: '1911,1923,1935,1947,1959,1971,1983,1995,2007,2019,2031', element: '水', personality: '真诚正直，乐观随和，待人宽厚', lucky: '黄色、绿色', luckyNum: '2、5' }
  ];

  const mod = ((lunarYear % 12) + 12) % 12;
  // 0=鼠, 1=牛...
  const zodiacMap = {
    0: '鼠', 1: '牛', 2: '虎', 3: '兔', 4: '龙', 5: '蛇',
    6: '马', 7: '羊', 8: '猴', 9: '鸡', 10: '狗', 11: '猪'
  };
  const zodiacName = zodiacMap[mod];
  const info = zodiacs.find(z => z.name === zodiacName) || zodiacs[0];
  return info;
}

/**
 * 获取五行详细信息
 * @param {string} yearGanZhi 年柱干支
 * @param {string} dayGanZhi 日柱干支
 * @returns {{dayMaster, dayElement, wuXing, naYin}}
 */
export function getFiveElements(yearGanZhi, dayGanZhi, yearNaYin) {
  const wx = getWuXing(yearGanZhi);
  const dayWx = getWuXing(dayGanZhi);

  // 五行相生相克表
  const sheng = { '木': '火', '火': '土', '土': '金', '金': '水', '水': '木' };
  const ke = { '木': '土', '土': '水', '水': '火', '火': '金', '金': '木' };

  return {
    yearGan: wx.gan,
    yearWuXing: wx.ganWuXing,
    yearZhi: wx.zhi,
    yearZhiWuXing: wx.zhiWuXing,
    dayGan: dayWx.gan,
    dayWuXing: dayWx.ganWuXing,
    dayZhi: dayWx.zhi,
    dayZhiWuXing: dayWx.zhiWuXing,
    naYin: yearNaYin,
    naYinWuXing: getNaYinWuXing(yearNaYin),
    sheng: sheng,
    ke: ke,
    // 日主天干（日元）
    dayMaster: dayWx.gan
  };
}

/**
 * 获取纳音五行
 */
function getNaYinWuXing(naYin) {
  const naYinMap = {
    '海中金': '金', '炉中火': '火', '大林木': '木', '路旁土': '土',
    '剑锋金': '金', '山头火': '火', '涧下水': '水', '城头土': '土',
    '白蜡金': '金', '杨柳木': '木', '泉中水': '水', '屋上土': '土',
    '霹雳火': '火', '松柏木': '木', '长流水': '水', '砂中金': '金',
    '山下火': '火', '平地木': '木', '壁上土': '土', '金箔金': '金',
    '覆灯火': '火', '天河水': '水', '大驿土': '土', '钗钏金': '金',
    '桑柘木': '木', '大溪水': '水', '沙中土': '土', '天上火': '火',
    '石榴木': '木', '大海水': '水'
  };
  return naYinMap[naYin] || '';
}

/**
 * 姓名打分（五格数理，基于康熙字典笔画）
 * 五格规则：
 * - 单名（2字）：天格=姓笔画+1，人格=姓+名，地格=名+1，外格=2，总格=姓+名
 * - 复名（3字）：天格=姓+1（单姓）或姓笔画之和（复姓按惯例也取+1），人格=姓末字+名首字，
 *   地格=名首字+名末字，外格=总格-人格+1（简化：天格+地格-人格+1）
 * @param {string} name 姓名
 * @returns {{score, wuGe, suggestion}}
 */
export function nameScore(name) {
  if (!name || name.trim().length === 0) {
    return { score: 0, wuGe: null, suggestion: '请输入姓名进行打分' };
  }

  const trimmed = name.trim();
  const len = trimmed.length;
  const chars = [...trimmed]; // 支持 emoji 等多码点字符

  // 康熙笔画
  const strokes = chars.map(c => getStroke(c));
  const total = strokes.reduce((a, b) => a + b, 0);

  // 五格计算
  let tianGe, renGe, diGe, waiGe, zongGe;
  if (len === 1) {
    // 单字名
    tianGe = strokes[0] + 1;
    renGe = strokes[0] + 1;
    diGe = strokes[0] + 1;
    waiGe = 2;
    zongGe = strokes[0];
  } else if (len === 2) {
    // 双字名（单姓+单名）
    tianGe = strokes[0] + 1;
    renGe = strokes[0] + strokes[1];
    diGe = strokes[1] + 1;
    waiGe = tianGe + diGe - renGe + 1 > 0 ? tianGe + diGe - renGe + 1 : 2;
    zongGe = total;
  } else {
    // 三字及以上（单姓+双名）
    tianGe = strokes[0] + 1;
    renGe = strokes[1] + strokes[2];
    diGe = strokes.slice(1).reduce((a, b) => a + b, 0);
    zongGe = total;
    waiGe = zongGe - renGe + 1 > 0 ? zongGe - renGe + 1 : 1;
  }

  // 数理五行（1/2木 3/4火 5/6土 7/8金 9/0水，按尾数）
  const geWuXing = [tianGe, renGe, diGe, waiGe, zongGe].map(n => {
    const tail = n % 10;
    if (tail === 1 || tail === 2) return '木';
    if (tail === 3 || tail === 4) return '火';
    if (tail === 5 || tail === 6) return '土';
    if (tail === 7 || tail === 8) return '金';
    return '水';
  });

  // 数理吉凶表（81数理，1-81循环）
  const luckySet = new Set([1, 3, 5, 6, 7, 8, 11, 13, 15, 16, 17, 18, 21, 23, 24, 25, 29, 31, 32, 33, 35, 37, 39, 41, 45, 47, 48, 52, 55, 57, 61, 63, 65, 67, 68, 73, 75, 77, 78, 81]);
  const unluckySet = new Set([2, 4, 9, 10, 12, 14, 19, 20, 22, 26, 27, 28, 30, 34, 36, 38, 40, 42, 43, 44, 46, 49, 50, 51, 53, 54, 56, 58, 59, 60, 62, 64, 66, 69, 70, 71, 72, 74, 76, 79, 80]);
  const mod81 = (n) => ((n - 1) % 81) + 1;

  let score = 50;

  // 五格各自吉凶（人格权重最高）
  const geList = [
    { num: tianGe, weight: 0.1 },
    { num: renGe, weight: 0.35 },
    { num: diGe, weight: 0.2 },
    { num: waiGe, weight: 0.1 },
    { num: zongGe, weight: 0.25 }
  ];
  let geScore = 0;
  geList.forEach(g => {
    const m = mod81(g.num);
    if (luckySet.has(m)) geScore += g.weight * 30;
    else if (unluckySet.has(m)) geScore -= g.weight * 20;
    else geScore += g.weight * 5;
  });
  score += geScore;

  // 三才配置（天格-人格-地格五行）生克
  const sheng = { '木': '火', '火': '土', '土': '金', '金': '水', '水': '木' };
  const ke = { '木': '土', '土': '水', '水': '火', '火': '金', '金': '木' };
  const t = geWuXing[0], r = geWuXing[1], d = geWuXing[2];
  if (sheng[t] === r && sheng[r] === d) score += 15; // 三才顺生，大吉
  else if (sheng[t] === r || sheng[r] === d) score += 8; // 部分相生
  else if (ke[t] === r && ke[r] === d) score -= 10; // 三才全克，凶
  else if (ke[t] === r || ke[r] === d) score -= 5; // 部分相克

  // 人格与总格关系（主运副运）
  if (sheng[geWuXing[1]] === geWuXing[4]) score += 8;
  if (ke[geWuXing[1]] === geWuXing[4]) score -= 4;

  score = Math.min(100, Math.max(0, Math.round(score)));

  // 建议
  let suggestion = '';
  if (score >= 90) suggestion = '天资聪颖，运势昌隆，前程似锦！';
  else if (score >= 80) suggestion = '聪慧过人，贵人相助，事业有成。';
  else if (score >= 70) suggestion = '资质尚可，勤勉可成，大器晚成。';
  else if (score >= 60) suggestion = '平稳之格，修身养性，厚积薄发。';
  else suggestion = '需努力拼搏，持之以恒，方可成功。';

  return {
    score,
    wuGe: {
      tianGe: { num: tianGe, wuXing: geWuXing[0] },
      renGe: { num: renGe, wuXing: geWuXing[1] },
      diGe: { num: diGe, wuXing: geWuXing[2] },
      waiGe: { num: waiGe, wuXing: geWuXing[3] },
      zongGe: { num: zongGe, wuXing: geWuXing[4] }
    },
    suggestion
  };
}

/**
 * 获取完整生日信息（包括农历、星座、五行、生肖）
 * @param {Date} birthDate
 * @param {string} name 姓名（可选）
 * @param {number} hour 小时（0-23）
 * @param {number} minute 分钟（0-59）
 */
export function getFullBirthdayInfo(birthDate, name = '', hour = 12, minute = 0) {
  // 带时辰的出生时间
  const birthWithTime = new Date(birthDate);
  birthWithTime.setHours(hour, minute, 0, 0);

  const lunarInfo = solarToLunar(birthWithTime);
  const solar = Solar.fromDate(birthWithTime);
  const lunar = solar.getLunar();

  const xingzuo = getConstellation(birthWithTime.getMonth() + 1, birthWithTime.getDate());
  const zodiacInfo = getZodiacInfo(lunar.getYear());
  const fiveElements = getFiveElements(
    lunar.getYearInGanZhi(),
    lunar.getDayInGanZhi(),
    lunar.getYearNaYin()
  );
  const nameResult = nameScore(name);
  const shiChen = getShiChen(hour);

  return {
    // 阳历信息
    solar: {
      year: solar.getYear(),
      month: solar.getMonth(),
      day: solar.getDay(),
      week: solar.getWeek(),
      fullString: solar.toFullString()
    },
    // 农历信息
    lunar: {
      year: lunar.getYear(),
      month: lunar.getMonth(),
      day: lunar.getDay(),
      yearInChinese: lunar.getYearInChinese(),
      monthInChinese: lunar.getMonthInChinese(),
      dayInChinese: lunar.getDayInChinese(),
      yearGanZhi: lunar.getYearInGanZhi(),
      monthGanZhi: lunar.getMonthInGanZhi(),
      dayGanZhi: lunar.getDayInGanZhi(),
      timeGanZhi: lunar.getTimeInGanZhi(),
      naYin: lunar.getYearNaYin(),
      festivals: lunar.getFestivals(),
      otherFestivals: lunar.getOtherFestivals()
    },
    // 星座
    constellation: xingzuo,
    // 生肖
    zodiac: {
      name: lunar.getShengxiao(),
      ...zodiacInfo
    },
    // 五行
    fiveElements,
    // 时辰
    shiChen,
    // 姓名打分
    nameScore: nameResult,
    // 八字（四柱）
    baZi: {
      year: lunar.getYearInGanZhi(),
      month: lunar.getMonthInGanZhi(),
      day: lunar.getDayInGanZhi(),
      time: lunar.getTimeInGanZhi()
    },
    // 节气信息
    jieQi: {
      prev: { name: lunar.getPrevJieQi().getName(), date: lunar.getPrevJieQi().getSolar().toYmd() },
      next: { name: lunar.getNextJieQi().getName(), date: lunar.getNextJieQi().getSolar().toYmd() },
      current: lunar.getJieQi() || ''
    },
    // 当日宜忌
    yi: lunar.getDayYi(),
    ji: lunar.getDayJi(),
    // 冲煞
    chong: { desc: lunar.getChongDesc(), sha: lunar.getSha() },
    // 星宿
    xiu: { name: lunar.getXiu(), luck: lunar.getXiuLuck() },
    // 彭祖百忌
    pengzu: lunar.getPengZuGan() + ' ' + lunar.getPengZuZhi(),
    // 原始对象（用于分享等）
    raw: { solar, lunar }
  };
}