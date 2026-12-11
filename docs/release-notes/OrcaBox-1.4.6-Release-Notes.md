# OrcaBox 1.4.6 发行说明

发布日期：2026-12-05

> 本版本围绕 新增功能、优化改进、问题修复 持续完善素材管理、媒体预览与跨平台使用体验。

## 新增功能

- 新增节日推送卡片与限定节日氛围（圣诞、元旦、新春、元宵）
- 为批量裁剪补充图片导入入口（`68fa866`）
- 补齐1.4.6卡片与界面示意（`eeeacde`）
- 保留并重连缺失素材（`5f5d377`）
- 补齐六种语言工作流文案（`6461f33`）
- 深化多语言界面翻译（`5316400`）
- 支持八种界面语言并深化多语言翻译（`a1c72d0`）
- 支持自定义主题高亮色与多语言设置（`345c2c4`）
- 重构 LUT 快速面板与预览浮层（`e845789`）
- 完善插件图标、画布生成与工具栏体验（`c29b2f4`）
- AI 智能搜索支持场景与格式类型联合优先召回及排序（`7398662`）

## 优化改进

- 优化英文右键菜单显示（`303216c`）

## 问题修复

- 保持资产栏滑杆居中（`f0a9792`）
- 统一头像与滑杆样式（`5b5b70f`）
- 拖拽文件夹时不自动展开子目录（`88c3c23`）
- 修复 X 帖子多图批量导入（`f4180d7`）
- 避免重复同步自动标签（`695da70`）
- 为 AI 搜索增加文件名兜底（`35c2317`）
- 限制插件入口列表为 12 项高度（`50f20fa`）
- 修复搜索语法与以图搜图弹层被裁切（`1749b06`）
- 隐藏 AI 智能搜索低相关结果（`aa325bd`）
- 外置插件本地图标铺满容器并移除多余背景框（`5dde007`）
- 修复 AI 智能搜索余弦召回偏差与相似度排序并更新至 1.4.6（`a2597d1`）

## 工程与文档

- 同步 1.4.5 Windows 发布状态（`e77d8b4`）
- 保存 OrcaBox 界面交互原型（`85656cb`）

## 变更范围

- `src/`：133 个文件
- `ui design/`：15 个文件
- `website/`：4 个文件
- `doc/`：2 个文件
- `docs/`：1 个文件
- `extensions/`：1 个文件
- `native/`：1 个文件
- `package-lock.json/`：1 个文件
- `package.json/`：1 个文件
- `prototypes/`：1 个文件
- `scripts/`：1 个文件

## 获取更新

- [CNB 安装包发行页](https://cnb.cool/garrykai/orcabox-release/-/releases/tag/v1.4.6)
- [GitHub 备用发行页](https://github.com/GarryGit888/OrcaBox-Release/releases/tag/v1.4.6)
- [OrcaBox Chrome 浏览器插件](https://github.com/GarryGit888/OrcaBox-Release/releases/download/v1.4.6/OrcaBox-Chrome-Extension-1.4.6.zip)

| 平台 | 安装包 |
| --- | --- |
| macOS Apple Silicon | [DMG](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.6/OrcaBox-1.4.6-arm64.dmg) / [ZIP 应用内更新载荷](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.6/OrcaBox-1.4.6-arm64-mac.zip) |
| macOS Intel | [DMG](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.6/OrcaBox-1.4.6-x64.dmg) / [ZIP 应用内更新载荷](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.6/OrcaBox-1.4.6-x64-mac.zip) |
| Windows x64 | [安装器](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.6/OrcaBox-1.4.6-win-x64-Setup.exe) / [免安装版](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.6/OrcaBox-1.4.6-win-x64-Portable.exe) |

macOS Apple Silicon 与 Intel 安装包及应用内更新载荷均已发布；Windows x64 安装器和免安装版沿用本次 1.4.6 发布资产。

## 生成信息

- 生成范围：`v1.4.5..HEAD`
- 生成分支：`1.4.6`
- 提交数量：24
- 变更文件数量：161
