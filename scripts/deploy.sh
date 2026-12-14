#!/usr/bin/env bash
# H5 静态部署脚本
# 用法：
#   ./scripts/deploy.sh github [owner/repo]   部署到 GitHub Pages（需 gh CLI 或手动推送 gh-pages 分支）
#   ./scripts/deploy.sh uncloud [spaceId]     部署到 uniCloud 前端网页托管（需 HBuilderX 或 CLI）
#   ./scripts/deploy.sh build [base]          仅构建 H5 产物（base 如 /ageapp/）

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
cd "$PROJECT_DIR"

TARGET="${1:-build}"

case "$TARGET" in
  build)
    BASE="${2:-/}"
    echo "==> 构建 H5（base=$BASE）..."
    VITE_BASE="$BASE" npm run build:h5
    echo "==> 构建完成：dist/build/h5"
    echo "==> 本地预览：npx serve dist/build/h5 或 python3 -m http.server -d dist/build/h5 8080"
    ;;

  github)
    REPO="${2:-}"
    echo "==> 构建 H5..."
    if [ -n "$REPO" ]; then
      VITE_BASE="/${REPO#*/}/" npm run build:h5
    else
      npm run build:h5
    fi
    echo "==> 部署到 gh-pages 分支..."
    if command -v gh >/dev/null 2>&1; then
      # 使用 GitHub CLI 部署（需要 gh auth login）
      gh repo sync 2>/dev/null || true
      npx -y gh-pages -d dist/build/h5 --dotfiles
      echo "==> 已推送到 gh-pages 分支"
      echo "==> 访问地址：https://$(git config remote.origin.url | sed -E 's#.*github.com[:/](.+)/(.+)\\.git#\\1.github.io/\\2#'). 或在仓库 Settings > Pages 查看"
    else
      echo "未安装 gh CLI。请手动执行："
      echo "  npx gh-pages -d dist/build/h5"
      echo "或在仓库 Settings > Pages 开启 Pages，选择 gh-pages 分支"
    fi
    ;;

  uncloud)
    echo "==> uniCloud 前端网页托管部署说明："
    echo "1. 构建 H5：npm run build:h5"
    echo "2. 方式一（HBuilderX）：打开项目 > 右键 uniCloud 根目录 > 上传前端网页静态资源"
    echo "   需先在 HBuilderX 关联 uniCloud 服务空间"
    echo "3. 方式二（CLI）：安装 @dcloudio/uni-cli 后执行"
    echo "   npx uni-cloud upload --provider aliyun --space-id <spaceId> --static-dist dist/build/h5"
    echo "4. 部署后在 uniCloud 控制台绑定自定义域名（可选）"
    echo ""
    echo "==> 先为您构建 H5 产物..."
    npm run build:h5
    echo "==> 产物目录：dist/build/h5（请上传此目录内容到 uniCloud 静态托管根目录）"
    ;;

  *)
    echo "用法：$0 {build|github|uncloud} [参数]"
    echo "  build [base]     仅构建（base 如 /ageapp/，默认 /）"
    echo "  github [repo]   部署到 GitHub Pages（repo 如 owner/repo，用于子路径）"
    echo "  uncloud [id]    uniCloud 静态托管部署指引"
    exit 1
    ;;
esac