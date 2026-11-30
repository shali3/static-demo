(() => {
  "use strict";

  const STORAGE_KEYS = {
    theme: "static-demo-theme",
    tokens: "static-demo-tokens",
    notes: "static-demo-notes",
  };

  const DEFAULT_TOKENS = {
    hue: 158,
    radius: 12,
    scale: 100,
  };

  const DEFAULT_NOTES = [
    { id: "seed-1", text: "Test the live CSS token sliders above", done: false },
    { id: "seed-2", text: "Press T anywhere on the page to toggle dark mode", done: false },
    { id: "seed-3", text: "Deploy static HTML/CSS/JS to GitHub Pages", done: true },
  ];

  /* ------------------------------------------------------------------------
     Theme Management
     ------------------------------------------------------------------------ */
  const root = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle");
  const themeLabel = document.getElementById("theme-label");
  const themeIcon = document.getElementById("theme-icon");
  const themeIndicator = document.getElementById("theme-indicator");

  const SUN_ICON =
    '<circle cx="12" cy="12" r="4"></circle>' +
    '<path d="M12 2v2"></path><path d="M12 20v2"></path>' +
    '<path d="m4.93 4.93 1.41 1.41"></path><path d="m17.66 17.66 1.41 1.41"></path>' +
    '<path d="M2 12h2"></path><path d="M20 12h2"></path>' +
    '<path d="m6.34 17.66-1.41 1.41"></path><path d="m19.07 4.93-1.41 1.41"></path>';

  const MOON_ICON = '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>';

  function getCurrentTheme() {
    return root.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function applyTheme(theme, persist = false) {
    const isDark = theme === "dark";
    if (isDark) {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }

    themeToggle.setAttribute("aria-pressed", String(isDark));
    themeLabel.textContent = isDark ? "Light" : "Dark";
    themeIcon.innerHTML = isDark ? SUN_ICON : MOON_ICON;
    themeIndicator.textContent = isDark ? "Dark Surface" : "Light Surface";

    if (persist) {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    }
  }

  function toggleTheme() {
    applyTheme(getCurrentTheme() === "dark" ? "light" : "dark", true);
  }

  themeToggle.addEventListener("click", toggleTheme);

  // Keyboard shortcut: press 'T' when not typing inside a form control
  document.addEventListener("keydown", (event) => {
    const tag = event.target && event.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || event.metaKey || event.ctrlKey || event.altKey) {
      return;
    }
    if (event.key.toLowerCase() === "t") {
      toggleTheme();
    }
  });

  applyTheme(getCurrentTheme(), false);

  /* ------------------------------------------------------------------------
     Live Design Token Workbench
     ------------------------------------------------------------------------ */
  const hueSlider = document.getElementById("hue-slider");
  const radiusSlider = document.getElementById("radius-slider");
  const scaleSlider = document.getElementById("scale-slider");
  const hueOutput = document.getElementById("hue-output");
  const radiusOutput = document.getElementById("radius-output");
  const scaleOutput = document.getElementById("scale-output");
  const cssCodeOutput = document.getElementById("css-code-output");
  const copyCssBtn = document.getElementById("copy-css-btn");
  const copyFeedback = document.getElementById("copy-feedback");
  const resetTokensBtn = document.getElementById("reset-tokens-btn");
  const workbenchStatus = document.getElementById("workbench-status");
  const previewPingBtn = document.getElementById("preview-ping-btn");
  const swatches = Array.from(document.querySelectorAll(".swatch"));

  function loadTokens() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEYS.tokens) || "null");
      if (parsed && typeof parsed.hue === "number") {
        return {
          hue: clamp(parsed.hue, 0, 359),
          radius: clamp(parsed.radius, 0, 24),
          scale: clamp(parsed.scale, 90, 115),
        };
      }
    } catch {
      // Ignore malformed storage data
    }
    return { ...DEFAULT_TOKENS };
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, Number(value) || min));
  }

  let tokens = loadTokens();
  const feedbackTimers = new WeakMap();

  function formatCssSnippet(t) {
    const scaleFactor = (t.scale / 100).toFixed(2);
    return [
      ":root {",
      `  --accent-h: ${t.hue};`,
      `  --accent: hsl(var(--accent-h) 45% 24%);`,
      `  --radius-base: ${t.radius}px;`,
      `  --type-scale: ${scaleFactor};`,
      "}",
    ].join("\n");
  }

  function renderTokens(save = true) {
    root.style.setProperty("--accent-h", String(tokens.hue));
    root.style.setProperty("--radius-base", `${tokens.radius}px`);
    root.style.setProperty("--type-scale", String(tokens.scale / 100));

    hueSlider.value = String(tokens.hue);
    radiusSlider.value = String(tokens.radius);
    scaleSlider.value = String(tokens.scale);

    hueOutput.textContent = `${tokens.hue}°`;
    radiusOutput.textContent = `${tokens.radius}px`;
    scaleOutput.textContent = `${tokens.scale}%`;
    cssCodeOutput.textContent = formatCssSnippet(tokens);

    swatches.forEach((swatch) => {
      const isSelected = Number(swatch.dataset.hue) === tokens.hue;
      swatch.setAttribute("aria-pressed", String(isSelected));
    });

    if (save) {
      localStorage.setItem(STORAGE_KEYS.tokens, JSON.stringify(tokens));
    }
  }

  function announce(el, message) {
    el.textContent = message;
    const prev = feedbackTimers.get(el);
    if (prev) clearTimeout(prev);
    feedbackTimers.set(
      el,
      setTimeout(() => {
        el.textContent = "";
      }, 2200)
    );
  }

  swatches.forEach((swatch) => {
    swatch.addEventListener("click", () => {
      tokens.hue = Number(swatch.dataset.hue);
      renderTokens();
    });
  });

  hueSlider.addEventListener("input", () => {
    tokens.hue = Number(hueSlider.value);
    renderTokens();
  });

  radiusSlider.addEventListener("input", () => {
    tokens.radius = Number(radiusSlider.value);
    renderTokens();
  });

  scaleSlider.addEventListener("input", () => {
    tokens.scale = Number(scaleSlider.value);
    renderTokens();
  });

  resetTokensBtn.addEventListener("click", () => {
    tokens = { ...DEFAULT_TOKENS };
    renderTokens();
    announce(workbenchStatus, "Restored defaults");
  });

  let pingCount = 0;
  previewPingBtn.addEventListener("click", () => {
    pingCount += 1;
    announce(
      workbenchStatus,
      `Interaction #${pingCount} · Hue ${tokens.hue}° · Radius ${tokens.radius}px`
    );
  });

  copyCssBtn.addEventListener("click", async () => {
    const snippet = formatCssSnippet(tokens);
    try {
      await navigator.clipboard.writeText(snippet);
      announce(copyFeedback, "Copied to clipboard");
    } catch {
      announce(copyFeedback, "Copy unavailable in this context");
    }
  });

  renderTokens(false);

  /* ------------------------------------------------------------------------
     Client-Side Scratchpad (localStorage Demo)
     ------------------------------------------------------------------------ */
  const notesForm = document.getElementById("notes-form");
  const noteInput = document.getElementById("note-input");
  const notesList = document.getElementById("notes-list");
  const notesEmpty = document.getElementById("notes-empty");
  const notesCount = document.getElementById("notes-count");
  const clearDoneBtn = document.getElementById("clear-done-btn");
  const filterBtns = Array.from(document.querySelectorAll(".filter-btn"));

  let activeFilter = "all";
  let notes = loadNotes();

  function loadNotes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.notes);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fall back to default items
    }
    return DEFAULT_NOTES.map((item) => ({ ...item }));
  }

  function saveNotes() {
    localStorage.setItem(STORAGE_KEYS.notes, JSON.stringify(notes));
  }

  function renderNotes() {
    const visible = notes.filter((note) => {
      if (activeFilter === "active") return !note.done;
      if (activeFilter === "done") return note.done;
      return true;
    });

    notesList.innerHTML = "";

    visible.forEach((note) => {
      const li = document.createElement("li");
      li.className = note.done ? "note-item is-done" : "note-item";

      const label = document.createElement("label");
      label.className = "note-label";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "note-checkbox";
      checkbox.checked = note.done;
      checkbox.addEventListener("change", () => {
        note.done = checkbox.checked;
        saveNotes();
        renderNotes();
      });

      const span = document.createElement("span");
      span.className = "note-text";
      span.textContent = note.text;

      label.append(checkbox, span);

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "note-delete";
      delBtn.textContent = "Remove";
      delBtn.setAttribute("aria-label", `Remove note: ${note.text}`);
      delBtn.addEventListener("click", () => {
        notes = notes.filter((item) => item.id !== note.id);
        saveNotes();
        renderNotes();
      });

      li.append(label, delBtn);
      notesList.appendChild(li);
    });

    notesEmpty.hidden = visible.length > 0;

    const remaining = notes.filter((n) => !n.done).length;
    notesCount.textContent = `${remaining} remaining`;

    const hasDone = notes.some((n) => n.done);
    clearDoneBtn.disabled = !hasDone;
    clearDoneBtn.style.opacity = hasDone ? "1" : "0.45";
  }

  notesForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = noteInput.value.trim();
    if (!text) return;

    notes.unshift({
      id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text,
      done: false,
    });

    noteInput.value = "";
    saveNotes();
    renderNotes();
    noteInput.focus();
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.filter;
      filterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      renderNotes();
    });
  });

  clearDoneBtn.addEventListener("click", () => {
    notes = notes.filter((n) => !n.done);
    saveNotes();
    renderNotes();
  });

  renderNotes();
})();
