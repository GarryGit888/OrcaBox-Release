#!/bin/bash
set -euo pipefail

# 固定正式发行版本及校验值；发布新版本时一并更新。
version="1.5.2"
machine="$(uname -m)"
# 在 Rosetta 终端中仍按机器实际架构选择 Apple Silicon 安装包。
if [[ "$(uname -s)" == Darwin && "$(sysctl -in hw.optional.arm64 2>/dev/null || true)" == 1 ]]; then machine="arm64"; fi
case "$(uname -s):$machine" in
  Darwin:arm64) arch="arm64"; expected="f6bdbc4d683521891e77c2a4c2cc15d0416f133c3daae5e2c8aff5e2808468fb" ;;
  Darwin:x86_64) arch="x64"; expected="bdfbfaf0f7f2c55dc1b9f35049a40b673887ede8b50b0995891c7eb4e49f9084" ;;
  *) echo "仅支持 macOS Apple Silicon 或 Intel。" >&2; exit 1 ;;
esac
filename="OrcaBox-${version}-${arch}.dmg"
url="https://github.com/GarryGit888/OrcaBox-Release/releases/download/v${version}/${filename}"
if [[ "${1:-}" == "--plan" ]]; then
  printf 'version=%s\narchitecture=%s\nurl=%s\nsha256=%s\n' "$version" "$arch" "$url" "$expected"
  exit 0
fi
if [[ $# -ne 0 ]]; then echo "未知参数：$1" >&2; exit 1; fi
if [[ -e "$HOME/Applications/OrcaBox.app" || -e /Applications/OrcaBox.app ]]; then
  echo "检测到现有 OrcaBox，未覆盖。请使用应用内更新，或先自行处理已有安装。" >&2
  exit 1
fi

tmpdir="$(mktemp -d "${TMPDIR:-/tmp}/orcabox-install.XXXXXXXX")"
mounted=0
staging=""
cleanup() {
  if [[ "$mounted" == 1 ]]; then hdiutil detach "$tmpdir/mount" -quiet || true; fi
  if [[ -n "$staging" && -d "$staging" ]]; then rm -rf "$staging"; fi
  rm -rf "$tmpdir"
}
trap cleanup EXIT
echo "下载 OrcaBox ${version}（${arch}）…"
curl --fail --location --retry 3 --output "$tmpdir/$filename" "$url"
actual="$(shasum -a 256 "$tmpdir/$filename" | awk '{print $1}')"
if [[ "$actual" != "$expected" ]]; then echo "安装包校验失败，已停止安装。" >&2; exit 1; fi
mkdir "$tmpdir/mount"
hdiutil attach "$tmpdir/$filename" -nobrowse -readonly -mountpoint "$tmpdir/mount" -quiet
mounted=1
if [[ ! -d "$tmpdir/mount/OrcaBox.app" ]]; then echo "安装包中未找到 OrcaBox.app。" >&2; exit 1; fi
mkdir -p "$HOME/Applications"
staging="$(mktemp -d "$HOME/Applications/.orcabox-install.XXXXXXXX")"
ditto "$tmpdir/mount/OrcaBox.app" "$staging/OrcaBox.app"
if [[ -e "$HOME/Applications/OrcaBox.app" || -e /Applications/OrcaBox.app ]]; then
  echo "检测到新出现的 OrcaBox，未覆盖。" >&2; exit 1
fi
mv "$staging/OrcaBox.app" "$HOME/Applications/OrcaBox.app"
echo "已安装到 $HOME/Applications/OrcaBox.app。首次打开可能需要在系统设置中确认。"
