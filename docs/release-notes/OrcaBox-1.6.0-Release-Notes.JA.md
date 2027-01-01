# OrcaBox 1.6.0

リリース日 2027-01-01

タグをグループに整理し、複数のタグを組み合わせて素材を検索できます。AI の分類案は一つずつ確認してから適用できます。

## 新機能

- タグ管理でグループを作成し、範囲選択やキーボードで選んだ複数のタグをまとめてドラッグします。
- タグ管理で複数のタグを選び、すべて一致といずれかに一致を切り替えて件数とプレビューを比較できます。Live Photos は1件として数えます。Esc で戻ります。
- 文章作成アシスタントのモデルを設定し、未分類のタグを選んで AI に分類を依頼します。提案をまとめて確認してから適用でき、失敗した分は再試行できます。
- ライブラリを開き、Shift + スペースで設定、ショートカット、履歴を検索します。結果を選ぶと該当箇所に移動します。
- 設定 → プレビュー → 画像で自動調整の単色を選ぶと、画像、GIF、Lottie の背景がテーマに合わせて変わります。

## 改善点

- タグやグループの整理を取り消したり、やり直したりできます。
- 切り抜き用の2つのモデルを切り替え、ダウンロードの進捗を確認し、輪郭を調整できます。
- フィードバック時の自動撮影を廃止しました。画像を貼り付けるか、端末やライブラリから複数選択できます。
- ローカル API と MCP でタググループを検索できます。グループの作成や一括分類の前に内容を確認できます。
- LAN 共有の QR コードでスマートフォンから画像や動画をプレビューし、まとめて保存できます。ベータ版のため環境によっては利用できません。
- 新機能と更新履歴をオンラインで更新できます。オフラインでもアプリ同梱の内容を読めます。
- 3D モデルの読み込みを改善し、プレビューのちらつきとレイアウトの再計算を減らしました。

## 不具合の修正

- 大規模ライブラリのページ順、パスの誤一致、取り消し後のタグ更新、バージョン通知の誤りを修正しました。メディアツールは非同期で検出します。
- 一部の Mac で縦動画のプレビュー時に終了する問題や、カメラ映像の音声だけが進む問題を修正しました。
- 一部の HEIC と TIFF のサムネイルが復元されない問題を修正し、大きな TIFF のプレビューに対応しました。
- 終了後も季節の演出が残る問題を修正しました。画面設定からまとめてオフにできます。

## アップデート

- [CNB](https://cnb.cool/garrykai/orcabox-release/-/releases/tag/v1.6.0)
- [GitHub](https://github.com/GarryGit888/OrcaBox-Release/releases/tag/v1.6.0)

- Windows x64 1.6.0 · [NSIS](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.6.0/OrcaBox-1.6.0-win-x64-Setup.exe) · [Portable](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.6.0/OrcaBox-1.6.0-win-x64-Portable.exe)
- macOS 1.6.0 · [Apple Silicon](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.6.0/OrcaBox-1.6.0-arm64.dmg) · [Intel](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.6.0/OrcaBox-1.6.0-x64.dmg)

Mac に手動でインストールする場合は DMG を選んでください。ZIP はアプリ内更新用です。アプリはローカル署名のみで、Apple Developer ID による署名と公証は行っていません。
