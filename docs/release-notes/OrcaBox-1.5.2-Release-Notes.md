# OrcaBox 1.5.2 发行说明

版本日期：2026-12-24（对应应用内「新增功能」）

发布日期：2026-12-26

## 新增功能

- AI 画布支持思维导图，可用文字分支整理想法和素材。
- 插件中心可查看作者、版本、预览图和更新记录，提供免费下载、付费下载及联系开发者等入口。新增统一授权中心，便于查看和管理插件权限。
- 导演板支持「仅切分镜头」，无需视觉模型即可提取分镜关键帧。「资产信息导出」支持复制元数据，或导出为 CSV、JSON。
- 单独安装并激活「婚礼剪辑台」后，可从工具栏、素材或来源文件夹打开独立窗口，预览原片和调整粗剪。

## 优化改进

- 优化大素材库启动、列表滚动、调色预设加载和评级同步，改善 Windows 侧栏间距、浅色高亮下的开关辨识度及键盘焦点显示。
- 优化网页收藏、帖子导入与分栏阅读体验。浏览器收集器 2.0.23 改进整帖采集、连接恢复和版本显示。可采集的内容取决于网站提供的媒体和访问权限。
- 插件中心搜索时保留当前页面。内置工具统一深浅色外观，图片转格式与智能抠图默认创建副本，替换原图前再次确认。
- 可在任务中心查看或停止 AI 洞察任务，改进模型分配和下载目录管理。

## 问题修复

- 修复素材库启动时查询互相等待、界面长时间停留在加载状态的问题。
- 修复右键分析误用网格选区、字幕切换时未保存内容丢失、视频审阅标注位置和入出点时间不准等问题。
- 修复帖子按钮被空格键重复触发及部分跨库状态异常。改进智能抠图保存失败时对原 PNG 的保护。

## 获取更新

已安装的用户可在应用内检查更新，下载完成后确认重启安装。手动安装请按平台选择下方文件。

- [macOS Apple Silicon 安装包](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.5.2/OrcaBox-1.5.2-arm64.dmg) · [macOS Intel 安装包](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.5.2/OrcaBox-1.5.2-x64.dmg)
- [Windows x64 安装版](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.5.2/OrcaBox-1.5.2-win-x64-Setup.exe) · [Windows x64 便携版](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.5.2/OrcaBox-1.5.2-win-x64-Portable.exe)
- [Chrome 浏览器收集器 2.0.23](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.5.2/OrcaBox-Chrome-Extension-2.0.23.zip) 需单独下载和加载。外部插件通过插件中心单独安装和更新。
- [CNB 发行页](https://cnb.cool/garrykai/orcabox-release/-/releases/tag/v1.5.2) · [GitHub 备用发行页](https://github.com/GarryGit888/OrcaBox-Release/releases/tag/v1.5.2)

## 平台说明与反馈

macOS 的两个 mac.zip 分别用于对应架构的应用内更新。Windows 自动更新使用 Setup.exe，便携版供手动使用。

macOS 包未使用 Developer ID 签名或公证。Windows x64 包由 macOS 交叉构建，未做 Authenticode 签名。系统可能显示安全提示，请核对下载来源与 SHA-256 校验值。遇到问题可通过应用内「帮助与支持」反馈。
