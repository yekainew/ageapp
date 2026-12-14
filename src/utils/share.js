/**
 * 分享工具：生成图片（canvas）、生成链接
 */

/**
 * 生成分享图片（Canvas 绘制）
 * @param {Object} data 分享数据
 * @param {string} data.title 标题
 * @param {string} data.subtitle 副标题
 * @param {Array} data.items 信息项列表 [{label, value}]
 * @param {string} data.name 姓名
 * @returns {Promise<string>} 图片 base64
 */
export function generateShareImage(data) {
  return new Promise((resolve, reject) => {
    // #ifdef H5
    generateH5Image(data).then(resolve).catch(reject);
    // #endif

    // #ifndef H5
    generateMiniProgramImage(data).then(resolve).catch(reject);
    // #endif
  });
}

// H5 版本
async function generateH5Image(data) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const width = 600;
  const height = data.qrcode ? 920 : 800;
  canvas.width = width;
  canvas.height = height;

  // 背景渐变
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, '#6C5CE7');
  gradient.addColorStop(1, '#A29BFE');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // 白色卡片区域
  ctx.fillStyle = '#FFFFFF';
  roundRect(ctx, 30, 30, width - 60, height - 60, 20);
  ctx.fill();

  // 标题
  ctx.fillStyle = '#2D3436';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(data.title || '年龄计算器', width / 2, 80);

  // 副标题
  if (data.subtitle) {
    ctx.fillStyle = '#636E72';
    ctx.font = '18px sans-serif';
    ctx.fillText(data.subtitle, width / 2, 115);
  }

  // 姓名
  if (data.name) {
    ctx.fillStyle = '#6C5CE7';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(data.name, width / 2, 160);
  }

  // 信息项
  let y = data.name ? 200 : 160;
  ctx.textAlign = 'left';
  ctx.font = '16px sans-serif';

  (data.items || []).forEach((item, idx) => {
    const rowY = y + idx * 36;
    // 标签
    ctx.fillStyle = '#636E72';
    ctx.fillText(item.label, 60, rowY);
    // 值
    ctx.fillStyle = '#2D3436';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(String(item.value || ''), 220, rowY);
    ctx.font = '16px sans-serif';
  });

  // 二维码（可选）
  if (data.qrcode) {
    try {
      const QRCode = (await import('qrcode')).default;
      const qrDataUrl = await QRCode.toDataURL(data.qrcode, {
        width: 120,
        margin: 1,
        color: { dark: '#2D3436', light: '#FFFFFF' }
      });
      // 绘制二维码图片
      await new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          ctx.drawImage(img, width / 2 - 60, height - 190, 120, 120);
          resolve();
        };
        img.onerror = () => resolve();
        img.src = qrDataUrl;
      });
      // 二维码下方提示文字
      ctx.textAlign = 'center';
      ctx.fillStyle = '#B2BEC3';
      ctx.font = '14px sans-serif';
      ctx.fillText('扫码查看我的年龄结果', width / 2, height - 55);
    } catch (e) {
      console.error('二维码生成失败', e);
    }
  } else {
    // 底部
    ctx.textAlign = 'center';
    ctx.fillStyle = '#B2BEC3';
    ctx.font = '14px sans-serif';
    ctx.fillText('—— 来自 年龄计算器 ——', width / 2, height - 50);
  }

  return canvas.toDataURL('image/png');
}

