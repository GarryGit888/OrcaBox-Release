# OrcaBox 1.4.7 リリースノート

リリース日: 2026-12-11

## 主な更新

- **SVG Emoji によるクラッシュを修正:** Markdown、Office、その他の SVG サムネイルに含まれる Emoji バリアントセレクターが Sharp/libvips の Pango フォントフォールバックで `EXC_BREAKPOINT (SIGTRAP)` を引き起こし、OrcaBox が終了する問題を修正しました。SVG ラスタライズは分離タスクで実行し、ドラッグ用アイコンは安全な PNG/WebP 中間ファイルに変換します。
- **元の文書を保護:** Markdown サムネイル生成時はプレビュー用コピーだけからバリアントセレクターを除去し、ユーザーの元文書は変更しません。
- **重複カードを修正:** ライブラリ更新、フォルダー切り替え、プレースホルダーの引き継ぎ時に、React duplicate key を発生させず表示層で重複を除去します。
- **バックグラウンド索引のディレクトリエラーを修正:** 内容ハッシュ処理は無効になったディレクトリパスをファイルとして読み取らず、欠落として記録します。次回スキャンで復元されます。

## ダウンロードとインストール

- CNB を主なダウンロード先とし、GitHub Release を予備のダウンロード先として提供します。
- 今回のリリースでは macOS Apple Silicon 用と Intel 用のパッケージを提供します。
- [CNB](https://cnb.cool/garrykai/orcabox-release/-/releases/tag/v1.4.7)
- [GitHub Release](https://github.com/GarryGit888/OrcaBox-Release/releases/tag/v1.4.7)

## プラットフォームについて

- macOS では Apple Silicon 用と Intel 用の DMG を提供します。対応する ZIP はアプリ内自動更新の載荷として保持します。現在のパッケージは未署名のため、初回起動時に「プライバシーとセキュリティ」で許可が必要になる場合があります。
- 今回のリリースには Windows パッケージは含まれません。Windows 版は Windows 環境でビルドと検証を行った後、別途公開します。

| Platform | Download |
| --- | --- |
| macOS Apple Silicon | [DMG](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.7/OrcaBox-1.4.7-arm64.dmg) / [Updater ZIP](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.7/OrcaBox-1.4.7-arm64-mac.zip) |
| macOS Intel | [DMG](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.7/OrcaBox-1.4.7-x64.dmg) / [Updater ZIP](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.7/OrcaBox-1.4.7-x64-mac.zip) |
