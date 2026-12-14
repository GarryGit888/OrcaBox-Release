# OrcaBox 1.5.0 发行说明

发布日期：2026-12-14

## 新增功能

- **素材路径恢复**：筛选缺失素材，在文件夹中查找移动或改名后的原文件。匹配成功后保留评分、标签和合集，存在歧义的项继续保留在缺失列表。

## 优化改进

- 优化大资产库健康查询、全选性能、素材卡片布局和图片预览切换。
- 完善首次启动主题保存与建库失败后的重试，保留初始化过程中已写入的文件。

## 问题修复

- 修复打开已有资产库时，最近记录保存失败可能导致的状态不同步。
- 修复首次配置中 AI 设置未能打开时缺少重试提示的问题。

## macOS 安装包

- 按芯片选择 Apple Silicon 或 Intel 的 DMG。对应 ZIP 供应用内自动更新使用。
- 安装包未使用 Apple Developer ID 签名或公证，首次启动可能需要在系统设置中确认。

## Windows 安装包

- Windows x64 提供 NSIS 安装器和 Portable 便携版。安装版支持应用内更新，便携版需手动替换。
- Windows 安装包未使用 Authenticode 签名。
- [Windows x64 NSIS 安装器](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.5.0/OrcaBox-1.5.0-win-x64-Setup.exe)
- [Windows x64 Portable 版](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.5.0/OrcaBox-1.5.0-win-x64-Portable.exe)

## 获取更新

- [CNB 发行页](https://cnb.cool/garrykai/orcabox-release/-/releases/tag/v1.5.0)
- [GitHub 发行页](https://github.com/GarryGit888/OrcaBox-Release/releases/tag/v1.5.0)

## 平台说明

- 应用内更新完成下载和验证后，选择立即重启安装。
