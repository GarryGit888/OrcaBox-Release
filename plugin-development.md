# OrcaBox 插件开发指南

选择接口前，先核对目标 OrcaBox 版本。已有 API v1 插件沿用原入口和权限模型。第 1.1 节介绍 **API v2 独立面板开发预览**，适用于 OrcaBox 1.5.2。第 2 节起的清单、入口、权限和生命周期均适用于 v1。

## 1. 当前支持范围

API v1 的主入口在宿主渲染进程中运行，通过 `PluginContext` 注册 UI，通过受权限控制的 `ctx.api` 访问素材与系统能力。格式解析脚本在单独的进程中执行。请仅安装来源可信的 v1 插件。OrcaBox 1.5.2 的 v1 能力包括以下各项。

- 工具栏动作：`toolbar-action`
- 右键菜单 `context-menu` 支持素材（`asset`）和来源文件夹（`folder`）。
- 面板 `panel` 支持检查器（`inspector`）和工作区（`workspace`）。
- 用 `format` 和 `registerAssetFormat` 扩展格式识别、元数据、缩略图、卡片和详情
- 命令与快捷键：`registerCommand`
- 独立插件键值存储、日志和插件内事件
- 素材查询、素材元数据更新、缩略图/波形读取
- 文件选择、剪贴板、明确的本地文件/URL 导入
- 用户主动的视频导出、网络视频下载

公开 API v1 没有通用独立窗口、侧栏接管或直接 Node/Electron 接口。v1 的 `ctx.registerPanel()` 登记宿主内的组件。专用工具的开窗方法仅打开对应工具，不能用来承载自定义面板。

### 1.1 API v2 独立面板与宿主接入边界（开发预览）

适用于 macOS 和 Windows 上的 OrcaBox 1.5.2。v2 只接受独立窗口声明。宿主从清单创建工具栏和命令入口，打开窗口时才在隔离页面执行脚本。原有 v1 插件无需迁移。旧宿主不支持 v2，请保留单独的 v1 包，不要只更改版本号。

**最小面板**。新建一个目录，放入以下 `plugin.json` 和 `main.js`。示例不请求选区，也不需要任何 v1 权限。

```json
{
  "apiVersion": 2,
  "id": "org.example.counter",
  "name": { "zh": "计数器", "en": "Counter" },
  "description": { "zh": "记录点击次数", "en": "Count clicks" },
  "version": "0.1.0",
  "main": "main.js",
  "permissions": [],
  "capabilities": [
    {
      "type": "panel",
      "location": "window",
      "panelId": "counter",
      "label": { "zh": "计数器", "en": "Counter" }
    }
  ]
}
```

```js
const panel = window.orcaboxPanel
const button = document.createElement("button")
let count = 0
let current = panel
function render(snapshot) {
  current = snapshot
  document.documentElement.lang = current.locale
  document.documentElement.style.colorScheme = ["light", "pink"].includes(current.theme) ? "light" : "dark"
  button.textContent = "+1 · " + new Intl.NumberFormat(current.locale).format(count)
}
button.onclick = () => { count += 1; render(current) }
document.body.append(button)
render(panel)
const unsubscribe = panel.onChange(render)
window.addEventListener("pagehide", unsubscribe, { once: true })
```

**v2 清单限制**

| 字段 | 约束 |
| --- | --- |
| `id` | 小写反向域名，至少两段，总长不超过 128 个字符。各段以小写字母开头，可含数字、连字符，不能以连字符结尾。保留 `com.orcabox` 及其子域。插件 ID 的首段和入口文件名均不得使用 Windows 设备名。 |
| `main` | 仅限根目录内单个普通 `.js` 或 `.mjs` 文件，大小不超过 2 MiB。基本名由 1–128 个英文字母、数字、下划线或连字符组成。将依赖和样式打包到这个入口中。 |
| `capabilities` | 声明 1–16 个窗口面板。允许示例中的四个属性、可选的 `selection` 以及 1.4 节的 `uses` 或 `provides`。每个 `panelId` 唯一，1–64 个字符，以英文字母或数字开头，后续可含下划线和连字符。避免使用 `constructor` 等对象内置属性名。 |
| `icon`、`iconLight`、`iconDark` | 只能在清单顶层使用宿主支持的 Lucide 名称（如 `Image`）。不加载本地图片、data URL 或远程地址。 |
| `name`、`description`、`label` | 至少提供中英文，正式插件应准备八语文案。各语言名称和标签上限为 128 个字符，简介为 1024 个字符。 |

在含有校验脚本的项目根目录执行 `npm run validate:plugin -- --plugin=/absolute/path/to/plugin`。从「插件中心 → 本地安装」选择包含清单的目录，启用并从插件工具栏或命令打开。多个面板共用入口，通过 `window.orcaboxPanel.panelId` 选择视图。使用原生窗口控件关闭面板，停用插件会关闭它的窗口。

