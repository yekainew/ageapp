/**
 * 历史记录管理（localStorage）
 * 最多保存 10 条记录，可编辑可删除
 */

const HISTORY_KEY = 'ageapp_history_v1';
const MAX_HISTORY = 10;

/**
 * 获取所有历史记录
 * @returns {Array} 历史记录数组，每条包含 { id, name, birthDate, hour, minute, calendarType, lunarYear, lunarMonth, lunarDay, createdAt, result }
 */
export function getHistory() {
  try {
    const data = uni.getStorageSync(HISTORY_KEY);
    return Array.isArray(data) ? data : [];
  } catch (e) {
    return [];
  }
}

/**
 * 添加一条历史记录（自动去重、限制 10 条、移到最前）
 * @param {Object} record
 */
export function addHistory(record) {
  let history = getHistory();

  // 去重：相同姓名 + 相同出生日期 + 相同时辰
  const key = (r) => `${r.name || ''}|${r.birthDate || ''}|${r.hour || 0}|${r.minute || 0}|${r.calendarType || 'solar'}`;
  history = history.filter(r => key(r) !== key(record));

  // 生成唯一 ID
  record.id = Date.now() + '_' + Math.random().toString(36).slice(2, 8);
  record.createdAt = Date.now();

  // 插入到最前面
  history.unshift(record);

  // 限制最多 10 条
  if (history.length > MAX_HISTORY) {
    history = history.slice(0, MAX_HISTORY);
  }

  try {
    uni.setStorageSync(HISTORY_KEY, history);
  } catch (e) {
    console.error('保存历史记录失败', e);
  }
  return history;
}

/**
 * 更新一条历史记录
 * @param {string} id
 * @param {Object} updated
 */
export function updateHistory(id, updated) {
  let history = getHistory();
  const idx = history.findIndex(r => r.id === id);
  if (idx === -1) return history;

  history[idx] = { ...history[idx], ...updated, updatedAt: Date.now() };
  try {
    uni.setStorageSync(HISTORY_KEY, history);
  } catch (e) {
    console.error('更新历史记录失败', e);
  }
  return history;
}

/**
 * 删除一条历史记录
 * @param {string} id
 */
export function deleteHistory(id) {
  let history = getHistory();
  history = history.filter(r => r.id !== id);
  try {
    uni.setStorageSync(HISTORY_KEY, history);
  } catch (e) {
    console.error('删除历史记录失败', e);
  }
  return history;
}

/**
 * 清空所有历史记录
 */
export function clearHistory() {
  try {
    uni.removeStorageSync(HISTORY_KEY);
  } catch (e) {
    console.error('清空历史记录失败', e);
  }
  return [];
}

/**
 * 格式化日期为字符串（用于显示）
 * @param {Date|string} date
 */
export function formatDate(date) {
  if (!date) return '';
  const d = typeof date === 'string' ? new Date(date) : date;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * 格式化时间为字符串
 * @param {number} hour
 * @param {number} minute
 */
export function formatTime(hour, minute) {
  const h = String(hour || 0).padStart(2, '0');
  const m = String(minute || 0).padStart(2, '0');
  return `${h}:${m}`;
}