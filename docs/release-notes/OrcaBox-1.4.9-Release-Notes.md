# OrcaBox 1.4.9 发行说明

发布日期：2026-12-13

> 首次启动可以快速配置工作台、了解素材 Agent 与快捷键并创建资产库。安装包界面采用潮汐蓝中英双语设计。

## 新增功能

- **首次启动八步快速配置**：初次打开 OrcaBox，可选择主题和高亮色，了解 AI 智能搜索、本地模型和云端 API、素材 Agent、插件与快捷键，然后创建第一个资产库。演示使用本地示例，不会在引导时下载模型或上传素材。
- **本地来源与 Eagle / Billfish 引导**：选择本地文件夹、Eagle 或 Billfish 作为来源。OrcaBox 在本机索引素材，原文件留在原处。也可以直接打开已有资产库。
- **素材 Agent 交互演示**：引导重点介绍素材整理、反推提示词、素材分析、对话和创作生图。模型配置及其网络传输行为仍由用户在 AI 设置中选择。
- **快捷键专业面板引导**：演示全软件多项操作的自定义快捷键。引导里的按键试改仅为预览，要保存键位和预设请打开完整快捷键面板。

## 优化改进

- **Windows 潮汐蓝 NSIS 安装器**：安装向导提供简体中文和英文，默认仅为当前用户安装，支持选择安装目录。另提供 Portable 便携版。
- **左右侧栏默认宽度统一**：新建资产库默认使用 300 像素的左侧栏和右侧栏。既有用户保存过的尺寸继续沿用。
- **macOS 潮汐蓝 DMG**：增加中英文拖放指引和离线双语帮助页。针对「应用已损坏」的可信未签名测试包说明提供单应用临时 ad-hoc 重签名、签名检查和隔离属性处理命令。正式签名版本不能运行此命令，因为它会替换发行者签名。命令不能修复损坏文件，也不能替代 Developer ID 签名和公证。

## 问题修复

- **素材 Agent 模型切换**：修复对话模型和生图模型的切换冲突。

## macOS 安装包

- 请按芯片选择 Apple Silicon 或 Intel 的 DMG，将 OrcaBox 拖入「应用程序」。对应架构的 ZIP 供应用内更新使用。
- 本次构建未使用 Apple Developer ID 签名或公证。首次启动时可能需要在「系统设置 → 隐私与安全性」确认。

## Windows 安装包

- Windows x64 提供当前用户 NSIS 安装器与 Portable 便携版。安装版支持应用内更新，便携版需手动替换。
- Windows 安装器与便携版未使用 Authenticode 签名。请从官方发行页下载并核对随包提供的 SHA-256。

## 获取更新

- [CNB 安装包发行页](https://cnb.cool/garrykai/orcabox-release/-/releases/tag/v1.4.9)
- [GitHub 备用发行页](https://github.com/GarryGit888/OrcaBox-Release/releases/tag/v1.4.9)
- [OrcaBox Chrome 浏览器插件](https://github.com/GarryGit888/OrcaBox-Release/releases/download/v1.4.9/OrcaBox-Chrome-Extension-1.4.9.zip)

| 平台 | 手动安装 / 运行 | 应用内更新载荷 |
| --- | --- | --- |
| macOS Apple Silicon | [arm64 DMG](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.9/OrcaBox-1.4.9-arm64.dmg) | [arm64 ZIP](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.9/OrcaBox-1.4.9-arm64-mac.zip) |
| macOS Intel | [x64 DMG](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.9/OrcaBox-1.4.9-x64.dmg) | [x64 ZIP](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.9/OrcaBox-1.4.9-x64-mac.zip) |
| Windows x64 | [NSIS Setup](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.9/OrcaBox-1.4.9-win-x64-Setup.exe) / [Portable](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.9/OrcaBox-1.4.9-win-x64-Portable.exe) | NSIS Setup + blockmap |

## 平台说明

- macOS 按芯片架构下载 ZIP 更新，Windows 安装版下载 NSIS 更新。载荷验证完成后，在应用内选择「立即重启」安装。
- 可通过应用内「帮助与支持」提交反馈，请附上系统版本、OrcaBox 版本与复现步骤。