安装范围限于 `plugin.json`、声明的入口脚本和可选签名 `plugin.sig.json`。修改开发目录中的代码后，重新执行本地安装。直接改动已安装的脚本会导致校验失败。未签名面板可以在本地开发，已绑定发布者的 ID 需要继续使用同一把密钥签名。

**面板数据**由宿主提供。入口直接在自己的文档中执行，不导出 v1 的 `activate(ctx)`。只读对象 `window.orcaboxPanel` 提供初始 `panelId`、`theme`、`locale` 和 `selection`。`onChange(handler)` 交付更新的快照并返回退订函数。不要依赖宿主页面样式、`window.api`、Node、Electron、外部脚本、网络或文件路径。v2 不接受 v1 权限、工具或 MCP 声明。

**可选的选片预览**需要在对应面板的声明内增加 `"selection": "thumbnails"`。宿主额外提供素材右键入口。每次处理选区前 32 项，用户确认后只交付其中可见的图片。每项的 `thumbnail` 是最长边不超过 512 像素的 WebP 缩略图 data URL，缓存不可用时为 `null`。插件不获得素材 ID、名称、路径或原件。未声明时 `selection` 为空。主窗口改变选区后，需要再次触发面板入口才能交接新的选区。拒绝时不会交付本次选区。已经打开的面板仍可看到上次已授权的图片，关闭窗口可结束该会话。切库、停用、重载或卸载会关闭对应窗口。

项目示例 `plugins-dev/org.example.selection-preview/` 无需编译即可本地安装。用上一张、下一张按钮或方向键浏览。示例只读取缩略图，可按 1.4 节请求交接，不修改素材。该示例独立分发，不随安装包附带。

### 1.2 签名与发布者密钥（v2 开发预览）

**准备工作**　以下命令在带签名工具的项目根目录执行。先创建独立的密钥目录和输出目录。密钥目录须位于源码仓库、插件目录和发布目录之外。通过本机密钥管理器或 CI 机密变量提供 `ORCABOX_PLUGIN_KEY_PASSPHRASE`，勿将口令写入命令行、脚本、日志或提交记录。下列路径可替换为 Windows 上相应的绝对路径。

1. 首次生成 Ed25519 密钥。妥善备份生成的加密 PKCS#8 私钥和口令。保留终端输出的 64 位公钥指纹，单独提供给用户核对。已有密钥不会被覆盖。
2. 从干净的构建目录签名。每次改变插件内容都使用更高的正整数发布序号，不降低版本号。已存在签名时请使用新的构建目录。不要改写签名后的清单、换行符或脚本。
3. 用独立保存的预期指纹验证并打包。示例中的 `EXPECTED_SHA256` 需要替换为真实指纹。打包只读取验签通过的三份文件，不递归复制开发目录。输出位置必须在待签目录之外，已有 ZIP 不会被覆盖。

```sh
npm run plugin:keygen -- --key=/secure/keys/publisher.pem
npm run sign:plugin -- --plugin=/work/build/panel --key=/secure/keys/publisher.pem --sequence=1
npm run validate:plugin -- --plugin=/work/build/panel --require-signature --fingerprint=EXPECTED_SHA256
npm run package:signed-plugin -- --plugin=/work/build/panel --output=/work/releases/panel-1.zip --fingerprint=EXPECTED_SHA256
```

**试装与更新**　先解压 ZIP，在「插件中心 → 本地安装」选择包含清单的目录。首次安装未知发布者的签名包时，核对插件 ID、版本和完整指纹。拒绝时不写入绑定。用户确认只适用于该 ID，其他插件不会借此取得信任。商店远程安装 v2 仅允许宿主预先认可的密钥或本机已为该 ID 核对过的密钥，不能通过远程包自行建立信任。

**异常处理**　密钥不符、签名缺失、序号倒退或同序号换包都会被拒绝。可重新安装同一份未改动的原包。卸载不会移除身份绑定和最高发布序号。密钥遗失或疑似泄露时，停止发布并联系平台维护者复核，当前预览不提供自动换钥。系统安全存储不可用时请恢复当前系统账户的密钥访问后重试。

签名覆盖原始清单、入口脚本和发布序号。ZIP 的 SHA-256 对应下载文件，公钥指纹对应发布者密钥，二者用途不同。签名不授予额外权限，不验证作者实名，也不代替付费授权。API v1 使用原来的校验与打包命令，不添加 `plugin.sig.json`。

### 1.3 付费独立面板与离线授权（v2 开发预览）

付费面板在宿主「插件中心 → 授权中心」管理。保留免费面板的清单即可继续免费使用。目录中的付费标记只说明获取方式，不会自动开启授权校验。

