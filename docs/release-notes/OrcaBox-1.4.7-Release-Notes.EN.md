# OrcaBox 1.4.7 Release Notes

Release date: 2026-12-11

## What's new

- **Fix SVG emoji crashes:** Emoji variation selectors in Markdown, Office, and other SVG thumbnails could trigger a native `EXC_BREAKPOINT (SIGTRAP)` through the Sharp/libvips Pango font fallback and terminate OrcaBox. SVG rasterization now runs in an isolated task, and drag icons are converted to safe PNG/WebP intermediates first.
- **Preserve source documents:** Markdown thumbnail generation removes variation selectors only from the preview copy and never changes the user's original document.
- **Fix duplicate asset cards:** Library refreshes, folder switches, and placeholder handoffs now deduplicate assets in the display layer instead of producing React duplicate-key errors.
- **Fix background index directory errors:** Content identity hashing now marks stale directory paths as missing instead of reading them as files and repeatedly producing `EISDIR`; the next scan restores them.

## Download and installation

- CNB is the primary download source. GitHub Release remains the backup source.
- This release provides macOS Apple Silicon and Intel packages.
- [CNB](https://cnb.cool/garrykai/orcabox-release/-/releases/tag/v1.4.7)
- [GitHub Release](https://github.com/GarryGit888/OrcaBox-Release/releases/tag/v1.4.7)

## Platform notes

- macOS ships separate Apple Silicon and Intel DMGs; matching ZIP packages are retained as the in-app automatic updater payload. The current packages are unsigned and may require approval in Privacy & Security on first launch.
- Windows packages are not part of this release. A Windows build will be published separately after it is built and accepted in a Windows environment.

| Platform | Download |
| --- | --- |
| macOS Apple Silicon | [DMG](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.7/OrcaBox-1.4.7-arm64.dmg) / [Updater ZIP](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.7/OrcaBox-1.4.7-arm64-mac.zip) |
| macOS Intel | [DMG](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.7/OrcaBox-1.4.7-x64.dmg) / [Updater ZIP](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.7/OrcaBox-1.4.7-x64-mac.zip) |
