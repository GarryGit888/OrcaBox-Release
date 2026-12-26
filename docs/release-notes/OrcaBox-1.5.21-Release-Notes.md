# OrcaBox 1.5.21 发行说明

版本日期：2026-12-26

## 新增功能

- 在「帮助与支持 → 新增功能」中查看收集器配对步骤，以及 1.5.2 加入的帖子分栏阅读和悬浮顶栏用法。

## 优化改进

- 将帖子链接拖入「帖子」，在「分栏阅读」中切换帖子、阅读正文和查看完整图片。用「收集灵感」选择需要导入的素材。
- 打开右上角的调色盘，选择「渐进模糊悬浮」或「实心模式」。多处面板共用顶栏设置，侧栏状态图标、开关和键盘焦点更清晰。

## 问题修复

- 修复系统限制读取浏览器配置时，已加载的收集器仍显示未连接的问题。通过 OrcaBox 安装的收集器 2.0.24 使用本机凭据自动配对。
- 修复在后台打开资产库时，浏览器连接服务需要等主窗口切到前台才启动的问题。

## 获取更新

已安装的用户可在应用内检查更新，下载完成后确认重启安装。手动安装请按平台选择下方文件。

如果收集器仍显示「未连接」，请先将桌面端升级至 1.5.21 并打开资产库。进入「设置 → 浏览器采集扩展」，安装或更新收集器至 2.0.24。在 Chrome 扩展页首次加载 OrcaBox 提供的 `current` 目录，已加载过该目录的用户点击「重新加载」即可。最后刷新原网页，在收集器中确认显示「已连接」。

- [macOS Apple Silicon 安装包](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.5.21/OrcaBox-1.5.21-arm64.dmg) · [macOS Intel 安装包](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.5.21/OrcaBox-1.5.21-x64.dmg)
- [Windows x64 安装版](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.5.21/OrcaBox-1.5.21-win-x64-Setup.exe) · [Windows x64 便携版](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.5.21/OrcaBox-1.5.21-win-x64-Portable.exe)
- [Chrome 浏览器收集器 2.0.24](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.5.21/OrcaBox-Chrome-Extension-2.0.24.zip) 可手动下载。解压到其他目录时，桌面端仍需验证浏览器安装记录。
- [CNB 发行页](https://cnb.cool/garrykai/orcabox-release/-/releases/tag/v1.5.21) · [GitHub 备用发行页](https://github.com/GarryGit888/OrcaBox-Release/releases/tag/v1.5.21)

## 平台说明与反馈

macOS 的两个 `mac.zip` 分别用于 Apple Silicon 和 Intel 的应用内更新。Windows 自动更新使用 Setup.exe，便携版供手动使用。

macOS 包未使用 Developer ID 签名或公证。Windows x64 包由 macOS 交叉构建，未做 Authenticode 签名。系统可能显示安全提示，请核对下载来源与 SHA-256 校验值。遇到问题可通过应用内「帮助与支持」反馈。