1. **单独建立授权密钥。** 参照 1.2 节准备受保护的目录和口令，运行下方命令，将输出的 `issuer` 公钥复制到清单。私钥仅由签发方保管。授权与插件发布必须使用两把不同的 Ed25519 密钥。
2. **声明策略后再签插件包。** 在 v2 的 `plugin.json` 顶层加入下方 `license` 字段。替换示例公钥，`trialDays` 是 0 至 365 的整数，0 代表不提供试用。按 1.2 节使用发布者密钥签名、校验和打包。已有付费面板的后续版本必须保留原授权公钥、插件 ID 和仍需支持的面板 ID。
3. **试用与设备绑定。** 首次确认安装时，宿主在本机为该插件生成独立的随机设备码。用户主动开始试用后才计时，试用涵盖该插件的所有面板。升级、卸载重装不会重新计时。用户可直接查看设备码，发给开发者申请离线码。请按需收集设备码并核实订单。
4. **签发授权码。** 使用已签名的构建目录，替换示例设备码和路径。指定 `--days=30` 表示从签发时刻起 30 天有效，永久授权改用 `--perpetual`。可用 `--panels=preview,export` 列出已声明的面板 ID，省略则包含该产品当前和未来的所有面板。输出文件必须位于仓库和插件目录之外，且不能已存在。将文件中的一行授权码私下交给用户。

```sh
npm run plugin:issuer-keygen -- --key=/secure/keys/issuer.pem
```

```json
{
  "license": {
    "issuer": "REPLACE_WITH_BASE64_SPKI",
    "trialDays": 7
  }
}
```

```sh
npm run issue:plugin-license -- --plugin=/work/build/panel --key=/secure/keys/issuer.pem --device=DEVICE_CODE --days=30 --panels=preview --output=/secure/grants/order-123.txt
```

用户在授权中心粘贴授权码，点「离线激活」，再打开所需面板。当前每个产品保留一张有效付费凭证，增加面板时请签发覆盖原有全部权益和期限的新码。有效的永久授权不会被限时授权覆盖。续期或变更权益会关闭这个插件已打开的 v2 窗口，请先保存工作。

**边界**　设备码绑定当前系统账户下的本机安装记录。新凭证依赖系统安全存储，切换电脑、系统账户或清空应用数据后可能需要重新签发。不要删除记录或重置系统密钥来处理错误。离线授权不包含支付、账户同步、集中撤销或换机服务。面板权益控制宿主能否打开该面板，不保护分发脚本的源码，也不会扩大素材访问权限。

**已有授权**　照片调色与婚礼剪辑台沿用各自的凭证、原签发工具和原校验路径。有有效授权的用户在同一本机配置下直接升级即可。无需把旧码转换成新格式，或在插件清单中添加新字段。

### 1.4 跨插件服务与权限仲裁（v2 开发预览）

**一条可运行的路径**　安装并启用 `plugins-dev/org.example.selection-preview/` 0.2.0，另行安装并启用「拼图图」或「批量水印」。在库中选择已有缓存缩略图的图片，右键打开「选片预览」，允许分享缩略图。点击「拼图排版」或「批量水印」，核对调用方、接收方、数量及范围，再决定是否允许本次交接。

**替换提供方**　把 `plugins-dev/org.example.contact-sheet/` 复制到独立构建目录，按 1.2 节签名、校验并本地安装。启用后再次点击「拼图排版」。在宿主确认框中可点「换一个插件」切换接收方。未签名的示例可单独打开调试，参与服务发现需要已验证并绑定的签名。两个示例都独立分发。

**调用方**　在对应的 v2 窗口声明 `uses`。宿主只接受 `image.layout@1` 和 `image.watermark@1`，分别表示打开图片排版或水印工作台。清单示意如下。

```json
{
  "type": "panel",
  "location": "window",
  "panelId": "preview",
  "label": { "zh": "选片预览", "en": "Selection preview" },
  "selection": "thumbnails",
  "uses": ["image.layout@1", "image.watermark@1"]
}
```

在前台窗口的真实点击处理器中直接发起请求。宿主从当前选区快照解析零起点的位置数组。每个位置必须唯一、有缩略图、仍可见，顺序会保留。省略数组时按原顺序交接有缩略图的项目。不得指定路径、素材 ID、接收方、权限或额外参数。

```js
const panel = window.orcaboxPanel
layoutButton.disabled = !panel.services
layoutButton.onclick = async () => {
  const result = await panel.services.invoke("image.layout@1")
  // 有第 3 张和第 1 张缩略图时，也可传入第二个参数 [2, 0] 只交接这两项。
  showLocalizedStatus(result)
}
```

**接收方**　另一个插件在自己的面板声明中将 `uses` 换成 `"provides": ["image.layout@1"]`。这两种角色都需要 `"selection": "thumbnails"`，同一面板不能兼任。初次打开时读取 `window.orcaboxPanel.service` 和 `.selection`，复用窗口时从 `onChange` 读取。直接打开时 `service` 为 `null`。接收面板没有继续调用服务的接口。调用方只能收到状态，无法取得其他插件清单、原图、产物、凭证或私有配置。

