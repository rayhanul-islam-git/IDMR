# REA Reverse Engineering Dossier — Internet Download Manager (IDM) → IDMR

This document records the static reverse-engineering evidence collected from an installed copy of **Internet Download Manager (IDM)** using **REA (Reverse Engineer Anything)** to guide the clean-room reconstruction of **IDMR (IDM by Rayhan)**.

## 1. Evidence Summary

| Target Artifact | REA Operation | Evidence ID | Key Observations |
|---|---|---|---|
| `IDMan.exe` (PE32 x86, 6,071,296 bytes, SHA-256 `71208b7213...`) | `inspect_pe_resources` | `ev_af246d59890dcb707ef34c4928e28ac80c0ae41908754e048d4281cbc897bb75` | 436 PE resources: 174 `RT_BITMAP`, 105 `RT_DIALOG`, 37 `RT_STRING`, 24 `RT_GROUP_ICON`, 3 `RT_TOOLBAR`, 2 `RT_MENU`, 1 `RT_VERSION`. |
| `IDMGCExt.crx` v6.43.1 (Manifest V3 Chrome Extension) | `analyze_javascript_application` | `ev_952e50497a9ca95bcaaa3d9db061046058e0564db918f53b1c20418a965d75ee` | 27 relevant files, 6 JS modules parsed (`background.js`, `content.js`, `document.js`, `captured.js`, `welcome.js`, `debug.js`), 36,582 AST nodes visited. Uses `nativeMessaging` (`com.tonec.idm`), `downloads`, `contextMenus`, `webRequest`, and `cookies`. |
| `Toolbar/3d_style_3.tbi` & `IDMMsgHost.json` | File inspection | Local config observation | Confirmed 3D Toolbar sprite architecture (`large`, `largeHot`, `small`, `hdpi`) and stdio Native Messaging host contract (`IDMMsgHost.exe`). |

## 2. Clean-Room Reconstruction Mapping

| IDM Subsystem | Observed Behavior | IDMR Reconstruction |
|---|---|---|
| Main Window & Menu Bar | `Tasks`, `File`, `Downloads`, `View`, `Help` menus + 3D icon toolbar | `src/components/MenuBar.tsx` + `src/components/Toolbar.tsx` |
| Category Tree | `All Downloads` (Compressed, Documents, Music, Programs, Video), `Unfinished`, `Finished`, `Grabber projects`, `Queues` | `src/components/Sidebar.tsx` + `DEFAULT_FILE_TYPES` |
| Multi-Segment Engine | Dynamic HTTP Range splitting (up to 32 connections), pause/resume, speed limiter | `electron/engine/downloader.ts` (real Node.js `http`/`https` Range 206 engine + SHA-256 verification) |
| Download Status Window | Overall progress bar + per-segment bar + connection table + Speed Limiter & Completion tabs | `src/components/ProgressDialog.tsx` |
| Scheduler & Queues | Main Download Queue & Synchronization Queue with concurrency + start/stop times | `electron/engine/scheduler.ts` + `src/components/SchedulerDialog.tsx` |
| Batch & Site Grabber | Wildcard `*` numeric/letter batch expansion + Site Grabber wizard | `src/components/BatchDialog.tsx` + `src/components/GrabberDialog.tsx` |
| Browser Integration | Manifest V3 extension + Native Messaging stdio host | `extension/` + `electron/native-host/idmr-msg-host.js` + localhost bridge `:17890` |
| Visual Theme | Classic IDM Light Mode + modern IDM Dark Mode | `src/styles/idm.css` (Light default, Dark toggle) |

## 3. Limitations & Scope Boundaries

- Kernel-mode Windows WFP/TDI network filter drivers (`idmwfp64.sys`, `idmtdi64.sys`) and legacy Internet Explorer BHOs (`IDMIECC64.dll`) are intentionally **not** replicated for security, driver-signing, and modern OS compatibility; browser capture is handled cleanly via Manifest V3 extension + local bridge/Native Messaging.
- In the **Vercel Live Web Demo**, browser security prevents raw arbitrary cross-origin disk writes, so the web build automatically runs `demoAdapter.ts` (interactive multi-segment simulation) while the **Windows `.exe`** runs the real `MultiSegmentDownloader` engine.
