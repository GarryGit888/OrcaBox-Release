# OrcaBox 1.5.22

Release date 2026-12-31

Organize projects, collaborate and present on the canvas. Share originals by QR code, refine cutouts in a dedicated workspace and explore improvements to search, documents, 3D previews and backups.

## New features

- On Mac or Windows, right-click assets and choose Share → Share via QR code on LAN. Scan the code on the same network to download the originals. Set a six-digit code and an expiry time. Closing the panel stops sharing. Both platforms offer system sharing. Windows also lets you copy originals or create a ZIP archive.
- Smart Cutout now has its own window. Switch between selected images, compare in split view, adjust threshold and feathering, refine edges with brushes and save a transparent PNG copy.
- Show card details in a corner pill or a subtle overlay. Adjust opacity and keep details visible or reveal them on hover.
- Manage smart folders in one panel. Repeat and group rules for names, keywords, color ranges and parent folders, then preview matches in the sidebar.
- Switch between literal field search and AI search by scene and format. Check coverage and index missing images and videos from the search menu.
- Relink moved or renamed originals in bulk from Missing. Matched files retain ratings, tags and collections.
- Save lightweight automatic backups to another drive or NAS. Restore a verified copy to an empty local folder. Back up source files separately.
- Organize canvases in project folders, search across them and transfer a canvas or selection as an editable .orcacanvas package.
- Start a LAN session from the canvas. Guests see a static preview in a browser and can add notes or move individual assets with permission. Originals stay local.
- Turn Word or Markdown outlines into mind maps. Split or reparent branches, attach assets, track tasks, present node by node and export Markdown or OPML.
- Save canvas templates, compare revisions frame by frame, restore or fork a draft, and export selected frames to PDF in presentation order.
- Add PSD layers, PDF pages and 3D snapshots to a canvas. Link preview images to project files.
- Create timecoded shot cards from video, annotate cards and images, and copy or export selections as high-resolution PNGs.
- Navigate with the outline, minimap and search. Right-click an asset to jump to the canvas or mind map node that uses it.
- Keep the reference board on top when selected apps are active. Relink broken canvas references in bulk.
- Resume EPUB and RTF reading with bookmarks and full-text search. Highlight PDFs and revisit page notes stored locally.
- Search Office previews, navigate spreadsheets and jump from a DOC or DOCX comment to the quoted text.
- Create Markdown files in the library and preview documents on the canvas. The AI writer can use selected text and library references, and asks before searching online.
- Inspect materials, lighting, dimensions and animation in 3D. Enable depth of field, click to focus and drag the aperture scale to adjust blur.
- Review MCP moves by destination, exclude files or groups and confirm before originals move. Undo from the activity history.
- Marquee-select folders in Trash to restore or permanently delete them together.

## Improvements

- Rename, move, export and share are grouped at the top of the context menu. Segmented controls are consistent and settings sync across windows.
- Drag to adjust font weight and width, pin a sample for comparison and search library fonts for image text. Exports preserve the chosen glyphs.
- Combine color and tag filters. The canvas, image text and font previews share a color picker. Sample a canvas color to find images.
- Folder groups show the next level. Click the folder icon by a heading to drill down and distinguish drives and network shares.
- Large libraries load in stages. Grid scrolling, masonry backtracking, pagination and multi-selection details respond faster.
- HEIC and HEIF thumbnails appear before full previews with correct orientation. Scroll the image toolbar horizontally and keep more of the image visible during OCR.
- Move an asset to Trash during preview and continue browsing. Undo restores the file and reopens it.
- Batch AI analysis transcribes audio files, reuses sampled video frames and preserves manual tags.
- Collector 2.0.27 improves fast drops. Post files keep media order and use author and date for duplicate names. Customize topic icons and colors.
- Task cards and history stay available. Batch controls are consistent, and About & Updates has its own page for licenses and versions.
- Update the separate Jigsaw plugin to 1.0.28 to browse collections and pick across pages in selection order. Originals are untouched.
- Large PSDs open faster on Windows. Previews can fall back to the embedded composite.
- Cross-drive moves check for conflicts and verify copies to protect same-named files on exFAT.
- Send multiple assets to the last canvas and undo in one step. Match dimensions, sample colors or pick assets from a connector.
- PDF text loads in batches. External edits pause saving, and local drafts can be recovered after an unexpected exit.
- Select, copy or collapse branches. Use F2 to edit and Tab or Enter to add nodes. Deletion counts hidden descendants and edits autosave.
- Name search reduces duplicate short matches and rechecks OCR text for candidates.

## Fixes

- GIFs no longer play twice. Position and pause state carry across details, preview and full screen.
- Fixed missing or unresponsive registered apps in Open With on Windows.
- Fixed NAS permission and reconnect indicators, stale source counts and WebM covers. Seeking works better on slow networks.
- Fixed virtual folders after moves and rescans. Removing a link is distinct from deleting a local file.
- Watched Eagle sources reflect deletions and restores. Fixed Billfish library detection and preflight counts.
- Smart folder keywords no longer match internal library paths. Adding filters retains existing rule groups.
- Fixed missing images and metadata in authorized Xiaohongshu imports. Each image has its own fallback and save result.
- Timed-out collaboration requests no longer write changes. Guests are notified when a session is full and can rejoin later.
- Fixed wallpaper bleed and stale covers on 3D phone models. Wallpaper controls fit narrow windows.
- Connecting Codex through MCP no longer repeatedly raises the macOS window.
- Fixed focus jumps between dialogs, portrait image resizing on first preview and black flashes on audio cards in light and pink themes.

## Get the update

- [CNB](https://cnb.cool/garrykai/orcabox-release/-/releases/tag/v1.5.22)
- [GitHub](https://github.com/GarryGit888/OrcaBox-Release/releases/tag/v1.5.22)

- Windows x64 1.5.22 · [NSIS](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.5.22/OrcaBox-1.5.22-win-x64-Setup.exe) · [Portable](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.5.22/OrcaBox-1.5.22-win-x64-Portable.exe)
- macOS 1.5.22 · [Apple Silicon](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.5.22/OrcaBox-1.5.22-arm64.dmg) · [Intel](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.5.22/OrcaBox-1.5.22-x64.dmg)

Use the DMG for manual installation on Mac. ZIP files are for in-app updates. The app is locally signed without an Apple Developer ID and is not notarized.