| 返回状态 | 含义和处理 |
| --- | --- |
| `opened` | 已打开或聚焦接收窗口。后续编辑和导出由用户在该窗口内操作。 |
| `cancelled` | 用户拒绝，不再发起请求。 |
| `unavailable` | 没有可用提供方。可检查安装、启用状态和签名。 |
| `denied`、`gesture-required` | 请检查前台窗口、真实点击、调用声明和双方授权。 |
| `invalid`、`busy` | 检查契约与当前缩略图位置，等待上次请求完成。 |
| `expired`、`failed` | 请求已失效或窗口打开失败。重新选择图片、检查插件状态后由用户重试。 |

**授权边界**　每次需要宿主确认，默认取消。每个调用面板同一时间只有一个请求，最长 60 秒。切库、停用、关闭调用方或选区权限变化会撤销尚未完成的交接。签名 v2 提供方只收到缓存缩略图。宿主另为已启用的旧版拼图图和批量水印提供专用入口，选择它们时需要单独确认原图访问。它们沿用原有 v1 权限，只应安装可信来源。已交付的内容无法靠取消请求收回。授权不自动续用，失败时不自动改用别的插件。

## 2. 插件目录

安装目录必须包含已经构建好的 JavaScript 入口：

```text
my-plugin/
├── plugin.json       # 必需
├── main.js           # 必需，ESM，构建产物
├── icon.svg          # 可选
└── README.md         # 可选
```

清单文件名是 `plugin.json`，不是 `manifest.json`。`main` 必须指向插件目录内的 `.js` 或 `.mjs` 文件，不能填写 `.ts`、`.tsx` 或目录外路径。

## 3. plugin.json

最小清单：

```json
{
  "apiVersion": 1,
  "id": "com.example.copy-name",
  "name": { "zh": "复制素材名", "en": "Copy Asset Name" },
  "version": "1.0.0",
  "description": { "zh": "复制选中素材名", "en": "Copy selected asset names" },
  "author": "Example",
  "icon": "icon.svg",
  "main": "main.js",
  "capabilities": [
    {
      "type": "context-menu",
      "itemId": "copy-name",
      "target": "asset",
      "label": { "zh": "复制素材名", "en": "Copy name" },
      "icon": "Copy",
      "order": 30
    }
  ],
  "permissions": ["clipboard"]
}
```

字段规则：

| 字段 | 规则 |
| --- | --- |
| `apiVersion` | 本节填写 `1`，省略时按 v1 处理。独立面板开发预览见第 1.1 节。 |
| `id` | 1 至 128 个字符，只允许字母、数字、`.`、`_`、`-`，建议使用反向域名。 |
| `name` / `description` | 必须同时提供非空的 `zh` 和 `en`。 |
| `version` | Semver，例如 `1.0.0`。 |
| `main` | 插件目录内已经构建的 `.js`/`.mjs` ESM 入口。 |
| `icon` | Lucide 图标名，或插件目录内的 `.svg`/`.png`/`.jpg`/`.webp`。 |
| `capabilities` | 声明插件将注册的 UI 能力；同一插件内不能重复注册同类 ID。 |
| `permissions` | 只声明实际需要的权限，见第 8 节。 |
| `platforms` | 可选，值为 `darwin`、`win32`、`linux`；省略表示跨平台。 |
| `minAppVersion` | 可选，声明最低 OrcaBox 版本。 |

清单声明是注册许可的一部分。外部插件尝试注册未声明的 toolbar、context-menu、panel 或 format 时，该注册会被忽略。

## 4. 多语言

外置插件独立开发、构建和分发，不需要打包进 OrcaBox。插件可以通过公开的语言 API 读取当前界面语言，并在用户切换语言时实时更新；切换语言不需要重启 OrcaBox 或插件。

React 插件可以直接使用 `usePluginI18n`：

```tsx
import { usePluginI18n } from '@shared/plugins/public'

function Panel() {
  const { locale, t, formatNumber, formatDateTime } = usePluginI18n()

  return (
    <div>
      <h2>{t('插件面板', 'Plugin panel')}</h2>
      <span>{formatNumber(12345)}</span>
      <time>{formatDateTime(Date.now())}</time>
    </div>
  )
}
```

非 React 代码可以使用 `ctx.api.locale`：

```ts
const locale = await ctx.api.locale.get()
const unsubscribe = ctx.api.locale.onChanged((nextLocale) => {
  // 更新插件状态，并重新渲染用户可见文本
})

// 插件停用时取消订阅
unsubscribe()
```

所有用户可见文本都应提供中文和英文，包括 `plugin.json`、toolbar、context-menu、panel、command 的 `name`、`description` 和 `label`，以及空状态、确认框、文件选择器标题、通知和错误提示。日期和数字优先使用 `formatDateTime` 与 `formatNumber`，避免直接拼接固定语言格式。底层 API 返回的动态错误也必须经过本地化或英文兜底，不能在英文界面直接显示中文。

## 5. 能力声明与注册

### 5.1 工具栏动作

清单：

```json
{
  "type": "toolbar-action",
  "actionId": "open-tool",
  "label": { "zh": "打开工具", "en": "Open Tool" },
  "icon": "Wand2",
  "order": 100
}
```

