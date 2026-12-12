# OrcaBox 1.4.8 リリースノート

リリース日: 2026-12-12

## 主な更新

- 素材 Agent 图片生成：为远程端点启用图片生成能力后，可在素材 Agent 中描述画面并生成图片。
- DPX 静帧预览：读取 DPX 方向和像素比例元数据，网格与预览按对应画幅显示素材。
- 设置浮层：设置现在显示在主窗口上方，可在左侧导航切换分区，按 Esc 或点击背景关闭。
- 嵌套来源目录移回根层：将嵌套文件夹拖至所属来源根节点，可把它和其中内容移回根层；资产库会同步更新索引路径。

## ダウンロードとインストール

- CNB を主なダウンロード先とし、GitHub Release を予備のダウンロード先として提供します。
- 今回のリリースでは macOS Apple Silicon 用と Intel 用のパッケージを提供します。
- [CNB](https://cnb.cool/garrykai/orcabox-release/-/releases/tag/v1.4.8)
- [GitHub Release](https://github.com/GarryGit888/OrcaBox-Release/releases/tag/v1.4.8)

## プラットフォームについて

- macOS では Apple Silicon 用と Intel 用の DMG を提供します。対応する ZIP はアプリ内自動更新の載荷として保持します。現在のパッケージは未署名のため、初回起動時に「プライバシーとセキュリティ」で許可が必要になる場合があります。
- Windows x64 ではユーザー単位の NSIS インストーラーとポータブル版を提供します。インストーラー版はアプリ内から更新できます。ポータブル版は手動で置き換えてください。

| Platform | Download |
| --- | --- |
| macOS Apple Silicon | [DMG](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.8/OrcaBox-1.4.8-arm64.dmg) / [Updater ZIP](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.8/OrcaBox-1.4.8-arm64-mac.zip) |
| macOS Intel | [DMG](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.8/OrcaBox-1.4.8-x64.dmg) / [Updater ZIP](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.8/OrcaBox-1.4.8-x64-mac.zip) |