// 小程序版本（使用 uni.createCanvasContext）
async function generateMiniProgramImage(data) {
  return new Promise((resolve) => {
    // 获取 canvas 节点
    const query = uni.createSelectorQuery();
    query.select('#shareCanvas').fields({ node: true, size: true });
    query.exec((res) => {
      if (!res || !res[0] || !res[0].node) {
        resolve('');
        return;
      }
      const canvas = res[0].node;
      const ctx = canvas.getContext('2d');
      const width = 300;
      const height = 400;
      const dpr = uni.getSystemInfoSync().pixelRatio || 2;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);

      // 背景
      const gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, '#6C5CE7');
      gradient.addColorStop(1, '#A29BFE');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      // 卡片
      ctx.fillStyle = '#FFFFFF';
      roundRect(ctx, 10, 10, width - 20, height - 20, 10);
      ctx.fill();

      // 标题
      ctx.fillStyle = '#2D3436';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(data.title || '年龄计算器', width / 2, 45);

      // 姓名
      let y = 45;
      if (data.name) {
        ctx.fillStyle = '#6C5CE7';
        ctx.font = 'bold 16px sans-serif';
        ctx.fillText(data.name, width / 2, 75);
        y = 75;
      }

      // 信息项
      ctx.textAlign = 'left';
      ctx.font = '12px sans-serif';
      (data.items || []).forEach((item, idx) => {
        const rowY = y + 25 + idx * 20;
        ctx.fillStyle = '#636E72';
        ctx.fillText(item.label, 25, rowY);
        ctx.fillStyle = '#2D3436';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText(String(item.value || ''), 110, rowY);
        ctx.font = '12px sans-serif';
      });

      // 二维码提示（小程序端建议长按复制链接分享）
      if (data.qrcode) {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#B2BEC3';
        ctx.font = '11px sans-serif';
        ctx.fillText('扫码或复制链接查看', width / 2, height - 30);
      } else {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#B2BEC3';
        ctx.font = '11px sans-serif';
        ctx.fillText('—— 来自 年龄计算器 ——', width / 2, height - 30);
      }

      // 导出
      setTimeout(() => {
        uni.canvasToTempFilePath({
          canvas: canvas,
          success: (res) => resolve(res.tempFilePath),
          fail: () => resolve('')
        });
      }, 100);
    });
  });
}

// 圆角矩形绘制
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * 生成分享链接
 * @param {Object} data 分享数据
 * @returns {string} 链接
 */
export function generateShareLink(data) {
  const params = new URLSearchParams();
  if (data.name) params.set('name', data.name);
  if (data.birthDate) params.set('birth', data.birthDate);
  if (data.hour !== undefined) params.set('hour', data.hour);
  if (data.minute !== undefined) params.set('minute', data.minute);
  if (data.calendarType) params.set('cal', data.calendarType);
  if (data.lunarYear) params.set('ly', data.lunarYear);
  if (data.lunarMonth) params.set('lm', data.lunarMonth);
  if (data.lunarDay) params.set('ld', data.lunarDay);

  const base = typeof window !== 'undefined' ? window.location.origin + window.location.pathname : 'https://ageapp.example.com';
  return `${base}?${params.toString()}`;
}

/**
 * 从链接解析分享数据
 * @param {string} url
 * @returns {Object|null}
 */
export function parseShareLink(url) {
  try {
    const u = new URL(url);
    const params = u.searchParams;
    return {
      name: params.get('name') || '',
      birthDate: params.get('birth') || '',
      hour: parseInt(params.get('hour')) || 12,
      minute: parseInt(params.get('minute')) || 0,
      calendarType: params.get('cal') || 'solar',
      lunarYear: parseInt(params.get('ly')) || null,
      lunarMonth: parseInt(params.get('lm')) || null,
      lunarDay: parseInt(params.get('ld')) || null
    };
  } catch (e) {
    return null;
  }
}

/**
 * 复制文本到剪贴板
 * @param {string} text
 * @returns {Promise<boolean>}
 */
export function copyToClipboard(text) {
  return new Promise((resolve) => {
    // #ifdef H5
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => resolve(true)).catch(() => {
        // 降级方案
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy');
          resolve(true);
        } catch (e) {
          resolve(false);
        }
        document.body.removeChild(ta);
      });
    } else {
      resolve(false);
    }
    // #endif

    // #ifndef H5
    uni.setClipboardData({
      data: text,
      success: () => resolve(true),
      fail: () => resolve(false)
    });
    // #endif
  });
}