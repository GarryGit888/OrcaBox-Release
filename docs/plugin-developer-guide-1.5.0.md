# OrcaBox 第三方插件开发指南：1.5.0

> 适用版本：OrcaBox 1.5.0。本文以正式包对应的 macOS 和 Windows 源码提交为核对基线；示例尚未在两平台正式安装版完成生成和运行验收。未来版本可能增加能力，应按对应版本的文档核对。

## 用一句话开始

在 OrcaBox 的插件管理器打开 AI 创建入口，配置可用的本地或远程对话模型，在构建模式输入：

> 创建一个插件，在素材右键菜单中把选中素材的文件名复制到系统剪贴板。

生成后检查草稿中的插件名称、入口、权限、文件和静态扫描提示；确认用途后安装并启用。然后在素材库中选择素材，从右键菜单运行插件并检查剪贴板。生成失败时可以在同一对话中补充要求或修正错误。

一句话描述是开发的起点，不代表任意需求都能由当前 API 实现，或生成后已经通过实际运行验证。选择远程模型时，请按自己的服务配置判断发送给模型的内容。

也可以试试：

- “在素材右键菜单中复制选中素材的路径，每个路径一行。”
- “给选中的素材添加一个指定标签，运行前让我确认。”
- “做一个 Inspector 面板，显示当前选中素材的名称。”

生成器可能无法准确实现每个例子；遇到限制时要求它说明缺少的接口，不要编造接口或权限。

## 给外部 AI 编程工具的需求模板

把**目标 OrcaBox 安装版对应的公开指南、API 类型和示例**提供给编程工具，然后填写需求：

```text
请为 OrcaBox 开发第三方插件：［一句话说明入口、处理对象和结果］。
目标 OrcaBox 版本：［实际安装版本］。只使用该版本公开的插件接口，不要猜测 API。
请生成可安装的 plugin.json 和 ESM 入口、中文和英文文案、使用说明；
按实际调用声明最少权限，检查注册 ID 与清单一致，说明未实现的需求和验证结果。
```

外部工具需要能访问与目标版本匹配的 SDK、类型和校验工具，不能只依赖这段提示词。目前本工程的类型和工具可作为源码参考；面向外部开发者的独立 SDK 下载地址和版本尚待确定。没有这些材料时，不应宣称通用 AI 工具能可靠地直接生成兼容插件。

## 能力和权限

插件通过清单声明能力，通过 `activate(ctx)` 注册。1.5.0 的公开 API 清单包含素材、预览、系统、媒体、语言、来源目录、听歌识曲、Pinterest 识图和 AI 等命名空间；可调用范围以目标版本的白名单和权限映射为准，并非所有宿主内部 API 都能使用。

### 可以开发什么

| 方向 | 可用入口或接口 | 示例 |
| --- | --- | --- |
| 素材操作 | 素材右键、工具栏动作、`asset` | 复制选中素材的名称或路径，更新素材元数据 |
| 信息面板 | `inspector` 面板 | 显示当前选中素材的附加信息 |
| 工作区工具 | `workspace` 面板，需 `fs-read` | 在宿主工作区处理当前来源文件夹中的素材 |
| 快捷操作 | 命令和快捷键 | 注册可在快捷键管理中配置的操作 |
| 素材辅助 | `preview`、`sourceRoots` | 读取缩略图、波形和来源目录信息 |
| 导入和导出 | `system`、`asset`、`media` | 用户发起的文件导入、导出或视频裁剪 |
| AI 辅助 | `ai.analyzeAssets`、`ai.write` | 将素材排入分析队列，或使用公开写作接口 |
| 搜索与识别 | `pinterestVisualSearch`、`musicRecognition` | 利用宿主提供的 Pinterest 识图或音乐识别能力 |

接口的参数、可用数据和依赖条件以目标版本契约为准；上述方向并不意味着插件可以访问任意磁盘路径或调用所有内部服务。格式能力可为声明的格式注册显示组件；1.5.0 的清单没有后续格式解析器所需的 `assetKind` / `provider` 契约，不能据此宣称支持对新扩展名进行完整索引、元数据和后台缩略图解析。

