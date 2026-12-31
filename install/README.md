# OrcaBox 一行安装命令

macOS 和 Windows 安装脚本均固定使用 1.5.22；更新版本时必须同时更新文件名和校验值。

macOS，在终端执行：

```bash
bash -c 'set -o pipefail; curl -fsSL https://garrygit888.github.io/OrcaBox-Release/install/macos.sh | bash'
```

脚本按机器架构下载 Apple Silicon 或 Intel 的 DMG，核对固定 SHA-256 后安装到当前用户的 `~/Applications`。检测到 `/Applications` 或当前用户目录中已有 OrcaBox 时会停止，避免覆盖。Mac 应用采用本地签名，未使用 Apple Developer ID 签名或进行公证，首次运行可能需要在 macOS 系统设置中确认。

Windows x64，在 PowerShell 执行：

```powershell
[Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12; iex ([Text.Encoding]::UTF8.GetString((New-Object Net.WebClient).DownloadData('https://garrygit888.github.io/OrcaBox-Release/install/windows.ps1')))
```

脚本下载并校验 Windows x64 安装程序，然后打开原有安装向导。按向导提示选择安装或更新；安装程序未签名，系统可能显示提示。当前不提供 Windows ARM 安装包。

脚本使用 GitHub 的 macOS 和 Windows 1.5.22 发行附件，脚本中的 SHA-256 与对应发行构建记录核对。下载及校验失败时不会执行安装；macOS 仅清理本次安装过程中创建的临时目录。

当前脚本尚未在 Apple Silicon、Intel Mac 和 Windows 实机完成端到端安装验收；macOS 检测到已有安装时会停止，不会覆盖。
