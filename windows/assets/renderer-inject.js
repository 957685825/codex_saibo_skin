((cssText, artDataUrl, mapDataUrl, themeConfig) => {
  const STATE_KEY = "__CODEX_DREAM_SKIN_STATE__";
  const DISABLED_KEY = "__CODEX_DREAM_SKIN_DISABLED__";
  const STYLE_ID = "codex-dream-skin-style";
  const CHROME_ID = "codex-dream-skin-chrome";
  const SHELL_ATTR = "data-dream-shell";
  const BUSY_CLASS = "dream-skin-busy";
  const VERSION = __DREAM_SKIN_VERSION_JSON__;
  const MAP_ROUTE = "M10 27 C17 30 20 38 17 47 C14 55 19 62 28 65 C36 68 42 63 45 57 C48 51 54 50 58 55 C62 60 60 66 66 69 C73 73 81 68 82 60 C83 53 77 48 79 42 C81 36 85 33 90 30";
  const MAP_BRANCH = "M45 57 C49 62 53 65 58 65 C61 65 64 62 65 58";
  const THEME = themeConfig && typeof themeConfig === "object" ? themeConfig : {};
  const THEME_VARIABLES = [
    "--ds-bg", "--ds-panel", "--ds-panel-2", "--ds-green", "--ds-lime",
    "--ds-cyan", "--ds-purple", "--ds-text", "--ds-muted", "--ds-line",
    "--dream-skin-name", "--dream-skin-tagline", "--dream-skin-project-prefix",
    "--dream-skin-project-label",
  ];
  window[DISABLED_KEY] = false;

  const previous = window[STATE_KEY];
  if (previous?.observer) previous.observer.disconnect();
  if (previous?.timer) clearInterval(previous.timer);
  if (previous?.scheduler?.timeout) clearTimeout(previous.scheduler.timeout);
  if (previous?.resizeHandler) window.removeEventListener("resize", previous.resizeHandler);
  if (previous?.mediaHandler && previous?.mediaQuery) {
    try { previous.mediaQuery.removeEventListener("change", previous.mediaHandler); } catch {}
  }
  if (previous?.artUrl) URL.revokeObjectURL(previous.artUrl);
  if (previous?.mapUrl) URL.revokeObjectURL(previous.mapUrl);

  const blobUrl = (dataUrl) => {
    const comma = dataUrl.indexOf(",");
    const mime = /^data:([^;,]+)/.exec(dataUrl)?.[1] || "image/png";
    const binary = atob(dataUrl.slice(comma + 1));
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
    return URL.createObjectURL(new Blob([bytes], { type: mime }));
  };
  const artUrl = blobUrl(artDataUrl);
  const mapUrl = blobUrl(mapDataUrl);

  const cssString = (value) => JSON.stringify(String(value ?? ""));

  const isVisible = (node) => {
    if (!node?.isConnected) return false;
    try {
      if (typeof node.checkVisibility === "function" && !node.checkVisibility({
        checkOpacity: true,
        checkVisibilityCSS: true,
      })) return false;
    } catch {}
    const rect = node.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < innerHeight;
  };

  const detectBusy = () => {
    const explicit = document.querySelector(
      '[aria-busy="true"], [data-status="running"], [data-state="running"], ' +
      '[data-testid*="stop" i], [data-testid*="interrupt" i]'
    );
    if (isVisible(explicit)) return true;

    const stopButton = [...document.querySelectorAll('button[aria-label], button[title]')].find((button) => {
      if (!isVisible(button)) return false;
      const label = `${button.getAttribute("aria-label") || ""} ${button.getAttribute("title") || ""}`;
      return /(?:停止|中断|取消运行|stop|interrupt|cancel run)/i.test(label);
    });
    if (stopButton) return true;

    return [...document.querySelectorAll('.loading-shimmer-pure-text')].some((node) =>
      !node.closest('aside') && isVisible(node)
    );
  };

  const parseRgb = (value) => {
    if (!value || value === "transparent") return null;
    const m = String(value).match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
    if (!m) return null;
    return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]) };
  };

  const luminance = ({ r, g, b }) => {
    const lin = [r, g, b].map((c) => {
      const x = c / 255;
      return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
  };

  /** Detect Codex app light/dark shell for CSS branching. */
  const detectShellMode = () => {
    const root = document.documentElement;
    const body = document.body;
    const cls = `${root.className || ""} ${body?.className || ""}`.toLowerCase();

    if (/\b(dark|theme-dark|appearance-dark)\b/.test(cls)) return "dark";
    if (/\b(light|theme-light|appearance-light)\b/.test(cls)) return "light";

    const dataTheme = (
      root.getAttribute("data-theme") ||
      root.getAttribute("data-appearance") ||
      root.getAttribute("data-color-mode") ||
      body?.getAttribute("data-theme") ||
      body?.getAttribute("data-appearance") ||
      ""
    ).toLowerCase();
    if (dataTheme.includes("dark")) return "dark";
    if (dataTheme.includes("light")) return "light";

    // Radios in profile menu (if present in DOM)
    const checked = document.querySelector('input[name="appearance-theme"]:checked');
    if (checked) {
      const label = (checked.getAttribute("aria-label") || checked.value || "").toLowerCase();
      if (label.includes("暗") || label.includes("dark")) return "dark";
      if (label.includes("浅") || label.includes("light")) return "light";
      if (label.includes("系统") || label.includes("system")) {
        return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      }
    }

    try {
      const cs = getComputedStyle(root).colorScheme || "";
      if (cs.includes("dark") && !cs.includes("light")) return "dark";
      if (cs.includes("light") && !cs.includes("dark")) return "light";
    } catch {}

    // Background luminance of main surfaces
    const samples = [
      body,
      document.querySelector("main.main-surface"),
      document.querySelector("aside.app-shell-left-panel"),
    ].filter(Boolean);
    let votesLight = 0;
    let votesDark = 0;
    for (const el of samples) {
      try {
        const rgb = parseRgb(getComputedStyle(el).backgroundColor);
        if (!rgb) continue;
        const L = luminance(rgb);
        if (L >= 0.55) votesLight += 1;
        else if (L <= 0.25) votesDark += 1;
      } catch {}
    }
    if (votesLight > votesDark) return "light";
    if (votesDark > votesLight) return "dark";

    try {
      if (window.matchMedia("(prefers-color-scheme: dark)").matches) return "dark";
    } catch {}
    return "light";
  };

  const applyTheme = (root, shell) => {
    const colors = THEME.colors || {};
    const accent = colors.accent || (shell === "light" ? "#e25563" : "#7cff46");
    const accentAlt = colors.accentAlt || accent;
    const secondary = colors.secondary || (shell === "light" ? "#f3a8af" : "#36d7e8");
    const highlight = colors.highlight || (shell === "light" ? "#c93d4c" : "#642a8c");

    let variables;
    if (shell === "light") {
      // Structural tokens stay light so banners stay readable; accents follow theme.
      variables = {
        "--ds-bg": "#f6f2f3",
        "--ds-panel": "#ffffff",
        "--ds-panel-2": "#fff7f8",
        "--ds-green": accent,
        "--ds-lime": accentAlt,
        "--ds-cyan": secondary,
        "--ds-purple": highlight,
        "--ds-text": "#1f1a1b",
        "--ds-muted": "#6b5f62",
        "--ds-line": colors.line || "rgba(196, 120, 128, .22)",
      };
    } else {
      variables = {
        "--ds-bg": colors.background || "#071116",
        "--ds-panel": colors.panel || "#0b1a20",
        "--ds-panel-2": colors.panelAlt || "#10272c",
        "--ds-green": accent,
        "--ds-lime": accentAlt,
        "--ds-cyan": secondary,
        "--ds-purple": highlight,
        "--ds-text": colors.text || "#e9fff1",
        "--ds-muted": colors.muted || "#9ebdb3",
        "--ds-line": colors.line || "rgba(124, 255, 70, .28)",
      };
    }

    for (const [name, value] of Object.entries(variables)) {
      if (typeof value === "string" && value) root.style.setProperty(name, value);
    }
    root.style.setProperty("--dream-skin-name", cssString(THEME.name || "Codex Dream Skin"));
    root.style.setProperty("--dream-skin-tagline", cssString(THEME.tagline || "Make something wonderful."));
    root.style.setProperty("--dream-skin-project-prefix", cssString(THEME.projectPrefix || "选择项目 · "));
    root.style.setProperty("--dream-skin-project-label", cssString(THEME.projectLabel || "◉  选择项目"));
  };

  const existingStyle = document.getElementById(STYLE_ID);
  if (existingStyle) {
    existingStyle.textContent = cssText;
    existingStyle.dataset.dreamSkinVersion = VERSION;
  }

  const ensure = () => {
    if (window[DISABLED_KEY]) return;
    const root = document.documentElement;
    if (!root) return;
    const shell = detectShellMode();
    root.classList.add("codex-dream-skin");
    root.classList.toggle(BUSY_CLASS, detectBusy());
    root.setAttribute(SHELL_ATTR, shell);
    root.style.setProperty("--dream-skin-art", `url("${artUrl}")`);
    root.style.setProperty("--dream-skin-map-art", `url("${mapUrl}")`);
    applyTheme(root, shell);

    let style = document.getElementById(STYLE_ID);
    if (!style) {
      style = document.createElement("style");
      style.id = STYLE_ID;
      (document.head || root).appendChild(style);
    }
    if (style.dataset.dreamSkinVersion !== VERSION) {
      style.textContent = cssText;
      style.dataset.dreamSkinVersion = VERSION;
    }

    const shellMain = document.querySelector("main.main-surface") || document.querySelector("main");
    const homeIndicator = document.querySelector('[data-testid="home-icon"]');
    const home = homeIndicator?.closest('[role="main"]') ||
      [...document.querySelectorAll('[role="main"]')].find((candidate) =>
        candidate.querySelector('[data-feature="game-source"]') &&
        candidate.querySelector('.group\\\\/home-suggestions')) || null;
    for (const candidate of document.querySelectorAll('[role="main"].dream-skin-home')) {
      if (candidate !== home) candidate.classList.remove("dream-skin-home");
    }
    if (home) home.classList.add("dream-skin-home");

    const guideAction = [...document.querySelectorAll('button, [role="button"]')].find((node) => {
      const aria = (node.getAttribute("aria-label") || "").trim();
      const text = (node.textContent || "").trim();
      return /^(引导|Guide)$/i.test(aria) || /^(引导|Guide)$/i.test(text);
    });
    if (guideAction) {
      let controls = guideAction.parentElement;
      while (controls && controls !== document.body) {
        const rect = controls.getBoundingClientRect();
        const buttons = controls.querySelectorAll("button");
        if (buttons.length >= 2 && rect.width <= 360 && rect.height <= 90) break;
        controls = controls.parentElement;
      }
      if (controls && controls !== document.body) {
        controls.classList.add("dream-skin-guide-controls");
        controls.querySelectorAll("button").forEach((button) => button.classList.add("dream-skin-guide-action"));
      }
    }

    if (!shellMain || !document.body) return;
    shellMain.classList.toggle("dream-skin-home-shell", Boolean(home));
    let chrome = document.getElementById(CHROME_ID);
    if (!chrome || chrome.parentElement !== document.body || !chrome.querySelector(".dream-skin-map-spark")) {
      chrome?.remove();
      chrome = document.createElement("div");
      chrome.id = CHROME_ID;
      chrome.setAttribute("aria-hidden", "true");
      chrome.innerHTML = `
        <div class="dream-skin-brand">
          <span class="dream-skin-portal-mark">◉</span>
          <span><b></b><small></small></span>
        </div>
        <div class="dream-skin-status"><i></i><span></span></div>
        <div class="dream-skin-quote"></div>
        <div class="dream-skin-map">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path class="dream-skin-map-route" pathLength="100" d="${MAP_ROUTE}" />
            <path class="dream-skin-map-trace" pathLength="100" d="${MAP_ROUTE}" />
            <path class="dream-skin-map-core" pathLength="100" d="${MAP_ROUTE}" />
            <path class="dream-skin-map-spark" pathLength="100" d="${MAP_ROUTE}" />
            <path class="dream-skin-map-branch" pathLength="100" d="${MAP_BRANCH}" />
          </svg>
          <i data-label="CP-01"></i><i data-label="CP-02"></i><i data-label="CP-03"></i>
          <i data-label="SECTOR-2"></i><i data-label="APEX"></i><i data-label="DRS"></i>
          <i data-label="FINISH"></i>
          <div class="dream-skin-map-notes">
            <b data-label="PIT"></b><b data-label="SIGNAL"></b>
            <b data-label="GARAGE"></b><b data-label="ZONE-7"></b>
            <b data-label="DEPOT"></b><b data-label="RELAY"></b>
            <b data-label="TUNNEL"></b><b data-label="GRID"></b>
          </div>
        </div>
        <div class="dream-skin-particles"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
        <div class="dream-skin-orbit">
          <i></i><i></i><i></i><i></i><i></i><i></i><i></i>
          <i></i><i></i><i></i><i></i><i></i><i></i><i></i>
        </div>`;
      document.body.appendChild(chrome);
    }
    [
      [".dream-skin-map-route", MAP_ROUTE],
      [".dream-skin-map-trace", MAP_ROUTE],
      [".dream-skin-map-core", MAP_ROUTE],
      [".dream-skin-map-spark", MAP_ROUTE],
      [".dream-skin-map-branch", MAP_BRANCH],
    ].forEach(([selector, path]) => {
      const node = chrome.querySelector(selector);
      if (node?.getAttribute("d") !== path) node?.setAttribute("d", path);
    });
    chrome.querySelector(".dream-skin-brand b").textContent = THEME.name || "Codex Dream Skin";
    chrome.querySelector(".dream-skin-brand small").textContent = THEME.brandSubtitle || "CODEX DREAM SKIN";
    chrome.querySelector(".dream-skin-status span").textContent = THEME.statusText || "DREAM SKIN ONLINE";
    chrome.querySelector(".dream-skin-quote").textContent = THEME.quote || "MAKE SOMETHING WONDERFUL";
    const shellBox = shellMain.getBoundingClientRect();
    chrome.style.left = `${Math.round(shellBox.left)}px`;
    chrome.style.top = `${Math.round(shellBox.top)}px`;
    chrome.style.width = `${Math.round(shellBox.width)}px`;
    chrome.style.height = `${Math.round(shellBox.height)}px`;
    const composer = [...shellMain.querySelectorAll(".composer-surface-chrome")].find(isVisible);
    const composerHost = composer?.parentElement;
    if (composerHost) {
      const box = composerHost.getBoundingClientRect();
      const centerX = box.left + box.width / 2 - shellBox.left;
      const bottom = Math.max(0, shellBox.bottom - box.bottom);
      chrome.style.setProperty("--ds-composer-center-x", `${Math.round(centerX)}px`);
      chrome.style.setProperty("--ds-composer-bottom", `${Math.round(bottom)}px`);
      chrome.style.setProperty("--ds-composer-width", `${Math.round(box.width)}px`);
      chrome.style.setProperty("--ds-composer-height", `${Math.round(box.height)}px`);
    }
    chrome.classList.toggle("dream-skin-home-shell", Boolean(home));
    chrome.classList.toggle(BUSY_CLASS, root.classList.contains(BUSY_CLASS));
    chrome.dataset.dreamShell = shell;
  };

  const cleanup = () => {
    window[DISABLED_KEY] = true;
    document.documentElement?.classList.remove("codex-dream-skin");
    document.documentElement?.classList.remove(BUSY_CLASS);
    document.documentElement?.removeAttribute(SHELL_ATTR);
    document.documentElement?.style.removeProperty("--dream-skin-art");
    document.documentElement?.style.removeProperty("--dream-skin-map-art");
    for (const name of THEME_VARIABLES) document.documentElement?.style.removeProperty(name);
    document.querySelectorAll(".dream-skin-home").forEach((node) => node.classList.remove("dream-skin-home"));
    document.querySelectorAll(".dream-skin-home-shell").forEach((node) => node.classList.remove("dream-skin-home-shell"));
    document.querySelectorAll(".dream-skin-guide-controls").forEach((node) => node.classList.remove("dream-skin-guide-controls"));
    document.querySelectorAll(".dream-skin-guide-action").forEach((node) => node.classList.remove("dream-skin-guide-action"));
    document.getElementById(STYLE_ID)?.remove();
    document.getElementById(CHROME_ID)?.remove();
    const state = window[STATE_KEY];
    state?.observer?.disconnect();
    if (state?.timer) clearInterval(state.timer);
    if (state?.scheduler?.timeout) clearTimeout(state.scheduler.timeout);
    if (state?.resizeHandler) window.removeEventListener("resize", state.resizeHandler);
    if (state?.mediaHandler && state?.mediaQuery) {
      try { state.mediaQuery.removeEventListener("change", state.mediaHandler); } catch {}
    }
    if (state?.artUrl) URL.revokeObjectURL(state.artUrl);
    if (state?.mapUrl) URL.revokeObjectURL(state.mapUrl);
    delete window[STATE_KEY];
    return true;
  };

  const scheduler = { timeout: null };
  const scheduleEnsure = () => {
    if (scheduler.timeout) clearTimeout(scheduler.timeout);
    scheduler.timeout = setTimeout(() => {
      scheduler.timeout = null;
      ensure();
    }, 180);
  };
  const observer = new MutationObserver(scheduleEnsure);
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    characterData: true,
    attributeFilter: [
      "class", "data-theme", "data-appearance", "data-color-mode", "style",
      "aria-label", "aria-busy", "data-state", "data-status", "data-testid",
    ],
  });
  const timer = setInterval(ensure, 4000);
  const resizeHandler = scheduleEnsure;
  window.addEventListener("resize", resizeHandler, { passive: true });

  let mediaQuery = null;
  let mediaHandler = null;
  try {
    mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    mediaHandler = () => scheduleEnsure();
    mediaQuery.addEventListener("change", mediaHandler);
  } catch {}

  window[STATE_KEY] = {
    ensure,
    cleanup,
    observer,
    timer,
    scheduler,
    resizeHandler,
    mediaQuery,
    mediaHandler,
    artUrl,
    mapUrl,
    version: VERSION,
    themeId: THEME.id || "custom",
    detectShellMode,
  };
  ensure();
  return { installed: true, version: VERSION, themeId: THEME.id || "custom", shell: detectShellMode() };
})(__DREAM_SKIN_CSS_JSON__, __DREAM_SKIN_ART_JSON__, __DREAM_SKIN_MAP_JSON__, __DREAM_SKIN_THEME_JSON__)
