# 年龄计算器 AgeApp

> 一款精美的年龄计算器应用，支持新历（公历）与农历双向互转，精确计算年龄到**天**，并融合星座、五行八字、生肖、姓名五格打分、节气黄历、人生里程碑等传统文化信息。

基于 **uni-app (Vue3 + Vite) + uview-plus** 构建，一套代码同时支持 **H5、微信小程序、App** 多端运行。

[![uni-app](https://img.shields.io/badge/uni-app-3.x-27a0e4)](https://uniapp.dcloud.io/)
[![Vue](https://img.shields.io/badge/Vue-3.4-brightgreen)](https://vuejs.org/)
[![uview-plus](https://img.shields.io/badge/uview--plus-3.8-orange)](https://www.uviewui.com/)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

## ✨ 功能特性

### 📅 精准年龄计算
- 输入出生日期，精确计算 **X岁 X个月 X天**（精确到天）
- 同时显示总天数、总周数、总小时数
- 人生进度条（按 80 岁平均寿命估算已走过百分比）

### 🔄 新历农历双向互转
- 输入**新历（公历）**，实时同步显示对应**农历**日期
- 输入**农历**，实时同步显示对应**新历**日期
- 支持闰月选择，自动适配农历月 29/30 天差异
- 出生时间精确到**时、分**，自动匹配十二时辰（子丑寅卯…）

### 🔭 星座信息
- 自动计算星座（白羊座～双鱼座）
- 显示日期范围、星座属性（风/火/土/水象）、性格特点

### ☯️ 五行八字
- 四柱干支（年柱/月柱/日柱/时柱），按五行着色
- 纳音五行、五行分布统计
- 五行旺缺分析、相生相克提示

### 🐉 生肖属性
- 12 生肖详细信息：五行属性、性格特点、幸运颜色、幸运数字
- 生肖轮回次数统计

### ✍️ 姓名五格打分
- 基于**康熙字典笔画**的五格数理算法
- 天格/人格/地格/外格/总格计算
- 81 数理吉凶、三才配置生克、综合评分（0-100）

### 📿 节气与黄历
- 上一节气/下一节气及日期、当日节气
- 当日宜忌、冲煞、二十八星宿吉凶、彭祖百忌

### 🎯 人生里程碑
- 18 成年礼、30 而立、40 不惑、50 知天命、60 花甲、70 古稀、80 耄耋、100 期颐
- 自动标记已度过/待达成及对应日期

### 🎲 趣味数据
- 已度过总周数、总小时数、心跳次数、睡眠天数
- 经历闰年个数、出生星期、生肖轮回次数
- 一生剩余天数/年数（按 80 岁估算）

### 💾 历史记录管理
- localStorage 本地保存，最多 **10 条**记录
- 自动去重、新记录置顶
- 支持**编辑**（修改后自动重算）、**删除**、一键清空

### 📤 多种分享方式
- **生成图片**：Canvas 绘制精美分享卡片（含年龄、星座、生肖、八字等）
- **生成链接**：参数化 URL，好友打开自动回填并计算
- **文字文案**：一键复制分享文案
- **微信好友**：小程序端支持 `open-type="share"` 直接转发

## 📱 应用截图

<div align="center">
  <img src="docs/screenshots/index.png" width="280" alt="主页面" />
  <img src="docs/screenshots/result.png" width="280" alt="结果页" />
</div>
<div align="center">
  <img src="docs/screenshots/history.png" width="280" alt="历史记录" />
  <img src="docs/screenshots/share.png" width="280" alt="分享页" />
</div>

## 🛠️ 技术栈

| 类别 | 技术 | 版本 |
|------|------|------|
| 框架 | uni-app (Vue3 + Vite) | 3.x |
| UI 组件库 | uview-plus | 3.8+ |
| 农历引擎 | lunar-javascript | 1.7+ |
| 构建工具 | Vite | 5.x |
| 样式 | SCSS | - |

## 🚀 快速开始

### 环境要求
- Node.js >= 18（推荐 20+）
- npm >= 9

### 安装依赖
```bash
npm install
```

### 运行开发版

```bash
# H5 网页版
npm run dev:h5

# 微信小程序（编译后用微信开发者工具导入 dist/dev/mp-weixin）
npm run dev:mp-weixin
```

### 生产构建

```bash
# H5
npm run build:h5

# 微信小程序
npm run build:mp-weixin
```

### 微信小程序运行
1. 执行 `npm run dev:mp-weixin`
2. 打开**微信开发者工具**
3. 「导入项目」选择 `dist/dev/mp-weixin` 目录
4. 填入你的小程序 AppID（或选择测试号）

## 📁 项目结构

```
ageapp/
├── src/
│   ├── pages/
│   │   ├── index/          # 主页面：输入姓名、生日、时间
│   │   │   └── index.vue
│   │   ├── result/         # 结果页：年龄、星座、五行、生肖等
│   │   │   └── result.vue
│   │   ├── history/        # 历史记录：编辑、删除、清空
│   │   │   └── history.vue
│   │   └── share/          # 分享页：图片、链接、文案
│   │       └── share.vue
│   ├── utils/
│   │   ├── age.js          # 年龄计算核心逻辑
│   │   ├── lunar.js        # 农历/新历互转、时辰、五行
│   │   ├── history.js     # localStorage 历史记录管理
│   │   ├── share.js        # 分享图片/链接生成
│   │   └── kangxi.js     # 康熙字典笔画表
│   ├── App.vue             # 应用入口
│   ├── main.js             # Vue 实例 + uview-plus 注册
│   ├── pages.json         # 页面路由配置
│   ├── manifest.json      # 应用配置
│   └── uni.scss           # 全局样式变量
├── docs/
│   └── screenshots/        # 应用截图
├── package.json
├── vite.config.js
└── README.md
```

## 🎨 核心算法说明

### 年龄计算（精确到天）
采用"借位法"计算两个日期之间的精确差值：先算日差，不足则向月借位（取上月天数），月不足则向年借位，确保 **岁-月-日** 三级结果准确。

### 五格数理打分
1. 按**康熙字典笔画**计算每字笔画数
2. 根据姓名结构（单名/双名/三字名）计算五格
3. 对照 **81 数理吉凶表**加权评分（人格权重最高 35%）
4. 结合**三才配置**（天格-人格-地格五行）生克加减分
5. 综合得出 0-100 分及评语

### 农历互转
基于 [lunar-javascript](https://github.com/6tail/lunar-javascript) 库实现公历与农历的精确双向转换，支持闰月、节气、干支、生肖、纳音等完整历法信息。

## 📄 开源协议

[MIT License](LICENSE)

## 🙏 致谢

- [uni-app](https://uniapp.dcloud.io/) — 跨端应用框架
- [uview-plus](https://www.uviewui.com/) — uni-app UI 组件库
- [lunar-javascript](https://github.com/6tail/lunar-javascript) — 农历历法引擎

---

<div align="center">
  <sub>如果这个项目对你有帮助，欢迎点个 ⭐ Star 支持一下！</sub>
</div>