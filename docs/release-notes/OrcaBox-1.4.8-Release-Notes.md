# OrcaBox 1.4.8 发行说明

发布日期：2026-12-13

> 新增素材 Agent 图片生成和保存，改进设置与来源目录操作，并修复 DPX 静帧预览中的比例和 SDR 色彩问题。

## 新增功能

- **素材 Agent 图片生成**：为远程端点启用图片生成能力后，可在素材 Agent 中描述画面并生成图片。回复中的「保存到素材库」会把结果加入 AI 素材库，不会覆盖原图片。提示词和附带的参考图会发送到所选模型服务，费用与数据处理方式取决于服务商和账户方案。
- **DPX 静帧预览**：读取 DPX 方向和像素比例元数据，网格与预览按对应画幅显示素材。

## 优化改进

- **设置浮层**：设置现在显示在主窗口上方，可在左侧导航切换分区，按 Esc 或点击背景关闭。macOS 与 Windows 共用此交互。
- **嵌套来源目录移回根层**：将嵌套文件夹拖至所属来源根节点，可把它和其中内容移回根层；资产库会同步更新索引路径。

## 问题修复

- 修复 DaVinci Resolve 导出的 DPX 静帧预览比例和 SDR 色彩不正确的问题。缩略图与预览写入缓存，保留 DPX 原文件。
- 修复 Agent 图片生成结果未正常显示和保存的问题。
- 修复主题切换面板的色块样本显示与加载问题。

## macOS 安装包

- Apple Silicon 提供 arm64 DMG 和对应架构的 updater ZIP；Intel 提供 x64 DMG 和对应架构的 updater ZIP。
- DMG 用于手动安装。ZIP 仅供 electron-updater 下载和安装，不作为常规手动安装包。
- 本次构建未使用受信任的 Apple Developer ID 签名或公证。首次打开时 macOS 可能要求在“系统设置 → 隐私与安全性”确认。

## 获取更新

- [CNB 安装包发行页](https://cnb.cool/garrykai/orcabox-release/-/releases/tag/v1.4.8)
- [GitHub 备用发行页](https://github.com/GarryGit888/OrcaBox-Release/releases/tag/v1.4.8)
- [OrcaBox Chrome 浏览器插件](https://github.com/GarryGit888/OrcaBox-Release/releases/download/v1.4.8/OrcaBox-Chrome-Extension-1.4.8.zip)

| 平台 | 安装包 |
| --- | --- |
| macOS Apple Silicon | [DMG 手动安装](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.8/OrcaBox-1.4.8-arm64.dmg) / [ZIP 应用内更新载荷](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.8/OrcaBox-1.4.8-arm64-mac.zip) |
| macOS Intel | [DMG 手动安装](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.8/OrcaBox-1.4.8-x64.dmg) / [ZIP 应用内更新载荷](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.8/OrcaBox-1.4.8-x64-mac.zip) |

## 平台说明

- 本次公开发行仅提供 macOS Apple Silicon 与 Intel 安装包。Windows x64 安装器和 Portable 包虽已构建并完成基础启动检查，但交互式安装向导和应用内重启安装尚未验收，因此不列入本次公开下载，也不附 Windows 更新清单。
- 尚未在旧版 macOS 客户端上完成应用内升级的端到端验收；实际安装包和更新 feed 校验结果以构建记录为准。
- 可通过「帮助与支持」提交反馈，请附上系统版本、OrcaBox 版本与复现步骤。

## 生成信息

- 生成范围：`4b634de2..HEAD`
- 生成分支：`1.4.8`
