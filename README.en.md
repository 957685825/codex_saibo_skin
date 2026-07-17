# NEON DRIVE · Cyber Cockpit Skin for Codex

<p align="center">
  <a href="./README.md">中文</a> · <strong>English</strong>
</p>

<p align="center">
  An unofficial cyber-racing theme for Codex Desktop.<br>
  It includes a roadster home screen, city circuit map, route light trails, animated landmarks, and themed native UI surfaces.
</p>

<p align="center">
  <img src="./macos/assets/cyber-roadster-refined.png" alt="NEON DRIVE cyber roadster" width="920">
</p>

> The skin is injected through a CDP session bound to `127.0.0.1`. It does not modify the official Codex app, `app.asar`, code signatures, accounts, or task data.

## Highlights

- Cyber roadster home screen and dark racing map
- Route light trails and landmark pulses active only while a task is running
- Restyled cards, composer, sidebar, popovers, and navigation controls
- Launch and restore scripts for macOS and Windows
- Re-apply after Codex updates and restore the stock appearance at any time
- Optional SwiftBar menu on macOS

## Run from source

Clone or download the repository. A prebuilt release archive is not required.

### macOS

1. Install the official Codex Desktop app.
2. Open [`macos`](./macos/).
3. Double-click `Install Codex Dream Skin.command`.
4. Use the “Codex 赛博朋克皮肤” desktop launcher afterward. Re-run the installer after a Codex update.
5. Optional: run `Install Menu Bar.command` for the SwiftBar menu.
6. Run `Restore Codex Dream Skin.command` to restore the stock appearance.

If macOS blocks a `.command` file the first time, Control-click it in Finder and choose **Open**.

### Windows

1. Install the Microsoft Store version of Codex and Node.js 22 or newer.
2. Close Codex and open [`windows`](./windows/).
3. Double-click `Install and Start Skin.cmd`.
4. Use `Start Skin.cmd` afterward and `Verify Skin.cmd` for diagnostics.
5. Run `Restore Original Codex.cmd` to restore the stock appearance.

## Repository layout

```text
macos/                 macOS install, launch, restore, menu, and theme assets
windows/               Windows install, launch, restore, and theme assets
docs/                  Platform differences and implementation notes
```

The main visual implementation lives in the platform `assets/dream-skin.css` and `assets/renderer-inject.js` files.

## Tests

```bash
cd macos
npm test
```

```powershell
powershell -File windows/tests/run-tests.ps1
```

## Safety

- CDP is bound to the loopback address `127.0.0.1` only.
- Avoid untrusted local software while the themed Codex session is running.
- The project does not read or rewrite API keys, provider settings, credentials, or task contents.
- Windows scripts have passed static and payload checks; a real Windows 11 visual acceptance pass is still recommended before a public release.

## License

[MIT](./LICENSE). This is not an official OpenAI product. Codex and related rights belong to their respective owners.
