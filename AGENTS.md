# AGENTS.md — Lumina

Local-first personal knowledge workspace (Vault) built with Electron 43 + TypeScript + React 19 + CodeMirror 6 for Windows x64, plus a Manifest V3 web clipper extension.

## Commands
- Run / Dev: `npm run dev`
- Test: `npm test` (single test: `npx vitest run tests/<file>.test.ts`)
- Lint / Typecheck: `npm run typecheck` and `npm run lint`
- Build / Package: `npm run build` (bundles), `npm run build:dir` (unpacked Windows dist used by CI), `npm run build:win` (local NSIS installer)

## Architecture
- `src/main/index.ts` → `src/main/vaultApp.ts` — Electron main process (vault FS/indexer/watcher, `ipc.ts`, `lumina://` protocol, loopback `clipServer.ts`, local `whisperServer.ts`, in-vault `quickNote.ts` tray/shortcut, `%APPDATA%\lumina`). Keep pure helpers (`paths.ts`, `netGuard.ts`, `openFile.ts`) free of `electron` imports so Vitest runs them in Node.
- `src/preload/index.ts` — sandboxed `contextBridge` API (`window.lumina`); renderers never access Node/FS directly.
- `src/renderer/` — Vault UI (React, Zustand stores in `src/renderer/src/store/`, CodeMirror 6 in `editor/`, dashboard in `home/`).
- `src/shared/` — IPC channels (`channels.ts`) and pure types/parsers shared across main, preload, and renderer (no Electron or DOM globals).
- `extension/` — Chromium Manifest V3 Web Clipper posting to `http://127.0.0.1`.
- **Version Manifests:** `package.json`, `package-lock.json`, `gloria.toml` (always the same version).

## Personal Rules (Brain)
- **Commit Format:** Write one plain sentence stating what changed and why; do not use `feat:`/`fix:`/`chore:` conventional-commit prefixes.
- **Commit & Push Policy:** Never run `git commit`, `git tag`, or `git push` unless explicitly asked; never force-push to `main`. When the user says "commit and push", verify the build and tests pass, commit on `main`, and push to `origin main`. Pushing never releases anything.
- **Releases:** Only through `/gloria-github-release` (`brain release`); never create release tags or releases by hand.
- **Path Privacy:** Always use `C:\Users\you` in documentation, comments, and examples—never hardcode the local machine's real username.
- **Release Workflow:** `.github/workflows/release.yml` is a copy of `GloriaSetup/templates/release.yml`; edit only its `build` job (see `.brain/github-actions.md`).
- **Window Chrome:** Disable native OS titlebars; build an integrated frameless titlebar with drag region, double-click maximize, and custom min/max/close controls.
- **Desktop Shell Lock:** Lock the app shell to `100vw x 100vh` (`overflow: hidden`) with internal scroll panes and `user-select: none` on UI chrome.
- **Scrollbars:** Ban raw OS scrollbars; use thin (4–6px) themed scrollbars with transparent tracks and zero layout shift.
- **Interactive Controls:** Custom-style all form controls; define explicit `hover`, `active`, `focus-visible`, and `disabled` states with snappy 120–180ms transitions.
- **Git Branching:** Never create new branches or git worktrees. Always work directly on `main` until explicitly told otherwise.
- **Versioning:** Never bump versions during normal work. The user picks the version at release time and `/gloria-github-release` sets it in every version file at once; keep version files in sync with each other otherwise.

## Playbooks (Read Before Task)
- **Building & Packaging:** Read `.brain/building-the-project.md` before packaging, compiling release binaries, or building an installer.
- **GitHub Actions & Releases:** Read `.brain/github-actions.md` before creating/modifying `.github/workflows/*.yml`, setting up release automation, or debugging a failed release.

## Repo Guardrails & Gotchas
- **Split Tsconfigs:** `tsconfig.node.json` excludes DOM-dependent audit tests (`tests/audit/stores.test.ts`, `tests/audit/voice.test.ts`), which live in `tsconfig.web.json`. New renderer tests must mirror that split or `npm run typecheck` fails in CI.
- **Vault Path & Write Guards:** Renderers never send absolute vault paths; validate every vault/music path with `safeJoin`/`safePathUnder` (`src/main/paths.ts`) and guard writes with `forVault` to prevent stale autosaves crossing vault switches.
- **Editor HMR:** `electron.vite.config.ts` forces full reload on `src/renderer/src/editor/` changes because CodeMirror mounts once per note path and ignores React Fast Refresh.
- **Scoped ESLint:** `eslint.config.mjs` intentionally runs only `react-hooks` and `jsx-a11y` on `src/renderer/`; do not add `js`/`tseslint` recommended presets.
- **Speech Packs:** `resources/speech` is optional and omitted in CI.

## Done Criteria
- `npm run typecheck`, `npm run lint`, and `npm test` pass cleanly.
- If packaging code changed, `npm run build:dir` succeeds and outputs `release/win-unpacked/Lumina.exe`.
- `package.json`, `package-lock.json`, and `gloria.toml` agree on the same version.

<!-- brain-sync: 5c5ab84327c4 repo: 9c298babecfb -->