代码：

```ts
ctx.registerToolbarAction({
  actionId: 'open-tool',
  label: { zh: '打开工具', en: 'Open Tool' },
  icon: 'Wand2',
  order: 100,
  handler: () => {
    ctx.logger.info('tool opened')
  },
})
```

`pluginId` 由 OrcaBox 运行时注入，第三方插件不需要填写。

### 5.2 素材右键菜单

```ts
ctx.registerContextMenuItem({
  itemId: 'copy-name',
  target: 'asset',
  label: { zh: '复制素材名', en: 'Copy name' },
  icon: 'Copy',
  handler: async ({ assetIds }) => {
    const names = await Promise.all((assetIds ?? []).map(async (id) => {
      const asset = await ctx.api.asset.getById(id)
      return asset?.name
    }))
    await ctx.api.system.copyText(names.filter(Boolean).join('\n'))
  },
})
```

目标为 `asset` 时，handler 收到当前选择的 `assetIds`。没有选中素材时应直接返回。OrcaBox 1.5.2 也允许在清单与注册时同时指定 `target: "folder"`。此时在来源文件夹的右键菜单中触发，按需使用 `folderPath` 或 `folders`。仅支持素材菜单的旧版无法识别该声明。

### 5.3 Inspector 与工作区面板

清单：

```json
{
  "type": "panel",
  "panelId": "asset-info",
  "location": "inspector",
  "label": { "zh": "附加信息", "en": "Extra Info" },
  "icon": "Info"
}
```

代码：

```tsx
import type { FC } from 'react'
import type { PanelProps, ExternalPluginContext } from '@shared/plugins/public'

const Panel: FC<PanelProps> = ({ assets }) => (
  <div>{assets?.map((asset) => <div key={asset.id}>{asset.name}</div>)}</div>
)

export default function activate(ctx: ExternalPluginContext) {
  ctx.registerPanel('asset-info', Panel)
}
```

面板会收到 `assets`、`asset`、`onClose`、`onOpen`、`requestRefresh` 和 `inspector`。Inspector 面板随当前选择变化而重新渲染；插件不要保存已经失效的 Asset 对象作为唯一状态。

工作区面板使用 `location: "workspace"`，并声明 `fs-read`。通过 `ctx.registerPanel(id, Component)` 登记后，在用户操作时调用 `ctx.openWorkspacePanel(id)`。组件通过 `workspace.folder`、`workspace.pickFolder()` 和 `workspace.setAssetFilter(ids)` 读取当前目录、切换目录和过滤主网格。切换资料库或离开对应分区会结束工作区会话。

### 5.4 格式插件

在 `plugin.json` 的顶层声明 `"permissions": ["fs-read"]` 和适用的 `platforms`，向 `capabilities` 数组添加以下对象。这个片段来自独立的色板示例。

```json
{
  "type": "format",
  "kind": "orca-palette",
  "assetKind": "document",
  "extensions": [".orcapalette", ".gpl"],
  "provider": {
    "version": 1,
    "entry": "palette.js",
    "metadata": true,
    "thumbnail": true
  }
}
```

- `kind` 是插件内的格式标识。提供 `assetKind` 后，主进程才会索引新文件。可选值为 `image`、`gif`、`lottie`、`video`、`audio`、`document`、`code`、`project`、`font`、`3d-model`、`archive`。旧清单省略此字段时仅注册显示组件。
- 扩展名允许省略开头的点，忽略大小写。去掉点后长度为 1 到 32，首字符为英文字母或数字，其余也可使用下划线或短横线。每个插件最多声明 128 个参与索引的扩展名，不可重复。内置格式优先，包含 MXF、MP4、PNG 等。
- `provider` 可省略。若提供，须指定版本 1 和插件根目录中的普通 `.js` 文件，并至少启用 `metadata` 或 `thumbnail` 之一。入口文件的基本名称最长 64 个字符，字符规则同扩展名。不能使用子目录或符号链接。插件内不同解析脚本合计不超过 256 KiB。将脚本与 `plugin.json`、`main.js` 一起放进构建目录。

#### 后台解析

脚本定义同步函数 `metadata(input)` 和/或 `thumbnail(input)`。以下简例把原件前三个字节当作 RGB 值，只展示接口用法。完整色板示例在源码的 `plugins-dev/com.orcabox.palette-example/palette.js`。

```js
globalThis.metadata = (input) => input.size >= 3 ? { width: 1, height: 1 } : null
globalThis.thumbnail = ({ bytes }) => {
  if (bytes.length < 3) return null
  const rgba = new Uint8Array([bytes[0], bytes[1], bytes[2], 255])
  return { width: 1, height: 1, rgba }
}
```

