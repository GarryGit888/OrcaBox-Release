# OrcaBox 1.4.7 릴리스 노트

릴리스 날짜: 2026-12-11

## 주요 업데이트

- **SVG Emoji 충돌 수정:** Markdown, Office 및 기타 SVG 썸네일의 Emoji 변형 선택자가 Sharp/libvips Pango 글꼴 폴백에서 `EXC_BREAKPOINT (SIGTRAP)`을 일으켜 OrcaBox가 종료되는 문제를 수정했습니다. SVG 래스터화는 격리 작업에서 실행하며 드래그 아이콘은 안전한 PNG/WebP 중간 파일로 먼저 변환합니다.
- **원본 문서 보호:** Markdown 썸네일 생성 시 미리보기 복사본에서만 변형 선택자를 제거하며 사용자의 원본 문서는 변경하지 않습니다.
- **중복 에셋 카드 수정:** 라이브러리 새로 고침, 폴더 전환 및 플레이스홀더 전환 시 React duplicate key가 발생하지 않도록 표시 계층에서 중복을 제거합니다.
- **백그라운드 인덱스 디렉터리 오류 수정:** 콘텐츠 해시 작업은 만료된 디렉터리 경로를 파일로 읽지 않고 누락으로 표시하며, 다음 스캔에서 복원합니다.

## 다운로드 및 설치

- CNB가 기본 다운로드 채널이며 GitHub Release는 보조 다운로드 채널입니다.
- 이번 릴리스에서는 macOS Apple Silicon 및 Intel 패키지를 제공합니다.
- [CNB](https://cnb.cool/garrykai/orcabox-release/-/releases/tag/v1.4.7)
- [GitHub Release](https://github.com/GarryGit888/OrcaBox-Release/releases/tag/v1.4.7)

## 플랫폼 안내

- macOS는 Apple Silicon 및 Intel용 DMG를 각각 제공합니다. 대응 ZIP은 앱 내 자동 업데이트용 페이로드로 유지합니다. 현재 패키지는 서명되지 않았으므로 첫 실행 시 개인 정보 보호 및 보안 설정에서 허용해야 할 수 있습니다.
- 이번 릴리스에는 Windows 패키지가 포함되지 않습니다. Windows 버전은 Windows 환경에서 빌드와 검증을 마친 뒤 별도로 공개합니다.

| Platform | Download |
| --- | --- |
| macOS Apple Silicon | [DMG](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.7/OrcaBox-1.4.7-arm64.dmg) / [Updater ZIP](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.7/OrcaBox-1.4.7-arm64-mac.zip) |
| macOS Intel | [DMG](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.7/OrcaBox-1.4.7-x64.dmg) / [Updater ZIP](https://cnb.cool/garrykai/orcabox-release/-/releases/download/v1.4.7/OrcaBox-1.4.7-x64-mac.zip) |
