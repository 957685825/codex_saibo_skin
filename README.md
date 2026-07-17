# NEON DRIVE · Codex 赛博座舱皮肤

<p align="center">
  <strong>中文</strong> · <a href="./README.en.md">English</a>
</p>

<p align="center">
  一套面向 Codex Desktop 的非官方赛博赛车主题。<br>
  跑车首页、城市赛道、路线流光、地标动效，以及输入框、侧栏、卡片和弹窗装饰。
</p>

<p align="center">
  <img src="./macos/assets/cyber-roadster-refined.png" alt="NEON DRIVE cyber roadster" width="920">
</p>

> 本项目通过仅监听 `127.0.0.1` 的 CDP 会话注入主题，不修改 Codex 官方应用、`app.asar`、代码签名、账号或任务数据。

## 主题特点

- 赛博跑车首页与暗色赛车地图
- 任务执行时才启动的路线流光和地标脉冲
- 重新设计的首页卡片、输入框、侧栏、弹窗和导航按钮
- macOS 与 Windows 双平台启动脚本
- Codex 更新后可重新应用，一键恢复官方外观
- macOS 可选 SwiftBar 菜单栏入口

## 直接使用源码

不需要先制作发布压缩包。克隆或下载整个仓库后，按系统运行对应入口即可。

### macOS

1. 安装官方 Codex Desktop。
2. 打开 [`macos`](./macos/) 文件夹。
3. 双击 `Install Codex Dream Skin.command`。
4. 以后使用桌面的“Codex 赛博朋克皮肤”启动；Codex 更新后重新执行安装即可。
5. 可选：双击 `Install Menu Bar.command` 添加菜单栏入口。
6. 恢复原版：双击 `Restore Codex Dream Skin.command`。

如果 macOS 首次阻止运行，可在 Finder 中右键该 `.command` 文件并选择“打开”。

### Windows

1. 安装 Microsoft Store 版官方 Codex 和 Node.js 22 或更新版本。
2. 先关闭 Codex，再打开 [`windows`](./windows/) 文件夹。
3. 双击 `Install and Start Skin.cmd`。
4. 以后双击 `Start Skin.cmd`；检查状态使用 `Verify Skin.cmd`。
5. 恢复原版：双击 `Restore Original Codex.cmd`。

## 源码结构

```text
macos/                 macOS 安装、启动、恢复、菜单栏和主题资源
windows/               Windows 安装、启动、恢复和主题资源
docs/                  平台差异说明
```

主题的主要视觉代码位于：

- `macos/assets/dream-skin.css`
- `macos/assets/renderer-inject.js`
- `windows/assets/dream-skin.css`
- `windows/assets/renderer-inject.js`

## 开发与验证

macOS：

```bash
cd macos
npm test
```

Windows（PowerShell）：

```powershell
powershell -File windows/tests/run-tests.ps1
```

## 更新与恢复

- Codex 客户端更新后，如果皮肤消失，重新运行对应平台的安装入口。
- 安装脚本会更新皮肤运行文件，但不会修改你的 Codex 任务和账号数据。
- 需要完全停用时，运行对应平台的 Restore 入口。

## 安全说明

- CDP 只绑定本机回环地址 `127.0.0.1`。
- 皮肤运行时不要同时运行来路不明的本地程序。
- 本项目不会读取或改写 API Key、Base URL、账号凭据和任务内容。
- Windows 脚本已完成静态和载荷校验；公开发布前仍建议在真实 Windows 11 设备上验收一次。

## 许可与声明

本项目采用 [MIT License](./LICENSE)。它不是 OpenAI 官方产品；Codex 及相关权利归其权利人。
