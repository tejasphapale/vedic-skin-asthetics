# Windows Build & Deployment

## Website (unchanged)

- Root `npm run build` → `dist/` → Vercel (`vercel.json` SPA rewrite untouched).
- The `software/` folder does not affect the Vercel build: it has its own
  `package.json`, is not an npm workspace member, and root `tsconfig.json`
  only includes `src/`.

## Desktop app

```bash
cd software
npm install
npm run build      # renderer → dist/, electron → dist-electron/
npm run dist       # electron-builder → release/ .exe installer (NSIS)
```

`electron-builder` config lives in `software/package.json` → `build`:
appId `in.vedicskin.clinic`, NSIS per-user installer, desktop + start-menu
shortcuts, `database/` shipped via `extraResources` (migrations load from
`process.resourcesPath` when packaged).

## Known environment caveats (this dev machine)

- `npm install` blocks postinstall scripts (allowScripts policy). Electron
  45's installer (`@electron-internal/extract-zip` native binding) failed
  under Node 26 on this machine; workaround used: download
  `electron-v<ver>-win32-x64.zip` from the Electron GitHub releases into
  `node_modules/electron/dist/` and write `path.txt` containing exactly
  `electron.exe` (no trailing newline). `electron-builder` downloads its
  own copy independently and is unaffected.
- **`ELECTRON_RUN_AS_NODE=1` is set in some shells** — it makes every
  Electron binary (dev and packaged) run as plain Node and exit silently.
  Launch with `env -u ELECTRON_RUN_AS_NODE` or from a normal terminal.
- `sql.js` was chosen over `better-sqlite3` specifically so no C++ toolchain
  is needed on build or target machines.
- `npm run dist` **verified**: produces
  `release/Vedic Skin Aesthetics Clinic Setup 1.0.0.exe` (NSIS, per-user,
  unsigned). The packaged exe in `release/win-unpacked/` was launched and
  verified to initialise `clinic.db` from `resources/database/migrations`
  (all 6 migrations present via `extraResources`). Earlier 7-Zip/symlink
  extraction blocker is resolved under electron-builder 26 on this machine.
  Code signing is not configured (expected for internal release; add a
  cert later for public distribution — SmartScreen will warn on unsigned
  installers).

## Data location on user machines

`%APPDATA%\vedic-skin-asthetics-clinic\clinic.db` (same folder in dev and
packaged builds — `app.getName()` comes from package.json `name`);
`backups/`, `logs/` and `attachments/` live alongside it.
`deleteAppDataOnUninstall: false` keeps all of it on uninstall. Never
delete this folder during updates.
