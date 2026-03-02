# KRNL Convert

A fast, private, browser-based file conversion tool powered by **WebAssembly**.
All processing happens client-side — nothing is ever uploaded.

Licensed under the **GNU General Public License v3.0** — see [LICENSE](LICENSE).

## Features

- **100% Client-Side:** All conversions happen locally in your browser. Your files never leave your device.
- **Image Conversion (WASM):** Convert between PNG, JPEG, WebP, BMP, GIF, and ICO. Support for quality adjustments, resizing, and grayscale.
- **PDF to Image:** Extract pages from PDF documents and convert them into images (powered by PDF.js).
- **Video Conversion (FFmpeg):** Convert between MP4, WebM, AVI, MOV, and MKV. Options to change codecs, resolution, framerate, and bitrate.
- **Audio Conversion (FFmpeg):** Convert between MP3, WAV, OGG, FLAC, AAC, and M4A. Customize bitrate, sample rate, and channels.
- **Batch Processing:** Convert multiple files at once and download them all as a ZIP archive.
- **Modern UI:** Built with React and Microsoft's Fluent UI for a sleek, accessible, and responsive user experience.
- **Dark & Light Mode:** Seamlessly switch between themes.
- **i18n:** English, 中文, 日本語 (auto-detected from browser, persisted)

## Supported Formats

### Images

- Input: `pdf`, `png`, `jpeg`, `jpg`, `webp`, `bmp`, `gif`, `ico`
- Output: `png`, `jpeg`, `webp`, `bmp`, `gif`, `ico`

### Video

- Input: `mp4`, `webm`, `mov`, `avi`, `mkv`, `wmv`, `flv`, `3gp`, `mpeg`
- Output: `mp4`, `webm`, `avi`, `mov`, `mkv`

### Audio

- Input: `mp3`, `wav`, `ogg`, `flac`, `aac`, `m4a`, `wma`
- Output: `mp3`, `wav`, `ogg`, `flac`, `aac`, `m4a`

## Prerequisites

| Tool | Install |
| [Rust + Cargo](https://rustup.rs) | `curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs \| sh` |
| [wasm-pack](https://rustwasm.github.io/wasm-pack/) | `cargo install wasm-pack` |
| [Node.js](https://nodejs.org) ≥ 18 | via installer or nvm |
| [pnpm](https://pnpm.io) | `npm i -g pnpm` |

## Quick start

### One-click build (recommended)

**PowerShell (Windows):**

```powershell
.\scripts\build.ps1
```

**Python (cross-platform):**

```bash
python scripts/build.py
```

Both scripts check and install missing tools, build the WASM core, install JS
dependencies, then produce a production bundle in `frontend/dist/`.

Pass `--dev` to start the Vite dev server instead of doing a production build:

```powershell
.\scripts\build.ps1 --dev
python scripts/build.py --dev
```

### Manual steps

```bash
# 1. Build the Rust WASM core
cd wasm
wasm-pack build --target web --out-dir ../frontend/src/wasm/pkg

# 2. Install JS dependencies
cd ../frontend
pnpm install

# 3a. Start the dev server
pnpm dev

# 3b. Or build for production
pnpm build
# Output: frontend/dist/
```

## Project structure

```text
krnlconvert/
├── wasm/                          # Rust WASM core
│   ├── Cargo.toml
│   └── src/
│       └── lib.rs                 # convert_image · get_image_info · ConvertOptions
│
├── frontend/                      # React + TypeScript + Fluent UI v9
│   ├── src/
│   │   ├── types/index.ts         # Shared TypeScript types + FORMAT_INFO
│   │   ├── i18n/                  # Locale context + en / zh / ja strings
│   │   ├── hooks/
│   │   │   ├── useWasm.ts         # Lazy WASM loader (singleton)
│   │   │   └── useConversion.ts   # Image (WASM) + PDF (PDF.js) pipeline
│   │   ├── components/
│   │   │   ├── Header.tsx         # Logo · language picker · theme toggle
│   │   │   ├── DropZone.tsx       # Drag-and-drop file input
│   │   │   ├── FormatSelector.tsx # Output format dropdown
│   │   │   ├── AdvancedOptions.tsx# Collapsible options panel
│   │   │   ├── FileCard.tsx       # Per-file status card
│   │   │   └── FileList.tsx       # Conversion queue
│   │   ├── App.tsx                # Root component · state · ZIP download
│   │   └── main.tsx               # Entry: FluentProvider · I18nProvider · theme
│   └── vite.config.ts
│
├── scripts/
│   ├── build.ps1                  # One-click PowerShell build (no Python needed)
│   └── build.py                   # One-click Python build (cross-platform)
│
└── LICENSE                        # GNU GPL v3
```

## Tech stack

- **WASM core**: Rust 2024 · [wasm-bindgen](https://github.com/rustwasm/wasm-bindgen) · [`image`](https://github.com/image-rs/image) crate
- **Frontend**: React 19 · TypeScript · [Vite](https://vite.dev) · [Fluent UI v9](https://react.fluentui.dev)
- **PDF rendering**: [PDF.js](https://mozilla.github.io/pdf.js/) (client-side, no server)
- **ZIP download**: [JSZip](https://stuk.github.io/jszip/)

## Development notes

- `frontend/src/wasm/pkg/krnl_convert_core.js` is a **stub** tracked in git.
  Running `pnpm build:wasm` (or the build scripts) replaces it with the real wasm-pack output.
- The Vite dev server requires COOP/COEP headers (already configured in `vite.config.ts`) for SharedArrayBuffer support.
- To add a new locale, create `frontend/src/i18n/locales/<lang>.ts` matching the shape of `en.ts`, then register it in `frontend/src/i18n/index.tsx`.
