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

/**
 * 导出历史记录为 JSON 字符串
 * @returns {string} JSON 字符串
 */
export function exportHistory() {
  const history = getHistory();
  return JSON.stringify({
    version: 1,
    exportedAt: Date.now(),
    count: history.length,
    records: history
  }, null, 2);
}

/**
 * 从 JSON 字符串导入历史记录（合并去重，保留最近 10 条）
 * @param {string} jsonStr JSON 字符串
 * @returns {{success: boolean, added: number, message: string}}
 */
export function importHistory(jsonStr) {
  try {
    const data = JSON.parse(jsonStr);
    if (!data || !Array.isArray(data.records)) {
      return { success: false, added: 0, message: '格式错误：缺少 records 数组' };
    }
    const valid = data.records.filter(r => r && r.birthDate);
    if (valid.length === 0) {
      return { success: false, added: 0, message: '没有有效记录' };
    }
    let history = getHistory();
    // 去重键：姓名+生日+时辰+历法
    const key = (r) => `${r.name || ''}|${r.birthDate || ''}|${r.hour || 0}|${r.minute || 0}|${r.calendarType || 'solar'}`;
    const existingKeys = new Set(history.map(key));
    let added = 0;
    // 导入的记录插入到前面（新导入优先）
    const toAdd = [];
    valid.forEach(r => {
      const k = key(r);
      if (!existingKeys.has(k)) {
        existingKeys.add(k);
        toAdd.unshift({ ...r, id: Date.now() + '_' + Math.random().toString(36).slice(2, 8), importedAt: Date.now() });
        added++;
      }
    });
    history = [...toAdd, ...history].slice(0, MAX_HISTORY);
    try {
      uni.setStorageSync(HISTORY_KEY, history);
    } catch (e) {
      return { success: false, added: 0, message: '保存失败' };
    }
    return { success: true, added, message: `成功导入 ${added} 条记录` };
  } catch (e) {
    return { success: false, added: 0, message: '解析失败：' + (e.message || '未知错误') };
  }
}

/**
 * 触发文件下载（H5 端导出 JSON 文件）
 * @param {string} content 文件内容
 * @param {string} filename 文件名
 */
export function downloadJson(content, filename) {
  // #ifdef H5
  try {
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || 'ageapp-history.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    return true;
  } catch (e) {
    return false;
  }
  // #endif
  // #ifndef H5
  // 小程序端：复制到剪贴板供用户保存
  return new Promise((resolve) => {
    uni.setClipboardData({
      data: content,
      success: () => resolve(true),
      fail: () => resolve(false)
    });
  });
  // #endif
}