| 类型 | 约定 |
| --- | --- |
| `FormatProviderInput` | `extension` 为带点的小写扩展名。原件前 1 MiB 同时提供 `bytes: Uint8Array` 和 UTF-8 解读的 `text`。`size` 为完整字节数，`truncated` 指示是否被截断。 |
| `FormatMetadata` | 只返回可提取的正数。宽高为不超过 1,000,000 的整数，`durationMs` 为不超过 2,147,483,647 的整数，`frameRate` 最大 10,000。音视频优先采用宿主的媒体探测结果。 |
| `FormatThumbnail` | `width`、`height` 分别为 1 到 512 的整数。`rgba` 是按行排列、每像素四字节的 `Uint8Array`。宿主负责校验、编码成静态 PNG 和缓存。 |

无法解析时返回 `null`。后台脚本由独立进程在全新的 QuickJS 环境中执行，没有原件路径、文件系统、网络、Node、DOM、`ctx` 或模块导入。每次调用有 24 MiB 运行时内存、512 KiB 栈和约 800 毫秒脚本时间限制。宿主最多同时运行两个任务，队列最多等待 64 个，单个运行任务超过 4 秒会被终止。超时、取消、脚本异常和无效返回值均按未取得结果处理。

#### 卡片和详情

```ts
import type { ExternalPluginContext } from '@shared/plugins/public'

export default function activate(ctx: ExternalPluginContext) {
  ctx.registerAssetFormat({
    kind: 'orca-palette',
    extensions: ['.orcapalette', '.gpl'],
  })
}
```

注册须具有 `fs-read` 并匹配清单的 `kind` 和扩展名。可在同一对象中分别传入 `previewComponent` 和 `detailComponent`，两个 React 组件均接收 `{ asset }`。未提供组件或渲染出错时，宿主尝试显示缩略图。音视频播放始终交由宿主处理，插件不能替换解码器或生成视频代理。普通 `main.js` 和组件在渲染进程中执行，后台脚本的资源隔离不适用于它们。只安装来源可信的插件。

#### 安装和更新

运行 `npm run build:plugin:palette-example` 后，在插件中心本地安装示例的 `dist` 目录并启用。用 `npm run package:plugin:palette-example` 生成独立 ZIP。解压后可用 `npm run validate:plugin -- --plugin=/path/to/plugin` 校验清单与入口文件。校验器不会执行插件代码。

启用后新增文件走正常监听，已有目录需手动重新扫描。多个可用插件声明同一扩展名时，默认按插件 ID 升序选取，也可以通过插件详情的「默认格式插件」逐个指定。选择会跨重启保留。切换或更新后请重新扫描对应来源，刷新已索引的类别和元数据。停用或卸载后，只要原件仍在，重扫会保留索引及标注。原件实际消失时沿用来源的缺失文件处理策略。

### 5.5 命令与快捷键

```ts
ctx.registerCommand({
  commandId: 'run',
  label: { zh: '运行插件', en: 'Run Plugin' },
  description: { zh: '运行插件的主要操作', en: 'Run the main plugin action' },
  defaultKey: 'Cmd+Shift+R',
  handler: () => runPlugin(),
})
```

命令的实际 ID 是 `${pluginId}:${commandId}`。命令会出现在快捷键管理中；停用或重新加载插件时会自动移除。

## 6. 入口和生命周期

入口模块必须默认导出激活函数：

```ts
import type { ExternalPluginContext } from '@shared/plugins/public'

export default async function activate(ctx: ExternalPluginContext) {
  ctx.logger.info(`${ctx.pluginId} activated`, { apiVersion: ctx.apiVersion })
}

export async function deactivate(ctx: ExternalPluginContext) {
  ctx.logger.info(`${ctx.pluginId} deactivated`)
}
```

生命周期规则：

- 启用时调用默认导出函数一次。
- 停用、卸载、重新加载时调用 `deactivate`（如果存在）。
- 注册表、插件内事件和插件快捷键由 OrcaBox 自动清理。
- 插件自己的 timer、AbortController、第三方订阅和外部资源必须在 `deactivate` 中清理。
- 激活失败应抛出错误；插件会保持未激活状态，错误显示在插件管理器中。

## 7. PluginContext

```ts
interface ExternalPluginContext {
  pluginId: string
  manifest: PluginManifest
  readonly apiVersion: 1
  api: PluginApi
  logger: PluginLogger
  storage: PluginStorage
  registerPanel(id: string, component: FC<PanelProps>): void
  registerToolbarAction(action: PluginToolbarAction): void
  registerAssetFormat(format: PluginAssetFormat): void
  registerContextMenuItem(item: PluginContextMenuItem): void
  registerCommand(command: PluginCommand): void
  on(event: string, handler: (...args: unknown[]) => void): void
  off(event: string, handler: (...args: unknown[]) => void): void
  emit(event: string, ...args: unknown[]): void
}
```

事件总线是插件私有的。同一个插件可以用它在不同组件之间通信，不能用它监听 OrcaBox 内部事件。

### 存储

```ts
await ctx.storage.set('settings', { enabled: true })
const settings = await ctx.storage.get<{ enabled: boolean }>('settings')
await ctx.storage.delete('settings')
const keys = await ctx.storage.keys()
```

