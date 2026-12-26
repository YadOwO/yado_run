#!/bin/bash
# 芽豆官网（中国内地镜像 my.yadoapp.top）原子部署脚本。
# 安装路径：/opt/yado/scripts/deploy-yado-run-cn.sh（广州轻量服务器 8.134.128.170）
# 由 GitHub Actions 经 SSH forced command 触发：标准输入是构建产物 dist-cn 的 tar.gz，不接受任何参数。
# 每次发布解压到新的版本目录，校验通过后原子切换 current 软链；保留最近 5 个版本。
set -euo pipefail

ROOT=/var/www/my.yadoapp.top-site
RELEASES="$ROOT/releases"
KEEP=5
# 上传大小上限，防止异常输入占满磁盘；完整站点含字体与教学视频，压缩包约 20 MB
MAX_BYTES=$((120 * 1024 * 1024))

release="$(date +%Y%m%d%H%M%S)"
target="$RELEASES/$release"
echo "[$(date '+%F %T')] 开始发布官网广州镜像 ${release}"

mkdir -p "$RELEASES"
if [ -e "$target" ]; then
  echo "  版本目录已存在：${target}" >&2
  exit 1
fi

incoming="$(mktemp -d "$RELEASES/.incoming.XXXXXX")"
trap 'rm -rf "$incoming"' EXIT

head -c "$((MAX_BYTES + 1))" > "$incoming/dist.tar.gz"
if [ "$(stat -c %s "$incoming/dist.tar.gz")" -gt "$MAX_BYTES" ]; then
  echo "  产物超过 120 MB，拒绝发布" >&2
  exit 1
fi

mkdir "$incoming/files"
# 不还原属主与权限；GNU tar 默认拒绝绝对路径和含 .. 的成员
tar -xzf "$incoming/dist.tar.gz" -C "$incoming/files" --no-same-owner --no-same-permissions
# 产物里只允许普通文件和目录，软链可能指到站点目录以外
if [ -n "$(find "$incoming/files" ! -type f ! -type d -print -quit)" ]; then
  echo "  产物包含链接或特殊文件，拒绝发布" >&2
  exit 1
fi
for required in index.html zh/index.html 404.html robots.txt sitemap.xml api/series.json; do
  if [ ! -f "$incoming/files/$required" ]; then
    echo "  产物缺少关键文件 ${required}，拒绝发布" >&2
    exit 1
  fi
done

chmod -R u=rwX,go=rX "$incoming/files"
mv "$incoming/files" "$target"

# 原子切换：先建临时软链再 rename 覆盖，nginx 不会读到切换一半的状态
ln -sfn "releases/$release" "$ROOT/.current.tmp"
mv -T "$ROOT/.current.tmp" "$ROOT/current"
echo "  已切换到 ${release}（$(find "$target" -type f | wc -l) 个文件）"

# 只保留最近 KEEP 个版本
find "$RELEASES" -mindepth 1 -maxdepth 1 -type d -regextype posix-extended -regex '.*/[0-9]{14}' -printf '%f\n' \
  | sort -r | tail -n +"$((KEEP + 1))" \
  | while read -r old; do rm -rf "${RELEASES:?}/${old}"; done

echo "[$(date '+%F %T')] 发布成功"
