#!/usr/bin/env bash
# H5 静态部署脚本
# 支持多种静态托管平台，一键构建 + 部署
#
# 用法：
#   ./scripts/deploy.sh build [base]        仅构建 H5 产物（base 如 /ageapp/）
#   ./scripts/deploy.sh github [owner/repo] 部署到 GitHub Pages
#   ./scripts/deploy.sh vercel             部署到 Vercel（推荐，国内可访问）
#   ./scripts/deploy.sh netlify             部署到 Netlify
#   ./scripts/deploy.sh cloudflare         部署到 Cloudflare Pages
#   ./scripts/deploy.sh uncloud [spaceId]  uniCloud 前端网页托管指引
#   ./scripts/deploy.sh all                 构建 + 提示各平台部署命令

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
cd "$PROJECT_DIR"

TARGET="${1:-build}"

build_h5() {
  local base="${1:-/}"
  echo "==> 构建 H5（base=$base）..."
  if [ "$base" = "/" ]; then
    npm run build:h5
  else
    VITE_BASE="$base" npm run build:h5
  fi
  echo "==> 构建完成：dist/build/h5"
}

check_dist() {
  if [ ! -d dist/build/h5 ]; then
    echo "错误：未找到 dist/build/h5，请先执行构建"
    exit 1
  fi
}

case "$TARGET" in
  build)
    build_h5 "${2:-/}"
    echo "==> 本地预览："
    echo "    npx serve dist/build/h5"
    echo "    或 python3 -m http.server -d dist/build/h5 8080"
    ;;

  github)
    REPO="${2:-}"
    if [ -n "$REPO" ]; then
      build_h5 "/${REPO#*/}/"
    else
      build_h5
    fi
    check_dist
    echo "==> 部署到 GitHub Pages..."
    if command -v gh >/dev/null 2>&1; then
      npx -y gh-pages -d dist/build/h5 --dotfiles
      echo "==> 已推送到 gh-pages 分支"
      echo "==> 在仓库 Settings > Pages 确认 Source 为 gh-pages 或 GitHub Actions"
    else
      echo "未安装 gh CLI。请手动执行："
      echo "  npx gh-pages -d dist/build/h5"
      echo "或在仓库 Settings > Pages 开启 Pages，选择 GitHub Actions（推荐，工作流已配置）"
    fi
    ;;

  vercel)
    check_dist
    echo "==> 部署到 Vercel..."
    if command -v vercel >/dev/null 2>&1; then
      vercel --prod dist/build/h5 --yes
      echo "==> 已部署到 Vercel"
    else
      echo "未安装 Vercel CLI。请执行："
      echo "  npm i -g vercel"
      echo "  vercel login"
      echo "  vercel --prod dist/build/h5 --yes"
      echo ""
      echo "或使用 Vercel 网页控制台：New Project > 导入 dist/build/h5"
      echo "项目已内置 vercel.json（SPA 路由重写），无需额外配置"
    fi
    ;;

  netlify)
    check_dist
    echo "==> 部署到 Netlify..."
    if command -v netlify >/dev/null 2>&1; then
      netlify deploy --prod --dir dist/build/h5
      echo "==> 已部署到 Netlify"
    else
      echo "未安装 Netlify CLI。请执行："
      echo "  npm i -g netlify-cli"
      echo "  netlify login"
      echo "  netlify deploy --prod --dir dist/build/h5"
      echo ""
      echo "或使用 Netlify 网页控制台：拖拽 dist/build/h5 目录即可部署"
      echo "项目已内置 netlify.toml（SPA 路由重写 + 构建命令），支持 Git 自动部署"
    fi
    ;;

  cloudflare)
    check_dist
    echo "==> 部署到 Cloudflare Pages..."
    if command -v wrangler >/dev/null 2>&1; then
      wrangler pages deploy dist/build/h5 --project-name ageapp
      echo "==> 已部署到 Cloudflare Pages"
    else
      echo "未安装 Wrangler CLI。请执行："
      echo "  npm i -g wrangler"
      echo "  wrangler login"
      echo "  wrangler pages deploy dist/build/h5 --project-name ageapp"
      echo ""
      echo "或使用 Cloudflare 网页控制台：Workers & Pages > Create > Pages > 上传 dist/build/h5"
    fi
    ;;

  uncloud)
    echo "==> uniCloud 前端网页托管部署说明："
    echo "1. 构建 H5：npm run build:h5"
    echo "2. 方式一（HBuilderX，推荐）："
    echo "   - 下载 HBuilderX：https://www.dcloud.io/hbuilderx.html"
    echo "   - 打开本项目 > 关联 uniCloud 服务空间（阿里云版免费）"
    echo "   - 右键 uniCloud 根目录 > 上传前端网页静态资源"
    echo "   - 在 uniCloud 控制台绑定自定义域名（可选）"
    echo "3. 方式二（DCloud 开发者中心网页）："
    echo "   - 登录 https://unicloud.dcloud.net.cn/"
    echo "   - 创建服务空间 > 前端网页托管 > 上传 dist/build/h5 内容"
    echo ""
    echo "注意：uniCloud 静态托管需 DCloud 账号，本环境无凭据，"
    echo "      请在有 HBuilderX 或 DCloud 账号的机器上执行上述步骤。"
    ;;

  all)
    build_h5
    check_dist
    echo ""
    echo "==> H5 产物已构建：dist/build/h5"
    echo "==> 各平台部署命令："
    echo "    GitHub Pages:   ./scripts/deploy.sh github"
    echo "    Vercel:         ./scripts/deploy.sh vercel"
    echo "    Netlify:        ./scripts/deploy.sh netlify"
    echo "    Cloudflare:     ./scripts/deploy.sh cloudflare"
    echo "    uniCloud:       ./scripts/deploy.sh uncloud"
    ;;

  *)
    echo "用法：$0 {build|github|vercel|netlify|cloudflare|uncloud|all} [参数]"
    echo "  build [base]        仅构建（base 如 /ageapp/，默认 /）"
    echo "  github [owner/repo] 部署到 GitHub Pages"
    echo "  vercel             部署到 Vercel（推荐）"
    echo "  netlify             部署到 Netlify"
    echo "  cloudflare         部署到 Cloudflare Pages"
    echo "  uncloud [id]        uniCloud 静态托管指引"
    echo "  all                 构建 + 提示各平台部署命令"
    exit 1
    ;;
esac