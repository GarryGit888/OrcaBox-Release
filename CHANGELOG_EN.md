# Release Notes


## 1.6.0 - 2027-01-01

[OrcaBox 1.6.0](./docs/release-notes/OrcaBox-1.6.0-Release-Notes.EN.md) · Organize tags into groups and combine them to find assets. Review AI suggestions before applying them.

## 1.5.22 - 2026-12-31

[OrcaBox 1.5.22](./docs/release-notes/OrcaBox-1.5.22-Release-Notes.EN.md) · Organize projects, collaborate and present on the canvas. Share originals by QR code, refine cutouts in a dedicated workspace and explore improvements to search, documents, 3D previews and backups.

## 1.5.21 - 2026-12-26

[OrcaBox 1.5.21](./docs/release-notes/OrcaBox-1.5.21-Release-Notes.EN.md) · 1.5.21 fixes connection issues with the browser extension and explains how to read posts side by side and customize the floating toolbar.

## 1.5.2 - 2026-12-26

[OrcaBox 1.5.2](./docs/release-notes/OrcaBox-1.5.2-Release-Notes.EN.md) · 1.5.2 adds mind maps and a plugin license center, improves web capture and makes large libraries smoother to open and scroll.

## 1.5.1 - 2026-12-22

[OrcaBox 1.5.1](./docs/release-notes/OrcaBox-1.5.1-Release-Notes.EN.md) · Available for macOS and Windows, with improvements to browser collection, asset management and Windows large-library performance.
## 1.5.0 - 2026-12-14

- 素材路径恢复：筛选缺失素材，在文件夹中查找移动或改名后的原文件。
- macOS ships separate Apple Silicon and Intel DMGs; matching ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 provides an NSIS installer and a Portable build. The installer supports in-app updates. Portable users replace the application manually. The Windows packages are unsigned.

## 1.4.9 - 2026-12-13

