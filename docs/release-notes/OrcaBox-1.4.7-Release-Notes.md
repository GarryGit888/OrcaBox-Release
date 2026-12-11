# OrcaBox 1.4.7 发行说明

发布日期：2026-12-11

> 本版本修复 macOS 上特殊字符 SVG 缩略图触发 libvips/Pango 原生崩溃、资源库重复素材卡片和后台内容身份补全读取目录错误的问题，提升文档预览、素材网格与后台索引稳定性。本期仅发布 macOS 双架构安装包。

## 问题修复

- **修复 SVG Emoji 触发闪退**：Markdown、Office 与其他 SVG 缩略图包含 Emoji 变体选择符时，Sharp/libvips 的 Pango 字体回退可能触发 `EXC_BREAKPOINT (SIGTRAP)` 并终止 OrcaBox。现在 SVG 栅格化在隔离任务中完成，拖拽图标先转换为安全的 PNG/WebP 中间结果，单个异常文件不会再终止主进程。
- **保护原始文档内容**：生成 Markdown 缩略图时只清理预览副本中的字体变体选择符，不修改用户原始文档。
- **修复素材重复卡片**：资源库刷新、目录切换或临时占位结果交接时，同一个素材会重复进入网格或列表并触发 React duplicate key；现在会在展示层稳定去重。
- **修复后台索引目录错误**：内容身份哈希任务不再把失效目录路径当作普通文件读取，也不会反复产生 `EISDIR`；目录路径会标记为缺失，并在下一次扫描时恢复。

## 工程与文档

- 新增 SVG 预览崩溃回归测试，覆盖 `⚠️`、SVG 标记识别与 Markdown 缩略图清理。
- 新增素材网格去重回归测试。
- 新增目录路径内容哈希保护回归测试。
- 新增 1.4.7「新增功能」记录与界面示意。

## 获取更新

- [CNB 安装包发行页](https://cnb.cool/garrykai/orcabox-release/-/releases/tag/v1.4.7)
- [GitHub 备用发行页](https://github.com/GarryGit888/OrcaBox-Release/releases/tag/v1.4.7)
- [OrcaBox Chrome 浏览器插件](https://github.com/GarryGit888/OrcaBox-Release/releases/download/v1.4.7/OrcaBox-Chrome-Extension-1.4.7.zip)

| 平台 | 安装包 |
| --- | --- |
| macOS Apple Silicon | [DMG 人工安装](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.7/OrcaBox-1.4.7-arm64.dmg) / [ZIP 应用内更新载荷](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.7/OrcaBox-1.4.7-arm64-mac.zip) |
| macOS Intel | [DMG 人工安装](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.7/OrcaBox-1.4.7-x64.dmg) / [ZIP 应用内更新载荷](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.7/OrcaBox-1.4.7-x64-mac.zip) |

macOS ZIP 仅供 electron-updater 按架构执行应用内更新，不作为常规手动安装包。

## 平台说明

- macOS 提供 Apple Silicon 与 Intel 两份 DMG，对应架构的 ZIP 用于应用内自动更新。当前构建未使用受信任的 Apple Developer ID 签名或公证，首次打开时可能需要在“系统设置 → 隐私与安全性”中确认。
- 本期不发布 Windows 安装包；Windows 版本将在独立 Windows 环境构建和验收后另行发布。
- 如果更新、索引或预览仍然失败，请在 GitHub Issues 或 CNB 项目反馈，并附上系统版本、芯片架构、复现步骤和完整错误信息。

## 生成信息

- 生成分支：`1.4.7`
- 版本：`1.4.7`