### 日志

```ts
ctx.logger.info('message', data)
ctx.logger.warn('recoverable problem')
ctx.logger.error('operation failed', error)
```

## 8. PluginApi 与权限

`ctx.api` 是 v1 的公开 API 白名单，不等于应用内部的完整 `OrcaBoxApi`。第三方代码不能访问 Node、Electron、IPC 或未列出的 namespace。

| 命名空间 | 代表接口 | 权限 |
| --- | --- | --- |
| `asset` | `list`、`getById`、`update`、`reveal`、`open`、复制/导出 | 读取类接口需要 `fs-read`；`update`、导出需要 `fs-write`；复制路径/文件还需要 `clipboard`。 |
| `preview` | Lottie、缩略图、图片/文档播放源、音频波形 | `fs-read`。 |
| `system` | 选择文件/目录、剪贴板、导入、网络视频、浏览器扩展状态 | 按方法需要 `fs-read`、`fs-write`、`clipboard` 或 `network`。 |
| `media` | `trimVideo`、取消和进度事件 | `fs-read` + `fs-write`。 |

常用权限：

- `fs-read`：通过 OrcaBox API 读取本地素材、预览或文件信息。
- `fs-write`：写入、导入或导出本地文件。
- `clipboard`：读写系统剪贴板。
- `network`：探测或下载网络资源。
- `ai`：仅用于 AI/本地模型 API；当前 v1 公共 `PluginApi` 不提供 AI namespace，第三方不应声明此权限来假定 AI 接口可用。

未声明权限的调用会抛出错误。权限不是对任意路径的 Node 文件系统授权，插件仍只能通过公开 API 操作。

### 网络视频下载

网络下载必须由用户明确发起：

```ts
const result = await ctx.api.system.downloadNetworkVideo({
  pluginId: ctx.pluginId,
  url,
  outputDirectory: null,
  mode: 'video',
  quality: 'best',
  executablePath: null,
  cookiesFromBrowser: 'none',
})
```

通过 `onNetworkVideoDownloadProgress` 订阅进度，通过 `cancelNetworkVideoDownload(jobId, ctx.pluginId)` 取消。下载器由插件或用户提供；OrcaBox 不会把 yt-dlp、ffmpeg 或其他下载运行时打进主应用。

视频预览禁止生成代理视频文件。下载结果是用户主动保存的媒体，不得作为后台预览代理使用。

## 9. 类型与构建

当前仓库提供稳定的类型入口：

```ts
import type {
  Asset,
  ExternalPluginContext,
  PanelProps,
  PluginApi,
  PluginManifest,
} from '@shared/plugins/public'
```

第三方项目可以将 OrcaBox 源码作为开发依赖并把 `@shared` 指向 `src`，或复制 `src/shared/plugins/public.ts` 及其依赖类型到自己的 SDK 包。生产产物必须是 ESM；推荐在插件 bundle 中内联 React 依赖。

Vite 最小配置：

```ts
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@shared': resolve(__dirname, '../orcabox/src/shared') } },
  build: {
    lib: { entry: 'src/main.tsx', formats: ['es'], fileName: () => 'main.js' },
    rollupOptions: { external: [] },
    outDir: 'dist',
    emptyOutDir: true,
  },
})
```

构建后把 `plugin.json`、`main.js` 和图标复制到同一个 `dist` 目录，再安装这个目录。

## 10. 校验、打包和安装

校验一个已构建插件：

```bash
npm run validate:plugin -- --plugin=/absolute/path/to/plugin
```

校验器会检查清单字段、API v1 能力、权限、入口路径、入口文件存在性和图标路径。仓库内示例插件可以使用：

```bash
npm run package:plugin:network-video-downloader
```

产物位于 `output/plugin-packages/<plugin-id>/package` 和对应的 zip 文件。打包流程会自动运行同一个校验器。

在 OrcaBox 中安装：

1. 打开插件管理器。
2. 选择“从本地安装”。
3. 选择包含 `plugin.json` 和构建入口的目录。
4. 安装后在插件管理器中启用。

外部插件默认不会自动启用。修改代码后重新构建，再在插件管理器点击重新加载；当前不提供外部插件热模块替换。

## 11. AI 一键创建并接入

OrcaBox 支持在插件管理器中根据自然语言生成第三方插件草稿。该流程是“生成后审核，再安装启用”，AI 生成的代码不会绕过用户确认直接接入。

### 11.1 使用步骤

1. 打开插件管理器，点击“AI 创建”。
2. 用自然语言描述插件的入口、操作对象和期望结果，例如“在素材右键菜单中复制选中素材的文件名”。
3. 点击“生成草稿”。OrcaBox 使用已配置的本地模型或外接 AI 端点生成结构化插件文件。
4. 检查插件名称、ID、版本、能力、权限和文件列表。生成结果不通过校验时不能安装。
5. 确认权限和代码用途后点击“确认并接入”。插件会被安装到 OrcaBox 私有插件目录，并启用该插件。