- macOS 1.4.9 · Choose a theme, try Asset Agent and shortcuts, and create your first library. The macOS DMG includes bilingual instructions and offline help. Switching between chat and image models is fixed.
- Windows x64 · [1.4.9](https://cnb.cool/garrykai/orcabox-release/-/releases/tag/v1.4.9)

## 1.4.8 - 2026-12-13

- 素材 Agent 图片生成：为远程端点启用图片生成能力后，可在素材 Agent 中描述画面并生成图片。
- DPX 静帧预览：读取 DPX 方向和像素比例元数据，网格与预览按对应画幅显示素材。
- 设置浮层：设置现在显示在主窗口上方，可在左侧导航切换分区，按 Esc 或点击背景关闭。
- 嵌套来源目录移回根层：将嵌套文件夹拖至所属来源根节点，可把它和其中内容移回根层；资产库会同步更新索引路径。
- macOS ships separate Apple Silicon and Intel DMGs; matching ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 ships a per-user NSIS installer, a Portable build, and in-app updates for installed copies.

## 1.4.7 - 2026-12-11

- 修复 SVG Emoji 触发闪退：Markdown、Office 与其他 SVG 缩略图包含 Emoji 变体选择符时，Sharp/libvips 的 Pango 字体回退可能触发 `EXC_BREAKPOINT (SIGTRAP)` 并终止 OrcaBox。
- 保护原始文档内容：生成 Markdown 缩略图时只清理预览副本中的字体变体选择符，不修改用户原始文档。
- 修复素材重复卡片：资源库刷新、目录切换或临时占位结果交接时，同一个素材会重复进入网格或列表并触发 React duplicate key；现在会在展示层稳定去重。
- 修复后台索引目录错误：内容身份哈希任务不再把失效目录路径当作普通文件读取，也不会反复产生 `EISDIR`；目录路径会标记为缺失，并在下一次扫描时恢复。
- macOS ships separate Apple Silicon and Intel DMGs; matching ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows packages are not part of this release. A Windows build will be published separately after it is built and accepted in a Windows environment.

## 1.4.6 - 2026-12-11

- macOS ships separate Apple Silicon and Intel DMGs; matching ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 installer and portable builds are available. The installer is per-user by default and permits a custom directory. If you see "推理引擎无法启动", please report the full error text including the exit code.

## 1.4.5 - 2026-12-03

- 批量 AI 标签审查：支持多选素材后统一查看、审查并采纳 AI 标签建议。
- 图片文本对齐参考线：为图片文字编辑提供定位参考线与吸附辅助。
- 素材直方图工作流：改进色彩直方图分析与交互。
- 音频歌词语言切换：音频预览读取内嵌歌词或同名 LRC 文件，检测到对应数据时可在双语、原文、翻译和音译之间切换，并跟随播放自动滚动。
- 以图搜图：搜索框支持选择、拖入或粘贴剪贴板图片，查找视觉相似素材并可调整相似度档位；需要先安装本地语义模型。
- 布尔搜索语法：搜索框支持 `OR` / `NOT` / 括号组合关键词，并可输入标签、格式、类型、颜色、评分、尺寸、时长、日期和图中文字等字段条件；点击搜索框右侧 `?` 可查看示例。
- 文档与 PDF 预览工具栏：Word、PDF、表格与演示文稿预览新增缩放、页内搜索、大纲与页码跳转；演示文稿支持翻页与复制文字。
- 中文办公字体替换：演示文稿预览缺少文档指定的中文字体时，按系统中文字体替代渲染，减少乱码方块。
- macOS ships separate Apple Silicon and Intel DMGs; matching ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 installer and portable builds are available. The installer is per-user by default and permits a custom directory. If you see "推理引擎无法启动", please report the full error text including the exit code.

## 1.4.4 - 2026-11-27

- 拼图图（外置插件）：通过插件中心安装「拼图图」，将选中图片排列为网格拼图或横向、纵向长图。
- 资产库切换面板稳定性：面板按窗口剩余高度自适应，资产库列表独立滚动，标题与底部操作在矮窗口中仍保持可见；打开面板时同步修复侧栏背景磨砂合成，macOS 与 Windows 行为一致。
- AI 标签状态同步：修复 AI 标签生成与卡片「重新分析」完成后，数据库已写入而卡片、详情面板或多选检查器仍短暂显示 0 的缓存竞态。
- macOS ships separate Apple Silicon and Intel DMGs; matching ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 installer and portable builds are available. The installer is per-user by default and permits a custom directory. If you see "推理引擎无法启动", please report the full error text including the exit code.

## 1.4.3 - 2026-11-19

- 素材面板回到顶部按钮：快速向上滚动时，素材面板底部居中会出现回到顶部按钮，点击直接回到列表顶部；静止约 1.5 秒后自动隐藏，不遮挡内容。
- 素材卡片名称更完整：卡片名称现在会显示文件扩展名并按可用宽度自适应换行（最多两行），长文件名不再被无提示地截断。
- 代码类素材彩色预览：代码文件的卡片预览带语法着色，浏览时更容易区分文件类型。
- Office 文档预览加速：Excel、Word、PowerPoint 的预览文件按需生成并缓存，重复打开同一文档明显更快；组件下载与预览状态提示更清楚。
- 来源文件夹卡片：卡片按面板宽度自适应排列，数量多时不再挤压；文件夹磨砂与斜切边缘表现更自然；文件夹内切换子目录的响应速度提升。
- 文件夹搜索记录最近访问：在文件夹选择与搜索中会记住最近访问位置，减少重复定位。
- 大素材库启动更快：优化了启动阶段的查询与后台任务调度，素材量很大的库启动等待更短，后台索引不再与界面争抢。
- 浅色主题与音频预览界面：浅色主题下的面板层次与对比度修正，音频预览界面细节对齐统一设计语言。
- macOS ships separate Apple Silicon and Intel DMGs; matching ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 installer and portable builds are available. The installer is per-user by default and permits a custom directory. If you see "推理引擎无法启动", please report the full error text including the exit code.

ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 installer and portable builds are available. The installer is per-user by default and permits a custom directory. If you see "推理引擎无法启动", please report the full error text including the exit code.

## 1.4.2 - 2026-11-08

- 资产库图标与显示名称可自定义：切换面板“...”菜单「更改图标与名称…」上传图标（拖拽/选择/粘贴，缩放平移取景，正方形固定圆角显示）并修改显示名称（仅显示名，不重命名文件夹）。
- 图片批量裁剪插件：新的内置插件打开独立面板——左侧图片队列、中间裁剪舞台、右侧比例预设。
- 视频质检插件：新的外部插件为单个或多个视频做交付前体检。
- AI 打标签与描述可切换云端模型：两项功能可分别选择本地或云端视觉端点与模型，配置入口同时位于“设置 → AI 智能 → 素材识别模型”和“帮助与支持 → 模型与用量 → 模型管理 → 素材识别模型”。
- AI 模型与用量面板：新增「模型与用量」独立面板（帮助与支持菜单 →「模型与用量」），把各 AI 功能的调用量、Token 消耗、耗时与预估费用汇总到同一口径：可按功能、模型与供应商筛选，查看每日趋势与功能归因，「请求日志」逐条列出时间、模型、Token 与费用，数据每 5 秒自动刷新。
- 跨应用拖入导入（macOS）：macOS 上可以直接把微信、照片等其他桌面应用里尚未保存到磁盘的文件拖进 OrcaBox：应用会以「文件承诺」方式在拖放结束时接收原始文件，并按普通导入流程处理入库。
- Shift+空格 快速搜索插件：主窗口按 Shift+空格 直接弹出插件搜索框，打开时只是一个输入框，输入关键词后才出结果，不会一上来铺满插件列表。
- 插件独立分发：自 1.4.2 起，外部插件不再随安装包捆绑（`resources/bundled-plugins` 不再随包拷贝），改为独立开发、独立供应：通过插件目录 feed（`plugin-index.json` + 远程 zip，安装时做 https/SHA-256/解压限额校验）或手动安装 zip 获取，后续在插件中心独立升级。
- macOS ships separate Apple Silicon and Intel DMGs; matching ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 installer and portable builds are available. The installer is per-user by default and permits a custom directory. If you see "推理引擎无法启动", please report the full error text including the exit code.

ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 installer and portable builds are available. The installer is per-user by default and permits a custom directory. If you see "推理引擎无法启动", please report the full error text including the exit code.

## 1.4.1 - 2026-11-02

- 独立反馈面板：从「帮助与支持 → 反馈建议」打开应用内面板，选择反馈类型、填写描述，并自动附带当前窗口截图（可删除或补充图片）。
- 飞书反馈通道：提交内容发送到维护者配置的反馈服务并推送到飞书反馈渠道，便于快速跟进；反馈服务由维护者按需配置，客户端不保存仓库或飞书访问令牌。
- Issue 同步结果可见：当反馈服务配置了 GitHub/CNB Issue 同步时，提交结果会返回已创建的 Issue 链接或同步失败原因，面板内直接展示，不再静默失败。
- 超大图片缩略图错峰生成：约 2000 万像素以上的常见栅格图片使用独立低并发队列，避免多张超大图片同时解码争用 CPU 与内存；网格缩略图与打开大图不再互相拖慢。
- 表格封面缓存优先：XLSX/PPTX 卡片先检查新鲜且可用的封面缓存，已有有效缓存时直接显示，不再重复解析工作簿或转换 PDF；没有可用缓存时才进入原有生成流程。
- 音频详情栏入口收敛：合并音频属性栏中重复出现的 AI 识别页签，只保留一个入口，避免同一能力出现两个相似按钮。
- 表格缩略图长时间加载：修复 XLSX 卡片在已存在有效封面时仍先解析源文件、导致封面长时间停留在加载状态的问题；PDF 预览缓存也会在源文件解析前优先复用。
- 反馈面板提交失败：修复反馈服务返回 Issue 同步结果或非预期响应时面板提交报错的问题，提交结果与错误信息现在可以被正确解析和展示。
- macOS ships separate Apple Silicon and Intel DMGs; matching ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 installer and portable builds are available. The installer is per-user by default and permits a custom directory. If you see "推理引擎无法启动", please report the full error text including the exit code.

## 1.4.0 - 2026-10-31

- HEIC AI 擦除：iPhone/相机直出的 HEIC/HEIF 照片可直接涂抹擦除。
- 透明通道保留：AI 擦除结果始终带着原始 alpha 通道写回，覆盖保存 PNG/WebP 不会再把透明区域变成实底。
- SonicLab 音频标签：带 SONICLAB 元数据的音频素材（流派/BPM/调性）自动映射进标签面板的受控词表，空标签素材扫描或导入后自动落标，详情栏「AI 识别（外部）」卡片同步呈现。
- 网格 LUT 缩略图：视频卡片缩略图直接呈现当前 LUT 调色效果，悬停胶片条与内联悬停视频逐帧同步上色（WebGL）；LUT 色彩配置轻量加载，逐像素采样移入 worker 线程，滚动大批 LUT 视频不再阻塞界面；解析缓存带内容指纹并扩容，同名替换的 LUT 不再串色。
- 音频波形与队列：波形位图加载与缓存链路提速，队列切换不重复生成已缓存波形；悬停指示线、时间提示与拖动试听改为按帧合并更新，指针移动不再触发整卡重绘。
- 插件失败可见化：插件激活失败在插件中心显示错误原因与「重新加载」入口，列表加载失败提供可重试错误态；停用或卸载插件时自动关闭其独立窗口；插件窗口打开入口校验启用状态；快捷键触发插件命令失败给出 toast 提示。
- AI 擦除覆盖保存丢透明通道：解码与写回管线保留原始 alpha 通道，带透明 PNG/WebP 覆盖保存不再造成不可逆的数据丢失；HEIC 素材继续强制另存 JPG 副本。
- AI 擦除临时文件入库：覆盖保存的临时文件不再被文件监视器索引成垃圾资产（写入前抑制、失败后清理半成品）。
- macOS ships separate Apple Silicon and Intel DMGs; matching ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 installer and portable builds are available. The installer is per-user by default and permits a custom directory. If you see "推理引擎无法启动", please report the full error text including the exit code.

## 1.3.9 - 2026-10-30

- 视频 LUT 调色：视频预览顶部工具栏新增 LUT 弹层，直接加载 .cube 文件实时套色，附强度滑条、批量套用与达芬奇式缩略图面板。
- 照片 AI 语义蒙版：一键识别画面主体生成选区，新增颜色范围与明度范围蒙版按取样自动扩展；蒙版编辑升级为三层渲染管线，拖参数实时刷新。
- AI 打标签批量化：详情栏点击即可打标，多选批量识别在后台运行、切换选中不中断，网格卡片显示进度徽标；设置中可调置信度阈值（默认 95%），低于阈值的候选标签不自动写入。
- Pinterest 区域框选识图：大图查看器拖出矩形选区即可只搜局部相似；瀑布流显示「已采集」去重角标，采集自动回链来源并按看板分类，右栏支持滚动无限加载与色系筛选。
- 照片调色插件批次：磨皮等人像精修能力上线，插件中心支持远程安装，台词工作台提供独立窗口。
- 图像对比工具：插件中心新增并排/滑动对比两种查看方式。
- 调色引擎 GPU 加速：显影预览接入 WebGL2，滑杆拖拽即时出图，大图也能实时刷新；调色面板重构为 Camera Raw 式右侧竖栏（调整/预设/蒙版/人像/裁剪/修复/液化）。
- 预设体系：预设分组「热门 / 我的」，我的预设本地保存并带参数缩略图；按 C 直接进入图片裁剪工具。
- macOS ships separate Apple Silicon and Intel DMGs; matching ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 installer and portable builds are available. The installer is per-user by default and permits a custom directory. If you see "推理引擎无法启动", please report the full error text including the exit code.

## 1.3.8 - 2026-10-23

- 英文字幕按单词数断行：台词工作台的行宽预算按字幕实际使用的文字切换。
- 拆分提示词升级到 v4：新默认提示词按拉丁文字规则重写（每行单词/字符上限、不得以冠词/介词/连词/助动词结尾、不留单词尾巴、不改写原文），并迁移到独立存储键。
- HTML 预览复制排版（含图片）：HTML 预览工具栏新增「复制排版」按钮，按当前显示效果把整篇文章复制为富文本，可直接粘贴到公众号、知乎、Notion 等编辑器的正文中。
- Pinterest 以图搜图（内置插件）：在资料库选中一张图片，点工具栏「Pinterest 识图」或资产右键菜单，独立面板会用这张图自动发起 Pinterest Lens 识图，结果以瀑布流展示，滚动自动加载更多相似图。
- Pinterest 看板浏览与关键词搜索：面板标题栏可切换「识图 / 看板 / 搜索」三个数据源。
- 大图缩放与相似推荐：点开任意一张图，左侧为大图、右侧为「更多像这样的」相似图瀑布流，点击右栏图片直接切换查看。
- 应用级账号登录（小红书 / 抖音）：设置 → 网络新增「账号登录」分区。
- 字幕碎片合并：窗口化语音识别按发声段切窗，连续英文常被切出「This is Oppo's」「brand new Find X」这类 2–3 词碎片，每条停留不到一秒。
- macOS ships separate Apple Silicon and Intel DMGs; matching ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 installer and portable builds are available. The installer is per-user by default and permits a custom directory. If you see "推理引擎无法启动", please report the full error text including the exit code.

ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 installer and portable builds are available. The installer is per-user by default and permits a custom directory. If you see "推理引擎无法启动", please report the full error text including the exit code.

ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 installer and portable builds are available. The installer is per-user by default and permits a custom directory. If you see "推理引擎无法启动", please report the full error text including the exit code.

## 1.3.7 - 2026-10-19

- Lightroom and Bridge rating sync: OrcaBox keeps ratings aligned with both creative tools through XMP metadata.
- Reverse image prompts: generate Chinese, English, negative-prompt, and JSON views with quality hints, editable saving, and privacy guidance.
- The browser extension can use the current browser session only after the user selects materials, with host-permission, size, and verification-page limits; HTML pages are never saved as assets.
- Batch rename now uses draggable custom labels, with stronger HTML preview isolation, AI request handling, and large-library processing.
- macOS ships separate Apple Silicon and Intel DMGs; matching ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 installer and portable builds are available. The installer is per-user by default and permits a custom directory. If you see "推理引擎无法启动", please report the full error text including the exit code.

ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 installer and portable builds are available. The installer is per-user by default and permits a custom directory. If you see "推理引擎无法启动", please report the full error text including the exit code.

ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 installer and portable builds are available. The installer is per-user by default and permits a custom directory. If you see "推理引擎无法启动", please report the full error text including the exit code.

ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 installer and portable builds are available. The installer is per-user by default and permits a custom directory. If you see "推理引擎无法启动", please report the full error text including the exit code.

## 1.3.6 - 2026-10-18

- Lightroom and Bridge rating sync: OrcaBox keeps ratings aligned with both creative tools through XMP metadata.
- Reverse image prompts: generate Chinese, English, negative-prompt, and JSON views with quality hints, editable saving, and privacy guidance.
- The browser extension can use the current browser session only after the user selects materials, with host-permission, size, and verification-page limits; HTML pages are never saved as assets.
- Batch rename now uses draggable custom labels, with stronger HTML preview isolation, AI request handling, and large-library processing.
- macOS ships separate Apple Silicon and Intel DMGs; matching ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 installer and portable builds are available. The installer is per-user by default and permits a custom directory. If you see "推理引擎无法启动", please report the full error text including the exit code.

ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 installer and portable builds are available. The installer is per-user by default and permits a custom directory. If you see "推理引擎无法启动", please report the full error text including the exit code.

ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 installer and portable builds are available. The installer is per-user by default and permits a custom directory. If you see "推理引擎无法启动", please report the full error text including the exit code.

## 1.3.5 - 2026-10-15

- Lightroom and Bridge rating sync: OrcaBox keeps ratings aligned with both creative tools through XMP metadata.
- Reverse image prompts: generate Chinese, English, negative-prompt, and JSON views with quality hints, editable saving, and privacy guidance.
- The browser extension can use the current browser session only after the user selects materials, with host-permission, size, and verification-page limits; HTML pages are never saved as assets.
- Batch rename now uses draggable custom labels, with stronger HTML preview isolation, AI request handling, and large-library processing.
- macOS ships separate Apple Silicon and Intel DMGs; matching ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 installer and portable builds are available. The installer is per-user by default and permits a custom directory. If you see "推理引擎无法启动", please report the full error text including the exit code.

## 1.3.4 - 2026-10-12

- Move panel scrolling stability: move progress now lives in a dedicated store with the progress bar subscribing locally, so scrolling the Move Assets / Move Folder panels on large libraries no longer flickers the whole window.
- Middle-button scrolling no longer zooms the asset grid (MX thumb-wheel zoom is unchanged).
- Intel Mac auto-update fix: when the bundle swap is blocked, the updater no longer silently falls back to the system updater, which can never validate an unsigned build — it keeps the verified payload and states the concrete reason with DMG guidance.
- DaVinci import diagnostics: when reverse-DNS lookups hang, the plugin shows the cause and fix instead of a misleading "Resolve is not running"; the What's-new version dropdown can select older releases again.
- macOS ships separate Apple Silicon and Intel DMGs; matching ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 installer and portable builds are available. The installer is per-user by default and permits a custom directory. If you see "推理引擎无法启动", please report the full error text including the exit code.

ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 installer and portable builds are available. The installer is per-user by default and permits a custom directory. If you see "推理引擎无法启动", please report the full error text including the exit code.

## 1.3.3 - 2026-10-10

- Move target breadcrumb bar: the Move Assets / Move Folder dialogs show the full destination trail — click any parent segment to jump there and clear search; long trails auto-scroll.
- Windows fixes: videos missing thumbnails (bundled FFmpeg lacked a filter argument) and the embedded AI engine exiting at startup (missing llama.dll/ggml.dll/mtmd.dll) are resolved; Windows builds 1.2.9–1.3.2 were affected.
- Windows native playback stalls (audio with a frozen picture) now fall back to the built-in player automatically; large-library scroll freezes fixed; WeChat drag-in imports and DaVinci Resolve diagnostics improved.
- macOS ships separate Apple Silicon and Intel DMGs; matching ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 installer and portable builds are available. The installer is per-user by default and permits a custom directory. If you see "推理引擎无法启动", please report the full error text including the exit code.

## 1.3.2 - 2026-10-04

- macOS in-app update fix: the final swap no longer depends on the system updater signature gate — the app re-verifies the update hash and swaps itself with rollback protection.
- In-app "What's new" guide: after an update, the help button shows a bubble and badge, with paged feature cards describing each release.
- Inspector card visibility settings, the in-app what's-new guide, linear grid wheel scrolling, native playback self-healing, and model download fixes all ship in this version.
- macOS ships separate Apple Silicon and Intel DMGs; matching ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 installer and portable builds are available. The installer is per-user by default and permits a custom directory.

## 1.3.1 - 2026-10-04

- Inspector card visibility settings: hide or restore the single-selection info card block with one switch; multi-selection batch cards can each be toggled separately (Settings > Browse > Inspector panel cards).
- In-app "What's new" guide: after an update, the help button shows a bubble and badge, with paged feature cards describing each release.
- The asset grid now scrolls linearly with the mouse wheel for precise fast scrolling; trackpad and keyboard navigation are unchanged.
- Native playback self-healing: stalled loading falls back to the browser engine automatically and can switch back once recovered; Windows mpv black-surface routing is fixed.
- Model downloads: aggregated multi-file progress that no longer resets when switching mirrors; manually placed models are detected correctly.
- macOS ships separate Apple Silicon and Intel DMGs; matching ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 installer and portable builds are available. The installer is per-user by default and permits a custom directory.

ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 installer and portable builds are available. The installer is per-user by default and permits a custom directory.

## 1.3.0 - 2026-10-01

- Video review workflow: frame-by-frame timeline, point/box/brush/arrow/text markers, multi-version feedback with DaVinci Resolve sync.
- Reworked Windows auxiliary panel window buttons: settings keeps only Close, other panels get Close + Minimize, maximize is gone everywhere.
- MKV/Matroska and similar formats now play embedded in-app on Windows instead of opening a separate player window.
- macOS ships separate Apple Silicon and Intel DMGs; matching ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 installer and portable builds are available. The installer is per-user by default and permits a custom directory.

## 1.2.9 - 2026-09-30

- Full in-app auto-update on macOS: once a new version is detected it downloads and installs in-app with differential downloads and architecture-matched ZIP payloads — no more manual DMG downloads.
- Fixed the Windows settings window caption Close button not responding to clicks.
- Extension status changes now push instantly to Settings; the update feed gains dual-architecture merge and pre-publish validation tooling.
- macOS ships separate Apple Silicon and Intel DMGs; matching ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 installer and portable builds are available. The installer is per-user by default and permits a custom directory.

ZIP payloads — no more manual DMG downloads.
- Fixed the Windows settings window caption Close button not responding to clicks.
- Extension status changes now push instantly to Settings; the update feed gains dual-architecture merge and pre-publish validation tooling.
- macOS ships separate Apple Silicon and Intel DMGs; matching ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 installer and portable builds are available. The installer is per-user by default and permits a custom directory.

## 1.2.8 - 2026-09-26

- Improves generation checks for library background work. Refresh, analyze, and scan requests made while long audio is decoding or loading can no longer replace the active folder with stale root-state results.
- Improves media preview and playback routing while retaining original-file playback. Video preview never creates proxy video files.
- Improves reliability across local speech recognition, subtitle editing, AI tag review, and creator workflows.
- macOS ships separate Apple Silicon and Intel DMGs. macOS ZIP files are no longer published. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 installer and portable builds are available. The installer is per-user by default and permits a custom directory.

ZIP files are no longer published. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows x64 installer and portable builds are available. The installer is per-user by default and permits a custom directory.

## Earlier releases

See the CNB release history for earlier versions.

