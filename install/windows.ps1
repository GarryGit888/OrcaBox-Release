$ErrorActionPreference = 'Stop'

# 固定正式发行版本及校验值；发布新版本时一并更新。
$version = '1.5.21'
$expected = '8b793ceb46a6f74a1882d9df11cdc04766fa2a71f6e44922ab6679097412dd22'
if (-not [Environment]::Is64BitOperatingSystem -or $env:PROCESSOR_ARCHITEW6432 -eq 'ARM64' -or $env:PROCESSOR_ARCHITECTURE -eq 'ARM64') {
  throw '仅支持 Windows x64。'
}
$filename = "OrcaBox-$version-win-x64-Setup.exe"
$url = "https://github.com/GarryGit888/OrcaBox-Release/releases/download/v$version/$filename"
if ($args.Count -eq 1 -and $args[0] -eq '--plan') {
  Write-Output "version=$version`narchitecture=x64`nurl=$url`nsha256=$expected"
  return
}
if ($args.Count -ne 0) { throw '未知参数。' }
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$tempDir = Join-Path ([IO.Path]::GetTempPath()) ('orcabox-install-' + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $tempDir | Out-Null
try {
  $installer = Join-Path $tempDir $filename
  Write-Host "下载 OrcaBox $version（Windows x64）…"
  Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $installer
  $actual = (Get-FileHash -Algorithm SHA256 -LiteralPath $installer).Hash.ToLowerInvariant()
  if ($actual -ne $expected) { throw '安装包校验失败，已停止安装。' }
  Write-Host '启动安装向导；请按窗口提示完成安装。'
  $process = Start-Process -FilePath $installer -Wait -PassThru
  if ($process.ExitCode -ne 0) { throw "安装程序未成功完成，退出码：$($process.ExitCode)" }
  Write-Host '安装程序已退出，请确认向导中的安装结果。'
} finally {
  Remove-Item -LiteralPath $tempDir -Recurse -Force -ErrorAction SilentlyContinue
}