源码中的 `ai.analyzeAssets` 和 `ai.write` 需要 `ai` 权限；这不代表整个宿主 AI API 都已对插件开放。常见权限还包括 `fs-read`、`fs-write`、`clipboard` 和 `network`，具体方法可能需要多个权限。清单声明、实际注册 ID、运行时白名单和权限必须一致。

1.5.0 的素材右键目标为 `asset`，不支持声明 `folder` 目标；不支持通用第三方独立窗口，宿主为特定工具提供的专用窗口入口不能用于打开第三方自定义窗口。后续源码中的文件夹右键和格式解析能力不属于本文的 1.5.0 基线。

### 权限速查

| 实际操作 | 清单 `permissions` |
| --- | --- |
| 查询素材、选择文件、读取缩略图或波形 | `fs-read` |
| 更新素材或写出文件 | `fs-write`，具体操作可能还需 `fs-read` |
| 复制或读取普通文本 | `clipboard` |
| 复制素材路径或文件名 | `fs-read` 和 `clipboard` |
| 用户发起的网络视频下载或 URL 导入 | `network` 和 `fs-write` |
| AI 分析或写作 | `ai` |
| 音乐识别、Pinterest 读取 | `network` 和 `fs-read` |
| Pinterest 下载及保存色板卡片 | `network` 和 `fs-write` |

没有列出的具体方法仍需核对该版本的权限映射。权限不等于 Node 文件系统授权；第三方插件入口不能使用 Node、Electron 或任意内部 IPC。

[查看 1.5.0 完整 API 方法和权限速查](plugin-api-reference-1.5.0.md)：该表由正式版的公开方法白名单和权限映射生成，涵盖 93 个方法。

## 一个最小插件

以下示例不需要编译。将两个文件放在同一目录，在支持对应 API 的 OrcaBox 版本中从插件管理器本地安装并启用；选择素材后，通过右键菜单复制文件名。示例展示 API 形状，尚未在目标安装版做完整验收。

`plugin.json`：

```json
{
  "apiVersion": 1,
  "id": "com.example.copy-name",
  "name": { "zh": "复制素材名", "en": "Copy Asset Names" },
  "version": "1.0.0",
  "description": { "zh": "复制选中素材的文件名", "en": "Copy selected asset names" },
  "main": "main.js",
  "capabilities": [{
    "type": "context-menu",
    "itemId": "copy-name",
    "target": "asset",
    "label": { "zh": "复制素材名", "en": "Copy Asset Names" }
  }],
  "permissions": ["fs-read", "clipboard"]
}
```

`main.js`：

```js
export default function activate(ctx) {
  ctx.registerContextMenuItem({
    itemId: 'copy-name',
    target: 'asset',
    label: { zh: '复制素材名', en: 'Copy Asset Names' },
    handler: async ({ assetIds }) => {
      if (!assetIds?.length) return
      const names = []
      for (const id of assetIds) {
        const asset = await ctx.api.asset.getById(id)
        if (asset) names.push(asset.name)
      }
      if (names.length) await ctx.api.system.copyText(names.join('\n'))
    },
  })
}
```

安装前检查插件来源、文件和权限。选择可信插件；静态校验只能发现部分问题，不能代替代码审查和实际运行测试。

## 后续开发计划

1. 确定目标 OrcaBox 发布版本，按该版本逐项核对 API、参数、权限、面板和格式能力；明确最低兼容版本。
2. 整理面向第三方的完整 API 参考、错误处理、生命周期、版本变更记录及可下载示例，避免依赖私有主工程路径。
3. 提供可公开获取的版本化类型、模板与校验/打包工具，并验证外部 AI 工具能从零完成示例。
4. 在 macOS 和 Windows 的目标安装版验证生成、审核、安装、启用、执行及升级；记录模型、限制与失败情况。
5. 发布新版网页和可下载文档，确保官网内容与对应安装版一致。

更多细节可参考[现有开发指南](../plugin-development.md)。该指南部分能力说明可能早于 1.5.0，请优先以本文的版本范围为准。