AI 草稿暂存于应用私有目录的 `.ai-drafts` 下，生成阶段不会出现在正式插件列表中。安装接口只接受由本次生成流程创建的草稿路径，不能通过渲染进程传入任意本地目录。

### 11.2 AI 生成契约

生成器要求模型返回以下结构：

```json
{
  "manifest": {
    "apiVersion": 1,
    "id": "com.example.copy-name",
    "name": { "zh": "复制素材名", "en": "Copy Asset Name" },
    "version": "1.0.0",
    "description": { "zh": "复制素材名", "en": "Copy selected asset names" },
    "main": "main.js",
    "capabilities": [],
    "permissions": []
  },
  "files": [
    { "path": "main.js", "content": "export default function activate(ctx) {}" },
    { "path": "README.md", "content": "..." }
  ]
}
```

当前生成文件白名单为 `main.js`、`README.md` 和 `icon.svg`。`plugin.json` 始终由 OrcaBox 根据模型返回并通过校验的 manifest 生成，AI 不得覆盖它。入口必须是 `main.js`，代码必须是 ESM 并默认导出 `activate(ctx)`。生成器会拒绝无效 manifest、缺少入口、超大文件以及包含 `require`、`eval`、`Function`、Node/Electron 模块或动态 import 的入口代码。

### 11.3 适合 AI 生成的插件

第一版最适合以下无外部依赖插件：

- 素材工具栏动作
- 素材右键菜单动作
- 使用 `ctx.api` 读取素材、复制文本、更新元数据或发起用户主动导入
- 简单的 Inspector 面板

AI 不应被要求生成未公开的内部接口、直接访问 Node/Electron、后台生成视频代理、绕过权限读取任意文件，或依赖未打包进插件的第三方运行时。复杂 React 面板、自定义预览渲染器、原生扩展和需要服务端的功能仍应由开发者手动实现并按普通插件流程构建。

### 11.4 接入前检查清单

- 能力声明与 `ctx.register*` 注册 ID 一致。
- 权限只包含实际调用所需的权限。
- 没有把用户输入直接拼接为文件路径、命令或 HTML。
- 所有 timer、订阅、事件监听和下载任务都能在 `deactivate` 中清理。
- 使用 `npm run validate:plugin -- --plugin=/absolute/path/to/plugin` 做最终校验。
- macOS 和 Windows 都执行一次核心工作流检查；涉及路径、原生播放器或下载器时分别验证平台行为。

## 12. 调试与兼容性

- 使用 OrcaBox 开发者工具查看渲染进程 Console。
- 先运行 `npm run validate:plugin`，再检查插件管理器中的错误字段。
- 不要直接操作 OrcaBox 主界面 DOM；升级后 DOM 结构不属于兼容契约。
- 不要依赖 `src/shared/contracts.ts` 中未通过 `PluginApi` 暴露的方法。
- `ctx.apiVersion` 用于运行时能力判断；v1 插件应只依赖 `apiVersion === 1` 的接口。
- `PluginManifest.platforms` 要与实际使用的原生能力一致，并同时检查 macOS 与 Windows 行为。

## 13. 完整最小示例

`main.ts`：

```ts
import type { ExternalPluginContext } from '@shared/plugins/public'

export default function activate(ctx: ExternalPluginContext) {
  ctx.registerContextMenuItem({
    itemId: 'copy-name',
    target: 'asset',
    label: { zh: '复制素材名', en: 'Copy name' },
    icon: 'Copy',
    handler: async ({ assetIds }) => {
      const names = []
      for (const id of assetIds ?? []) {
        const asset = await ctx.api.asset.getById(id)
        if (asset) names.push(asset.name)
      }
      if (names.length) await ctx.api.system.copyText(names.join('\n'))
    },
  })
}

export function deactivate(ctx: ExternalPluginContext) {
  ctx.logger.info('deactivated')
}
```

对应 `plugin.json`：

```json
{
  "apiVersion": 1,
  "id": "com.example.copy-name",
  "name": { "zh": "复制素材名", "en": "Copy Asset Name" },
  "version": "1.0.0",
  "description": { "zh": "复制选中素材名", "en": "Copy selected asset names" },
  "main": "main.js",
  "capabilities": [
    {
      "type": "context-menu",
      "itemId": "copy-name",
      "target": "asset",
      "label": { "zh": "复制素材名", "en": "Copy name" },
      "icon": "Copy"
    }
  ],
  "permissions": ["fs-read", "clipboard"]
}
```

## 14. 源码参考

- 公开类型入口：`src/shared/plugins/public.ts`
- 插件类型实现：`src/shared/plugins/types.ts`
- 清单校验：`src/shared/plugins/manifest-validation.ts`
- 运行时权限与 API 白名单：`src/renderer/plugins/plugin-runtime.ts`、`src/renderer/plugins/plugin-permissions.ts`
- UI 注册表：`src/renderer/plugins/registries.ts`
- 外部插件示例：`plugins-dev/`
