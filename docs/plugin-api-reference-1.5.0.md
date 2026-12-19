# OrcaBox 1.5.0 插件 API 方法与权限速查

> 根据 1.5.0 macOS 和 Windows 正式构建对应源码的运行时白名单与权限映射生成。每个方法的参数、返回值及业务前提仍需对应版本的接口类型或示例；方法存在并不保证服务已配置或执行一定成功。

权限以运行时检查为准。`无`表示无需声明权限；`拒绝`表示运行时不允许调用。

| 命名空间 | 方法 | 所需权限 |
| --- | --- | --- |
| `asset` | `list` | fs-read |
| `asset` | `getById` | fs-read |
| `asset` | `update` | fs-write |
| `asset` | `reveal` | fs-read |
| `asset` | `open` | fs-read |
| `asset` | `copyPath` | fs-read + clipboard |
| `asset` | `copyPaths` | fs-read + clipboard |
| `asset` | `copyFileName` | fs-read + clipboard |
| `asset` | `copyFileNames` | fs-read + clipboard |
| `asset` | `export` | fs-write |
| `asset` | `copyImagesToSourceSubfolder` | fs-read + fs-write |
| `asset` | `startDrag` | fs-read |
| `preview` | `loadLottie` | fs-read |
| `preview` | `getThumbnailUrl` | fs-read |
| `preview` | `getThumbnailUrls` | fs-read |
| `preview` | `getCachedThumbnailUrls` | fs-read |
| `preview` | `getFilmstripFrames` | fs-read |
| `preview` | `getMediaPlaybackSource` | fs-read |
| `preview` | `getImagePreviewSource` | fs-read |
| `preview` | `getDocumentPreviewSource` | fs-read |
| `preview` | `getPhotoAdjustState` | fs-read |
| `preview` | `getAudioWaveform` | fs-read |
| `preview` | `getCachedAudioWaveform` | fs-read |
| `preview` | `savePhotoAdjustState` | fs-write |
| `system` | `openPath` | fs-read |
| `system` | `pickDirectory` | fs-read |
| `system` | `pickFile` | fs-read |
| `system` | `pickFiles` | fs-read |
| `system` | `readText` | clipboard |
| `system` | `copyText` | clipboard |
| `system` | `probeNetworkVideo` | network |
| `system` | `downloadNetworkVideo` | network + fs-write |
| `system` | `cancelNetworkVideoDownload` | fs-read + fs-write |
| `system` | `onNetworkVideoDownloadProgress` | fs-read |
| `system` | `openNetworkVideoDownloaderWindow` | 无 |
| `system` | `openVideoTranscodeTrimWindow` | 无 |
| `system` | `onVideoTranscodeTrimAssets` | 无 |
| `system` | `openImageCompareWindow` | 无 |
| `system` | `openJigsawWindow` | 无 |
| `system` | `onJigsawAssets` | 无 |
| `system` | `openBatchWatermarkWindow` | 无 |
| `system` | `onBatchWatermarkAssets` | 无 |
| `system` | `openBatchStickersWindow` | 无 |
| `system` | `onBatchStickersAssets` | 无 |
| `system` | `openPhotoAdjustWindow` | 无 |
| `system` | `openImageBatchCropWindow` | 无 |
| `system` | `openVideoQcWindow` | 无 |
| `system` | `openScriptAgentWindow` | 无 |
| `system` | `openMediaCopywritingWindow` | 无 |
| `system` | `setWindowAlwaysOnTop` | 无 |
| `system` | `openPinterestVisualSearchWindow` | 无 |
| `system` | `revealNetworkVideoDownload` | 无 |
| `system` | `importClipboardAsset` | clipboard + fs-write |
| `system` | `importUrlAsset` | network + fs-write |
| `system` | `checkLocalFileImportConflicts` | fs-read |
| `system` | `importLocalFiles` | fs-read + fs-write |
| `system` | `saveGeneratedImage` | fs-write |
| `system` | `sendAssetsToCanvas` | fs-read + fs-write |
| `system` | `cancelImport` | fs-read + fs-write |
| `system` | `getBrowserExtensionStatus` | fs-read |
| `media` | `trimVideo` | fs-write |
| `media` | `cancelTrimVideo` | fs-read + fs-write |
| `media` | `onTrimVideoProgress` | fs-read |
| `musicRecognition` | `recognize` | network + fs-read |
| `musicRecognition` | `getProviders` | network + fs-read |
| `musicRecognition` | `getHistory` | network + fs-read |
| `musicRecognition` | `similar` | network + fs-read |
| `sourceRoots` | `listForPicker` | fs-read |
| `sourceRoots` | `listDirectoryChildren` | fs-read |
| `sourceRoots` | `getFolderDisplayPreferences` | fs-read |
| `locale` | `get` | 无 |
| `locale` | `onChanged` | 无 |
| `pinterestVisualSearch` | `searchByAsset` | network + fs-read |
| `pinterestVisualSearch` | `searchByAssetRegion` | network + fs-read |
| `pinterestVisualSearch` | `searchByFile` | network + fs-read |
| `pinterestVisualSearch` | `loadMore` | network + fs-read |
| `pinterestVisualSearch` | `getAuthStatus` | network + fs-read |
| `pinterestVisualSearch` | `openLogin` | network + fs-read |
| `pinterestVisualSearch` | `closeLogin` | network + fs-read |
| `pinterestVisualSearch` | `probeLogin` | network + fs-read |
| `pinterestVisualSearch` | `download` | network + fs-write |
| `pinterestVisualSearch` | `findCollectedPins` | network + fs-read |
| `pinterestVisualSearch` | `extractPalette` | network + fs-read |
| `pinterestVisualSearch` | `savePaletteCard` | network + fs-write |
| `pinterestVisualSearch` | `listBoards` | network + fs-read |
| `pinterestVisualSearch` | `listBoardPins` | network + fs-read |
| `pinterestVisualSearch` | `searchPins` | network + fs-read |
| `pinterestVisualSearch` | `listRelatedPins` | network + fs-read |
| `pinterestVisualSearch` | `onAuthStatus` | network + fs-read |
| `pinterestVisualSearch` | `onRetryStatus` | network + fs-read |
| `pinterestVisualSearch` | `onSetAsset` | network + fs-read |
| `ai` | `analyzeAssets` | ai |
| `ai` | `write` | ai |

专用于 OrcaBox 自带工具的窗口入口只会打开对应工具，不能用来创建第三方自定义窗口。
