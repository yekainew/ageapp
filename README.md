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
- **15 项人生趣味指标**：喝掉的水量、呼吸/眨眼/心跳次数、行走距离（绕赤道圈数）、头发长度、说过的字、做过的梦、胃酸/唾液分泌、随地球公转/自转距离、看过的星空、沐浴阳光、往返满月、绕太阳公转圈数

### 🌙 生日倒计时
- 下次**新历生日**与**农历生日**双倒计时
- 友好文案：今天生日祝福🎂、明天、N 周、N 个月、N 年
- 显示下次生日时的年龄

### 🎨 深色模式
- 支持 **跟随系统 / 浅色 / 深色** 三种模式
- 偏好持久化保存，全局 CSS 变量主题切换（0.3s 过渡动画）
- 主页面一键切换，导航栏颜色随主题联动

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

## 🌐 H5 部署上线

分享链接要真正可用，需要把 H5 产物部署到静态托管。项目已内置两种方案：

### 方案一：GitHub Pages（推荐，免费自动部署）

项目已内置 GitHub Actions 工作流（`.github/workflows/deploy-h5.yml`）：

1. 将代码推送到 GitHub 仓库
2. 仓库 **Settings → Pages → Source** 选择 **GitHub Actions**
3. 每次推送 `main` 分支自动构建并部署
4. 访问 `https://<用户名>.github.io/<仓库名>/`

**部署到子路径**（如 `https://user.github.io/ageapp/`）：
```bash
# 本地构建时指定 base
VITE_BASE=/ageapp/ npm run build:h5
# 或修改工作流中的 VITE_BASE 环境变量
```

**手动部署**（无需 Actions）：
```bash
npm run build:h5
npx gh-pages -d dist/build/h5
```

### 方案二：uniCloud 前端网页托管（国内访问快）

1. 在 [DCloud 开发者中心](https://dev.dcloud.net.cn/) 创建 uniCloud 服务空间（阿里云版免费）
2. HBuilderX 打开项目，关联服务空间
3. 构建 H5：`npm run build:h5`
4. 右键 `uniCloud` 根目录 → **上传前端网页静态资源**
5. 在 uniCloud 控制台绑定自定义域名（可选）

或使用部署脚本获取详细指引：
```bash
./scripts/deploy.sh uncloud
```

### 本地预览构建产物
```bash
./scripts/deploy.sh build          # 构建（根路径）
./scripts/deploy.sh build /ageapp/ # 构建（子路径）
npx serve dist/build/h5           # 本地预览
```

### 方案三：Vercel / Netlify / Cloudflare Pages（海外免费托管，CI 构建无内存限制）

项目已内置各平台 SPA 配置文件（`vercel.json`、`netlify.toml`），一键部署：

```bash
# 先构建产物
./scripts/deploy.sh build

# Vercel（推荐，全球 CDN）
npm i -g vercel && vercel login
./scripts/deploy.sh vercel

# Netlify（支持拖拽 dist/build/h5 目录直接部署）
npm i -g netlify-cli && netlify login
./scripts/deploy.sh netlify

# Cloudflare Pages
npm i -g wrangler && wrangler login
./scripts/deploy.sh cloudflare
```

各平台均已配置 SPA 路由重写（刷新页面不 404）与静态资源长缓存。

> 提示：GitHub Pages 出现 404 通常是因为仓库未创建、或未在 **Settings → Pages** 中将 Source 设为 **GitHub Actions** / **gh-pages 分支**。确认这两项后等待工作流运行完成即可。

### 分享链接说明
部署完成后，`src/utils/share.js` 中 `generateShareLink` 会基于当前域名生成链接：
- 生产环境自动使用部署域名（如 `https://user.github.io/ageapp/`）
- 好友打开链接自动回填姓名、生日、时间并可直接计算
- 分享海报内置二维码，扫码直达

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
│   │   ├── share.js        # 分享图片/链接生成（含二维码）
│   │   ├── kangxi.js     # 康熙字典笔画表
│   │   ├── birthday.js     # 生日倒计时计算
│   │   ├── funfacts.js     # 趣味数据指标计算
│   │   └── theme.js        # 深色模式主题管理
│   ├── App.vue             # 应用入口
│   ├── main.js             # Vue 实例 + uview-plus 注册
│   ├── pages.json         # 页面路由配置
│   ├── manifest.json      # 应用配置
│   └── uni.scss           # 全局样式变量
├── docs/
│   └── screenshots/        # 应用截图
├── scripts/
│   └── deploy.sh         # H5 静态部署脚本
├── .github/workflows/
│   └── deploy-h5.yml     # GitHub Pages 自动部署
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