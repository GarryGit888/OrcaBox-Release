# OrcaBox 1.4.5 Release Notes

Release date: 2026-12-03

## What's new

- 批量 AI 标签审查：支持多选素材后统一查看、审查并采纳 AI 标签建议。
- 图片文本对齐参考线：为图片文字编辑提供定位参考线与吸附辅助。
- 素材直方图工作流：改进色彩直方图分析与交互。
- 音频歌词语言切换：音频预览读取内嵌歌词或同名 LRC 文件，检测到对应数据时可在双语、原文、翻译和音译之间切换，并跟随播放自动滚动。
- 以图搜图：搜索框支持选择、拖入或粘贴剪贴板图片，查找视觉相似素材并可调整相似度档位；需要先安装本地语义模型。
- 布尔搜索语法：搜索框支持 `OR` / `NOT` / 括号组合关键词，并可输入标签、格式、类型、颜色、评分、尺寸、时长、日期和图中文字等字段条件；点击搜索框右侧 `?` 可查看示例。
- 文档与 PDF 预览工具栏：Word、PDF、表格与演示文稿预览新增缩放、页内搜索、大纲与页码跳转；演示文稿支持翻页与复制文字。
- 中文办公字体替换：演示文稿预览缺少文档指定的中文字体时，按系统中文字体替代渲染，减少乱码方块。

## Download and installation

- CNB is the primary download source. GitHub Release remains the backup source.
- Windows x64 includes an installer with a selectable installation directory and a portable build.
- [CNB](https://cnb.cool/garrykai/orcabox-release/-/releases/tag/v1.4.5)
- [GitHub Release](https://github.com/GarryGit888/OrcaBox-Release/releases/tag/v1.4.5)

## Platform notes

- macOS ships separate Apple Silicon and Intel DMGs; matching ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 installer and portable builds are available. The installer is per-user by default and permits a custom directory. If you see "推理引擎无法启动", please report the full error text including the exit code.

| Platform | Download |
| --- | --- |
| macOS Apple Silicon | [DMG](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.5/OrcaBox-1.4.5-arm64.dmg) / [Updater ZIP](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.5/OrcaBox-1.4.5-arm64-mac.zip) |
| macOS Intel | [DMG](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.5/OrcaBox-1.4.5-x64.dmg) / [Updater ZIP](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.5/OrcaBox-1.4.5-x64-mac.zip) |
| Windows x64 | [Installer](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.5/OrcaBox-1.4.5-win-x64-Setup.exe) / [Portable](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.5/OrcaBox-1.4.5-win-x64-Portable.exe) |
