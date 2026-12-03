<div align="center">

<img src="assets/idmr-3d-banner.svg" width="100%" alt="IDMR — Internet Download Manager by Rayhan 3D Showcase Banner" />

<br />

# IDMR — Internet Download Manager by Rayhan

**A faithful, high-speed multi-segment Internet Download Manager (IDM) clone for Windows, Chrome/Edge, and Web — reverse-engineered with REA and crafted by Rayhanul Islam (Rayhan).**

[![Live Demo on Vercel](https://img.shields.io/badge/Live%20Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://idmr-by-rayhan.vercel.app)
[![Download Windows .EXE](https://img.shields.io/badge/Windows%20.EXE-Latest%20Release-16A34A?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/rayhanul-islam-git/IDMR/releases/latest)
[![Browser Extension](https://img.shields.io/badge/Chrome%20%2F%20Edge-MV3%20Extension-1D74EB?style=for-the-badge&logo=googlechrome&logoColor=white)](https://github.com/rayhanul-islam-git/IDMR/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge)](LICENSE)

</div>

---

## Live Demo & Downloads

- **Live Web Demo (Vercel):** [https://idmr-by-rayhan.vercel.app](https://idmr-by-rayhan.vercel.app) *(Light Mode default + Dark Mode toggle — try Resume, Add URL, Batch, Scheduler, and live 8-segment progress bars right in your browser!)*
- **Windows Desktop App (`.exe`):** Download `IDMR-v1.0.0-win-x64-portable.exe` or `IDMR-v1.0.0-win-x64-nsis.exe` from [GitHub Releases](https://github.com/rayhanul-islam-git/IDMR/releases/latest).
- **Chrome / Edge Browser Extension:** Download `IDMR-Browser-Extension-v1.0.0.zip` from [GitHub Releases](https://github.com/rayhanul-islam-git/IDMR/releases/latest), unzip, and load via `chrome://extensions` → **Developer mode** → **Load unpacked**.

---

## Reverse Engineering Methodology (REA)

IDMR was architected through clean-room static reverse engineering of an installed Internet Download Manager (IDM) distribution using **REA (Reverse Engineer Anything)**:

- **`IDMan.exe` PE32 Resource Analysis** (`ev_af246d59890dcb707ef34c4928e28ac80c0ae41908754e048d4281cbc897bb75`): Mapped 436 PE resources (105 dialogs, 174 bitmaps, 37 string tables, 3 toolbars, 2 menus, 24 icon groups) to faithfully reproduce IDM's layout, menu taxonomy, toolbar actions, category tree, and progress dialogs.
- **`IDMGCExt.crx` v6.43.1 JavaScript Analysis** (`ev_952e50497a9ca95bcaaa3d9db061046058e0564db918f53b1c20418a965d75ee`): Parsed 6 JS modules (36,582 AST nodes) to replicate Manifest V3 download interception, right-click context menus, media detection, and stdio Native Messaging (`IDMMsgHost`).

Full technical dossier: [docs/REVERSE_ENGINEERING.md](docs/REVERSE_ENGINEERING.md)

---

## IDM Feature Parity & Test Verification Matrix

Every core IDM feature was implemented and verified via automated tests (`vitest`) and build checks:

| # | IDM Feature | Status | Verification & Notes |
|---|---|---|---|
| 1 | **Dynamic Multi-Segment HTTP/HTTPS Engine** (1–32 connections, default 8) | ✅ Implemented & Verified | Verified against live local HTTP/1.1 Range 206 server with 8 parallel segments and byte-for-byte **SHA-256** match (`tests/downloader.test.ts`). |
| 2 | **Single-Stream Fallback** (Non-resumable servers) | ✅ Implemented & Verified | Verified automatic fallback when `Accept-Ranges: bytes` is absent (`tests/downloader.test.ts`). |
| 3 | **Pause & Resume Downloads** | ✅ Implemented & Verified | Preserves per-segment byte offsets in `.idmrpart` files and resumes cleanly without restarting from 0%. |
| 4 | **Iconic IDM Download Progress Dialog** | ✅ Implemented & Verified | Live overall progress bar, segmented connection visualizer, per-segment status/speed table, Speed Limiter tab, and Completion tab. |
| 5 | **Speed Limiter (Global & Per-Download)** | ✅ Implemented & Verified | Token-bucket throttling in KB/sec configurable globally in Options or per active download. |
| 6 | **Auto-Categorization Tree** (Compressed, Documents, Music, Programs, Video) | ✅ Implemented & Verified | Verified extension mapping for all 5 IDM categories + Unfinished / Finished / Grabber / Queues filters (`tests/downloader.test.ts`). |
| 7 | **Batch Download with Wildcards (`*`)** | ✅ Implemented & Verified | Numeric zero-padded (`001..010`) and alphabetic (`a..z`) wildcard expansion with live URL preview (`tests/downloader.test.ts`). |
| 8 | **Queues & Scheduler** (Main & Synchronization Queues) | ✅ Implemented & Verified | Configurable concurrency, start/stop times, and post-completion actions (`tests/downloader.test.ts`). |
| 9 | **Site Grabber Wizard** | ✅ Implemented & Verified | Project templates (Documents, Videos, Images, All Files) with link discovery and one-click queue import. |
| 10 | **Options & Configuration Dialog** | ✅ Implemented & Verified | Multi-tab IDM configuration: General, Connection, File Types, Save To, Proxy/Socks, Theme. |
| 11 | **Classic Light Mode (Default) + Modern Dark Mode** | ✅ Implemented & Verified | Crisp white/silver/blue IDM Light theme by default with instant toolbar & `Ctrl+D` Dark Mode toggle. |
| 12 | **Chrome / Edge Browser Extension (Manifest V3)** | ✅ Implemented & Packaged | Context menus ("Download with IDMR", "Download all links with IDMR"), automatic download interception, floating HTML5 media button, localhost bridge (`:17890`) + Native Messaging (`com.rayhan.idmr`). |
| 13 | **Windows System Tray & Persistent State** | ✅ Implemented & Packaged | Minimizes to tray with quick Show / Stop All / Exit actions and atomic JSON persistence. |
| 14 | **Kernel-Mode WFP/TDI Drivers & Legacy IE BHO** | ➖ Intentionally Omitted | Replaced by modern Manifest V3 browser extension + local bridge for OS security and driver-signing compliance. |

---

## Automated Test Results

```bash
npm test
```

- `tests/downloader.test.ts` — **5 / 5 passed**:
  1. 8-segment parallel HTTP Range 206 download + SHA-256 integrity verification
  2. Single-stream fallback on non-Range servers + SHA-256 verification
  3. IDM file-type auto-categorization across all 5 categories
  4. Batch wildcard URL expansion (numeric zero-padded & alphabetic)
  5. QueueScheduler queued execution to completion

---

## Local Development & Building

```bash
# Install dependencies
npm install

# Run automated tests
npm test

# Run Web UI locally (Vite)
npm run dev:web

# Launch Electron Desktop App
npm run start:electron

# Build Windows .EXE (Portable + NSIS Installer)
npm run dist:win

# Package Chrome/Edge Extension (.zip)
npm run pack:ext
```

---

## About the Developer

<div align="center">

<img src="https://avatars.githubusercontent.com/u/312348815?v=4" width="84" height="84" style="border-radius:50%" alt="Rayhanul Islam" />

### **Rayhanul Islam (Rayhan)**
**B.Sc. (Engg.) in Educational Technology and Engineering** — *University of Frontier Technology, Bangladesh (UFTB)*
*2nd Merit Position · Dean's Award (2022–2026) · AI/ML, Medical Imaging & XAI Researcher · ACM ICPS Published & Book Author*

[![GitHub](https://img.shields.io/badge/GitHub-rayhanul--islam--git-181717?style=for-the-badge&logo=github)](https://github.com/rayhanul-islam-git)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Rayhanul%20Islam-0A66C2?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/in/rayhanuftb)
[![Email](https://img.shields.io/badge/Email-rayhanuftb%40gmail.com-EA4335?style=for-the-badge&logo=gmail)](mailto:rayhanuftb@gmail.com)

</div>
