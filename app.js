/* Lumen Europae — Atlas des Sagesses, Foi, Lumières & Ésotérisme en Europe */

const STORAGE_KEY = "lumen_europae_v1";

const state = {
  atlas: null,
  paris: null,
  symbols: null,
  discovery: null,
  philosophersData: null,
  saintsOrdersData: null,
  blavatskySpiritismData: null,
  tarotData: null,
  bibleData: null,
  bibleIndex: null,
  bibleBookCache: {},
  bibleGlossary: null,
  prayersData: null,
  zaraData: null,
  sacredAtlasData: null,
  activeView: "paris",
  theme: "dark",
  // Europe & France Sacred Map (route-free)
  europeMap: null,
  europeTiles: null,
  europeLabels: null,
  europeRouteLayers: {},
  europeMarkers: [],
  activeRouteId: null,
  atlasZone: "all",
  atlasType: "all",
  atlasSelectedId: null,
  // Paris Map & filters
  parisMap: null,
  parisTiles: null,
  parisMarkers: [],
  parisSelectedId: null,
  parisFilters: {
    query: "",
    sort: "rating_desc",
    minRating: 4.5,
    gemsOnly: false,
    category: "all",
    arr: "all",
  },
  // Épopée, Apocrypha, Bible, Rites, Saints, Families, Blavatsky/Spiritism
  epopeeMode: "abbeys",
  epopeeCountry: "all",
  mysticsTab: "wall",
  saintsEra: "all",
  saintsQuery: "",
  familiesTab: "wall",
  familiesCat: "all",
  familiesQuery: "",
  compareFamA: "franciscains",
  compareFamB: "jesuites",
  ordersTab: "blavatsky",
  apoTab: "reader",
  bibleSection: "all",
  bibleQuery: "",
  // Complete Bible Studio (NFC & Jérusalem)
  bibleTestament: "all",
  bibleNavQuery: "",
  bibleExpandedBookId: "genese",
  bibleCurrentBookId: "genese",
  bibleCurrentChapterNum: 1,
  bibleTranslation: "nfc", // "nfc" | "jer" | "both"
  bibleShowIntro: false,
  bibleGlossaryQuery: "",
  bibleHideBrowser: false,
  bibleFocus: false,
  bibleSize: 18,
  bibleInitialized: false,
  // Prayers
  prayersQuery: "",
  prayerLang: "fr", // "fr" | "la" | "it" | "all"
  prayerCardLangOverrides: {},
  prayerSize: 17.5,
  // Zarathoustra Studio (Tales of Wisdom style)
  zaraQuery: "",
  zaraExpandedPartId: "ouverture",
  zaraCurrentChapterId: "prologue",
  zaraHideBrowser: false,
  zaraFocus: false,
  zaraSize: 18.5,
  zaraInitialized: false,
  hideSidebar: false,
  // Red Reading Anchors
  anchors: {
    bible: null,
    zarathoustra: null,
  },
  ritesCategory: "all",
  flippedRites: {},
  // Philosophy / Tiles / Debate / Timeline / Lineages
  philoTab: "tiles",
  philoEra: "all",
  philoQuery: "",
  debateA: "diogene",
  debateB: "marc-aurele",
  debateTheme: "bonheur",
  debateCustom: "",
  timelineTrad: "all",
  lineageTrad: "all",
  selectedFigureId: null,
  // Symbols / Tarot / Numerology
  symTab: "tarot",
  tarotDrawMode: 3,
  tarotDeck: [],
  tarotPicked: [],
  tarotShuffleCount: 0,
  tarotShuffling: false,
  // Quiz
  quizMode: "inquisition",
  quizIndex: 0,
  quizScore: 0,
  quizAnswered: null,
  quizRun: [],
  curiositiesMenuOpen: false,
  // Favorites
  favs: {
    paris: [],
    sites: [],
    figures: [],
    philosophers: [],
    saints: [],
    bibleChapters: [],
    prayers: [],
    zaraChapters: [],
  },
};

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function esc(s) {
  if (s === null || s === undefined) return "";
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fmtNum(n) {
  return (n || 0).toLocaleString("fr-FR");
}

function getTrad(id) {
  return state.atlas?.traditions.find((t) => t.id === id) || { name: id, short: id, color: "#d99b43", icon: "✦" };
}

function getFigure(id) {
  return state.atlas?.figures.find((f) => f.id === id);
}

function getPhilosopher(id) {
  return state.philosophersData?.philosophers.find((p) => p.id === id);
}

function getEraObj(eraId) {
  return state.philosophersData?.eras.find((e) => e.id === eraId) || { id: eraId, label: eraId, color: "#d99b43", range: "" };
}

function getSaint(id) {
  return state.saintsOrdersData?.saints.find((s) => s.id === id);
}

function getSaintEraObj(eraId) {
  return state.saintsOrdersData?.saint_eras.find((e) => e.id === eraId) || { id: eraId, label: eraId, color: "#d99b43", range: "" };
}

function getFamily(id) {
  return state.saintsOrdersData?.orders_branches.find((o) => o.id === id);
}

function getFamilyCatObj(catId) {
  return state.saintsOrdersData?.order_categories.find((c) => c.id === catId) || { id: catId, label: catId, color: "#60a5fa" };
}

function copyTextSafe(text) {
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}

function fallbackCopy(text) {
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  } catch (_) {}
}

function triggerGeminiAsk(prompt, statusEl, openTab = true) {
  copyTextSafe(prompt);
  if (statusEl) {
    statusEl.textContent = openTab
      ? "✓ Question copiée — collez-la dans Gemini avec ⌘V (Ctrl+V) !"
      : "✓ Prompt copié dans le presse-papiers ! Collez-le dans Gemini ou votre chat.";
  }
  if (openTab) {
    window.open("https://gemini.google.com/app", "_blank", "noopener");
  }
}

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} : ${url}`);
  return res.json();
}

function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.favs) {
        state.favs = {
          paris: [],
          sites: [],
          figures: [],
          philosophers: [],
          saints: [],
          bibleChapters: [],
          prayers: [],
          zaraChapters: [],
          ...parsed.favs,
        };
      }
      if (parsed.theme) state.theme = parsed.theme;
      if (parsed.anchors) state.anchors = { bible: null, zarathoustra: null, ...parsed.anchors };
      if (parsed.bibleTranslation) state.bibleTranslation = parsed.bibleTranslation;
      if (parsed.bibleSize) state.bibleSize = Number(parsed.bibleSize) || 18;
      if (parsed.zaraSize) state.zaraSize = Number(parsed.zaraSize) || 18.5;
      if (parsed.prayerSize) state.prayerSize = Number(parsed.prayerSize) || 17.5;
      if (parsed.prayerLang) state.prayerLang = parsed.prayerLang;
      if (typeof parsed.curiositiesMenuOpen === "boolean") state.curiositiesMenuOpen = parsed.curiositiesMenuOpen;
    }
  } catch (e) {
    console.warn("localStorage error", e);
  }
  applyReaderFontVars();
}

function applyReaderFontVars() {
  document.documentElement.style.setProperty("--bible-size", `${state.bibleSize}px`);
  document.documentElement.style.setProperty("--zara-size", `${state.zaraSize}px`);
  document.documentElement.style.setProperty("--prayer-size", `${state.prayerSize}px`);
}

function saveStore() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      favs: state.favs,
      theme: state.theme,
      anchors: state.anchors,
      bibleTranslation: state.bibleTranslation,
      bibleSize: state.bibleSize,
      zaraSize: state.zaraSize,
      prayerSize: state.prayerSize,
      prayerLang: state.prayerLang,
      curiositiesMenuOpen: state.curiositiesMenuOpen,
    }));
  } catch (e) {
    console.warn("localStorage save error", e);
  }
  updateFavBadge();
  renderSidebarAnchors();
}

function toggleFav(kind, id) {
  const arr = state.favs[kind] || [];
  const idx = arr.indexOf(id);
  if (idx >= 0) arr.splice(idx, 1);
  else arr.unshift(id);
  state.favs[kind] = arr;
  saveStore();
  if (state.activeView === "favorites") renderFavoritesView();
  return idx < 0;
}

function isFav(kind, id) {
  return (state.favs[kind] || []).includes(id);
}

function updateFavBadge() {
  const total =
    (state.favs.paris?.length || 0) +
    (state.favs.sites?.length || 0) +
    (state.favs.figures?.length || 0) +
    (state.favs.philosophers?.length || 0) +
    (state.favs.saints?.length || 0) +
    (state.favs.bibleChapters?.length || 0) +
    (state.favs.prayers?.length || 0) +
    (state.favs.zaraChapters?.length || 0);
  const el = $("#badge-favorites");
  if (el) el.textContent = total;
}

function renderSidebarAnchors() {
  const sec = $("#sidebar-anchors-section");
  const wrap = $("#sidebar-anchors");
  if (!sec || !wrap) return;
  const items = [];
  if (state.anchors?.bible) items.push({ kind: "bible", ...state.anchors.bible });
  if (state.anchors?.zarathoustra) items.push({ kind: "zarathoustra", ...state.anchors.zarathoustra });
  if (!items.length) {
    sec.classList.add("hidden");
    wrap.innerHTML = "";
    return;
  }
  sec.classList.remove("hidden");
  wrap.innerHTML = items
    .map((a) => {
      const title = a.kind === "bible" ? `📖 ${a.bookName}` : "🦅 Zarathoustra";
      const sub = a.kind === "bible"
        ? `Ch. ${a.chapterNum}${a.verse ? ` · v. ${a.verse}` : ""}`
        : `${a.chapterLabel} · ${a.pct || 0}%`;
      return `
        <div class="anchor-pill" data-jump-sidebar-anchor="${a.kind}" title="Reprendre la lecture">
          <span class="anchor-pill-dot"></span>
          <div class="anchor-pill-info">
            <div class="anchor-pill-book">${esc(title)}</div>
            <div class="anchor-pill-sub">${esc(sub)}</div>
          </div>
          <button class="anchor-pill-remove" data-del-sidebar-anchor="${a.kind}" title="Retirer le marque-page">✕</button>
        </div>
      `;
    })
    .join("");
  wrap.querySelectorAll("[data-jump-sidebar-anchor]").forEach((el) => {
    el.addEventListener("click", () => {
      if (el.dataset.jumpSidebarAnchor === "bible") jumpToBibleAnchor();
      else jumpToZaraAnchor();
    });
  });
  wrap.querySelectorAll("[data-del-sidebar-anchor]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      state.anchors[btn.dataset.delSidebarAnchor] = null;
      saveStore();
      if (btn.dataset.delSidebarAnchor === "bible") {
        renderBibleBooksList();
        renderBibleChapter();
      } else {
        renderZaraChapterList();
        renderZaraChapter();
      }
      if (state.activeView === "favorites") renderFavoritesView();
    });
  });
}

/* ================= THEME & TILES (NO API KEY) ================= */
function createOsmTileLayer(isDark, tileClassDark, tileClassLight, minZoom = 3) {
  return L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
    minZoom,
    className: isDark ? tileClassDark : tileClassLight,
  });
}

function updateEuropeTiles() {
  if (!state.europeMap) return;
  if (state.europeTiles) state.europeMap.removeLayer(state.europeTiles);
  if (state.europeLabels) {
    state.europeMap.removeLayer(state.europeLabels);
    state.europeLabels = null;
  }

  const isDark = state.theme === "dark";
  state.europeTiles = createOsmTileLayer(
    isDark,
    "atlas-tiles-dark",
    "atlas-tiles-parchment",
    3
  ).addTo(state.europeMap);
}

function updateParisTiles() {
  if (!state.parisMap) return;
  if (state.parisTiles) state.parisMap.removeLayer(state.parisTiles);

  const isDark = state.theme === "dark";
  state.parisTiles = createOsmTileLayer(
    isDark,
    "paris-tiles-dark",
    "paris-tiles-parchment",
    11
  ).addTo(state.parisMap);
}

const VIEW_TITLES = {
  paris: "Paris Sacré",
  atlas: "Atlas & Abbayes",
  philosophy: "Philosophes",
  zarathoustra: "Zarathoustra",
  apocrypha: "La Bible & Apocryphes",
  prayers: "Prières",
  mystics: "Saints & Mystiques",
  families: "Branches & Ordres",
  orders: "Blavatsky & Brésil",
  symbols: "Tarot (1701) & Nombres",
  epopee: "Abbayes & Histoire",
  rites: "Rites & Symboles",
  quiz: "Quiz & Défis",
  favorites: "Favoris",
};

function isCompactViewport() {
  return window.matchMedia("(max-width: 1180px), (max-width: 1420px) and (any-pointer: coarse)").matches;
}

function isTabletDrawerViewport() {
  return window.matchMedia("(min-width: 700px) and (max-width: 1180px), (min-width: 700px) and (max-width: 1420px) and (any-pointer: coarse)").matches;
}

function closeStudioBrowserDrawers() {
  $("#bible-studio-browser")?.classList.remove("drawer-open");
  $("#zara-studio-browser")?.classList.remove("drawer-open");
  $("#studio-drawer-backdrop")?.classList.add("hidden");
  $("#btn-bible-toggle-browser")?.classList.remove("active");
  $("#btn-zara-toggle-browser")?.classList.remove("active");
}

function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute("data-theme", theme);
  const metaTheme = $("#meta-theme-color");
  if (metaTheme) metaTheme.setAttribute("content", theme === "dark" ? "#0e0f12" : "#f6f1e7");
  const btn = $("#theme-toggle");
  if (btn) btn.textContent = theme === "dark" ? "☀ Mode Parchemin" : "☾ Mode Nuit d'Encre";
  updateEuropeTiles();
  updateParisTiles();
  saveStore();
}

/* ================= NAVIGATION ================= */
const CURIOSITIES_VIEWS = new Set(["mystics", "families", "orders", "epopee", "rites", "quiz"]);

function setCuriositiesMenuOpen(open, persist = false) {
  state.curiositiesMenuOpen = !!open;
  const toggle = $("#nav-curiosities-toggle");
  const items = $("#nav-curiosities-items");
  if (toggle) toggle.setAttribute("aria-expanded", String(state.curiositiesMenuOpen));
  if (items) items.classList.toggle("collapsed", !state.curiositiesMenuOpen);
  if (persist) saveStore();
}

function switchView(viewId) {
  state.activeView = viewId;
  $$(".view").forEach((v) => {
    const isTarget = v.id === `view-${viewId}`;
    v.classList.toggle("active", isTarget);
    if (isTarget) v.scrollTop = 0;
  });
  $$(".nav-item[data-view], .nav-group-item[data-view]").forEach((b) =>
    b.classList.toggle("active", b.dataset.view === viewId)
  );
  const inCuriosities = CURIOSITIES_VIEWS.has(viewId);
  $("#nav-curiosities-toggle")?.classList.toggle("has-active", inCuriosities);
  if (inCuriosities && !state.curiositiesMenuOpen) {
    setCuriositiesMenuOpen(true, false);
  }
  if (viewId !== "apocrypha") {
    $$(".nav-subitem[data-bible-shortcut]").forEach((b) => b.classList.remove("active"));
  }
  const viewPill = $("#mobile-view-pill");
  if (viewPill && VIEW_TITLES[viewId]) viewPill.textContent = VIEW_TITLES[viewId];

  closeMobileSidebar();
  closeStudioBrowserDrawers();
  $("#paris-controls-panel")?.classList.remove("sheet-open");
  $("#atlas-drawer")?.classList.remove("sheet-open");
  $("#atlas-floating-filters")?.classList.add("hidden");
  $("#mobile-atlas-filters-pill")?.classList.remove("active");
  $("#mobile-atlas-filters-pill")?.setAttribute("aria-expanded", "false");

  if (viewId === "atlas") {
    initEuropeMapIfNeeded();
    setTimeout(() => state.europeMap?.invalidateSize(), 80);
  }
  if (viewId === "paris") {
    initParisMapIfNeeded();
    setTimeout(() => state.parisMap?.invalidateSize(), 80);
  }
  if (viewId === "apocrypha" && state.apoTab === "reader" && !state.bibleInitialized) {
    state.bibleInitialized = true;
    openBibleChapter(state.bibleCurrentBookId, state.bibleCurrentChapterNum, false);
  }
  if (viewId === "zarathoustra") {
    ensureZaraLoadedAndRender();
  }
  if (viewId === "favorites") {
    renderFavoritesView();
  }
  if (viewId === "quiz" && state.quizIndex === 0 && state.quizAnswered === null) {
    startQuizMode(state.quizMode || "inquisition", true);
  }
  // Exit sidebar-hidden focus mode when leaving reader views
  if (viewId !== "apocrypha" && viewId !== "zarathoustra" && state.hideSidebar) {
    state.hideSidebar = false;
    state.bibleFocus = false;
    state.zaraFocus = false;
    document.body.classList.remove("hide-sidebar");
    $("#view-apocrypha")?.classList.remove("header-collapsed");
  }
}

function closeMobileSidebar() {
  $("#sidebar")?.classList.remove("open");
  $("#mobile-sidebar-backdrop")?.classList.add("hidden");
}

function setupNavigation() {
  setCuriositiesMenuOpen(state.curiositiesMenuOpen, false);
  $("#nav-curiosities-toggle")?.addEventListener("click", () => {
    setCuriositiesMenuOpen(!state.curiositiesMenuOpen, true);
  });
  $$(".nav-item[data-view], .nav-group-item[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.view === "apocrypha") {
        $$(".nav-subitem[data-bible-shortcut]").forEach((s) => s.classList.remove("active"));
      }
      switchView(btn.dataset.view);
    });
  });
  $$(".nav-subitem[data-bible-shortcut]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.bibleShortcut; // "psaumes" | "cantique"
      switchView("apocrypha");
      switchBibleSubtab(target);
    });
  });
  $("#theme-toggle").addEventListener("click", () => applyTheme(state.theme === "dark" ? "light" : "dark"));
  $("#mobile-theme-btn")?.addEventListener("click", () => applyTheme(state.theme === "dark" ? "light" : "dark"));
  $("#mobile-menu-btn")?.addEventListener("click", () => {
    closeStudioBrowserDrawers();
    $("#paris-controls-panel")?.classList.remove("sheet-open");
    $("#atlas-drawer")?.classList.remove("sheet-open");
    $("#sidebar").classList.toggle("open");
    $("#mobile-sidebar-backdrop").classList.toggle("hidden");
  });
  $("#mobile-sidebar-backdrop")?.addEventListener("click", closeMobileSidebar);
  $("#studio-drawer-backdrop")?.addEventListener("click", closeStudioBrowserDrawers);
}

function renderSidebarTraditions() {
  const wrap = $("#sidebar-traditions");
  wrap.innerHTML = state.atlas.traditions
    .map(
      (t) => `
      <button class="trad-pill" data-trad-jump="${t.id}" title="${esc(t.description)}">
        <span class="trad-dot" style="background:${t.color}"></span>
        <span>${esc(t.short)}</span>
      </button>
    `
    )
    .join("");
  wrap.querySelectorAll("[data-trad-jump]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tid = btn.dataset.tradJump;
      if (tid === "pelerinages") {
        switchView("atlas");
      } else if (tid === "antiquite" || tid === "lumieres") {
        state.philoEra = tid;
        switchView("philosophy");
        switchPhiloTab("tiles");
        renderPhiloEraPills();
        renderPhilosopherTiles();
      } else {
        state.timelineTrad = tid;
        switchView("philosophy");
        switchPhiloTab("timeline");
        renderTimelineFilters();
        renderTimeline();
      }
    });
  });
}

/* ================= VIEW 1: ATLAS FRANCE & EUROPE (ABBAYES, MONASTÈRES & CATHÉDRALES — SANS TRAITS) ================= */
function getAtlasTypeObj(typeId) {
  return (
    state.sacredAtlasData?.types.find((t) => t.id === typeId) || {
      id: typeId,
      label: typeId,
      short: typeId,
      icon: "⛪",
      color: "#d99b43",
    }
  );
}

function getFilteredAtlasSites() {
  const all = state.sacredAtlasData?.sites || [];
  return all.filter((s) => {
    if (state.atlasType !== "all" && s.type !== state.atlasType) return false;
    if (state.atlasZone === "France" && s.country !== "France") return false;
    if (state.atlasZone === "Bretagne" && !(s.region || "").toLowerCase().includes("bretagne")) return false;
    if (state.atlasZone === "Italie" && s.country !== "Italie") return false;
    if (state.atlasZone === "Espagne" && s.country !== "Espagne") return false;
    if (state.atlasZone === "Europe" && ["France", "Italie", "Espagne"].includes(s.country)) return false;
    return true;
  });
}

function initEuropeMapIfNeeded() {
  if (state.europeMap) return;
  initEuropeMap();
}

function initEuropeMap() {
  state.europeMap = L.map("europe-map", {
    center: [46.5, 6.5],
    zoom: 5,
    minZoom: 3,
    maxZoom: 13,
    wheelPxPerZoomLevel: 140,
    wheelDebounceTime: 85,
    zoomSnap: 0.5,
    zoomDelta: 0.5,
  });
  updateEuropeTiles();
  setTimeout(() => state.europeMap?.invalidateSize(), 120);

  state.europeMap.on("click", () => {
    $("#atlas-drawer")?.classList.remove("sheet-open");
    $("#atlas-floating-filters")?.classList.add("hidden");
    $("#mobile-atlas-filters-pill")?.classList.remove("active");
    $("#mobile-atlas-filters-pill")?.setAttribute("aria-expanded", "false");
  });

  $("#mobile-atlas-search-pill")?.addEventListener("click", () => {
    $("#atlas-floating-filters")?.classList.add("hidden");
    $("#mobile-atlas-filters-pill")?.classList.remove("active");
    $("#mobile-atlas-filters-pill")?.setAttribute("aria-expanded", "false");
    state.atlasSelectedId = null;
    renderEuropeDrawerDefault();
    $("#atlas-drawer")?.classList.add("sheet-open");
  });
  $("#close-atlas-sheet-btn")?.addEventListener("click", () => {
    $("#atlas-drawer")?.classList.remove("sheet-open");
  });
  $("#mobile-atlas-france-pill")?.addEventListener("click", () => {
    const nextZone = state.atlasZone === "France" ? "all" : "France";
    state.atlasZone = nextZone;
    state.atlasSelectedId = null;
    const zObj = state.sacredAtlasData.zones.find((z) => z.id === nextZone);
    if (zObj) state.europeMap.flyTo(zObj.center, zObj.zoom, { duration: 0.65 });
    $("#mobile-atlas-france-pill")?.classList.toggle("active", nextZone === "France");
    renderAtlasFilters();
    renderAtlasMarkers();
    renderEuropeDrawerDefault();
  });
  $("#mobile-atlas-filters-pill")?.addEventListener("click", () => {
    const box = $("#atlas-floating-filters");
    const btn = $("#mobile-atlas-filters-pill");
    if (!box || !btn) return;
    const willOpen = box.classList.contains("hidden");
    box.classList.toggle("hidden", !willOpen);
    btn.classList.toggle("active", willOpen);
    btn.setAttribute("aria-expanded", String(willOpen));
    if (willOpen) $("#atlas-drawer")?.classList.remove("sheet-open");
  });

  // Desktop collapsible toolbar & drawer toggles
  $("#atlas-toolbar-collapse-btn")?.addEventListener("click", () => {
    const tb = $("#atlas-map-toolbar");
    const btn = $("#atlas-toolbar-collapse-btn");
    if (!tb || !btn) return;
    const collapsed = tb.classList.toggle("toolbar-collapsed");
    btn.textContent = collapsed ? "▸ Filtres" : "▾ Filtres";
    btn.classList.toggle("active", collapsed);
    setTimeout(() => state.europeMap?.invalidateSize(), 60);
  });
  const setAtlasDrawerCollapsed = (collapsed) => {
    $(".atlas-layout")?.classList.toggle("drawer-collapsed", collapsed);
    $("#desktop-atlas-open-drawer")?.classList.toggle("hidden", !collapsed);
    const btn = $("#atlas-drawer-toggle-btn");
    if (btn) btn.textContent = collapsed ? "◂ Afficher liste" : "▸ Masquer liste";
    setTimeout(() => state.europeMap?.invalidateSize(), 60);
  };
  $("#atlas-drawer-toggle-btn")?.addEventListener("click", () => {
    const collapsed = !$(".atlas-layout")?.classList.contains("drawer-collapsed");
    setAtlasDrawerCollapsed(collapsed);
  });
  $("#desktop-atlas-open-drawer")?.addEventListener("click", () => setAtlasDrawerCollapsed(false));

  renderAtlasFilters();
  renderAtlasMarkers();
  renderEuropeDrawerDefault();
}

function renderAtlasFilters() {
  const zoneEl = $("#atlas-zone-pills");
  const typeEl = $("#atlas-type-pills");
  if (!zoneEl || !typeEl || !state.sacredAtlasData) return;

  const zoneHtml = state.sacredAtlasData.zones
    .map(
      (z) =>
        `<button class="pill ${state.atlasZone === z.id ? "active" : ""}" data-azone="${z.id}">${esc(z.label)}</button>`
    )
    .join("");

  const totalTypeCount = getFilteredAtlasSites().length;
  const typeHtml =
    `<button class="pill ${state.atlasType === "all" ? "active" : ""}" data-atype="all">✦ Tous les lieux <span class="pill-count">${totalTypeCount}</span></button>` +
    state.sacredAtlasData.types
      .map(
        (t) =>
          `<button class="pill ${state.atlasType === t.id ? "active" : ""}" data-atype="${t.id}"><span style="color:${t.color}">●</span> ${t.icon} ${esc(t.short)}</button>`
      )
      .join("");

  zoneEl.innerHTML = zoneHtml;
  typeEl.innerHTML = typeHtml;

  // Sync compact floating filter pill bar & label for iPad / iPhone
  const zObjCur = state.sacredAtlasData.zones.find((z) => z.id === state.atlasZone);
  const atlasLabel = $("#mobile-atlas-search-label");
  if (atlasLabel) {
    const zShort = state.atlasZone === "all" ? "Abbayes & Lieux" : (zObjCur?.label || state.atlasZone).replace(/^[^\p{L}]+/u, "").replace(/\s*\(\d+\)$/, "");
    atlasLabel.textContent = `${zShort} (${totalTypeCount})`;
  }
  $("#mobile-atlas-france-pill")?.classList.toggle("active", state.atlasZone === "France");

  const floatBox = $("#atlas-floating-filters");
  if (floatBox) {
    floatBox.innerHTML = `<div class="route-toggles">${zoneHtml}</div><div class="route-toggles">${typeHtml}</div>`;
  }

  const bindFilterClicks = (root) => {
    if (!root) return;
    root.querySelectorAll("[data-azone]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.atlasZone = btn.dataset.azone;
        state.atlasSelectedId = null;
        const zObj = state.sacredAtlasData.zones.find((z) => z.id === state.atlasZone);
        if (zObj && state.europeMap) {
          state.europeMap.flyTo(zObj.center, zObj.zoom, { duration: 0.65 });
        }
        renderAtlasFilters();
        renderAtlasMarkers();
        renderEuropeDrawerDefault();
      });
    });
    root.querySelectorAll("[data-atype]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.atlasType = btn.dataset.atype;
        state.atlasSelectedId = null;
        renderAtlasFilters();
        renderAtlasMarkers();
        renderEuropeDrawerDefault();
      });
    });
  };

  bindFilterClicks(zoneEl);
  bindFilterClicks(typeEl);
  bindFilterClicks(floatBox);
}

function renderAtlasMarkers() {
  if (!state.europeMap || !state.sacredAtlasData) return;
  state.europeMarkers.forEach((entry) => state.europeMap.removeLayer(entry.marker));
  state.europeMarkers = [];

  const sites = getFilteredAtlasSites();
  sites.forEach((site) => {
    const tObj = getAtlasTypeObj(site.type);
    const isSel = state.atlasSelectedId === site.id;
    const marker = L.circleMarker([site.lat, site.lng], {
      radius: isSel ? 10 : site.type === "abbey" ? 7.5 : 7,
      fillColor: tObj.color,
      color: "#ffffff",
      weight: isSel ? 2.6 : 1.5,
      fillOpacity: 0.94,
    }).addTo(state.europeMap);
    marker.bindTooltip(
      `<strong>${tObj.icon} ${esc(site.name)}</strong><br><span style="opacity:.82">${esc(site.region || site.country)} · ${esc(site.era)}</span>`
    );
    marker.on("click", (ev) => {
      L.DomEvent.stopPropagation(ev);
      state.atlasSelectedId = site.id;
      renderAtlasMarkers();
      renderEuropeSiteDrawer(site);
      $("#atlas-drawer")?.classList.add("sheet-open");
    });
    state.europeMarkers.push({ site, marker });
  });
}

function openAtlasSiteModal(site) {
  if (!site) return;
  const tObj = getAtlasTypeObj(site.type);
  openDeepDive(
    site.name,
    `${tObj.icon} ${tObj.label.toUpperCase()} · ${site.country.toUpperCase()} (${site.era})`,
    {
      story_paragraphs: site.story_paragraphs || [site.tagline],
      juicy_facts: site.juicy_facts || [],
      mystic_vs_intellect: site.key_date,
    },
    tObj.color,
    {
      metaTags: [`📍 ${site.region || site.country}`, `🗓 ${site.era}`, `${tObj.icon} ${tObj.short}`],
      takeawayLabel: "📅 Date & Repère historique :",
      sampleQuestions: site.sample_questions,
    }
  );
}

function jumpToAtlasSite(siteId) {
  const site = state.sacredAtlasData?.sites.find((s) => s.id === siteId);
  if (!site) return;
  state.atlasZone = "all";
  state.atlasType = "all";
  state.atlasSelectedId = site.id;
  switchView("atlas");
  setTimeout(() => {
    renderAtlasFilters();
    renderAtlasMarkers();
    state.europeMap?.flyTo([site.lat, site.lng], 8, { duration: 0.7 });
    renderEuropeSiteDrawer(site);
    $("#atlas-drawer")?.classList.add("sheet-open");
  }, 90);
}

function renderEuropeDrawerDefault() {
  const drawer = $("#atlas-drawer-content");
  if (!drawer || !state.sacredAtlasData) return;
  const sites = getFilteredAtlasSites();
  const zObj = state.sacredAtlasData.zones.find((z) => z.id === state.atlasZone);
  const franceCount = (state.sacredAtlasData.sites || []).filter((s) => s.country === "France").length;
  const bretagneCount = (state.sacredAtlasData.sites || []).filter((s) => (s.region || "").toLowerCase().includes("bretagne")).length;

  drawer.innerHTML = `
    <div class="drawer-kicker">CARTE DES ABBAYES, MONASTÈRES &amp; CATHÉDRALES</div>
    <h3>${esc(zObj ? zObj.label : "France & Europe")} (${sites.length} lieux)</h3>
    <div class="mobile-atlas-filters mobile-only">
      <div class="route-toggles">
        ${state.sacredAtlasData.zones
          .map((z) => `<button class="pill ${state.atlasZone === z.id ? "active" : ""}" data-mzone="${z.id}">${esc(z.label)}</button>`)
          .join("")}
      </div>
      <div class="route-toggles">
        <button class="pill ${state.atlasType === "all" ? "active" : ""}" data-mtype="all">✦ Tous</button>
        ${state.sacredAtlasData.types
          .map((t) => `<button class="pill ${state.atlasType === t.id ? "active" : ""}" data-mtype="${t.id}"><span style="color:${t.color}">●</span> ${esc(t.short)}</button>`)
          .join("")}
      </div>
    </div>
    <p>Cliquez sur un <strong>point de la carte</strong> ou choisissez un monastère, une abbaye ou une cathédrale ci-dessous pour découvrir son histoire.</p>
    <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:14px;">
      <button class="btn-accent" id="btn-jump-paris">⛪ Paris Sacré (89 lieux)</button>
      ${state.atlasZone !== "France" ? `<button class="btn-ghost" id="btn-quick-france">🇫🇷 France (${franceCount})</button>` : ""}
      ${state.atlasZone !== "Bretagne" ? `<button class="btn-ghost" id="btn-quick-bretagne">⚓ Bretagne (${bretagneCount})</button>` : ""}
    </div>
    <div class="routes-cards">
      ${sites
        .map((s) => {
          const tObj = getAtlasTypeObj(s.type);
          return `
          <div class="route-card" style="border-left-color:${tObj.color}" data-pick-site="${s.id}">
            <div class="route-card-title">${tObj.icon} ${esc(s.name)}</div>
            <div class="route-card-era">${esc(s.country)} · ${esc(s.region || "")} · ${esc(s.era)}</div>
            <div class="route-card-desc">${esc(s.tagline)}</div>
          </div>
        `;
        })
        .join("")}
    </div>
  `;
  drawer.querySelectorAll("[data-mzone]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.atlasZone = btn.dataset.mzone;
      const zObj2 = state.sacredAtlasData.zones.find((z) => z.id === state.atlasZone);
      if (zObj2) state.europeMap?.flyTo(zObj2.center, zObj2.zoom, { duration: 0.6 });
      $("#mobile-atlas-france-pill")?.classList.toggle("active", state.atlasZone === "France");
      renderAtlasFilters();
      renderAtlasMarkers();
      renderEuropeDrawerDefault();
    });
  });
  drawer.querySelectorAll("[data-mtype]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.atlasType = btn.dataset.mtype;
      renderAtlasFilters();
      renderAtlasMarkers();
      renderEuropeDrawerDefault();
    });
  });
  $("#btn-jump-paris")?.addEventListener("click", () => switchView("paris"));
  $("#btn-quick-france")?.addEventListener("click", () => {
    state.atlasZone = "France";
    renderAtlasFilters();
    renderAtlasMarkers();
    state.europeMap?.flyTo([46.6, 2.5], 6, { duration: 0.65 });
    renderEuropeDrawerDefault();
  });
  $("#btn-quick-bretagne")?.addEventListener("click", () => {
    state.atlasZone = "Bretagne";
    renderAtlasFilters();
    renderAtlasMarkers();
    state.europeMap?.flyTo([48.18, -3.15], 8, { duration: 0.65 });
    renderEuropeDrawerDefault();
  });
  drawer.querySelectorAll("[data-pick-site]").forEach((el) => {
    el.addEventListener("click", () => {
      const site = state.sacredAtlasData.sites.find((x) => x.id === el.dataset.pickSite);
      if (!site) return;
      state.atlasSelectedId = site.id;
      renderAtlasMarkers();
      state.europeMap?.flyTo([site.lat, site.lng], 8, { duration: 0.65 });
      renderEuropeSiteDrawer(site);
    });
  });
}

function renderEuropeSiteDrawer(site) {
  const tObj = getAtlasTypeObj(site.type);
  const saved = isFav("sites", site.id);
  const drawer = $("#atlas-drawer-content");
  drawer.innerHTML = `
    <div class="drawer-kicker" style="color:${tObj.color}">${tObj.icon} ${esc(tObj.short)} · ${esc(site.country)}</div>
    <h3>${esc(site.name)}</h3>
    <div class="tag-list">
      <span class="tag">${esc(site.era)}</span>
      <span class="tag">📍 ${esc(site.region || site.country)}</span>
    </div>
    ${site.key_date ? `<div class="epopee-shift" style="margin-bottom:12px;"><span>📅 Repère :</span> ${esc(site.key_date)}</div>` : ""}
    <div class="atlas-story-paras">
      ${(site.story_paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join("")}
    </div>
    ${
      site.juicy_facts?.length
        ? `<div class="section-label" style="padding:4px 0 6px;">🍷 Anecdotes &amp; Secrets</div>
           <ul class="bullet-list">
             ${site.juicy_facts.map((h) => `<li>${esc(h)}</li>`).join("")}
           </ul>`
        : ""
    }
    <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:12px;">
      <button class="btn-accent" id="btn-site-deepdive">✨ Ouvrir &amp; poser une question →</button>
      <button class="btn-fav ${saved ? "saved" : ""}" id="btn-fav-site">${saved ? "★ Enregistré" : "☆ Favori"}</button>
      ${site.id === "paris-notre-dame" ? `<button class="btn-ghost" id="btn-site-paris">⛪ Les 89 lieux de Paris</button>` : ""}
      <a class="btn-ghost" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.name + " " + site.country)}" target="_blank" rel="noopener">↗ Google Maps</a>
    </div>
    <div style="margin-top:14px;">
      <button class="btn-ghost" id="btn-back-atlas">← Retour à la liste des lieux</button>
    </div>
  `;
  $("#btn-site-deepdive")?.addEventListener("click", () => openAtlasSiteModal(site));
  $("#btn-fav-site")?.addEventListener("click", () => {
    toggleFav("sites", site.id);
    renderEuropeSiteDrawer(site);
  });
  $("#btn-site-paris")?.addEventListener("click", () => switchView("paris"));
  $("#btn-back-atlas")?.addEventListener("click", () => {
    state.atlasSelectedId = null;
    renderAtlasMarkers();
    renderEuropeDrawerDefault();
  });
}

/* ================= VIEW 2: PARIS SACRÉ ================= */
function setupParisControls() {
  const cats = [...new Set(state.paris.places.map((p) => p.category))].sort();
  const catSel = $("#paris-cat-filter");
  cats.forEach((c) => {
    const opt = document.createElement("option");
    opt.value = c;
    opt.textContent = c;
    catSel.appendChild(opt);
  });

  const arrSel = $("#paris-arr-filter");
  for (let a = 1; a <= 20; a++) {
    const opt = document.createElement("option");
    opt.value = String(a);
    opt.textContent = a === 1 ? "1er arrondissement" : `${a}e arrondissement`;
    arrSel.appendChild(opt);
  }

  $("#paris-search").addEventListener("input", (e) => {
    state.parisFilters.query = e.target.value.trim().toLowerCase();
    renderParisView();
  });
  $("#paris-sort").addEventListener("change", (e) => {
    state.parisFilters.sort = e.target.value;
    renderParisView();
  });
  $("#paris-min-rating").addEventListener("input", (e) => {
    state.parisFilters.minRating = parseFloat(e.target.value);
    $("#paris-min-rating-val").textContent = `${state.parisFilters.minRating.toFixed(1)} ★`;
    renderParisView();
  });
  $("#paris-gems-only").addEventListener("change", (e) => {
    state.parisFilters.gemsOnly = e.target.checked;
    $("#paris-gems-toggle-wrap").classList.toggle("active", e.target.checked);
    renderParisView();
  });
  catSel.addEventListener("change", (e) => {
    state.parisFilters.category = e.target.value;
    renderParisView();
  });
  arrSel.addEventListener("change", (e) => {
    state.parisFilters.arr = e.target.value;
    renderParisView();
  });

  // Collapsible Paris filters section (starts minimized on iPad/iPhone so place list has maximum space!)
  const parisFiltersBtn = $("#paris-filters-toggle");
  const parisFiltersBox = $("#paris-filters-box");
  if (parisFiltersBtn && parisFiltersBox) {
    const setParisFiltersCollapsed = (collapsed) => {
      parisFiltersBox.classList.toggle("collapsed", collapsed);
      parisFiltersBtn.setAttribute("aria-expanded", String(!collapsed));
    };
    if (isCompactViewport()) setParisFiltersCollapsed(true);
    parisFiltersBtn.addEventListener("click", () => {
      setParisFiltersCollapsed(!parisFiltersBox.classList.contains("collapsed"));
    });
  }

  // Desktop collapsible Paris panel
  const setParisPanelCollapsed = (collapsed) => {
    $(".paris-layout")?.classList.toggle("panel-collapsed", collapsed);
    $("#desktop-paris-open-panel")?.classList.toggle("hidden", !collapsed);
    setTimeout(() => state.parisMap?.invalidateSize(), 60);
  };
  $("#paris-panel-collapse-btn")?.addEventListener("click", () => setParisPanelCollapsed(true));
  $("#desktop-paris-open-panel")?.addEventListener("click", () => setParisPanelCollapsed(false));

  // Mobile & iPad floating map controls (Google Maps style)
  $("#mobile-paris-search-pill")?.addEventListener("click", () => {
    $("#paris-detail-card")?.classList.add("hidden");
    $("#paris-controls-panel")?.classList.add("sheet-open");
  });
  $("#close-paris-sheet-btn")?.addEventListener("click", () => {
    $("#paris-controls-panel")?.classList.remove("sheet-open");
  });
  $("#mobile-paris-gems-pill")?.addEventListener("click", () => {
    state.parisFilters.gemsOnly = !state.parisFilters.gemsOnly;
    if ($("#paris-gems-only")) $("#paris-gems-only").checked = state.parisFilters.gemsOnly;
    $("#paris-gems-toggle-wrap")?.classList.toggle("active", state.parisFilters.gemsOnly);
    $("#mobile-paris-gems-pill")?.classList.toggle("active", state.parisFilters.gemsOnly);
    renderParisView();
  });
}

function initParisMapIfNeeded() {
  if (state.parisMap) return;
  state.parisMap = L.map("paris-map", {
    center: [48.8566, 2.3488],
    zoom: 13,
    minZoom: 11,
    maxZoom: 18,
    wheelPxPerZoomLevel: 140,
    wheelDebounceTime: 85,
    zoomSnap: 0.5,
    zoomDelta: 0.5,
  });
  state.parisMap.on("click", () => {
    $("#paris-detail-card")?.classList.add("hidden");
    $("#paris-controls-panel")?.classList.remove("sheet-open");
  });
  updateParisTiles();
  renderParisView();
}

function getFilteredParisPlaces() {
  const f = state.parisFilters;
  let arr = state.paris.places.filter((p) => {
    if (p.rating < f.minRating) return false;
    if (f.gemsOnly && !p.hidden_gem) return false;
    if (f.category !== "all" && p.category !== f.category) return false;
    if (f.arr !== "all" && String(p.arrondissement) !== f.arr) return false;
    if (f.query) {
      const hay = `${p.name} ${p.style} ${p.category} ${p.description} ${p.address} ${p.arrondissement}e`.toLowerCase();
      if (!hay.includes(f.query)) return false;
    }
    return true;
  });

  arr.sort((a, b) => {
    switch (f.sort) {
      case "rating_desc":
        return b.rating - a.rating || b.reviews - a.reviews;
      case "gems_first":
        return (b.hidden_gem ? 1 : 0) - (a.hidden_gem ? 1 : 0) || b.rating - a.rating || a.reviews - b.reviews;
      case "reviews_desc":
        return b.reviews - a.reviews;
      case "reviews_asc":
        return a.reviews - b.reviews || b.rating - a.rating;
      case "arr_asc":
        return a.arrondissement - b.arrondissement || b.rating - a.rating;
      default:
        return b.rating - a.rating;
    }
  });
  return arr;
}

function renderParisView() {
  const list = getFilteredParisPlaces();
  const gemsCount = list.filter((p) => p.hidden_gem).length;
  $("#paris-count-label").textContent = `${list.length} lieu${list.length > 1 ? "x" : ""} affiché${list.length > 1 ? "s" : ""} (dont ${gemsCount} pépite${gemsCount > 1 ? "s" : ""} discrète${gemsCount > 1 ? "s" : ""}) · Base 100% statique`;
  const mLabel = $("#mobile-paris-search-label");
  if (mLabel) mLabel.textContent = state.parisFilters.gemsOnly ? `Pépites (${list.length})` : `Rechercher (${list.length} lieux)`;
  $("#mobile-paris-gems-pill")?.classList.toggle("active", state.parisFilters.gemsOnly);

  // Update active filter count badge on collapsible filters bar
  const f = state.parisFilters;
  const activeCount =
    (f.query ? 1 : 0) +
    (f.gemsOnly ? 1 : 0) +
    (f.category !== "all" ? 1 : 0) +
    (f.arr !== "all" ? 1 : 0) +
    (f.minRating !== 4.5 ? 1 : 0);
  const badge = $("#paris-active-filters-badge");
  if (badge) {
    badge.textContent = activeCount ? `${activeCount} actif${activeCount > 1 ? "s" : ""}` : `${list.length} lieux`;
    badge.classList.remove("hidden");
  }

  const listEl = $("#paris-list");
  if (!list.length) {
    listEl.innerHTML = `<p class="muted" style="padding:18px;">Aucun lieu ne correspond à ces critères. Essayez d'abaisser le seuil d'étoiles ou de réinitialiser les filtres.</p>`;
  } else {
    listEl.innerHTML = list
      .map(
        (p) => `
      <div class="paris-card ${state.parisSelectedId === p.id ? "active" : ""}" data-paris-id="${p.id}">
        <div class="paris-card-top">
          <div class="paris-card-title">${esc(p.name)}</div>
          <span class="paris-rating-badge">★ ${p.rating.toFixed(1)}</span>
        </div>
        <div class="paris-card-meta">
          <span>${p.arrondissement === 1 ? "1er" : p.arrondissement + "e"} arr.</span>
          <span>·</span>
          <span>${esc(p.category)}</span>
          <span>·</span>
          <span>${fmtNum(p.reviews)} avis</span>
          ${p.hidden_gem ? `<span class="tag gem" style="padding:1px 7px; font-size:10.5px;">💎 Pépite</span>` : ""}
        </div>
        <div class="paris-card-desc">${esc(p.description)}</div>
      </div>
    `
      )
      .join("");

    listEl.querySelectorAll("[data-paris-id]").forEach((el) => {
      el.addEventListener("click", () => {
        const place = state.paris.places.find((x) => x.id === Number(el.dataset.parisId));
        if (place) {
          $("#paris-controls-panel")?.classList.remove("sheet-open");
          selectParisPlace(place, true);
        }
      });
    });
  }

  // Update Paris map markers
  if (state.parisMap) {
    state.parisMarkers.forEach((m) => state.parisMap.removeLayer(m));
    state.parisMarkers = [];

    list.forEach((p) => {
      const color = p.hidden_gem ? "#4ecdc4" : "#d99b43";
      const radius = p.rating >= 4.8 ? 8.5 : p.rating >= 4.7 ? 7 : 6;
      const m = L.circleMarker([p.lat, p.lng], {
        radius,
        fillColor: color,
        color: state.parisSelectedId === p.id ? "#ffffff" : "rgba(255,255,255,0.7)",
        weight: state.parisSelectedId === p.id ? 2.5 : 1.2,
        fillOpacity: 0.9,
      }).addTo(state.parisMap);
      m.bindTooltip(`<strong>${esc(p.name)}</strong><br>★ ${p.rating.toFixed(1)} (${fmtNum(p.reviews)} avis)${p.hidden_gem ? " · 💎 Pépite" : ""}`);
      m.on("click", (ev) => {
        L.DomEvent.stopPropagation(ev);
        selectParisPlace(p, false);
      });
      state.parisMarkers.push(m);
    });
  }
}

function selectParisPlace(place, fly) {
  state.parisSelectedId = place.id;
  $$(".paris-card").forEach((c) => c.classList.toggle("active", Number(c.dataset.parisId) === place.id));
  if (fly && state.parisMap) {
    state.parisMap.flyTo([place.lat, place.lng], 15, { duration: 0.55 });
  }
  const saved = isFav("paris", place.id);
  const card = $("#paris-detail-card");
  card.classList.remove("hidden");
  card.innerHTML = `
    <div class="sheet-handle mobile-only" style="margin:0 auto 10px;"></div>
    <div class="paris-detail-head">
      <div>
        <div class="drawer-kicker">${place.arrondissement === 1 ? "Paris 1er" : "Paris " + place.arrondissement + "e"} · ${esc(place.category)}</div>
        <h3>${esc(place.name)}</h3>
      </div>
      <button class="icon-btn" id="close-paris-detail" aria-label="Fermer">✕</button>
    </div>
    <div class="tag-list">
      <span class="tag star">★ ${place.rating.toFixed(1)} / 5 (${fmtNum(place.reviews)} avis)</span>
      <span class="tag">${esc(place.style)}</span>
      ${place.hidden_gem ? `<span class="tag gem">💎 Pépite discrète</span>` : ""}
    </div>
    <p style="font-size:13.5px; color:var(--text-muted); line-height:1.55;">${esc(place.description)}</p>
    <p style="font-size:12px; color:var(--text-dim); margin-top:6px;">📍 ${esc(place.address)}</p>
    <div class="paris-detail-actions">
      <a class="btn-accent" href="${esc(place.maps_url)}" target="_blank" rel="noopener">↗ Google Maps</a>
      <button class="btn-ghost" id="btn-ask-paris-gemini">✨ Histoire &amp; Gemini</button>
      <button class="btn-fav ${saved ? "saved" : ""}" id="btn-fav-paris">${saved ? "★" : "☆"} Favori</button>
    </div>
  `;
  $("#close-paris-detail").addEventListener("click", () => card.classList.add("hidden"));
  $("#btn-fav-paris").addEventListener("click", () => {
    toggleFav("paris", place.id);
    selectParisPlace(place, false);
  });
  $("#btn-ask-paris-gemini")?.addEventListener("click", () => {
    openDeepDive(
      place.name,
      `⛪ PARIS SACRÉ · ${place.arrondissement === 1 ? "1er" : place.arrondissement + "e"} ARR. (${place.category})`,
      {
        story_paragraphs: [place.description, `Adresse : ${place.address} · Style : ${place.style}.`],
        mystic_vs_intellect: `Note moyenne : ★ ${place.rating.toFixed(1)} / 5 (${fmtNum(place.reviews)} avis)${place.hidden_gem ? " — Pépite discrète hors foules touristiques !" : ""}`,
      },
      place.hidden_gem ? "#4ecdc4" : "#d99b43",
      {
        metaTags: [`📍 ${place.address}`, `🏛 ${place.style}`, `★ ${place.rating.toFixed(1)}`],
        takeawayLabel: "📍 Repère pratique :",
        sampleQuestions: [
          `Quels secrets, tableaux ou détails cachés faut-il absolument repérer en visitant ${place.name} ?`,
          `Raconte-moi l'histoire insolite et les anecdotes vraies de ${place.name} à Paris`,
          `Qu'y a-t-il de chouette à voir juste à côté de ${place.name} dans le ${place.arrondissement === 1 ? "1er" : place.arrondissement + "e"} arrondissement ?`,
        ],
      }
    );
  });
}

/* ================= VIEW 3: TIMELINE ================= */
function renderTimelineFilters() {
  const el = $("#timeline-filters");
  el.innerHTML = `<button class="pill ${state.timelineTrad === "all" ? "active" : ""}" data-ttrad="all">Tous les courants</button>` +
    state.atlas.traditions
      .filter((t) => t.id !== "pelerinages")
      .map(
        (t) => `<button class="pill ${state.timelineTrad === t.id ? "active" : ""}" data-ttrad="${t.id}"><span style="color:${t.color}">●</span> ${esc(t.short)}</button>`
      )
      .join("");
  el.querySelectorAll("[data-ttrad]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.timelineTrad = btn.dataset.ttrad;
      renderTimelineFilters();
      renderTimeline();
    });
  });
}

function getEraForYear(y) {
  if (y < 500) return "antiquite_era";
  if (y < 1420) return "moyen_age";
  if (y < 1630) return "renaissance";
  if (y < 1810) return "lumieres_era";
  return "moderne";
}

function renderTimeline() {
  const container = $("#timeline-scroll");
  const figs = state.atlas.figures
    .filter((f) => state.timelineTrad === "all" || f.tradition_id === state.timelineTrad)
    .sort((a, b) => a.year_num - b.year_num);

  container.innerHTML = state.atlas.timeline_eras
    .map((era) => {
      const items = figs.filter((f) => getEraForYear(f.year_num) === era.id);
      if (!items.length) return "";
      return `
        <div class="era-block">
          <div class="era-heading">
            <h3>${esc(era.label)}</h3>
            <span>${esc(era.range)}</span>
          </div>
          <div class="era-grid">
            ${items
              .map((f) => {
                const trad = getTrad(f.tradition_id);
                return `
                <div class="timeline-card ${state.selectedFigureId === f.id ? "active" : ""}" style="border-top-color:${trad.color}" data-fig-id="${f.id}">
                  <div class="tl-years">${esc(f.years)} · <span style="color:${trad.color}">${esc(trad.short)}</span></div>
                  <div class="tl-name">${esc(f.name)}</div>
                  <div class="tl-role">${esc(f.role)}</div>
                </div>
              `;
              })
              .join("")}
          </div>
        </div>
      `;
    })
    .join("");

  container.querySelectorAll("[data-fig-id]").forEach((card) => {
    card.addEventListener("click", () => {
      const fig = getFigure(card.dataset.figId);
      if (fig) renderFigureInspector(fig, "#timeline-detail");
    });
  });
}

function renderFigureInspector(fig, targetSel) {
  state.selectedFigureId = fig.id;
  $$(".timeline-card").forEach((c) => c.classList.toggle("active", c.dataset.figId === fig.id));
  const trad = getTrad(fig.tradition_id);
  const saved = isFav("figures", fig.id);
  const matchedPhilo = getPhilosopher(fig.id);

  const el = $(targetSel);
  el.innerHTML = `
    <div class="drawer-kicker" style="color:${trad.color}">${esc(trad.icon)} ${esc(trad.name)}</div>
    <h3 style="font-family:var(--font-display); font-size:27px; line-height:1.15; margin-bottom:6px;">${esc(fig.name)}</h3>
    <div class="tag-list">
      <span class="tag">${esc(fig.years)}</span>
      <span class="tag">📍 ${esc(fig.place)}</span>
    </div>
    <p style="font-size:13.5px; color:var(--text-muted); line-height:1.6; margin-bottom:14px;">${esc(fig.summary)}</p>
    <div class="section-label" style="padding:0 0 6px;">Idées &amp; Repères clés</div>
    <ul class="bullet-list">
      ${(fig.key_ideas || []).map((k) => `<li>${esc(k)}</li>`).join("")}
    </ul>
    <div class="section-label" style="padding:0 0 6px;">Œuvres &amp; Textes majeurs</div>
    <ul class="bullet-list">
      ${(fig.works || []).map((w) => `<li>${esc(w)}</li>`).join("")}
    </ul>
    <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:14px;">
      ${matchedPhilo ? `<button class="btn-accent" id="btn-open-full-philo">📖 Fiche complète &amp; anecdotes →</button>` : ""}
      <button class="btn-fav ${saved ? "saved" : ""}" id="btn-fav-fig">${saved ? "★ Enregistré" : "☆ Favori"}</button>
    </div>
    <div class="deepdive-gemini-box">
      <div class="deepdive-gemini-label">✨ Poser une question sur ${esc(fig.name)}</div>
      <div class="deepdive-gemini-row">
        <input id="inspector-gemini-input" type="text" class="text-input" placeholder="Ex : Explique-moi son idée clé simplement…" />
        <button class="btn-accent" id="btn-inspector-gemini">↗ Gemini</button>
      </div>
      <div id="inspector-gemini-status" class="deepdive-gemini-status"></div>
    </div>
  `;
  $("#btn-open-full-philo")?.addEventListener("click", () => openPhilosopherModal(matchedPhilo.id));
  $("#btn-fav-fig")?.addEventListener("click", () => {
    toggleFav("figures", fig.id);
    renderFigureInspector(fig, targetSel);
  });
  const askFig = () => {
    const custom = $("#inspector-gemini-input")?.value.trim();
    const prompt = custom
      ? `À propos de ${fig.name} (${fig.years}, ${trad.name}) : ${custom} (Réponds de façon vivante, claire et sans jargon.)`
      : `Explique-moi l'essentiel de la pensée de ${fig.name} (${fig.years}) avec des exemples concrets et des anecdotes vraies.`;
    triggerGeminiAsk(prompt, $("#inspector-gemini-status"), true);
  };
  $("#btn-inspector-gemini")?.addEventListener("click", askFig);
  $("#inspector-gemini-input")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") askFig();
  });
}

/* ================= VIEW 4: LINEAGES SVG ================= */
function renderLineageFilters() {
  const el = $("#lineage-filters");
  el.innerHTML = `<button class="pill ${state.lineageTrad === "all" ? "active" : ""}" data-ltrad="all">Toutes les filiations</button>` +
    state.atlas.traditions
      .filter((t) => t.id !== "pelerinages")
      .map(
        (t) => `<button class="pill ${state.lineageTrad === t.id ? "active" : ""}" data-ltrad="${t.id}"><span style="color:${t.color}">●</span> ${esc(t.short)}</button>`
      )
      .join("");
  el.querySelectorAll("[data-ltrad]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.lineageTrad = btn.dataset.ltrad;
      renderLineageFilters();
      renderLineagesSVG();
    });
  });
}

function renderLineagesSVG() {
  const svg = $("#lineage-svg");
  const lanes = ["antiquite", "christianisme", "christianisme_esoterique", "hermetisme_occultisme", "lumieres"];
  const figs = state.atlas.figures
    .filter((f) => state.lineageTrad === "all" || f.tradition_id === state.lineageTrad)
    .sort((a, b) => a.year_num - b.year_num);

  const colWidth = 228;
  const rowHeight = 84;
  const padX = 28;
  const padY = 56;
  const laneCounts = {};
  const pos = {};

  figs.forEach((f) => {
    const laneIdx = Math.max(0, lanes.indexOf(f.tradition_id));
    const idx = laneCounts[laneIdx] || 0;
    laneCounts[laneIdx] = idx + 1;
    pos[f.id] = {
      x: padX + laneIdx * colWidth,
      y: padY + idx * rowHeight,
      w: 196,
      h: 58,
      fig: f,
    };
  });

  const maxRows = Math.max(1, ...Object.values(laneCounts));
  const width = padX * 2 + lanes.length * colWidth;
  const height = padY * 2 + maxRows * rowHeight;
  svg.setAttribute("width", width);
  svg.setAttribute("height", height);
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);

  let html = "";
  // Column headers
  lanes.forEach((tid, idx) => {
    const t = getTrad(tid);
    const x = padX + idx * colWidth;
    html += `<text x="${x + 4}" y="28" fill="${t.color}" font-family="Cormorant Garamond, serif" font-size="17" font-weight="700">${esc(t.icon)} ${esc(t.short)}</text>`;
    html += `<line x1="${x}" y1="38" x2="${x + 196}" y2="38" stroke="${t.color}" stroke-opacity="0.35" stroke-width="1.5"/>`;
  });

  // Edges
  figs.forEach((f) => {
    const target = pos[f.id];
    (f.parents || []).forEach((pid) => {
      const src = pos[pid];
      if (!src) return;
      const x1 = src.x + src.w / 2;
      const y1 = src.y + src.h;
      const x2 = target.x + target.w / 2;
      const y2 = target.y;
      const midY = (y1 + y2) / 2;
      const trad = getTrad(f.tradition_id);
      html += `<path class="lineage-edge" data-from="${pid}" data-to="${f.id}" d="M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}" fill="none" stroke="${trad.color}" stroke-opacity="0.32" stroke-width="1.6"/>`;
    });
  });

  // Nodes
  figs.forEach((f) => {
    const p = pos[f.id];
    const t = getTrad(f.tradition_id);
    const shortName = f.name.length > 26 ? f.name.slice(0, 25) + "…" : f.name;
    html += `
      <g class="lineage-node" data-node-id="${f.id}" transform="translate(${p.x}, ${p.y})">
        <rect width="${p.w}" height="${p.h}" rx="10" fill="var(--bg-panel)" stroke="${t.color}" stroke-opacity="0.6" stroke-width="1.5"/>
        <text x="11" y="21" fill="${t.color}" font-size="10.5" font-weight="600">${esc(f.years)}</text>
        <text x="11" y="40" fill="var(--text)" font-family="Cormorant Garamond, serif" font-size="15.5" font-weight="700">${esc(shortName)}</text>
      </g>
    `;
  });

  svg.innerHTML = html;

  svg.querySelectorAll(".lineage-node").forEach((node) => {
    node.addEventListener("click", () => {
      const id = node.dataset.nodeId;
      const fig = getFigure(id);
      if (!fig) return;
      // Highlight connected edges
      svg.querySelectorAll(".lineage-edge").forEach((edge) => {
        const match = edge.dataset.from === id || edge.dataset.to === id;
        edge.setAttribute("stroke-opacity", match ? "0.95" : "0.14");
        edge.setAttribute("stroke-width", match ? "2.8" : "1.2");
      });
      renderFigureInspector(fig, "#lineage-inspector");
    });
  });
}

/* ================= DEEP-DIVE STORY MODAL ================= */
function setupDeepDiveModal() {
  const close = () => $("#deepdive-modal")?.classList.add("hidden");
  $("#close-deepdive-btn")?.addEventListener("click", close);
  $("#deepdive-backdrop")?.addEventListener("click", close);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !$("#deepdive-modal")?.classList.contains("hidden")) {
      close();
    }
  });
}

function openDeepDive(title, kicker, dd, color = "#d99b43", opts = {}) {
  if (!dd) return;
  $("#deepdive-kicker").textContent = kicker;
  $("#deepdive-kicker").style.color = color;
  $("#deepdive-title").textContent = title;

  // Optional favorite button in modal header (for philosophers or saints)
  const favBtn = $("#deepdive-fav-btn");
  const favKind = opts.favKind || (opts.philosopherId ? "philosophers" : null);
  const favId = opts.favId || opts.philosopherId || null;
  if (favBtn) {
    if (favKind && favId) {
      const saved = isFav(favKind, favId);
      favBtn.classList.remove("hidden");
      favBtn.classList.toggle("saved", saved);
      favBtn.textContent = saved ? "★ Favori" : "☆ Favori";
      favBtn.onclick = () => {
        const nowSaved = toggleFav(favKind, favId);
        favBtn.classList.toggle("saved", nowSaved);
        favBtn.textContent = nowSaved ? "★ Favori" : "☆ Favori";
        if (favKind === "philosophers" && state.activeView === "philosophy" && state.philoTab === "tiles") {
          renderPhilosopherTiles();
        }
        if (favKind === "saints" && state.activeView === "mystics" && state.mysticsTab === "wall") {
          renderSaintsWall();
        }
      };
    } else {
      favBtn.classList.add("hidden");
      favBtn.onclick = null;
    }
  }

  const sampleQuestions = opts.sampleQuestions?.length
    ? opts.sampleQuestions
    : [
        `Raconte-moi les coulisses les plus surprenantes sur « ${title} »`,
        `Explique-moi l'essentiel sur « ${title} » en 1 minute sans jargon`,
        `Quel impact « ${title} » a-t-il encore sur notre époque ?`,
      ];

  const relatedItems = opts.relatedItems?.length
    ? opts.relatedItems
    : (opts.relatedPhilosophers || []).filter(Boolean).map((rp) => {
        const rEra = getEraObj(rp.era_id);
        return {
          label: rp.name,
          sub: rp.era_label,
          color: rEra.color,
          onClick: () => openPhilosopherModal(rp.id),
        };
      });

  $("#deepdive-body").innerHTML = `
    ${
      opts.heroImage
        ? `<div class="deepdive-tarot-hero">
             <div class="deepdive-tarot-img-wrap">
               <img src="${esc(opts.heroImage)}" alt="${esc(title)}" class="deepdive-tarot-img" loading="eager" onerror="this.style.display='none'; this.nextElementSibling.classList.remove('hidden');" />
               <div class="tarot-img-fallback hidden">${esc(opts.heroFallbackSymbol || "🃏")}</div>
             </div>
             <div class="deepdive-tarot-hero-text">
               ${opts.metaTags?.length ? `<div class="tag-list" style="margin:0 0 10px;">${opts.metaTags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>` : ""}
               ${opts.quote ? `<blockquote class="deepdive-quote" style="border-left-color:${color}; margin-bottom:12px;">${esc(opts.quote)}</blockquote>` : ""}
               <div class="deepdive-prose">
                 ${(dd.story_paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join("")}
               </div>
             </div>
           </div>`
        : `${
            opts.metaTags?.length
              ? `<div class="tag-list" style="margin:0;">
                   ${opts.metaTags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}
                 </div>`
              : ""
          }
          ${
            opts.quote
              ? `<blockquote class="deepdive-quote" style="border-left-color:${color}">${esc(opts.quote)}</blockquote>`
              : ""
          }
          <div class="deepdive-prose">
            ${(dd.story_paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join("")}
          </div>`
    }
    ${
      opts.keyIdeas?.length
        ? `<div class="deepdive-section">
             <div class="section-label" style="padding:0 0 10px;">${opts.keyIdeasTitle || "💡 Idées & Repères clés"}</div>
             <div class="deepdive-ideas-grid">
               ${opts.keyIdeas
                 .map(
                   (idea) => `
                 <div class="deepdive-idea-card" style="border-top-color:${color}">
                   <div class="deepdive-idea-title">${esc(idea.title)}</div>
                   <div class="deepdive-idea-desc">${esc(idea.desc)}</div>
                 </div>
               `
                 )
                 .join("")}
             </div>
           </div>`
        : ""
    }
    ${
      dd.juicy_facts?.length
        ? `<div class="deepdive-section">
             <div class="section-label" style="padding:0 0 8px;">🍷 Histoires croustillantes &amp; anecdotes vraies</div>
             <ul class="bullet-list deepdive-bullets">
               ${dd.juicy_facts.map((f) => `<li>${esc(f)}</li>`).join("")}
             </ul>
           </div>`
        : ""
    }
    ${
      opts.works?.length
        ? `<div class="deepdive-works-row">
             <span class="deepdive-works-label">📚 Œuvres cultes :</span>
             ${opts.works.map((w) => `<span class="tag">${esc(w)}</span>`).join("")}
           </div>`
        : ""
    }
    ${
      dd.mystic_vs_intellect
        ? `<div class="deepdive-takeaway">
             <strong>${opts.takeawayLabel || "🌸 Le regard en recul :"}</strong> ${esc(dd.mystic_vs_intellect)}
           </div>`
        : ""
    }
    ${
      relatedItems.length
        ? `<div class="deepdive-related">
             <div class="section-label" style="padding:0 0 8px;">${opts.relatedTitle || "🔗 Poursuivre le dialogue avec…"}</div>
             <div class="related-philo-chips">
               ${relatedItems
                 .map(
                   (ri, idx) => `<button class="related-philo-chip" data-rel-idx="${idx}">
                     <span class="trad-dot" style="background:${ri.color || color}"></span>
                     <strong>${esc(ri.label)}</strong>
                     ${ri.sub ? `<span class="muted">${esc(ri.sub)}</span>` : ""}
                   </button>`
                 )
                 .join("")}
             </div>
           </div>`
        : ""
    }
    ${
      dd.source_book
        ? `<div class="deepdive-source">📚 Inspiré de vos ouvrages : <em>${esc(dd.source_book)}</em></div>`
        : ""
    }
    <div class="deepdive-gemini-box">
      <div class="deepdive-gemini-head">
        <div class="deepdive-gemini-label">✨ Ouvrir le sujet &amp; poser une question sur « ${esc(title)} »</div>
        ${
          opts.philosopherId
            ? `<button class="pill" id="btn-modal-debate" title="Faire débattre ${esc(title)} avec un autre philosophe">⚔️ Le faire débattre →</button>`
            : opts.familyId
            ? `<button class="pill" id="btn-modal-compare-fam" title="Comparer ${esc(title)} avec une autre branche ou ordre">⚔️ Comparer avec un autre →</button>`
            : ""
        }
      </div>
      <div class="gemini-chips">
        ${sampleQuestions
          .map(
            (q, i) => `<button class="gemini-chip" data-q-idx="${i}">💬 ${esc(q)}</button>`
          )
          .join("")}
      </div>
      <div class="deepdive-gemini-row">
        <input id="deepdive-gemini-input" type="text" class="text-input" placeholder="Posez votre propre question libre (ex : Raconte-moi plus de détails, compare avec…)" />
        <button class="btn-accent" id="btn-ask-gemini">✨ Ouvrir Gemini</button>
        <button class="btn-ghost" id="btn-copy-gemini" title="Copier le prompt sans ouvrir d'onglet">📋 Copier</button>
      </div>
      <div id="deepdive-gemini-status" class="deepdive-gemini-status"></div>
    </div>
  `;

  const buildPrompt = (questionText) => {
    const custom = (questionText ?? $("#deepdive-gemini-input")?.value ?? "").trim();
    return custom
      ? `À propos de « ${title} » (${kicker}) : ${custom} — Réponds de façon vivante, claire, concrète et sans jargon académique.`
      : `Raconte-moi les coulisses, les idées clés et les anecdotes les plus marquantes à propos de « ${title} » (${kicker}), de façon vivante et sans jargon.`;
  };

  $("#btn-ask-gemini")?.addEventListener("click", () => {
    triggerGeminiAsk(buildPrompt(), $("#deepdive-gemini-status"), true);
  });
  $("#btn-copy-gemini")?.addEventListener("click", () => {
    triggerGeminiAsk(buildPrompt(), $("#deepdive-gemini-status"), false);
  });
  $("#deepdive-gemini-input")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") triggerGeminiAsk(buildPrompt(), $("#deepdive-gemini-status"), true);
  });

  $("#deepdive-body")
    .querySelectorAll("[data-q-idx]")
    .forEach((chip) => {
      chip.addEventListener("click", () => {
        const q = sampleQuestions[Number(chip.dataset.qIdx)];
        const inp = $("#deepdive-gemini-input");
        if (inp) inp.value = q;
        triggerGeminiAsk(buildPrompt(q), $("#deepdive-gemini-status"), true);
      });
    });

  $("#deepdive-body")
    .querySelectorAll("[data-rel-idx]")
    .forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = relatedItems[Number(btn.dataset.relIdx)];
        if (item?.onClick) item.onClick();
      });
    });

  $("#btn-modal-debate")?.addEventListener("click", () => {
    if (!opts.philosopherId) return;
    state.debateA = opts.philosopherId;
    if (state.debateB === opts.philosopherId) {
      const other = state.philosophersData.philosophers.find((p) => p.id !== opts.philosopherId);
      if (other) state.debateB = other.id;
    }
    $("#deepdive-modal").classList.add("hidden");
    switchView("philosophy");
    switchPhiloTab("debate");
    renderDebateStudio();
  });

  $("#btn-modal-compare-fam")?.addEventListener("click", () => {
    if (!opts.familyId) return;
    state.compareFamA = opts.familyId;
    if (state.compareFamB === opts.familyId) {
      const other = state.saintsOrdersData.orders_branches.find((o) => o.id !== opts.familyId);
      if (other) state.compareFamB = other.id;
    }
    $("#deepdive-modal").classList.add("hidden");
    switchView("families");
    switchFamiliesTab("compare");
  });

  $("#deepdive-modal").classList.remove("hidden");
  $("#deepdive-body").scrollTop = 0;
}

const FEMALE_PHILOSOPHERS = new Set(["hypatie", "arendt", "simone-weil", "beauvoir"]);

function openPhilosopherModal(id) {
  const p = getPhilosopher(id);
  if (!p) return;
  const era = getEraObj(p.era_id);
  const relatedPhilosophers = (p.related || []).map((rid) => getPhilosopher(rid)).filter(Boolean);
  const pronoun = p.gender === "f" || FEMALE_PHILOSOPHERS.has(p.id) ? "elle" : "il";
  openDeepDive(
    p.name,
    `${p.icon} ${p.era_label.toUpperCase()} · ${p.school.toUpperCase()}`,
    {
      story_paragraphs: p.story_paragraphs,
      juicy_facts: p.juicy_facts,
      mystic_vs_intellect: p.takeaway,
    },
    era.color,
    {
      philosopherId: p.id,
      quote: p.quote,
      metaTags: [`🗓 ${p.years}`, `📍 ${p.place}`, `🏷 ${p.school}`],
      keyIdeas: p.key_ideas,
      works: p.works,
      relatedPhilosophers,
      sampleQuestions: p.sample_questions,
      takeawayLabel: `✨ Pourquoi ${pronoun} compte encore aujourd'hui :`,
    }
  );
}

/* ================= VIEW 3: ÉPOPÉE 2 000 ANS, DUELS & ABBAYES DE FRANCE ================= */
function setupEpopeeView() {
  $$("#epopee-mode-tabs .pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.epopeeMode = btn.dataset.epomode;
      $$("#epopee-mode-tabs .pill").forEach((p) => p.classList.toggle("active", p === btn));
      $("#epopee-country-strip").classList.toggle("hidden", state.epopeeMode !== "acts");
      renderEpopeeView();
    });
  });

  $$("#epopee-country-strip .pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.epopeeCountry = btn.dataset.country;
      $$("#epopee-country-strip .pill").forEach((p) => p.classList.toggle("active", p === btn));
      renderEpopeeView();
    });
  });
  renderEpopeeView();
}

function renderEpopeeView() {
  const el = $("#epopee-content");
  if (!el) return;

  if (state.epopeeMode === "abbeys" && state.sacredAtlasData) {
    const frenchAbbeys = state.sacredAtlasData.sites.filter((s) => s.country === "France" && s.type === "abbey");
    el.innerHTML = `
      <div class="intro-banner">
        <strong>Les 16 grands monastères, abbayes et couvents de France — et leurs histoires incroyables :</strong> Cluny dynamitée, Fontevraud dirigée par une abbesse, le cambriolage sacré de Conques, la forge de Fontenay, Le Corbusier à La Tourette, Lérins face à Cannes… Cliquez pour lire tout le dossier ou <strong>les voir sur la carte de France</strong> !
      </div>
      <div class="epopee-grid">
        ${frenchAbbeys
          .map(
            (ab) => `
          <article class="epopee-card clickable-card" style="border-top:3px solid #d99b43" data-open-abbey-site="${ab.id}">
            <div class="epopee-card-top">
              <div class="epopee-icon" style="border-color:rgba(217,155,67,0.4); background:rgba(217,155,67,0.12)">🏰</div>
              <div>
                <div class="epopee-meta" style="color:#d99b43">📍 ${esc(ab.region)} · ${esc(ab.era)}</div>
                <h3>${esc(ab.name)}</h3>
              </div>
            </div>
            <div class="epopee-shift"><span>📅 Repère :</span> ${esc(ab.key_date)}</div>
            <p class="epopee-pitch">${esc(ab.tagline)}</p>
            <div class="card-cta-row" style="gap:8px; justify-content:space-between; flex-wrap:wrap;">
              <button class="btn-ghost" data-map-abbey="${ab.id}">🗺 Voir sur la carte</button>
              <button class="btn-accent" data-open-abbey-site="${ab.id}">📖 Lire l'histoire complète →</button>
            </div>
          </article>
        `
          )
          .join("")}
      </div>
    `;
    el.querySelectorAll("[data-open-abbey-site]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const ab = frenchAbbeys.find((x) => x.id === btn.dataset.openAbbeySite);
        if (ab) openAtlasSiteModal(ab);
      });
    });
    el.querySelectorAll("[data-map-abbey]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        jumpToAtlasSite(btn.dataset.mapAbbey);
      });
    });
    return;
  }

  if (state.epopeeMode === "duels") {
    el.innerHTML = `
      <div class="intro-banner">
        <strong>Les 3 grandes fractures qui expliquent l'Europe :</strong> pourquoi Rome et Byzance se sont séparées en 1054, pourquoi les Protestants ont rompu en 1517, et la différence entre Bénédictins et Jésuites. Cliquez sur « Lire les coulisses » pour les anecdotes savoureuses !
      </div>
      <div class="duels-stack">
        ${state.discovery.schisms_duels
          .map(
            (d) => `
          <article class="duel-card" style="border-top:3px solid ${d.color}">
            <div class="epopee-card-top" style="justify-content:space-between; align-items:center; flex-wrap:wrap;">
              <div style="display:flex; gap:12px; align-items:center;">
                <div class="epopee-icon" style="border-color:${d.color}55; background:${d.color}18">${d.icon}</div>
                <div>
                  <div class="epopee-meta" style="color:${d.color}">${esc(d.date)}</div>
                  <h3>${esc(d.title)}</h3>
                </div>
              </div>
              <button class="btn-accent" data-open-duel="${d.id}">📖 Lire les coulisses →</button>
            </div>
            <p class="epopee-pitch">${esc(d.intro)}</p>
            <div class="duel-table">
              <div class="duel-row duel-head">
                <div>Critère</div>
                <div>${esc(d.left_title)}</div>
                <div>${esc(d.right_title)}</div>
              </div>
              ${d.points
                .map(
                  (pt) => `
                <div class="duel-row">
                  <div class="duel-label">${esc(pt.label)}</div>
                  <div>${esc(pt.left)}</div>
                  <div class="duel-right-col">${esc(pt.right)}</div>
                </div>
              `
                )
                .join("")}
            </div>
            <div class="epopee-anecdote">💡 <em>À retenir :</em> ${esc(d.anecdote)}</div>
          </article>
        `
          )
          .join("")}
      </div>
    `;
    el.querySelectorAll("[data-open-duel]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const d = state.discovery.schisms_duels.find((x) => x.id === btn.dataset.openDuel);
        if (d) openDeepDive(d.title, `⚔️ COULISSES HISTORIQUES · ${d.date}`, d.deep_dive, d.color);
      });
    });
    return;
  }

  const acts = state.discovery.epopee_acts.filter(
    (a) => state.epopeeCountry === "all" || a.countries.includes(state.epopeeCountry)
  );

  el.innerHTML = `
    <div class="intro-banner">
      <strong>2 000 ans en 8 étapes clés :</strong> comment l'Europe — et particulièrement la <strong>France</strong>, l'<strong>Italie</strong> et l'<strong>Espagne</strong> — est passée des dieux antiques aux cathédrales, puis aux contestations (Cathares, Protestants), aux Lumières, à la Science et aux spiritualités modernes.
    </div>
    <div class="epopee-grid">
      ${acts
        .map(
          (a) => `
        <article class="epopee-card clickable-card" style="border-top: 3px solid ${a.color}" data-open-act="${a.id}">
          <div class="epopee-card-top">
            <div class="epopee-icon" style="border-color:${a.color}55; background:${a.color}18">${a.icon}</div>
            <div>
              <div class="epopee-meta" style="color:${a.color}">${esc(a.num)} · ${esc(a.era)}</div>
              <h3>${esc(a.title)}</h3>
            </div>
          </div>
          <p class="epopee-pitch">${esc(a.pitch)}</p>
          <div class="epopee-shift"><span>⚡ Bascule :</span> ${esc(a.key_shift)}</div>
          <div class="epopee-detail"><strong>📍 Tournant :</strong> ${esc(a.turning_point)}</div>
          <div class="epopee-detail"><strong>🇫🇷 🇮🇹 🇪🇸 Repères :</strong> ${esc(a.france_italy_spain)}</div>
          <div class="epopee-anecdote">💡 <em>Le saviez-vous ?</em> ${esc(a.anecdote)}</div>
          <div class="card-cta-row">
            <button class="btn-ghost" data-open-act="${a.id}">✨ Explorer &amp; poser une question →</button>
          </div>
        </article>
      `
        )
        .join("")}
    </div>
  `;
  el.querySelectorAll("[data-open-act]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const a = state.discovery.epopee_acts.find((x) => x.id === btn.dataset.openAct);
      if (!a) return;
      openDeepDive(
        `${a.num} — ${a.title}`,
        `⚡ ÉPOPÉE EUROPÉENNE · ${a.era}`,
        {
          story_paragraphs: [a.pitch, `Tournant majeur : ${a.turning_point}`, `En France, Italie & Espagne : ${a.france_italy_spain}`],
          juicy_facts: [a.anecdote],
          mystic_vs_intellect: `Bascule historique : ${a.key_shift}`,
        },
        a.color,
        {
          sampleQuestions: [
            `Raconte-moi cette période (« ${a.title} ») comme un film historique vivant`,
            `Quels personnages fascinants et méconnus ont marqué ${a.era} ?`,
            `Qu'est-ce qu'il reste concrètement de « ${a.title} » dans notre quotidien ?`,
          ],
        }
      );
    });
  });
}

/* ================= VIEW 3B: SAINTS, MYSTIQUES & « MIRACLES » (24 TUILES PAR ÉPOQUE) ================= */
function openSaintModal(id) {
  const s = getSaint(id);
  if (!s) return;
  const era = getSaintEraObj(s.era_id);
  const relatedItems = (s.related || [])
    .map((rid) => getSaint(rid))
    .filter(Boolean)
    .map((rs) => ({
      label: rs.name,
      sub: rs.era_label,
      color: getSaintEraObj(rs.era_id).color,
      onClick: () => openSaintModal(rs.id),
    }));

  openDeepDive(
    s.name,
    `${s.icon} ${s.era_label.toUpperCase()} · ${s.role.toUpperCase()}`,
    {
      story_paragraphs: s.story_paragraphs,
      juicy_facts: s.juicy_facts,
      mystic_vs_intellect: `${s.historical_lens} — ${s.takeaway}`,
    },
    era.color,
    {
      favKind: "saints",
      favId: s.id,
      quote: s.quote,
      metaTags: [`🗓 ${s.years}`, `📍 ${s.place}`, `✨ ${s.phenomena}`],
      relatedItems,
      relatedTitle: "🔗 Autres figures liées :",
      takeawayLabel: "🔬 Regard historique & recul :",
      sampleQuestions: s.sample_questions,
    }
  );
}

function setupMysticsView() {
  $$("#mystics-tabs .pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.mysticsTab = btn.dataset.mysttab;
      $$("#mystics-tabs .pill").forEach((p) => p.classList.toggle("active", p === btn));
      $("#mystics-panel-wall")?.classList.toggle("active", state.mysticsTab === "wall");
      $("#mystics-panel-criteria")?.classList.toggle("active", state.mysticsTab === "criteria");
    });
  });

  const inp = $("#saints-search-input");
  const clr = $("#saints-search-clear");
  inp?.addEventListener("input", (e) => {
    state.saintsQuery = e.target.value.trim().toLowerCase();
    clr?.classList.toggle("hidden", !state.saintsQuery);
    renderSaintsWall();
  });
  clr?.addEventListener("click", () => {
    if (inp) inp.value = "";
    state.saintsQuery = "";
    clr.classList.add("hidden");
    renderSaintsWall();
    inp?.focus();
  });

  $("#btn-random-saint")?.addEventListener("click", () => {
    const pool = getFilteredSaints();
    const list = pool.length ? pool : state.saintsOrdersData.saints;
    const pick = list[Math.floor(Math.random() * list.length)];
    if (pick) openSaintModal(pick.id);
  });

  renderSaintsEraPills();
  renderSaintsWall();
  renderMiracleCriteria();
}

function getFilteredSaints() {
  const all = state.saintsOrdersData?.saints || [];
  return all.filter((s) => {
    if (state.saintsEra !== "all" && s.era_id !== state.saintsEra) return false;
    if (state.saintsQuery) {
      const hay = `${s.name} ${s.era_label} ${s.years} ${s.place} ${s.role} ${s.tagline} ${s.quote} ${s.phenomena} ${s.historical_lens}`.toLowerCase();
      if (!hay.includes(state.saintsQuery)) return false;
    }
    return true;
  });
}

function renderSaintsEraPills() {
  const wrap = $("#saints-era-pills");
  if (!wrap || !state.saintsOrdersData) return;
  const total = state.saintsOrdersData.saints.length;
  wrap.innerHTML =
    `<button class="pill ${state.saintsEra === "all" ? "active" : ""}" data-sera="all">✨ Toutes les époques <span class="pill-count">${total}</span></button>` +
    state.saintsOrdersData.saint_eras
      .map((era) => {
        const count = state.saintsOrdersData.saints.filter((s) => s.era_id === era.id).length;
        return `<button class="pill ${state.saintsEra === era.id ? "active" : ""}" data-sera="${era.id}"><span style="color:${era.color}">●</span> ${esc(era.label)} <span class="pill-count">${count}</span></button>`;
      })
      .join("");
  wrap.querySelectorAll("[data-sera]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.saintsEra = btn.dataset.sera;
      renderSaintsEraPills();
      renderSaintsWall();
    });
  });
}

function renderSaintsWall() {
  const stage = $("#mystics-content");
  if (!stage || !state.saintsOrdersData) return;
  const filtered = getFilteredSaints();

  if (!filtered.length) {
    stage.innerHTML = `
      <div class="philo-empty">
        <div style="font-size:36px; margin-bottom:8px;">✨</div>
        <h3>Aucun saint trouvé pour « ${esc(state.saintsQuery)} »</h3>
        <p class="muted">Essayez un autre nom ou posez directement votre question à Gemini !</p>
        <div style="display:flex; gap:8px; justify-content:center; margin-top:14px; flex-wrap:wrap;">
          <button class="btn-ghost" id="btn-reset-saint-search">↻ Réinitialiser</button>
          <button class="btn-accent" id="btn-ask-free-saint">✨ Demander « ${esc(state.saintsQuery)} » à Gemini</button>
        </div>
        <div id="saint-free-status" class="deepdive-gemini-status" style="margin-top:8px;"></div>
      </div>
    `;
    $("#btn-reset-saint-search")?.addEventListener("click", () => {
      state.saintsEra = "all";
      state.saintsQuery = "";
      if ($("#saints-search-input")) $("#saints-search-input").value = "";
      $("#saints-search-clear")?.classList.add("hidden");
      renderSaintsEraPills();
      renderSaintsWall();
    });
    $("#btn-ask-free-saint")?.addEventListener("click", () => {
      const prompt = `Raconte-moi l'histoire vraie, les légendes et les anecdotes surprenantes à propos de « ${state.saintsQuery} » dans l'histoire des saints et mystiques européens, sans jargon.`;
      triggerGeminiAsk(prompt, $("#saint-free-status"), true);
    });
    return;
  }

  stage.innerHTML = state.saintsOrdersData.saint_eras
    .map((era) => {
      const items = filtered.filter((s) => s.era_id === era.id);
      if (!items.length) return "";
      return `
        <section class="philo-era-section" style="--era-color:${era.color}">
          <div class="philo-era-header">
            <div class="philo-era-num">${esc(era.num)}</div>
            <div class="philo-era-titles">
              <div class="philo-era-title-row">
                <h3>${esc(era.label)}</h3>
                <span class="philo-era-range">${esc(era.range)}</span>
                <span class="philo-era-badge">${items.length} figure${items.length > 1 ? "s" : ""}</span>
              </div>
              <p class="philo-era-sub">${esc(era.subtitle)}</p>
            </div>
          </div>
          <div class="philo-tiles-grid">
            ${items
              .map((s) => {
                const starred = isFav("saints", s.id);
                return `
                <article class="philo-tile" style="--tile-color:${era.color}" data-saint-id="${s.id}" tabindex="0" role="button">
                  <div class="philo-tile-top">
                    <div class="philo-monogram">${esc(s.icon)}</div>
                    <div class="philo-tile-meta">
                      <div class="philo-tile-dates">${esc(s.years)}</div>
                      <div class="philo-tile-place">📍 ${esc(s.place)}</div>
                    </div>
                    ${starred ? `<span class="philo-tile-star" title="Dans vos favoris">★</span>` : ""}
                  </div>
                  <h4 class="philo-tile-name">${esc(s.name)}</h4>
                  <div class="philo-tile-school">${esc(s.role)}</div>
                  <p class="philo-tile-tagline">${esc(s.tagline)}</p>
                  <div class="philo-tile-quote">${esc(s.quote)}</div>
                  <div class="philo-tile-foot">
                    <span>Histoire, phénomènes &amp; questions</span>
                    <span class="philo-tile-arrow">→</span>
                  </div>
                </article>
              `;
              })
              .join("")}
          </div>
        </section>
      `;
    })
    .join("");

  stage.querySelectorAll("[data-saint-id]").forEach((tile) => {
    const open = () => openSaintModal(tile.dataset.saintId);
    tile.addEventListener("click", open);
    tile.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
      }
    });
  });
}

function renderMiracleCriteria() {
  const el = $("#mystics-panel-criteria");
  if (!el) return;
  const crit = state.discovery.miracle_criteria;
  el.innerHTML = `
    <div style="max-width:920px; margin:0 auto;">
      <div class="interactive-box">
        <div class="drawer-kicker">ENQUÊTE MÉDICALE &amp; HISTORIQUE</div>
        <h3>${esc(crit.title)}</h3>
        <p class="muted" style="margin:6px 0 16px;">${esc(crit.intro)}</p>
        <ol class="criteria-list">
          ${crit.steps.map((st) => `<li>${esc(st)}</li>`).join("")}
        </ol>
      </div>
      <div class="deepdive-gemini-box">
        <div class="deepdive-gemini-label">✨ Une question sur les enquêtes médicales de Lourdes, les stigmates ou les miracles ?</div>
        <div class="deepdive-gemini-row">
          <input id="miracle-gemini-input" type="text" class="text-input" placeholder="Ex : Comment le Bureau médical de Lourdes enquête-t-il sur une guérison ?" />
          <button class="btn-accent" id="btn-miracle-gemini">✨ Poser à Gemini</button>
        </div>
        <div id="miracle-gemini-status" class="deepdive-gemini-status"></div>
      </div>
    </div>
  `;
  const ask = () => {
    const q = $("#miracle-gemini-input")?.value.trim();
    const prompt = q
      ? `À propos des enquêtes médicales et historiques sur les « miracles » (Lourdes, stigmates, procès de canonisation) : ${q}`
      : `Explique-moi concrètement comment le Bureau des Constatations Médicales de Lourdes et le Vatican enquêtent sur un cas de guérison inexpliquée, avec un exemple célèbre.`;
    triggerGeminiAsk(prompt, $("#miracle-gemini-status"), true);
  };
  $("#btn-miracle-gemini")?.addEventListener("click", ask);
  $("#miracle-gemini-input")?.addEventListener("keydown", (e) => { if (e.key === "Enter") ask(); });
}

/* ================= VIEW 3C-BIS: BRANCHES DU CHRISTIANISME, ORDRES & SOCIÉTÉS (26 TUILES) ================= */
function openFamilyModal(id) {
  const f = getFamily(id);
  if (!f) return;
  const cat = getFamilyCatObj(f.category_id);
  const relatedItems = (f.related || [])
    .map((rid) => getFamily(rid))
    .filter(Boolean)
    .map((rf) => ({
      label: rf.name,
      sub: getFamilyCatObj(rf.category_id).label.split(" ")[0],
      color: getFamilyCatObj(rf.category_id).color,
      onClick: () => openFamilyModal(rf.id),
    }));

  openDeepDive(
    f.name,
    `${f.icon || f.monogram} ${cat.label.toUpperCase()} · ${f.dates}`,
    {
      story_paragraphs: f.story_paragraphs,
      juicy_facts: f.juicy_facts,
      mystic_vs_intellect: f.key_diff,
    },
    cat.color,
    {
      familyId: f.id,
      metaTags: [`🗓 ${f.dates}`, `👤 ${f.founder}`],
      quote: f.motto,
      relatedItems,
      relatedTitle: "🔗 Branches, ordres ou courants liés :",
      takeawayLabel: "🎯 Ce qui les distingue vraiment des autres :",
      sampleQuestions: f.sample_questions,
    }
  );
}

function setupFamiliesView() {
  $$("#families-tabs .pill").forEach((btn) => {
    btn.addEventListener("click", () => switchFamiliesTab(btn.dataset.famtab));
  });

  const inp = $("#families-search-input");
  const clr = $("#families-search-clear");
  inp?.addEventListener("input", (e) => {
    state.familiesQuery = e.target.value.trim().toLowerCase();
    clr?.classList.toggle("hidden", !state.familiesQuery);
    renderFamiliesWall();
  });
  clr?.addEventListener("click", () => {
    if (inp) inp.value = "";
    state.familiesQuery = "";
    clr.classList.add("hidden");
    renderFamiliesWall();
    inp?.focus();
  });

  $("#btn-random-family")?.addEventListener("click", () => {
    const pool = getFilteredFamilies();
    const list = pool.length ? pool : state.saintsOrdersData.orders_branches;
    const pick = list[Math.floor(Math.random() * list.length)];
    if (pick) openFamilyModal(pick.id);
  });

  $("#btn-open-fam-compare")?.addEventListener("click", () => switchFamiliesTab("compare"));

  renderFamiliesCatPills();
  renderFamiliesWall();
  renderFamiliesComparator();
  renderMasonryPanel();
}

function switchFamiliesTab(tab) {
  state.familiesTab = tab;
  $$("#families-tabs .pill").forEach((p) => p.classList.toggle("active", p.dataset.famtab === tab));
  ["wall", "compare", "masonry"].forEach((t) => {
    $(`#families-panel-${t}`)?.classList.toggle("active", t === tab);
  });
  if (tab === "compare") renderFamiliesComparator();
}

function getFilteredFamilies() {
  const all = state.saintsOrdersData?.orders_branches || [];
  return all.filter((f) => {
    if (state.familiesCat !== "all" && f.category_id !== state.familiesCat) return false;
    if (state.familiesQuery) {
      const hay = `${f.name} ${f.dates} ${f.founder} ${f.motto} ${f.tagline} ${f.key_diff}`.toLowerCase();
      if (!hay.includes(state.familiesQuery)) return false;
    }
    return true;
  });
}

function renderFamiliesCatPills() {
  const wrap = $("#families-cat-pills");
  if (!wrap || !state.saintsOrdersData) return;
  const total = state.saintsOrdersData.orders_branches.length;
  wrap.innerHTML =
    `<button class="pill ${state.familiesCat === "all" ? "active" : ""}" data-fcat="all">⚜️ Tout afficher <span class="pill-count">${total}</span></button>` +
    state.saintsOrdersData.order_categories
      .map((cat) => {
        const count = state.saintsOrdersData.orders_branches.filter((f) => f.category_id === cat.id).length;
        return `<button class="pill ${state.familiesCat === cat.id ? "active" : ""}" data-fcat="${cat.id}"><span style="color:${cat.color}">●</span> ${esc(cat.label)} <span class="pill-count">${count}</span></button>`;
      })
      .join("");
  wrap.querySelectorAll("[data-fcat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.familiesCat = btn.dataset.fcat;
      renderFamiliesCatPills();
      renderFamiliesWall();
    });
  });
}

function renderFamiliesWall() {
  const stage = $("#families-content");
  if (!stage || !state.saintsOrdersData) return;
  const filtered = getFilteredFamilies();

  if (!filtered.length) {
    stage.innerHTML = `
      <div class="philo-empty">
        <div style="font-size:36px; margin-bottom:8px;">⚜️</div>
        <h3>Aucune branche ou ordre trouvé pour « ${esc(state.familiesQuery)} »</h3>
        <div style="display:flex; gap:8px; justify-content:center; margin-top:14px; flex-wrap:wrap;">
          <button class="btn-ghost" id="btn-reset-fam-search">↻ Réinitialiser</button>
          <button class="btn-accent" id="btn-ask-free-fam">✨ Poser « ${esc(state.familiesQuery)} » à Gemini</button>
        </div>
        <div id="fam-free-status" class="deepdive-gemini-status" style="margin-top:8px;"></div>
      </div>
    `;
    $("#btn-reset-fam-search")?.addEventListener("click", () => {
      state.familiesCat = "all";
      state.familiesQuery = "";
      if ($("#families-search-input")) $("#families-search-input").value = "";
      $("#families-search-clear")?.classList.add("hidden");
      renderFamiliesCatPills();
      renderFamiliesWall();
    });
    $("#btn-ask-free-fam")?.addEventListener("click", () => {
      const prompt = `Explique-moi clairement ce que sont « ${state.familiesQuery} » dans l'histoire du christianisme ou de l'ésotérisme européen : origine, croyances, différences avec les autres courants et anecdotes vraies.`;
      triggerGeminiAsk(prompt, $("#fam-free-status"), true);
    });
    return;
  }

  stage.innerHTML = state.saintsOrdersData.order_categories
    .map((cat) => {
      const items = filtered.filter((f) => f.category_id === cat.id);
      if (!items.length) return "";
      return `
        <section class="philo-era-section" style="--era-color:${cat.color}">
          <div class="philo-era-header">
            <div class="philo-era-num">${esc(cat.num)}</div>
            <div class="philo-era-titles">
              <div class="philo-era-title-row">
                <h3>${esc(cat.label)}</h3>
                <span class="philo-era-badge">${items.length} fiches</span>
              </div>
              <p class="philo-era-sub">${esc(cat.subtitle)}</p>
            </div>
          </div>
          <div class="philo-tiles-grid">
            ${items
              .map(
                (f) => `
              <article class="philo-tile" style="--tile-color:${cat.color}" data-fam-id="${f.id}" tabindex="0" role="button">
                <div class="philo-tile-top">
                  <div class="philo-monogram">${esc(f.icon || f.monogram)}</div>
                  <div class="philo-tile-meta">
                    <div class="philo-tile-dates">${esc(f.dates)}</div>
                    <div class="philo-tile-place">${esc(f.founder)}</div>
                  </div>
                </div>
                <h4 class="philo-tile-name">${esc(f.name)}</h4>
                <p class="philo-tile-tagline">${esc(f.tagline)}</p>
                <div class="philo-tile-quote">${esc(f.motto)}</div>
                <div class="philo-tile-foot">
                  <span>Décoder, comparer &amp; questionner</span>
                  <span class="philo-tile-arrow">→</span>
                </div>
              </article>
            `
              )
              .join("")}
          </div>
        </section>
      `;
    })
    .join("");

  stage.querySelectorAll("[data-fam-id]").forEach((tile) => {
    const open = () => openFamilyModal(tile.dataset.famId);
    tile.addEventListener("click", open);
    tile.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
      }
    });
  });
}

function renderFamiliesComparator() {
  const el = $("#families-panel-compare");
  if (!el || !state.saintsOrdersData) return;
  const { orders_branches, order_categories } = state.saintsOrdersData;
  const fA = getFamily(state.compareFamA) || orders_branches[0];
  const fB = getFamily(state.compareFamB) || orders_branches[1];
  const catA = getFamilyCatObj(fA.category_id);
  const catB = getFamilyCatObj(fB.category_id);

  const presets = [
    { a: "franciscains", b: "jesuites", label: "🕊 Franciscains vs 🧭 Jésuites" },
    { a: "franciscains", b: "dominicains", label: "🕊 Franciscains vs 📚 Dominicains" },
    { a: "catholiques", b: "orthodoxes", label: "⛪ Catholiques vs ☦️ Orthodoxes" },
    { a: "lutheriens", b: "baptistes", label: "📖 Luthériens vs 💧 Baptistes" },
    { a: "benedictins", b: "cisterciens", label: "📜 Bénédictins vs 🌾 Cisterciens" },
    { a: "templiers", b: "rose-croix", label: "⚔️ Templiers vs 🌹 Rose-Croix" },
  ];

  const makeOpts = (selId) =>
    order_categories
      .map(
        (cat) =>
          `<optgroup label="${esc(cat.label)}">${orders_branches
            .filter((o) => o.category_id === cat.id)
            .map((o) => `<option value="${o.id}" ${o.id === selId ? "selected" : ""}>${esc(o.name)} (${esc(o.dates)})</option>`)
            .join("")}</optgroup>`
      )
      .join("");

  const prompt = `Compare clairement et de façon vivante « ${fA.name} » et « ${fB.name} » : 1) leurs origines historiques, 2) leurs 4 plus grandes différences concrètes (croyances, mode de vie, symboles ou liturgie), 3) leurs points communs ou rivalités célèbres, avec des anecdotes vraies et sans jargon.`;

  el.innerHTML = `
    <div class="debate-studio">
      <div class="intro-banner">
        <strong>⚔️ Comparateur Express :</strong> sélectionnez n'importe quelles 2 branches, ordres monastiques ou sociétés ésotériques pour voir immédiatement ce qui les distingue — ou demander un comparatif complet à Gemini !
      </div>
      <div class="debate-presets">
        <span class="debate-presets-label">Comparaisons clés :</span>
        ${presets
          .map(
            (pr, i) => `<button class="pill ${state.compareFamA === pr.a && state.compareFamB === pr.b ? "active" : ""}" data-fpreset="${i}">${pr.label}</button>`
          )
          .join("")}
      </div>
      <div class="debate-arena">
        <div class="debate-fighter" style="--tile-color:${catA.color}">
          <div class="debate-fighter-label">Choix A</div>
          <select id="fam-cmp-a" class="select-input debate-select">${makeOpts(fA.id)}</select>
          <div class="debate-fighter-card" data-open-cmpfam="${fA.id}">
            <div class="philo-tile-top">
              <div class="philo-monogram">${esc(fA.icon || fA.monogram)}</div>
              <div>
                <div class="philo-tile-dates">${esc(fA.dates)}</div>
                <h4>${esc(fA.name)}</h4>
                <div class="philo-tile-school">${esc(fA.founder)}</div>
              </div>
            </div>
            <p class="philo-tile-tagline">${esc(fA.key_diff)}</p>
            <div class="philo-tile-quote">${esc(fA.motto)}</div>
          </div>
        </div>
        <div class="debate-vs-badge">VS</div>
        <div class="debate-fighter" style="--tile-color:${catB.color}">
          <div class="debate-fighter-label">Choix B</div>
          <select id="fam-cmp-b" class="select-input debate-select">${makeOpts(fB.id)}</select>
          <div class="debate-fighter-card" data-open-cmpfam="${fB.id}">
            <div class="philo-tile-top">
              <div class="philo-monogram">${esc(fB.icon || fB.monogram)}</div>
              <div>
                <div class="philo-tile-dates">${esc(fB.dates)}</div>
                <h4>${esc(fB.name)}</h4>
                <div class="philo-tile-school">${esc(fB.founder)}</div>
              </div>
            </div>
            <p class="philo-tile-tagline">${esc(fB.key_diff)}</p>
            <div class="philo-tile-quote">${esc(fB.motto)}</div>
          </div>
        </div>
      </div>
      <div class="interactive-box">
        <div class="drawer-kicker">COMPARATIF APPROFONDI</div>
        <div class="debate-prompt-preview" style="margin:8px 0 12px;">${esc(prompt)}</div>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <button class="btn-accent" id="btn-launch-fam-cmp">✨ Demander le duel comparatif à Gemini →</button>
          <button class="btn-ghost" id="btn-copy-fam-cmp">📋 Copier le prompt</button>
        </div>
        <div id="fam-cmp-status" class="deepdive-gemini-status" style="margin-top:8px;"></div>
      </div>
    </div>
  `;

  el.querySelectorAll("[data-fpreset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pr = presets[Number(btn.dataset.fpreset)];
      state.compareFamA = pr.a;
      state.compareFamB = pr.b;
      renderFamiliesComparator();
    });
  });
  $("#fam-cmp-a")?.addEventListener("change", (e) => { state.compareFamA = e.target.value; renderFamiliesComparator(); });
  $("#fam-cmp-b")?.addEventListener("change", (e) => { state.compareFamB = e.target.value; renderFamiliesComparator(); });
  el.querySelectorAll("[data-open-cmpfam]").forEach((c) => c.addEventListener("click", () => openFamilyModal(c.dataset.openCmpfam)));
  $("#btn-launch-fam-cmp")?.addEventListener("click", () => triggerGeminiAsk(prompt, $("#fam-cmp-status"), true));
  $("#btn-copy-fam-cmp")?.addEventListener("click", () => triggerGeminiAsk(prompt, $("#fam-cmp-status"), false));
}

function renderMasonryPanel() {
  const el = $("#families-panel-masonry");
  if (!el) return;
  el.innerHTML = `
    <div class="intro-banner">
      <strong>Les Symboles de la Franc-Maçonnerie décodés :</strong> comment les outils des bâtisseurs de cathédrales sont devenus les emblèmes d'un laboratoire philosophique au XVIIIe siècle.
    </div>
    <div class="cards-grid">
      ${state.symbols.freemasonry_symbols
        .map(
          (ms) => `
        <div class="sym-card">
          <div class="sym-card-head">
            <div class="sym-badge">${esc(ms.icon)}</div>
            <h3>${esc(ms.name)}</h3>
          </div>
          <p>${esc(ms.meaning)}</p>
        </div>
      `
        )
        .join("")}
    </div>
  `;
}

/* ================= VIEW 3C: BLAVATSKY (8 THÉORIES), SPIRITISME / BRÉSIL (8) & AVENTURIERS ================= */
function setupOrdersView() {
  $$("#orders-tabs .pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.ordersTab = btn.dataset.ordtab;
      $$("#orders-tabs .pill").forEach((p) => p.classList.toggle("active", p === btn));
      renderOrdersView();
    });
  });
  renderOrdersView();
}

function renderOrdersView() {
  const el = $("#orders-content");
  if (!el) return;
  const bs = state.blavatskySpiritismData;

  if (state.ordersTab === "blavatsky" && bs) {
    const hero = bs.blavatsky_hero;
    el.innerHTML = `
      <div class="dossier-hero-banner" style="--hero-color:#c084fc">
        <div class="drawer-kicker" style="color:#c084fc">🪷 DOSSIER COMPLET · TIRÉ DE VOS 9 LIVRES SUR BLAVATSKY</div>
        <h3>${esc(hero.title)}</h3>
        <p>${esc(hero.subtitle)}</p>
        <div class="bio-timeline-strip">
          ${hero.bio_highlights.map((b) => `<div class="bio-step">${esc(b)}</div>`).join("")}
        </div>
      </div>

      <div class="philo-tiles-grid" style="margin-bottom:26px;">
        ${bs.blavatsky_theories
          .map(
            (th) => `
          <article class="philo-tile" style="--tile-color:${th.color}" data-open-blav="${th.id}" tabindex="0" role="button">
            <div class="philo-tile-top">
              <div class="philo-monogram">${esc(th.icon)}</div>
              <div class="philo-tile-meta">
                <div class="philo-tile-dates">${esc(th.badge)}</div>
                <div class="philo-tile-place">📚 ${esc(th.source_book)}</div>
              </div>
            </div>
            <h4 class="philo-tile-name">${esc(th.name)}</h4>
            <p class="philo-tile-tagline">${esc(th.tagline)}</p>
            <div class="philo-tile-quote">${esc(th.quote)}</div>
            <div class="philo-tile-foot">
              <span>Lire la théorie, les scandales &amp; questionner</span>
              <span class="philo-tile-arrow">→</span>
            </div>
          </article>
        `
          )
          .join("")}
      </div>

      <div class="section-label" style="padding:4px 0 10px;">📚 Ses 6 ouvrages majeurs en un coup d'œil</div>
      <div class="cards-grid">
        ${state.symbols.blavatsky_works
          .map(
            (w) => `
          <div class="sym-card" style="border-top:3px solid #c084fc">
            <div class="sym-num" style="color:#c084fc">${esc(w.year)}</div>
            <h3>${esc(w.title)}</h3>
            <p>${esc(w.summary)}</p>
          </div>
        `
          )
          .join("")}
      </div>
    `;

    el.querySelectorAll("[data-open-blav]").forEach((tile) => {
      const open = () => {
        const th = bs.blavatsky_theories.find((x) => x.id === tile.dataset.openBlav);
        if (!th) return;
        openDeepDive(
          th.name,
          `🪷 HELENA BLAVATSKY · ${th.badge}`,
          {
            story_paragraphs: th.story_paragraphs,
            juicy_facts: th.juicy_facts,
            source_book: th.source_book,
          },
          th.color,
          {
            quote: th.quote,
            keyIdeas: th.key_ideas,
            keyIdeasTitle: "🔮 Ses théories & concepts clés",
            sampleQuestions: th.sample_questions,
          }
        );
      };
      tile.addEventListener("click", open);
      tile.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
    });
  } else if (state.ordersTab === "spiritism" && bs) {
    const hero = bs.spiritism_hero;
    el.innerHTML = `
      <div class="dossier-hero-banner" style="--hero-color:#34d399">
        <div class="drawer-kicker" style="color:#34d399">🇧🇷 DE PARIS AU BRÉSIL · HISTOIRE &amp; THÉORIES DU SPIRITISME</div>
        <h3>${esc(hero.title)}</h3>
        <p>${esc(hero.subtitle)}</p>
      </div>

      <div class="philo-tiles-grid">
        ${bs.spiritism_dossiers
          .map(
            (sp) => `
          <article class="philo-tile" style="--tile-color:${sp.color}" data-open-spir="${sp.id}" tabindex="0" role="button">
            <div class="philo-tile-top">
              <div class="philo-monogram">${esc(sp.icon)}</div>
              <div class="philo-tile-meta">
                <div class="philo-tile-dates">${esc(sp.badge)}</div>
              </div>
            </div>
            <h4 class="philo-tile-name">${esc(sp.name)}</h4>
            <p class="philo-tile-tagline">${esc(sp.tagline)}</p>
            <div class="philo-tile-quote">${esc(sp.quote)}</div>
            <div class="philo-tile-foot">
              <span>Lire toute l'histoire &amp; poser une question</span>
              <span class="philo-tile-arrow">→</span>
            </div>
          </article>
        `
          )
          .join("")}
      </div>
    `;

    el.querySelectorAll("[data-open-spir]").forEach((tile) => {
      const open = () => {
        const sp = bs.spiritism_dossiers.find((x) => x.id === tile.dataset.openSpir);
        if (!sp) return;
        openDeepDive(
          sp.name,
          `🔮 SPIRITISME & BRÉSIL · ${sp.badge}`,
          {
            story_paragraphs: sp.story_paragraphs,
            juicy_facts: sp.juicy_facts,
          },
          sp.color,
          {
            quote: sp.quote,
            keyIdeas: sp.key_ideas,
            keyIdeasTitle: "💡 Points clés à retenir",
            sampleQuestions: sp.sample_questions,
          }
        );
      };
      tile.addEventListener("click", open);
      tile.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
    });
  } else if (state.ordersTab === "dossiers") {
    el.innerHTML = `
      <div class="intro-banner">
        <strong>Aventuriers, canulars géniaux &amp; errances humaines :</strong> du Comte de Saint-Germain à Cagliostro, des procès de cochons du Moyen Âge aux querelles absurdes — cliquez sur chaque dossier pour aller plus loin !
      </div>

      <div class="apo-grid">
        ${state.discovery.secret_orders_dossiers
          .map(
            (o) => `
          <article class="apo-card clickable-card" style="border-top:3px solid ${o.color}" data-open-dossier="${o.id}">
            <div class="apo-head">
              <div class="epopee-icon" style="border-color:${o.color}55; background:${o.color}18">${o.icon}</div>
              <div>
                <div class="sym-num" style="color:${o.color}">${esc(o.badge)}</div>
                <h3>${esc(o.name)}</h3>
                <div class="apo-sub">🏷 ${esc(o.club_type)}</div>
              </div>
            </div>
            <div class="epopee-shift"><span>🔍 Question clé :</span> ${esc(o.secret_question)}</div>
            <div class="apo-vs">
              <div class="apo-vs-col">
                <div class="apo-vs-label">📚 Réalité historique</div>
                <div>${esc(o.reality)}</div>
              </div>
              <div class="apo-vs-col highlight">
                <div class="apo-vs-label">✨ Croustillant &amp; Mythes</div>
                <div>${esc(o.myths)}</div>
              </div>
            </div>
            <div class="card-cta-row">
              <button class="btn-accent" data-open-dossier="${o.id}">📖 Lire les histoires croustillantes →</button>
            </div>
          </article>
        `
          )
          .join("")}
      </div>
    `;
    el.querySelectorAll("[data-open-dossier]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const o = state.discovery.secret_orders_dossiers.find((x) => x.id === btn.dataset.openDossier);
        if (o) openDeepDive(o.name, `🎭 DOSSIER COMPLET · ${o.badge}`, o.deep_dive, o.color);
      });
    });
  }
}

/* ================= VIEW 4: LA BIBLE (22 RÉCITS & ACTEURS) & APOCRYPHES (10) ================= */
function openBibleStoryModal(story) {
  if (!story) return;
  const sec = state.bibleData.bible_sections.find((s) => s.id === story.section_id) || { label: "La Bible", color: "#d99b43" };
  openDeepDive(
    story.name,
    `${story.icon} ${sec.label.split(" — ")[0].toUpperCase()} · ${story.book_ref.toUpperCase()}`,
    {
      story_paragraphs: story.story_paragraphs,
      juicy_facts: story.juicy_facts,
    },
    sec.color,
    {
      quote: story.quote,
      metaTags: [`📖 ${story.book_ref}`, `👥 ${story.actors}`],
      keyIdeas: story.key_ideas,
      keyIdeasTitle: "💡 Clés de lecture & repères culturels",
      sampleQuestions: story.sample_questions,
    }
  );
}

function openApocryphaModal(t) {
  if (!t) return;
  openDeepDive(
    t.title,
    `${t.icon} APOCRYPHE & TEXTE ÉCARTÉ · ${t.date}`,
    {
      story_paragraphs: [
        ...(t.story_paragraphs || []),
        `⛪ Version officielle : ${t.compare_official} — 📜 Dans ce texte : ${t.compare_apocrypha}`,
      ],
      juicy_facts: t.juicy_facts || [],
      mystic_vs_intellect: t.status,
    },
    t.color,
    {
      quote: t.quote,
      metaTags: [`🗓 ${t.date}`, `🏷 ${t.status}`],
      takeawayLabel: "📌 Statut historique :",
      sampleQuestions: t.sample_questions,
    }
  );
}

function syncBibleShortcutNav(activeShortcut) {
  $$(".nav-subitem[data-bible-shortcut]").forEach((b) =>
    b.classList.toggle("active", state.activeView === "apocrypha" && b.dataset.bibleShortcut === activeShortcut)
  );
}

function switchBibleSubtab(tab) {
  state.apoTab = tab;
  const isReaderTab = tab === "reader" || tab === "psaumes" || tab === "cantique" || tab === "ethiopie" || tab === "apocryphes";
  $$("#apocrypha-tabs .pill").forEach((p) => p.classList.toggle("active", p.dataset.apotab === tab));
  $("#bible-studio-panel")?.classList.toggle("active", isReaderTab);
  $("#bible-glossary-panel")?.classList.toggle("active", tab === "glossary");
  const isLegacy = tab === "bible" || tab === "cards" || tab === "compare";
  $("#bible-legacy-panel")?.classList.toggle("active", isLegacy);

  if (tab === "psaumes" || tab === "cantique") {
    state.bibleInitialized = true;
    state.bibleTestament = "all";
    state.bibleNavQuery = "";
    if ($("#bible-nav-search")) $("#bible-nav-search").value = "";
    $("#bible-nav-clear")?.classList.add("hidden");
    $$("#bible-testament-pills .pill").forEach((p) => p.classList.toggle("active", p.dataset.btest === "all"));
    syncBibleShortcutNav(tab);
    const keepCh = state.bibleCurrentBookId === tab ? state.bibleCurrentChapterNum : 1;
    openBibleChapter(tab, keepCh, false).then(() => {
      const targetBtn = $(`#bible-books-list [data-toggle-bbook="${tab}"]`);
      targetBtn?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  } else if (tab === "ethiopie" || tab === "apocryphes") {
    state.bibleInitialized = true;
    state.bibleTestament = tab;
    state.bibleNavQuery = "";
    if ($("#bible-nav-search")) $("#bible-nav-search").value = "";
    $("#bible-nav-clear")?.classList.add("hidden");
    $$("#bible-testament-pills .pill").forEach((p) => p.classList.toggle("active", p.dataset.btest === tab));
    syncBibleShortcutNav(tab);
    const curMeta = getBibleBookMeta(state.bibleCurrentBookId);
    const defaultBook = tab === "ethiopie" ? "enoch-1" : "evangile-marie";
    const targetBook = curMeta && curMeta.testament === tab ? curMeta.id : defaultBook;
    const defaultCh = getBibleBookMeta(targetBook)?.chapters?.[0]?.num ?? 1;
    const keepCh = curMeta && curMeta.testament === tab ? state.bibleCurrentChapterNum : defaultCh;
    openBibleChapter(targetBook, keepCh, false);
  } else if (tab === "reader") {
    if (state.bibleTestament === "ethiopie" || state.bibleTestament === "apocryphes") {
      state.bibleTestament = "all";
      $$("#bible-testament-pills .pill").forEach((p) => p.classList.toggle("active", p.dataset.btest === "all"));
    }
    const curMeta = getBibleBookMeta(state.bibleCurrentBookId);
    if (curMeta && curMeta.apocryphal) {
      openBibleChapter("genese", 1, false);
    } else if (!state.bibleInitialized) {
      state.bibleInitialized = true;
      openBibleChapter(state.bibleCurrentBookId, state.bibleCurrentChapterNum, false);
    } else {
      renderBibleBooksList();
    }
    syncBibleShortcutNav(state.bibleCurrentBookId === "psaumes" || state.bibleCurrentBookId === "cantique" ? state.bibleCurrentBookId : null);
  } else if (tab === "glossary") {
    syncBibleShortcutNav(null);
    ensureBibleGlossaryAndRender();
  } else {
    syncBibleShortcutNav(null);
    $("#bible-toolbar")?.classList.toggle("hidden", tab === "compare");
    $("#bible-section-pills")?.classList.toggle("hidden", tab !== "bible" && tab !== "cards");
    renderBibleSectionPills();
    renderApocryphaView();
  }
}

function setupApocryphaView() {
  $$("#apocrypha-tabs .pill").forEach((btn) => {
    btn.addEventListener("click", () => switchBibleSubtab(btn.dataset.apotab));
  });

  const inp = $("#bible-search-input");
  const clr = $("#bible-search-clear");
  inp?.addEventListener("input", (e) => {
    state.bibleQuery = e.target.value.trim().toLowerCase();
    clr?.classList.toggle("hidden", !state.bibleQuery);
    renderApocryphaView();
  });
  clr?.addEventListener("click", () => {
    if (inp) inp.value = "";
    state.bibleQuery = "";
    clr.classList.add("hidden");
    renderApocryphaView();
    inp?.focus();
  });

  $("#btn-random-bible")?.addEventListener("click", () => {
    if (!state.bibleData) return;
    if (state.apoTab === "cards") {
      const list = state.bibleData.apocrypha_expanded;
      openApocryphaModal(list[Math.floor(Math.random() * list.length)]);
    } else {
      const list = state.bibleData.bible_stories;
      openBibleStoryModal(list[Math.floor(Math.random() * list.length)]);
    }
  });

  setupBibleStudio();
  renderBibleSectionPills();
  renderApocryphaView();
  switchBibleSubtab(state.apoTab);
}

/* ================= COMPLETE BIBLE STUDIO (NFC & BIBLE DE JÉRUSALEM) ================= */
async function getBibleBookData(bookId) {
  if (!state.bibleBookCache[bookId]) {
    state.bibleBookCache[bookId] = await fetchJson(`./data/bible/${bookId}.json`);
  }
  return state.bibleBookCache[bookId];
}

function getBibleBookMeta(bookId) {
  return state.bibleIndex?.books.find((b) => b.id === bookId);
}

function setBibleMobilePanel(panel) {
  const studio = $("#bible-studio");
  if (!studio) return;
  studio.dataset.mobilePanel = panel;
  $$("#bible-mobile-tabs .subtab").forEach((b) => b.classList.toggle("active", b.dataset.panel === panel));
  if (panel === "reader") closeStudioBrowserDrawers();
}

function syncBiblePaneClasses() {
  document.body.classList.toggle("hide-sidebar", state.hideSidebar);
  $("#bible-studio")?.classList.toggle("hide-browser", state.bibleHideBrowser);
  $("#btn-bible-toggle-sidebar")?.classList.toggle("is-hidden-pane", state.hideSidebar);
  $("#btn-bible-toggle-browser")?.classList.toggle("is-hidden-pane", state.bibleHideBrowser);
  $("#btn-bible-toggle-focus")?.classList.toggle("active", state.bibleFocus);
}

function setupBibleStudio() {
  if (!state.bibleIndex) return;

  // Mobile subtabs
  $$("#bible-mobile-tabs .subtab").forEach((btn) => {
    btn.addEventListener("click", () => setBibleMobilePanel(btn.dataset.panel));
  });

  // Testament pills
  $$("#bible-testament-pills .pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.bibleTestament = btn.dataset.btest;
      $$("#bible-testament-pills .pill").forEach((p) => p.classList.toggle("active", p === btn));
      renderBibleBooksList();
    });
  });

  // Book & chapter search
  const navInp = $("#bible-nav-search");
  const navClr = $("#bible-nav-clear");
  navInp?.addEventListener("input", (e) => {
    state.bibleNavQuery = e.target.value.trim().toLowerCase();
    navClr?.classList.toggle("hidden", !state.bibleNavQuery);
    renderBibleBooksList();
  });
  navClr?.addEventListener("click", () => {
    if (navInp) navInp.value = "";
    state.bibleNavQuery = "";
    navClr.classList.add("hidden");
    renderBibleBooksList();
    navInp?.focus();
  });

  // Translation switcher
  const syncTransBtns = () => {
    $$("#bible-trans-switch .trans-btn").forEach((b) =>
      b.classList.toggle("active", b.dataset.btrans === state.bibleTranslation)
    );
  };
  syncTransBtns();
  $$("#bible-trans-switch .trans-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.bibleTranslation = btn.dataset.btrans;
      syncTransBtns();
      saveStore();
      renderBibleChapter();
    });
  });

  // Pane & Focus toggles (Desktop side-by-side OR iPad slide-in drawer)
  $("#btn-bible-toggle-sidebar")?.addEventListener("click", () => {
    state.hideSidebar = !state.hideSidebar;
    state.bibleFocus = state.hideSidebar && state.bibleHideBrowser;
    syncBiblePaneClasses();
  });
  $("#btn-bible-toggle-browser")?.addEventListener("click", () => {
    if (isTabletDrawerViewport()) {
      const browser = $("#bible-studio-browser");
      const open = !browser?.classList.contains("drawer-open");
      closeMobileSidebar();
      browser?.classList.toggle("drawer-open", open);
      $("#studio-drawer-backdrop")?.classList.toggle("hidden", !open);
      $("#btn-bible-toggle-browser")?.classList.toggle("active", open);
      return;
    }
    state.bibleHideBrowser = !state.bibleHideBrowser;
    state.bibleFocus = state.hideSidebar && state.bibleHideBrowser;
    syncBiblePaneClasses();
  });
  $("#close-bible-browser-btn")?.addEventListener("click", closeStudioBrowserDrawers);
  $("#btn-bible-toggle-focus")?.addEventListener("click", () => {
    if (isTabletDrawerViewport()) {
      closeStudioBrowserDrawers();
      const collapsed = $("#view-apocrypha")?.classList.toggle("header-collapsed");
      state.bibleFocus = Boolean(collapsed);
      $("#btn-bible-toggle-focus")?.classList.toggle("active", state.bibleFocus);
      return;
    }
    state.bibleFocus = !state.bibleFocus;
    state.hideSidebar = state.bibleFocus;
    state.bibleHideBrowser = state.bibleFocus;
    $("#view-apocrypha")?.classList.toggle("header-collapsed", state.bibleFocus);
    syncBiblePaneClasses();
  });

  // Font size controls
  $("#bible-font-dec")?.addEventListener("click", () => {
    state.bibleSize = Math.max(13, state.bibleSize - 1.5);
    applyReaderFontVars();
    saveStore();
  });
  $("#bible-font-inc")?.addEventListener("click", () => {
    state.bibleSize = Math.min(30, state.bibleSize + 1.5);
    applyReaderFontVars();
    saveStore();
  });

  // Anchor / Bookmark buttons
  $("#btn-bible-anchor")?.addEventListener("click", () => {
    const firstVis = getVisibleBibleVerse();
    setBibleAnchor(state.bibleCurrentBookId, state.bibleCurrentChapterNum, firstVis);
  });
  $("#btn-bible-jump-anchor")?.addEventListener("click", () => jumpToBibleAnchor());

  // Favorite chapter
  $("#btn-bible-fav")?.addEventListener("click", () => {
    const key = `${state.bibleCurrentBookId}:${state.bibleCurrentChapterNum}`;
    toggleFav("bibleChapters", key);
    updateBibleHeaderButtons();
  });

  // Copy chapter
  $("#btn-bible-copy")?.addEventListener("click", () => copyCurrentBibleChapter());

  // Prev / Next chapter
  $("#btn-bible-prev")?.addEventListener("click", () => stepBibleChapter(-1));
  $("#btn-bible-next")?.addEventListener("click", () => stepBibleChapter(1));

  // Glossary search
  const glInp = $("#bible-glossary-search");
  const glClr = $("#bible-glossary-clear");
  glInp?.addEventListener("input", (e) => {
    state.bibleGlossaryQuery = e.target.value.trim().toLowerCase();
    glClr?.classList.toggle("hidden", !state.bibleGlossaryQuery);
    renderBibleGlossary();
  });
  glClr?.addEventListener("click", () => {
    if (glInp) glInp.value = "";
    state.bibleGlossaryQuery = "";
    glClr.classList.add("hidden");
    renderBibleGlossary();
    glInp?.focus();
  });

  renderBibleBooksList();
}

function getVisibleBibleVerse() {
  const rows = $$("#bible-chapter-body [data-bverse]");
  if (!rows.length) return "1";
  const bar = $("#bible-sticky-bar");
  const cutoff = (bar ? bar.getBoundingClientRect().bottom : 90) + 12;
  for (const r of rows) {
    if (r.getBoundingClientRect().bottom > cutoff) return r.dataset.bverse;
  }
  return rows[0].dataset.bverse || "1";
}

function setBibleAnchor(bookId, chapterNum, verse) {
  const meta = getBibleBookMeta(bookId);
  if (!meta) return;
  state.anchors.bible = {
    bookId,
    bookName: meta.name,
    chapterNum,
    verse: verse || "1",
    ts: Date.now(),
  };
  saveStore();
  renderBibleBooksList();
  renderBibleChapter(false);
  const btn = $("#btn-bible-anchor");
  if (btn) {
    if (btn._t) clearTimeout(btn._t);
    btn.classList.add("marked");
    btn.textContent = "🔖 Marqué !";
    btn._t = setTimeout(() => {
      btn.classList.remove("marked");
      btn.textContent = "🔖 Marquer";
    }, 1500);
  }
  if (verse) {
    const el = $(`#bible-chapter-body [data-bverse="${CSS.escape(String(verse))}"]`);
    if (el) {
      el.classList.remove("anchor-pulse");
      void el.offsetWidth;
      el.classList.add("anchor-pulse");
    }
  }
}

async function jumpToBibleAnchor() {
  const a = state.anchors?.bible;
  if (!a) return;
  switchView("apocrypha");
  switchBibleSubtab("reader");
  state.bibleExpandedBookId = a.bookId;
  await openBibleChapter(a.bookId, a.chapterNum, true);
  setTimeout(() => {
    const el = $(`#bible-chapter-body [data-bverse="${CSS.escape(String(a.verse || "1"))}"]`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.remove("anchor-pulse");
      void el.offsetWidth;
      el.classList.add("anchor-pulse");
    }
  }, 120);
}

function renderBibleBooksList() {
  const listEl = $("#bible-books-list");
  const metaEl = $("#bible-browser-meta");
  if (!listEl || !state.bibleIndex) return;

  const q = state.bibleNavQuery;
  const books = state.bibleIndex.books.filter((b) => {
    if (state.bibleTestament === "at" && b.testament !== "at") return false;
    if (state.bibleTestament === "nt" && b.testament !== "nt") return false;
    if (state.bibleTestament === "deutero" && !b.deuterocanonical) return false;
    if (state.bibleTestament === "ethiopie" && b.testament !== "ethiopie") return false;
    if (state.bibleTestament === "apocryphes" && b.testament !== "apocryphes") return false;
    return true;
  });

  if (q) {
    const bookHits = books.filter((b) =>
      `${b.name} ${b.short_name} ${b.summary}`.toLowerCase().includes(q)
    );
    const chapterHits = [];
    books.forEach((b) => {
      (b.chapters || []).forEach((ch) => {
        const hay = `${b.name} ${ch.num} ${ch.title} ${(ch.all_headings || []).join(" ")}`.toLowerCase();
        if (hay.includes(q)) {
          const matchTitle = (ch.all_headings || []).find((h) => h.toLowerCase().includes(q)) || ch.title || `Chapitre ${ch.num}`;
          chapterHits.push({ book: b, num: ch.num, title: matchTitle });
        }
      });
    });

    if (metaEl) metaEl.textContent = `${bookHits.length} livre(s) · ${chapterHits.length} chapitre(s) trouvé(s)`;
    if (!bookHits.length && !chapterHits.length) {
      listEl.innerHTML = `<p class="muted" style="padding:14px;">Aucun livre ou titre de chapitre pour « ${esc(q)} ».</p>`;
      return;
    }

    listEl.innerHTML = `
      ${bookHits.length ? `<div class="bible-group-hdr">Livres (${bookHits.length})</div>` : ""}
      ${bookHits
        .map(
          (b) => `
        <button class="bible-search-hit" data-jump-bible-book="${b.id}" data-jump-bible-ch="1">
          <div class="bible-search-hit-ref">${b.testament === "at" ? "Ancien Testament" : b.testament === "nt" ? "Nouveau Testament" : b.testament === "ethiopie" ? "🇪🇹 Éthiopie" : "📜 Apocryphes"} · ${b.chapter_count} ch.</div>
          <div class="bible-search-hit-title">${esc(b.name)}</div>
        </button>
      `
        )
        .join("")}
      ${chapterHits.length ? `<div class="bible-group-hdr" style="margin-top:8px;">Chapitres &amp; péricopes (${chapterHits.length})</div>` : ""}
      ${chapterHits
        .slice(0, 60)
        .map(
          (h) => `
        <button class="bible-search-hit" data-jump-bible-book="${h.book.id}" data-jump-bible-ch="${esc(h.num)}">
          <div class="bible-search-hit-ref">${esc(h.book.name)} · Ch. ${esc(h.num)}</div>
          <div class="bible-search-hit-title">${esc(h.title)}</div>
        </button>
      `
        )
        .join("")}
    `;

    listEl.querySelectorAll("[data-jump-bible-book]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const bid = btn.dataset.jumpBibleBook;
        const cnum = /^\d+$/.test(btn.dataset.jumpBibleCh) ? Number(btn.dataset.jumpBibleCh) : btn.dataset.jumpBibleCh;
        state.bibleExpandedBookId = bid;
        openBibleChapter(bid, cnum, true);
      });
    });
    return;
  }

  const totalCh = books.reduce((acc, b) => acc + b.chapter_count, 0);
  if (metaEl) metaEl.textContent = `${books.length} livres · ${fmtNum(totalCh)} chapitres`;

  const anchor = state.anchors?.bible;

  listEl.innerHTML = state.bibleIndex.groups
    .map((g) => {
      const gBooks = books.filter((b) => b.group_id === g.id);
      if (!gBooks.length) return "";
      return `
        <div class="bible-group-block">
          <div class="bible-group-hdr">
            <span>${g.icon} ${esc(g.label)} (${gBooks.length})</span>
            ${g.intro?.length ? `<button class="bible-group-info-btn" data-bible-group-info="${g.id}" title="Lire l'introduction de cette section">ⓘ Intro</button>` : ""}
          </div>
          ${gBooks
            .map((b) => {
              const isExp = state.bibleExpandedBookId === b.id;
              const isCurBook = state.bibleCurrentBookId === b.id;
              const hasBookAnchor = anchor && anchor.bookId === b.id;
              return `
                <div class="book-acc-item ${isExp ? "expanded" : ""}">
                  <button class="book-acc-header" data-toggle-bbook="${b.id}">
                    <span class="book-acc-dot" style="background:${g.color}"></span>
                    <div class="book-acc-info">
                      <div class="book-acc-title">
                        <span>${esc(b.name)}</span>
                        ${b.deuterocanonical ? `<span class="book-deut-tag">Deutéro.</span>` : ""}
                        ${b.testament === "ethiopie" ? `<span class="book-ethio-tag">Éthiopie</span>` : ""}
                        ${b.testament === "apocryphes" ? `<span class="book-apo-tag">Apocryphe</span>` : ""}
                        ${b.lang === "en" ? `<span class="book-lang-tag">EN</span>` : ""}
                        ${hasBookAnchor ? `<span class="book-anchor-badge">🔖 Ch. ${esc(anchor.chapterNum)}</span>` : ""}
                      </div>
                      <div class="book-acc-sub">${b.chapter_count} chapitre${b.chapter_count > 1 ? "s" : ""}${b.apocryphal ? (b.lang === "en" ? " · Texte intégral (EN)" : " · Texte intégral (FR)") : b.has_jerusalem ? " · NFC & Jérusalem" : " · NFC"}</div>
                    </div>
                    <span class="book-acc-chevron">${isExp ? "▾" : "▸"}</span>
                  </button>
                  ${
                    isExp
                      ? `<div class="bible-ch-grid">
                          <button class="bible-ch-btn bible-ch-intro-btn" data-open-bintro="${b.id}">📘 ${b.apocryphal ? "Présentation & Contexte" : "Présentation du livre (NFC)"}</button>
                          ${(b.chapters || [])
                            .map((ch) => {
                              const isAct = isCurBook && String(state.bibleCurrentChapterNum) === String(ch.num) && !state.bibleShowIntro;
                              const isAnch = hasBookAnchor && String(anchor.chapterNum) === String(ch.num);
                              return `<button class="bible-ch-btn ${isAct ? "active" : ""} ${isAnch ? "has-anchor" : ""}" data-open-bch="${b.id}" data-bchnum="${esc(ch.num)}" title="${esc(ch.title || `Chapitre ${ch.num}`)}">${esc(ch.num)}</button>`;
                            })
                            .join("")}
                        </div>`
                      : ""
                  }
                </div>
              `;
            })
            .join("")}
        </div>
      `;
    })
    .join("");

  listEl.querySelectorAll("[data-bible-group-info]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const g = state.bibleIndex.groups.find((x) => x.id === btn.dataset.bibleGroupInfo);
      if (!g || !g.intro?.length) return;
      const paras = g.intro.flatMap((sec) => [`— ${sec.heading} —`, ...sec.paragraphs]);
      openDeepDive(g.label, `${g.icon} INTRODUCTION BIBLIQUE (NFC)`, { story_paragraphs: paras }, g.color);
    });
  });

  listEl.querySelectorAll("[data-toggle-bbook]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const bid = btn.dataset.toggleBbook;
      if (state.bibleExpandedBookId === bid) {
        state.bibleExpandedBookId = null;
        renderBibleBooksList();
      } else {
        state.bibleExpandedBookId = bid;
        const firstCh = getBibleBookMeta(bid)?.chapters?.[0]?.num ?? 1;
        const anchorCh = anchor && anchor.bookId === bid ? anchor.chapterNum : firstCh;
        openBibleChapter(bid, anchorCh, false);
      }
    });
  });

  listEl.querySelectorAll("[data-open-bintro]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const bid = btn.dataset.openBintro;
      state.bibleShowIntro = true;
      state.bibleCurrentBookId = bid;
      await getBibleBookData(bid);
      renderBibleBooksList();
      renderBibleChapter(true);
      setBibleMobilePanel("reader");
    });
  });

  listEl.querySelectorAll("[data-open-bch]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const bid = btn.dataset.openBch;
      const raw = btn.dataset.bchnum;
      const cnum = /^\d+$/.test(raw) ? Number(raw) : raw;
      state.bibleShowIntro = false;
      openBibleChapter(bid, cnum, true);
    });
  });
}

async function openBibleChapter(bookId, chapterNum, switchMobile = false) {
  const bodyEl = $("#bible-chapter-body");
  if (!state.bibleBookCache[bookId] && bodyEl) {
    bodyEl.innerHTML = `<div class="empty-reader"><p>Chargement du livre…</p></div>`;
  }
  const book = await getBibleBookData(bookId);
  if (!book) return;
  const found = book.chapters.find((c) => String(c.num) === String(chapterNum)) || book.chapters[0];
  state.bibleCurrentBookId = book.id;
  state.bibleExpandedBookId = book.id;
  state.bibleCurrentChapterNum = found.num;
  state.bibleShowIntro = false;
  if (state.apoTab === "reader" || state.apoTab === "psaumes" || state.apoTab === "cantique" || state.apoTab === "ethiopie" || state.apoTab === "apocryphes") {
    const activeTab =
      book.id === "psaumes" ? "psaumes"
      : book.id === "cantique" ? "cantique"
      : book.testament === "ethiopie" ? "ethiopie"
      : book.testament === "apocryphes" ? "apocryphes"
      : "reader";
    state.apoTab = activeTab;
    $$("#apocrypha-tabs .pill").forEach((p) => p.classList.toggle("active", p.dataset.apotab === activeTab));
    syncBibleShortcutNav(activeTab === "reader" ? null : activeTab);
  }
  renderBibleBooksList();
  renderBibleChapter(true);
  if (switchMobile) setBibleMobilePanel("reader");
}

function getAdjacentBibleTarget(delta) {
  const books = state.bibleIndex?.books || [];
  const bIdx = books.findIndex((b) => b.id === state.bibleCurrentBookId);
  if (bIdx < 0) return null;
  const curMeta = books[bIdx];
  const chs = curMeta.chapters || [];
  const cIdx = chs.findIndex((c) => String(c.num) === String(state.bibleCurrentChapterNum));
  if (cIdx < 0) return null;
  const nextCIdx = cIdx + delta;
  if (nextCIdx >= 0 && nextCIdx < chs.length) {
    return { bookId: curMeta.id, chapterNum: chs[nextCIdx].num, label: `${curMeta.short_name} ${chs[nextCIdx].num}` };
  }
  const nextBIdx = bIdx + delta;
  if (nextBIdx >= 0 && nextBIdx < books.length) {
    const nb = books[nextBIdx];
    const targetCh = delta > 0 ? nb.chapters[0] : nb.chapters[nb.chapters.length - 1];
    if (targetCh) return { bookId: nb.id, chapterNum: targetCh.num, label: `${nb.short_name} ${targetCh.num}` };
  }
  return null;
}

function stepBibleChapter(delta) {
  const t = getAdjacentBibleTarget(delta);
  if (t) openBibleChapter(t.bookId, t.chapterNum, false);
}

function updateBibleHeaderButtons() {
  const prevT = getAdjacentBibleTarget(-1);
  const nextT = getAdjacentBibleTarget(1);
  const prevBtn = $("#btn-bible-prev");
  const nextBtn = $("#btn-bible-next");
  if (prevBtn) {
    prevBtn.disabled = !prevT;
    prevBtn.title = prevT ? `Précédent : ${prevT.label}` : "Début de la Bible";
  }
  if (nextBtn) {
    nextBtn.disabled = !nextT;
    nextBtn.title = nextT ? `Suivant : ${nextT.label}` : "Fin de la Bible";
  }
  const favKey = `${state.bibleCurrentBookId}:${state.bibleCurrentChapterNum}`;
  const faved = isFav("bibleChapters", favKey);
  const favBtn = $("#btn-bible-fav");
  if (favBtn) {
    favBtn.classList.toggle("saved", faved);
    favBtn.textContent = faved ? "★ Favori" : "☆ Favori";
  }
  const jumpBtn = $("#btn-bible-jump-anchor");
  const a = state.anchors?.bible;
  if (jumpBtn) {
    if (!a) {
      jumpBtn.classList.add("hidden");
    } else {
      jumpBtn.classList.remove("hidden");
      jumpBtn.textContent =
        a.bookId === state.bibleCurrentBookId && String(a.chapterNum) === String(state.bibleCurrentChapterNum)
          ? `↵ v. ${a.verse}`
          : `↵ ${getBibleBookMeta(a.bookId)?.short_name || a.bookName} ${a.chapterNum}`;
    }
  }
}

function formatBibleText(str) {
  return esc(str).replace(
    /\{\{fn:(\d+)\}\}/g,
    (_, n) => `<sup class="fn-ref" id="fn-call-${n}" data-jump-fn="${n}" title="Voir la note ${n}">${n}</sup>`
  );
}

function renderBibleChapter(scrollTop = false) {
  const book = state.bibleBookCache[state.bibleCurrentBookId];
  const topEl = $("#bible-reader-topbar");
  const bodyEl = $("#bible-chapter-body");
  if (!book || !topEl || !bodyEl) return;

  const group = state.bibleIndex.groups.find((g) => g.id === book.group_id);
  const ch = book.chapters.find((c) => String(c.num) === String(state.bibleCurrentChapterNum)) || book.chapters[0];
  const anchor = state.anchors?.bible;
  const isAnchorCh = anchor && anchor.bookId === book.id && String(anchor.chapterNum) === String(ch.num);

  // Sync translation buttons availability
  const isApo = Boolean(book.apocryphal);
  const hasJer = !isApo && ch.jer && ch.jer.length > 0;
  const effTrans = isApo ? "nfc" : (!hasJer && state.bibleTranslation !== "nfc" ? "nfc" : state.bibleTranslation);
  const transSwitchEl = $("#bible-trans-switch");
  if (transSwitchEl) transSwitchEl.classList.toggle("hidden", isApo);

  updateBibleHeaderButtons();

  // Topbar with chapter dropdown & Book Intro toggle
  const introOption = book.intro?.length
    ? `<option value="__intro__" ${state.bibleShowIntro ? "selected" : ""}>📘 Introduction du livre</option>`
    : "";
  const chOptions =
    introOption +
    book.chapters
      .map(
        (c) =>
          `<option value="${esc(c.num)}" ${!state.bibleShowIntro && String(c.num) === String(ch.num) ? "selected" : ""}>Ch. ${esc(c.num)}${c.title ? ` — ${esc(c.title.slice(0, 42))}` : ""}</option>`
      )
      .join("");

  topEl.innerHTML = `
    <div>
      <div class="reader-kicker">${group ? `${group.icon} ${esc(group.label)}` : "LA BIBLE"}${book.deuterocanonical ? " · DEUTÉROCANONIQUE" : ""}${isApo ? (book.testament === "ethiopie" ? " · TRADITION D'ÉTHIOPIE" : " · TEXTE APOCRYPHE") : ""}</div>
      <h2>${esc(book.name)}${state.bibleShowIntro ? " — Présentation" : ` · Chapitre ${esc(ch.num)}`}</h2>
      <div class="reader-submeta">
        ${
          state.bibleShowIntro
            ? (isApo ? esc(book.source_label || "Présentation historique et contexte") : "Introduction historique, littéraire et théologique (édition NFC)")
            : `${ch.title ? `<strong>${esc(ch.title)}</strong> · ` : ""}${isApo ? esc(book.source_label || "Texte intégral") : effTrans === "nfc" ? "Nouvelle Français Courant (NFC)" : effTrans === "jer" ? "Bible de Jérusalem" : "Comparaison NFC ↔ Bible de Jérusalem"}${ch.notes?.length ? ` · ${ch.notes.length} note${ch.notes.length > 1 ? "s" : ""}` : ""}`
        }
      </div>
    </div>
    <div class="reader-topbar-actions">
      <select id="bible-ch-select" class="select-input" style="max-width:240px; font-size:12px;">${chOptions}</select>
      ${
        book.intro?.length
          ? `<button id="btn-toggle-book-intro" class="${state.bibleShowIntro ? "btn-accent" : "btn-ghost compact"}">${state.bibleShowIntro ? "📖 Lire le chapitre" : "📘 Intro du livre"}</button>`
          : ""
      }
    </div>
  `;

  $("#bible-ch-select")?.addEventListener("change", (e) => {
    const v = e.target.value;
    if (v === "__intro__") {
      state.bibleShowIntro = true;
      renderBibleBooksList();
      renderBibleChapter(true);
      return;
    }
    state.bibleShowIntro = false;
    openBibleChapter(book.id, /^\d+$/.test(v) ? Number(v) : v, false);
  });
  $("#btn-toggle-book-intro")?.addEventListener("click", () => {
    state.bibleShowIntro = !state.bibleShowIntro;
    renderBibleBooksList();
    renderBibleChapter(true);
  });

  // Render Book Introduction view if requested
  if (state.bibleShowIntro) {
    bodyEl.innerHTML = `
      <div class="reader-inner">
        <div class="bible-intro-card">
          ${(book.intro || [])
            .map(
              (sec) => `
            <h3>${esc(sec.heading)}</h3>
            ${(sec.paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join("")}
          `
            )
            .join("")}
        </div>
        <div class="reader-chapter-footer">
          <button class="btn-accent" id="btn-start-reading-ch">📖 Lire ${esc(book.name)} — Chapitre ${esc(ch.num)} →</button>
        </div>
      </div>
    `;
    $("#btn-start-reading-ch")?.addEventListener("click", () => {
      state.bibleShowIntro = false;
      renderBibleBooksList();
      renderBibleChapter(true);
    });
    if (scrollTop) bodyEl.scrollTop = 0;
    return;
  }

  // Build heading map by verse number
  const headingsByV = {};
  (ch.headings || []).forEach((h) => {
    const key = String(h.v);
    if (!headingsByV[key]) headingsByV[key] = [];
    headingsByV[key].push(h.text);
  });

  let versesHtml = "";
  if (!isApo && !hasJer && state.bibleTranslation !== "nfc") {
    versesHtml += `<div class="intro-banner" style="margin-bottom:14px;">Ce texte deutérocanonique grec est issu de l'édition <strong>NFC</strong> (non présent séparément dans la Bible de Jérusalem). Affichage en NFC.</div>`;
  }

  if (effTrans === "both") {
    // Side-by-side aligned by verse number
    const nfcMap = {};
    const jerMap = {};
    const order = [];
    const seen = new Set();
    (ch.nfc || []).forEach((v) => {
      if (v.v === "0" && /^\(\d+\)$/.test(v.t.trim())) return; // skip bare Septuagint psalm number
      const k = String(v.v);
      nfcMap[k] = nfcMap[k] ? `${nfcMap[k]} ${v.t}` : v.t;
      if (!seen.has(k)) { seen.add(k); order.push(k); }
    });
    (ch.jer || []).forEach((v) => {
      const k = String(v.v);
      jerMap[k] = jerMap[k] ? `${jerMap[k]} ${v.t}` : v.t;
      if (!seen.has(k)) { seen.add(k); order.push(k); }
    });

    versesHtml += `
      <div class="bible-parallel-head">
        <div>Nouvelle Français Courant (NFC)</div>
        <div>La Bible de Jérusalem</div>
      </div>
    `;
    order.forEach((vk) => {
      if (headingsByV[vk]) {
        headingsByV[vk].forEach((ht) => {
          versesHtml += `<h3 class="bible-pericope">${formatBibleText(ht)}</h3>`;
        });
      }
      const marked = isAnchorCh && String(anchor.verse) === vk;
      versesHtml += `
        <div class="bible-parallel-row ${marked ? "has-anchor" : ""}" data-bverse="${esc(vk)}">
          <div class="bible-parallel-cell">
            <span class="bible-parallel-v" data-pin-bverse="${esc(vk)}" title="Marquer le verset ${esc(vk)}">${vk === "0" ? "✦" : esc(vk)}</span>
            <span>${nfcMap[vk] ? formatBibleText(nfcMap[vk]) : `<span class="muted">—</span>`}</span>
          </div>
          <div class="bible-parallel-cell">
            <span class="bible-parallel-v" data-pin-bverse="${esc(vk)}" title="Marquer le verset ${esc(vk)}">${vk === "0" ? "✦" : esc(vk)}</span>
            <span>${jerMap[vk] ? formatBibleText(jerMap[vk]) : `<span class="muted">—</span>`}</span>
          </div>
        </div>
      `;
    });
  } else {
    const list = effTrans === "jer" ? ch.jer : ch.nfc;
    const isProse = isApo && book.format === "prose";
    (list || []).forEach((v, idx) => {
      const vk = String(v.v);
      if (vk === "0" && /^\(\d+\)$/.test(v.t.trim())) return;
      if (headingsByV[vk]) {
        headingsByV[vk].forEach((ht) => {
          versesHtml += `<h3 class="bible-pericope">${formatBibleText(ht)}</h3>`;
        });
        // Prevent duplicate printing if two verses share key
        delete headingsByV[vk];
      }
      // Also attach any heading placed before "0" onto verse 1 if no verse 0 exists
      if (idx === 0 && headingsByV["0"]) {
        headingsByV["0"].forEach((ht) => {
          versesHtml += `<h3 class="bible-pericope">${formatBibleText(ht)}</h3>`;
        });
        delete headingsByV["0"];
      }
      const marked = isAnchorCh && String(anchor.verse) === vk;
      if (isProse) {
        versesHtml += `
          <div class="apo-prose-row ${marked ? "has-anchor" : ""}" data-bverse="${esc(vk)}">
            <span class="apo-prose-pin" data-pin-bverse="${esc(vk)}" title="Cliquer pour marquer ce paragraphe (🔖)">¶</span>
            <div>
              ${marked ? `<div class="anchor-ribbon-tag">🔖 Marque-page</div>` : ""}
              ${formatBibleText(v.t)}
            </div>
          </div>
        `;
      } else {
        versesHtml += `
          <div class="bible-verse-row ${marked ? "has-anchor" : ""}" data-bverse="${esc(vk)}">
            <span class="bible-verse-num" data-pin-bverse="${esc(vk)}" title="Cliquer pour marquer ce verset (🔖)">${vk === "0" ? "✦" : esc(vk)}</span>
            <div class="${vk === "0" ? "bible-verse-sup" : ""}">
              ${marked ? `<div class="anchor-ribbon-tag">🔖 Marque-page</div>` : ""}
              ${formatBibleText(v.t)}
            </div>
          </div>
        `;
      }
    });
  }

  // Explanatory notes attached to this chapter (NFC / Apocrypha footnotes)
  const notesHtml = ch.notes?.length
    ? `
      <section class="bible-notes-box">
        <h3>📝 Notes explicatives &amp; contexte (${ch.notes.length})</h3>
        <div class="bible-notes-list">
          ${ch.notes
            .map((n) => {
              const isFn = n.kind === "fn";
              return `
            <div class="bible-note-item" ${isFn ? `id="bible-note-${esc(n.ref)}"` : ""}>
              <div class="bible-note-ref ${isFn ? "fn-note-ref" : ""}" ${isFn ? `data-jump-fn-back="${esc(n.ref)}" title="Revenir à l'appel de note ${esc(n.ref)} dans le texte"` : ""}>${isFn ? `Note ${esc(n.ref)} ↑` : `v. ${esc(n.ref)}`}</div>
              <div>${esc(n.text)}</div>
            </div>
          `;
            })
            .join("")}
        </div>
      </section>
    `
    : "";

  const prevT = getAdjacentBibleTarget(-1);
  const nextT = getAdjacentBibleTarget(1);

  bodyEl.innerHTML = `
    <div class="reader-inner ${effTrans === "both" ? "wide" : ""}">
      ${versesHtml}
      ${notesHtml}
      <div class="reader-chapter-footer">
        <button class="btn-ghost" id="btn-bfoot-prev" ${prevT ? "" : "disabled"}>← ${prevT ? esc(prevT.label) : "Début"}</button>
        <button class="btn-accent" id="btn-bfoot-gemini">✨ Approfondir ${esc(book.short_name)} ${esc(ch.num)} avec Gemini →</button>
        <button class="btn-ghost" id="btn-bfoot-next" ${nextT ? "" : "disabled"}>${nextT ? esc(nextT.label) : "Fin"} →</button>
        <div id="bible-gemini-status" class="reader-gemini-status"></div>
      </div>
    </div>
  `;

  bodyEl.querySelectorAll("[data-pin-bverse]").forEach((el) => {
    el.addEventListener("click", () => setBibleAnchor(book.id, ch.num, el.dataset.pinBverse));
  });
  bodyEl.querySelectorAll("[data-jump-fn]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      const target = $(`#bible-note-${CSS.escape(el.dataset.jumpFn)}`);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "center" });
        target.classList.remove("fn-pulse");
        void target.offsetWidth;
        target.classList.add("fn-pulse");
      }
    });
  });
  bodyEl.querySelectorAll("[data-jump-fn-back]").forEach((el) => {
    el.addEventListener("click", () => {
      const target = $(`#fn-call-${CSS.escape(el.dataset.jumpFnBack)}`);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "center" });
        target.classList.remove("fn-pulse");
        void target.offsetWidth;
        target.classList.add("fn-pulse");
      }
    });
  });
  $("#btn-bfoot-prev")?.addEventListener("click", () => stepBibleChapter(-1));
  $("#btn-bfoot-next")?.addEventListener("click", () => stepBibleChapter(1));
  $("#btn-bfoot-gemini")?.addEventListener("click", () => {
    const prompt = isApo
      ? `Je viens de lire ${book.name}, chapitre ${ch.num}${ch.title ? ` (« ${ch.title} »)` : ""} (${book.source_label || "texte apocryphe"}). Peux-tu m'expliquer ce passage de façon historique, claire et nuancée : contexte d'écriture, liens avec la Bible officielle et la tradition éthiopienne/gnostique, symboles clés et ce qu'il faut en retenir ?`
      : `Je viens de lire ${book.name}, chapitre ${ch.num}${ch.title ? ` (« ${ch.title} »)` : ""} dans la Bible (NFC et Bible de Jérusalem). Peux-tu m'aider à bien comprendre ce chapitre de manière sérieuse, nuancée et fidèle au texte : contexte historique, sens profond, images ou expressions hébraïques/grecques clés, et ce qu'il faut en retenir ?`;
    triggerGeminiAsk(prompt, $("#bible-gemini-status"), true);
  });

  if (scrollTop) bodyEl.scrollTop = 0;
}

function copyCurrentBibleChapter() {
  const book = state.bibleBookCache[state.bibleCurrentBookId];
  if (!book) return;
  const ch = book.chapters.find((c) => String(c.num) === String(state.bibleCurrentChapterNum));
  if (!ch) return;
  const list = !book.apocryphal && state.bibleTranslation === "jer" && ch.jer?.length ? ch.jer : ch.nfc;
  const label = book.apocryphal ? (book.source_label || "Texte intégral") : (state.bibleTranslation === "jer" && ch.jer?.length ? "Bible de Jérusalem" : "NFC");
  const text = `${book.name} — Chapitre ${ch.num} (${label})\n\n` + list.map((v) => book.format === "prose" ? v.t : `${v.v} ${v.t}`).join(book.format === "prose" ? "\n\n" : "\n");
  copyTextSafe(text);
  const btn = $("#btn-bible-copy");
  if (btn) {
    btn.textContent = "✓ Copié !";
    setTimeout(() => { btn.textContent = "⧉ Copier"; }, 1600);
  }
}

async function ensureBibleGlossaryAndRender() {
  if (!state.bibleGlossary) {
    const el = $("#bible-glossary-content");
    if (el) el.innerHTML = `<div class="empty-reader"><p>Chargement du glossaire biblique…</p></div>`;
    state.bibleGlossary = await fetchJson("./data/bible_glossary.json");
  }
  renderBibleGlossary();
}

function renderBibleGlossary() {
  const el = $("#bible-glossary-content");
  if (!el || !state.bibleGlossary) return;
  const q = state.bibleGlossaryQuery;
  const entries = state.bibleGlossary.entries.filter((e) => {
    if (!q) return true;
    return `${e.term} ${e.definition}`.toLowerCase().includes(q);
  });
  const countEl = $("#bible-glossary-count");
  if (countEl) countEl.textContent = `${entries.length} terme${entries.length > 1 ? "s" : ""}`;
  if (!entries.length) {
    el.innerHTML = `<div class="empty-reader"><p>Aucun terme trouvé pour « ${esc(q)} ».</p></div>`;
    return;
  }
  el.innerHTML = `
    <div class="glossary-grid">
      ${entries
        .map(
          (e) => `
        <article class="glossary-card">
          <h3 class="glossary-term">${esc(e.term)}</h3>
          <p class="glossary-def">${esc(e.definition)}</p>
        </article>
      `
        )
        .join("")}
    </div>
  `;
}

/* ================= VIEW 4B: PRIÈRES TRADITIONNELLES (FR / LATIN / ITALIANO) ================= */
function getEffectivePrayerLang(prayerId) {
  if (state.prayerLang === "all") return "all";
  return state.prayerCardLangOverrides[prayerId] || state.prayerLang || "fr";
}

function getPrayerTitleForLang(p, lang) {
  if (lang === "la") return p.latin_title || p.title;
  if (lang === "it") return p.it_title || p.title;
  return p.title;
}

function getPrayerTextForLang(p, lang) {
  if (lang === "la") return p.text_la || p.text;
  if (lang === "it") return p.text_it || p.text;
  return p.text;
}

function setupPrayersView() {
  if (!state.prayersData) return;
  const syncLangBtns = () => {
    $$("#prayers-lang-switch .trans-btn").forEach((b) =>
      b.classList.toggle("active", b.dataset.plang === state.prayerLang)
    );
  };
  syncLangBtns();
  $$("#prayers-lang-switch .trans-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.prayerLang = btn.dataset.plang;
      state.prayerCardLangOverrides = {};
      syncLangBtns();
      saveStore();
      renderPrayersView();
    });
  });

  const inp = $("#prayers-search-input");
  const clr = $("#prayers-search-clear");
  inp?.addEventListener("input", (e) => {
    state.prayersQuery = e.target.value.trim().toLowerCase();
    clr?.classList.toggle("hidden", !state.prayersQuery);
    renderPrayersView();
  });
  clr?.addEventListener("click", () => {
    if (inp) inp.value = "";
    state.prayersQuery = "";
    clr.classList.add("hidden");
    renderPrayersView();
    inp?.focus();
  });
  $("#prayers-font-dec")?.addEventListener("click", () => {
    state.prayerSize = Math.max(13, state.prayerSize - 1.5);
    applyReaderFontVars();
    saveStore();
  });
  $("#prayers-font-inc")?.addEventListener("click", () => {
    state.prayerSize = Math.min(28, state.prayerSize + 1.5);
    applyReaderFontVars();
    saveStore();
  });
  $("#btn-random-prayer")?.addEventListener("click", () => {
    const list = state.prayersData.prayers;
    if (!list.length) return;
    openPrayerModal(list[Math.floor(Math.random() * list.length)]);
  });
  renderPrayersView();
}

function openPrayerModal(p) {
  if (!p) return;
  const lang = getEffectivePrayerLang(p.id);
  const paras =
    lang === "all"
      ? [
          `🇫🇷 FRANÇAIS — ${p.title}`,
          ...p.text.split(/\n\n+/).map((b) => b.trim()).filter(Boolean),
          `🏛 LATIN — ${p.latin_title || p.title}`,
          ...(p.text_la || p.text).split(/\n\n+/).map((b) => b.trim()).filter(Boolean),
          `🇮🇹 ITALIANO — ${p.it_title || p.title}`,
          ...(p.text_it || p.text).split(/\n\n+/).map((b) => b.trim()).filter(Boolean),
        ]
      : getPrayerTextForLang(p, lang).split(/\n\n+/).map((blk) => blk.trim()).filter(Boolean);

  const langTag = lang === "la" ? "🏛 Latin" : lang === "it" ? "🇮🇹 Italiano" : lang === "all" ? "✦ FR · Latin · Italiano" : "🇫🇷 Français";
  openDeepDive(
    getPrayerTitleForLang(p, lang === "all" ? "fr" : lang),
    `${p.icon} PRIÈRE TRADITIONNELLE · ${p.addressed_to.toUpperCase()}`,
    {
      story_paragraphs: paras,
      mystic_vs_intellect: p.origin,
    },
    "#d99b43",
    {
      metaTags: [langTag, p.latin_title ? `🏛 ${p.latin_title}` : "", p.it_title ? `🇮🇹 ${p.it_title}` : "", `🙏 ${p.addressed_to}`].filter(Boolean),
      takeawayLabel: "📜 Origine & tradition :",
      sampleQuestions: [
        `Quelle est l'histoire et la signification spirituelle de la prière « ${p.title} » ?`,
        `Explique-moi les nuances entre les versions française, latine et italienne de « ${p.title} »`,
      ],
    }
  );
}

function renderPrayersView() {
  const el = $("#prayers-content");
  if (!el || !state.prayersData) return;
  const q = state.prayersQuery;
  const list = state.prayersData.prayers.filter((p) => {
    if (!q) return true;
    return `${p.title} ${p.latin_title || ""} ${p.it_title || ""} ${p.addressed_to} ${p.origin} ${p.text} ${p.text_la || ""} ${p.text_it || ""}`
      .toLowerCase()
      .includes(q);
  });

  const tag = $("#prayers-count-tag");
  if (tag) tag.textContent = `${list.length} prière${list.length > 1 ? "s" : ""}`;

  if (!list.length) {
    el.innerHTML = `<div class="empty-reader"><p>Aucune prière ne correspond à « ${esc(q)} ».</p></div>`;
    return;
  }

  el.innerHTML = `
    <div class="prayers-grid">
      ${list
        .map((p) => {
          const saved = isFav("prayers", p.id);
          const lang = getEffectivePrayerLang(p.id);
          const displayTitle = getPrayerTitleForLang(p, lang === "all" ? "fr" : lang);
          const subtitleLine =
            lang === "fr"
              ? [p.latin_title, p.it_title].filter(Boolean).join(" · ")
              : lang === "la"
              ? [p.title, p.it_title].filter(Boolean).join(" · ")
              : lang === "it"
              ? [p.title, p.latin_title].filter(Boolean).join(" · ")
              : [p.latin_title, p.it_title].filter(Boolean).join(" · ");

          const bodyHtml =
            lang === "all"
              ? `<div class="prayer-trilingual-stack">
                  <div class="prayer-body">
                    <div class="prayer-lang-block-label">🇫🇷 Français</div>${esc(p.text)}
                  </div>
                  ${p.text_la ? `<div class="prayer-body is-latin"><div class="prayer-lang-block-label">🏛 Latin</div>${esc(p.text_la)}</div>` : ""}
                  ${p.text_it ? `<div class="prayer-body"><div class="prayer-lang-block-label">🇮🇹 Italiano</div>${esc(p.text_it)}</div>` : ""}
                </div>`
              : `<div class="prayer-body ${lang === "la" ? "is-latin" : ""}">${esc(getPrayerTextForLang(p, lang))}</div>`;

          return `
            <article class="prayer-card" data-prayer-card="${p.id}">
              <div class="prayer-card-head">
                <div class="prayer-title-wrap">
                  <div class="prayer-icon">${p.icon}</div>
                  <div>
                    <h3 class="prayer-title">${esc(displayTitle)}</h3>
                    ${subtitleLine ? `<div class="prayer-latin">${esc(subtitleLine)}</div>` : ""}
                  </div>
                </div>
                <span class="prayer-to-badge">${esc(p.addressed_to)}</span>
              </div>
              ${bodyHtml}
              <div class="prayer-origin">📜 ${esc(p.origin)}</div>
              <div class="prayer-actions">
                <div class="prayer-actions-left">
                  <div class="prayer-card-lang-bar" role="group" aria-label="Langue de cette prière">
                    <button class="prayer-lang-chip ${lang === "fr" ? "active" : ""}" data-card-plang="${p.id}" data-lang="fr" title="Français">FR</button>
                    <button class="prayer-lang-chip ${lang === "la" ? "active" : ""}" data-card-plang="${p.id}" data-lang="la" title="Latin liturgique">LA</button>
                    <button class="prayer-lang-chip ${lang === "it" ? "active" : ""}" data-card-plang="${p.id}" data-lang="it" title="Italiano">IT</button>
                  </div>
                  <button class="btn-ghost compact" data-copy-prayer="${p.id}">⧉ Copier</button>
                  <button class="btn-fav ${saved ? "saved" : ""}" data-fav-prayer="${p.id}">${saved ? "★" : "☆"}</button>
                </div>
                <button class="btn-ghost compact" data-open-prayer="${p.id}">📖 Grand format</button>
              </div>
            </article>
          `;
        })
        .join("")}
    </div>
  `;

  el.querySelectorAll("[data-card-plang]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pid = btn.dataset.cardPlang;
      const targetLang = btn.dataset.lang;
      if (state.prayerLang === "all") {
        state.prayerLang = "fr";
        $$("#prayers-lang-switch .trans-btn").forEach((b) =>
          b.classList.toggle("active", b.dataset.plang === "fr")
        );
      }
      state.prayerCardLangOverrides[pid] = targetLang;
      renderPrayersView();
    });
  });

  el.querySelectorAll("[data-copy-prayer]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = state.prayersData.prayers.find((x) => x.id === btn.dataset.copyPrayer);
      if (!p) return;
      const lang = getEffectivePrayerLang(p.id);
      const copyPayload =
        lang === "all"
          ? `${p.title}\n\n[Français]\n${p.text}\n\n[Latin]\n${p.text_la || ""}\n\n[Italiano]\n${p.text_it || ""}`
          : `${getPrayerTitleForLang(p, lang)}\n\n${getPrayerTextForLang(p, lang)}`;
      copyTextSafe(copyPayload);
      btn.textContent = "✓ Copié !";
      setTimeout(() => { btn.textContent = "⧉ Copier"; }, 1500);
    });
  });

  el.querySelectorAll("[data-fav-prayer]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const saved = toggleFav("prayers", btn.dataset.favPrayer);
      btn.classList.toggle("saved", saved);
      btn.textContent = saved ? "★" : "☆";
    });
  });

  el.querySelectorAll("[data-open-prayer]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = state.prayersData.prayers.find((x) => x.id === btn.dataset.openPrayer);
      if (p) openPrayerModal(p);
    });
  });
}

/* ================= VIEW 4C: AINSI PARLAIT ZARATHOUSTRA (TALES OF WISDOM STYLE) ================= */
function setZaraMobilePanel(panel) {
  const studio = $("#zara-studio");
  if (!studio) return;
  studio.dataset.mobilePanel = panel;
  $$("#zara-mobile-tabs .subtab").forEach((b) => b.classList.toggle("active", b.dataset.panel === panel));
  if (panel === "reader") closeStudioBrowserDrawers();
}

function syncZaraPaneClasses() {
  document.body.classList.toggle("hide-sidebar", state.hideSidebar);
  $("#zara-studio")?.classList.toggle("hide-browser", state.zaraHideBrowser);
  $("#btn-zara-toggle-sidebar")?.classList.toggle("is-hidden-pane", state.hideSidebar);
  $("#btn-zara-toggle-browser")?.classList.toggle("is-hidden-pane", state.zaraHideBrowser);
  $("#btn-zara-toggle-focus")?.classList.toggle("active", state.zaraFocus);
}

async function ensureZaraData() {
  if (!state.zaraData) {
    state.zaraData = await fetchJson("./data/zarathoustra.json");
  }
  return state.zaraData;
}

async function ensureZaraLoadedAndRender() {
  if (!state.zaraData) {
    const bodyEl = $("#zara-chapter-body");
    if (bodyEl) bodyEl.innerHTML = `<div class="empty-reader"><p>Chargement d'<em>Ainsi parlait Zarathoustra</em>…</p></div>`;
    await ensureZaraData();
  }
  if (!state.zaraInitialized) {
    state.zaraInitialized = true;
    setupZaraStudioControls();
  }
  renderZaraChapterList();
  renderZaraChapter(false);
}

function setupZaraStudioControls() {
  $$("#zara-mobile-tabs .subtab").forEach((btn) => {
    btn.addEventListener("click", () => setZaraMobilePanel(btn.dataset.panel));
  });

  const inp = $("#zara-chapter-search");
  const clr = $("#zara-search-clear");
  inp?.addEventListener("input", (e) => {
    state.zaraQuery = e.target.value.trim().toLowerCase();
    clr?.classList.toggle("hidden", !state.zaraQuery);
    renderZaraChapterList();
  });
  clr?.addEventListener("click", () => {
    if (inp) inp.value = "";
    state.zaraQuery = "";
    clr.classList.add("hidden");
    renderZaraChapterList();
    inp?.focus();
  });

  $("#btn-zara-toggle-sidebar")?.addEventListener("click", () => {
    state.hideSidebar = !state.hideSidebar;
    state.zaraFocus = state.hideSidebar && state.zaraHideBrowser;
    syncZaraPaneClasses();
  });
  $("#btn-zara-toggle-browser")?.addEventListener("click", () => {
    if (isTabletDrawerViewport()) {
      const browser = $("#zara-studio-browser");
      const open = !browser?.classList.contains("drawer-open");
      closeMobileSidebar();
      browser?.classList.toggle("drawer-open", open);
      $("#studio-drawer-backdrop")?.classList.toggle("hidden", !open);
      $("#btn-zara-toggle-browser")?.classList.toggle("active", open);
      return;
    }
    state.zaraHideBrowser = !state.zaraHideBrowser;
    state.zaraFocus = state.hideSidebar && state.zaraHideBrowser;
    syncZaraPaneClasses();
  });
  $("#close-zara-browser-btn")?.addEventListener("click", closeStudioBrowserDrawers);
  $("#btn-zara-toggle-focus")?.addEventListener("click", () => {
    if (isTabletDrawerViewport()) {
      closeStudioBrowserDrawers();
      state.zaraFocus = !state.zaraFocus;
      $("#zara-reader-topbar")?.classList.toggle("hidden", state.zaraFocus);
      $("#btn-zara-toggle-focus")?.classList.toggle("active", state.zaraFocus);
      return;
    }
    state.zaraFocus = !state.zaraFocus;
    state.hideSidebar = state.zaraFocus;
    state.zaraHideBrowser = state.zaraFocus;
    syncZaraPaneClasses();
  });

  $("#zara-font-dec")?.addEventListener("click", () => {
    state.zaraSize = Math.max(13, state.zaraSize - 1.5);
    applyReaderFontVars();
    saveStore();
  });
  $("#zara-font-inc")?.addEventListener("click", () => {
    state.zaraSize = Math.min(32, state.zaraSize + 1.5);
    applyReaderFontVars();
    saveStore();
  });

  $("#btn-zara-anchor")?.addEventListener("click", () => {
    setZaraAnchor(state.zaraCurrentChapterId, getVisibleZaraParaIndex());
  });
  $("#btn-zara-jump-anchor")?.addEventListener("click", () => jumpToZaraAnchor());

  $("#btn-zara-fav")?.addEventListener("click", () => {
    toggleFav("zaraChapters", state.zaraCurrentChapterId);
    updateZaraHeaderButtons();
    renderZaraChapterList();
  });

  $("#btn-zara-copy")?.addEventListener("click", () => {
    const ch = state.zaraData?.chapters.find((c) => c.id === state.zaraCurrentChapterId);
    if (!ch) return;
    copyTextSafe(`Ainsi parlait Zarathoustra — ${ch.title}\n\n${ch.paragraphs.join("\n\n")}`);
    const btn = $("#btn-zara-copy");
    if (btn) {
      btn.textContent = "✓ Copié !";
      setTimeout(() => { btn.textContent = "⧉ Copier"; }, 1600);
    }
  });

  $("#btn-zara-prev")?.addEventListener("click", () => stepZaraChapter(-1));
  $("#btn-zara-next")?.addEventListener("click", () => stepZaraChapter(1));
}

function getVisibleZaraParaIndex() {
  const paras = $$("#zara-chapter-body .zara-para");
  if (!paras.length) return 0;
  const bar = $("#zara-sticky-bar");
  const cutoff = (bar ? bar.getBoundingClientRect().bottom : 90) + 12;
  for (let i = 0; i < paras.length; i++) {
    if (paras[i].getBoundingClientRect().bottom > cutoff) return i;
  }
  return paras.length - 1;
}

function setZaraAnchor(chapterId, paraIdx) {
  const ch = state.zaraData?.chapters.find((c) => c.id === chapterId);
  if (!ch) return;
  const safeIdx = Math.max(0, Math.min(ch.paragraphs.length - 1, Number(paraIdx) || 0));
  const pct = ch.paragraphs.length ? Math.round(((safeIdx + 1) / ch.paragraphs.length) * 100) : 0;
  const raw = ch.paragraphs[safeIdx] || "";
  state.anchors.zarathoustra = {
    chapterId: ch.id,
    chapterLabel: ch.label,
    chapterTitle: ch.title,
    partId: ch.part_id,
    paraIndex: safeIdx,
    totalParas: ch.paragraphs.length,
    pct,
    excerpt: raw.length > 130 ? `${raw.slice(0, 127).trim()}…` : raw,
    ts: Date.now(),
  };
  saveStore();
  renderZaraChapterList();
  renderZaraChapter(false);

  const btn = $("#btn-zara-anchor");
  if (btn) {
    if (btn._t) clearTimeout(btn._t);
    btn.classList.add("marked");
    btn.textContent = "🔖 Marqué !";
    btn._t = setTimeout(() => {
      btn.classList.remove("marked");
      btn.textContent = "🔖 Marquer";
    }, 1500);
  }
  const el = $(`#zara-chapter-body .zara-para[data-zpara="${safeIdx}"]`);
  if (el) {
    el.classList.remove("anchor-pulse");
    void el.offsetWidth;
    el.classList.add("anchor-pulse");
  }
}

async function jumpToZaraAnchor() {
  const a = state.anchors?.zarathoustra;
  if (!a) return;
  switchView("zarathoustra");
  await ensureZaraLoadedAndRender();
  openZaraChapter(a.chapterId, true);
  setTimeout(() => {
    const el = $(`#zara-chapter-body .zara-para[data-zpara="${a.paraIndex}"]`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.remove("anchor-pulse");
      void el.offsetWidth;
      el.classList.add("anchor-pulse");
    }
  }, 120);
}

function openZaraChapter(chapterId, switchMobile = false) {
  const ch = state.zaraData?.chapters.find((c) => c.id === chapterId);
  if (!ch) return;
  state.zaraCurrentChapterId = ch.id;
  state.zaraExpandedPartId = ch.part_id;
  renderZaraChapterList();
  renderZaraChapter(true);
  if (switchMobile) setZaraMobilePanel("reader");
}

function stepZaraChapter(delta) {
  const list = state.zaraData?.chapters || [];
  const idx = list.findIndex((c) => c.id === state.zaraCurrentChapterId);
  if (idx < 0) return;
  const next = list[idx + delta];
  if (next) openZaraChapter(next.id, false);
}

function updateZaraHeaderButtons() {
  const list = state.zaraData?.chapters || [];
  const idx = list.findIndex((c) => c.id === state.zaraCurrentChapterId);
  const prevBtn = $("#btn-zara-prev");
  const nextBtn = $("#btn-zara-next");
  if (prevBtn) prevBtn.disabled = idx <= 0;
  if (nextBtn) nextBtn.disabled = idx < 0 || idx >= list.length - 1;

  const faved = isFav("zaraChapters", state.zaraCurrentChapterId);
  const favBtn = $("#btn-zara-fav");
  if (favBtn) {
    favBtn.classList.toggle("saved", faved);
    favBtn.textContent = faved ? "★ Favori" : "☆ Favori";
  }

  const jumpBtn = $("#btn-zara-jump-anchor");
  const a = state.anchors?.zarathoustra;
  if (jumpBtn) {
    if (!a) {
      jumpBtn.classList.add("hidden");
    } else {
      jumpBtn.classList.remove("hidden");
      jumpBtn.textContent =
        a.chapterId === state.zaraCurrentChapterId ? `↵ Reprendre (${a.pct}%)` : `↵ ${a.chapterLabel}`;
    }
  }
}

function renderZaraChapterList() {
  const listEl = $("#zara-chapter-list");
  const metaEl = $("#zara-browser-meta");
  if (!listEl || !state.zaraData) return;

  const q = state.zaraQuery;
  const chapters = state.zaraData.chapters;
  const anchor = state.anchors?.zarathoustra;

  if (q) {
    const hits = chapters.filter((c) => {
      if (`${c.label} ${c.title}`.toLowerCase().includes(q)) return true;
      return c.paragraphs.some((p) => p.toLowerCase().includes(q));
    });
    if (metaEl) metaEl.textContent = `${hits.length} chapitre${hits.length > 1 ? "s" : ""} correspondant(s)`;
    if (!hits.length) {
      listEl.innerHTML = `<p class="muted" style="padding:14px;">Aucun passage trouvé pour « ${esc(q)} ».</p>`;
      return;
    }
    listEl.innerHTML = hits
      .map((c) => {
        const isAct = c.id === state.zaraCurrentChapterId;
        const snippet = c.paragraphs.find((p) => p.toLowerCase().includes(q)) || c.excerpt;
        return `
          <button class="ch-item ${isAct ? "active" : ""}" data-open-zch="${c.id}">
            <div class="ch-item-top">
              <span class="ch-item-num">${esc(c.label)}</span>
              <span class="ch-item-meta">~${c.read_min} min</span>
            </div>
            <div class="ch-item-title">${esc(c.title)}</div>
            <div class="ch-item-meta" style="white-space:normal; line-height:1.35;">${esc(snippet.slice(0, 95))}…</div>
          </button>
        `;
      })
      .join("");
    listEl.querySelectorAll("[data-open-zch]").forEach((btn) => {
      btn.addEventListener("click", () => openZaraChapter(btn.dataset.openZch, true));
    });
    return;
  }

  if (metaEl) metaEl.textContent = `${chapters.length} chapitres · ${fmtNum(state.zaraData.book.word_count)} mots`;

  listEl.innerHTML = state.zaraData.parts
    .map((part) => {
      const pChaps = chapters.filter((c) => c.part_id === part.id);
      const isExp = state.zaraExpandedPartId === part.id;
      const hasPartAnchor = anchor && anchor.partId === part.id;
      return `
        <div class="book-acc-item ${isExp ? "expanded" : ""}">
          <button class="book-acc-header" data-toggle-zpart="${part.id}">
            <span class="book-acc-dot" style="background:${part.color}"></span>
            <div class="book-acc-info">
              <div class="book-acc-title">
                <span>${esc(part.title)}</span>
                ${hasPartAnchor ? `<span class="book-anchor-badge">🔖 ${esc(anchor.chapterLabel)}</span>` : ""}
              </div>
              <div class="book-acc-sub">${pChaps.length} chapitres</div>
            </div>
            <span class="book-acc-chevron">${isExp ? "▾" : "▸"}</span>
          </button>
          ${
            isExp
              ? `<div class="zara-ch-list">
                  ${pChaps
                    .map((c) => {
                      const isAct = c.id === state.zaraCurrentChapterId;
                      const isAnch = anchor && anchor.chapterId === c.id;
                      const faved = isFav("zaraChapters", c.id);
                      return `
                        <button class="ch-item ${isAct ? "active" : ""}" data-open-zch="${c.id}">
                          <div class="ch-item-top">
                            <span class="ch-item-num">${esc(c.label)}${isAnch ? " 🔖" : ""}${faved ? " ★" : ""}</span>
                            <span class="ch-item-meta">${fmtNum(c.word_count)} mots · ~${c.read_min} min</span>
                          </div>
                          <div class="ch-item-title">${esc(c.title)}</div>
                        </button>
                      `;
                    })
                    .join("")}
                </div>`
              : ""
          }
        </div>
      `;
    })
    .join("");

  listEl.querySelectorAll("[data-toggle-zpart]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pid = btn.dataset.toggleZpart;
      state.zaraExpandedPartId = state.zaraExpandedPartId === pid ? null : pid;
      renderZaraChapterList();
    });
  });
  listEl.querySelectorAll("[data-open-zch]").forEach((btn) => {
    btn.addEventListener("click", () => openZaraChapter(btn.dataset.openZch, true));
  });
}

function renderZaraChapter(scrollTop = false) {
  const topEl = $("#zara-reader-topbar");
  const bodyEl = $("#zara-chapter-body");
  if (!topEl || !bodyEl || !state.zaraData) return;

  const ch = state.zaraData.chapters.find((c) => c.id === state.zaraCurrentChapterId) || state.zaraData.chapters[1];
  const part = state.zaraData.parts.find((p) => p.id === ch.part_id);
  const idx = state.zaraData.chapters.findIndex((c) => c.id === ch.id);
  const prevCh = idx > 0 ? state.zaraData.chapters[idx - 1] : null;
  const nextCh = idx < state.zaraData.chapters.length - 1 ? state.zaraData.chapters[idx + 1] : null;
  const anchor = state.anchors?.zarathoustra;
  const isAnchorCh = anchor && anchor.chapterId === ch.id;

  updateZaraHeaderButtons();

  topEl.innerHTML = `
    <div>
      <div class="reader-kicker" style="color:${part?.color || "var(--accent)"}">AINSI PARLAIT ZARATHOUSTRA · ${esc(part?.title || "")} · ${esc(ch.label)}</div>
      <h2>${esc(ch.title)}</h2>
      <div class="reader-submeta">${fmtNum(ch.word_count)} mots · ~${ch.read_min} min de lecture · Traduction Henri Albert</div>
    </div>
    <div class="reader-topbar-actions">
      <button class="btn-accent" id="btn-zara-gemini-top">✨ Comprendre ce discours</button>
    </div>
  `;

  const parasHtml = ch.paragraphs
    .map((p, i) => {
      const isSecNum = /^\d+\.$/.test(p.trim());
      const isMarked = isAnchorCh && anchor.paraIndex === i;
      return `
        <div class="zara-para ${isSecNum ? "sec-num" : ""} ${isMarked ? "has-anchor" : ""}" data-zpara="${i}">
          <button class="para-mark-btn" data-pin-zpara="${i}" title="Poser mon marque-page rouge ici">🔖</button>
          ${isMarked ? `<div class="anchor-ribbon-tag">🔖 Reprendre ici (${anchor.pct}%)</div>` : ""}
          <div>${esc(p)}</div>
        </div>
      `;
    })
    .join("");

  bodyEl.innerHTML = `
    <div class="reader-inner">
      ${part?.epigraph && (ch.id === "prologue" || ch.num === 1 || ch.num === 23 || ch.num === 45 || ch.num === 61) ? `<blockquote class="zara-epigraph">${esc(part.epigraph)}</blockquote>` : ""}
      ${parasHtml}
      <div class="reader-chapter-footer">
        <button class="btn-ghost" id="btn-zfoot-prev" ${prevCh ? "" : "disabled"}>← ${prevCh ? esc(prevCh.title) : "Début"}</button>
        <button class="btn-accent" id="btn-zfoot-gemini">✨ Discuter « ${esc(ch.title)} » avec Gemini →</button>
        <button class="btn-ghost" id="btn-zfoot-next" ${nextCh ? "" : "disabled"}>${nextCh ? esc(nextCh.title) : "Fin"} →</button>
        <div id="zara-gemini-status" class="reader-gemini-status"></div>
      </div>
    </div>
  `;

  const askZara = () => {
    const prompt = `Je viens de lire le chapitre « ${ch.title} » (${part?.title || ""}) d'Ainsi parlait Zarathoustra de Friedrich Nietzsche. Peux-tu m'éclairer sur ses images clés, son sens philosophique profond et ce que Nietzsche cherche à provoquer chez le lecteur ?`;
    triggerGeminiAsk(prompt, $("#zara-gemini-status"), true);
  };

  $("#btn-zara-gemini-top")?.addEventListener("click", askZara);
  $("#btn-zfoot-gemini")?.addEventListener("click", askZara);
  $("#btn-zfoot-prev")?.addEventListener("click", () => stepZaraChapter(-1));
  $("#btn-zfoot-next")?.addEventListener("click", () => stepZaraChapter(1));

  bodyEl.querySelectorAll("[data-pin-zpara]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      setZaraAnchor(ch.id, Number(btn.dataset.pinZpara));
    });
  });

  if (scrollTop) bodyEl.scrollTop = 0;
}

function renderBibleSectionPills() {
  const wrap = $("#bible-section-pills");
  if (!wrap || !state.bibleData) return;

  if (state.apoTab === "cards" && state.bibleData.apocrypha_sections?.length) {
    const total = state.bibleData.apocrypha_expanded.length;
    const curCat = state.apoCategory || "all";
    wrap.innerHTML =
      `<button class="pill ${curCat === "all" ? "active" : ""}" data-apocat="all">🗂 Tous les dossiers <span class="pill-count">${total}</span></button>` +
      state.bibleData.apocrypha_sections
        .map((sec) => {
          const count = state.bibleData.apocrypha_expanded.filter((t) => t.category === sec.id).length;
          return `<button class="pill ${curCat === sec.id ? "active" : ""}" data-apocat="${sec.id}"><span style="color:${sec.color}">●</span> ${esc(sec.short_label || sec.label)} <span class="pill-count">${count}</span></button>`;
        })
        .join("");
    wrap.querySelectorAll("[data-apocat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.apoCategory = btn.dataset.apocat;
        renderBibleSectionPills();
        renderApocryphaView();
      });
    });
    return;
  }

  const total = state.bibleData.bible_stories.length;
  wrap.innerHTML =
    `<button class="pill ${state.bibleSection === "all" ? "active" : ""}" data-bsec="all">📖 Toute la Bible <span class="pill-count">${total}</span></button>` +
    state.bibleData.bible_sections
      .map((sec) => {
        const count = state.bibleData.bible_stories.filter((s) => s.section_id === sec.id).length;
        return `<button class="pill ${state.bibleSection === sec.id ? "active" : ""}" data-bsec="${sec.id}"><span style="color:${sec.color}">●</span> ${esc(sec.label.split(" — ")[0])} <span class="pill-count">${count}</span></button>`;
      })
      .join("");
  wrap.querySelectorAll("[data-bsec]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.bibleSection = btn.dataset.bsec;
      renderBibleSectionPills();
      renderApocryphaView();
    });
  });
}

function renderApocryphaView() {
  const el = $("#apocrypha-content");
  if (!el || !state.bibleData) return;
  const q = state.bibleQuery;

  if (state.apoTab === "compare") {
    el.innerHTML = `
      <div class="intro-banner">
        <strong>Comparateur visuel — Canon officiel vs Textes écartés :</strong> pourquoi certains textes ont été retenus dans la Bible européenne tandis que d'autres ont survécu en Éthiopie ou dans les jarres de Nag Hammadi !
      </div>
      <div class="compare-table">
        <div class="compare-row compare-head">
          <div>Thème</div>
          <div>⛪ Canon officiel européen</div>
          <div>📜 Apocryphes &amp; Canon d'Éthiopie</div>
        </div>
        ${state.bibleData.comparison_rows
          .map(
            (row) => `
          <div class="compare-row">
            <div class="compare-theme">${esc(row.theme)}</div>
            <div class="compare-official">${esc(row.official)}</div>
            <div class="compare-apo">${esc(row.apocrypha)}</div>
          </div>
        `
          )
          .join("")}
      </div>
    `;
    return;
  }

  if (state.apoTab === "bible") {
    const filtered = state.bibleData.bible_stories.filter((s) => {
      if (state.bibleSection !== "all" && s.section_id !== state.bibleSection) return false;
      if (q) {
        const hay = `${s.name} ${s.book_ref} ${s.actors} ${s.tagline} ${s.quote || ""} ${(s.story_paragraphs || []).join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (!filtered.length) {
      el.innerHTML = `
        <div class="philo-empty">
          <div style="font-size:36px; margin-bottom:8px;">📖</div>
          <h3>Aucun récit trouvé pour « ${esc(q)} »</h3>
          <div style="display:flex; gap:8px; justify-content:center; margin-top:14px; flex-wrap:wrap;">
            <button class="btn-ghost" id="btn-reset-bible">↻ Réinitialiser</button>
            <button class="btn-accent" id="btn-ask-free-bible">✨ Demander « ${esc(q)} » dans la Bible à Gemini</button>
          </div>
          <div id="bible-free-status" class="deepdive-gemini-status" style="margin-top:8px;"></div>
        </div>
      `;
      $("#btn-reset-bible")?.addEventListener("click", () => {
        state.bibleSection = "all";
        state.bibleQuery = "";
        if ($("#bible-search-input")) $("#bible-search-input").value = "";
        $("#bible-search-clear")?.classList.add("hidden");
        renderBibleSectionPills();
        renderApocryphaView();
      });
      $("#btn-ask-free-bible")?.addEventListener("click", () => {
        triggerGeminiAsk(`Raconte-moi de façon vivante, historique et sans jargon ce que dit la Bible (ou les textes apocryphes) à propos de « ${q} ».`, $("#bible-free-status"), true);
      });
      return;
    }

    el.innerHTML = state.bibleData.bible_sections
      .map((sec) => {
        const items = filtered.filter((s) => s.section_id === sec.id);
        if (!items.length) return "";
        return `
          <section class="philo-era-section" style="--era-color:${sec.color}">
            <div class="philo-era-header">
              <div class="philo-era-num">${esc(sec.num)}</div>
              <div class="philo-era-titles">
                <div class="philo-era-title-row">
                  <h3>${esc(sec.label)}</h3>
                  <span class="philo-era-range">${esc(sec.range)}</span>
                  <span class="philo-era-badge">${items.length} récits</span>
                </div>
                <p class="philo-era-sub">${esc(sec.subtitle)}</p>
              </div>
            </div>
            <div class="philo-tiles-grid">
              ${items
                .map(
                  (s) => `
                <article class="philo-tile" style="--tile-color:${sec.color}" data-bible-id="${s.id}" tabindex="0" role="button">
                  <div class="philo-tile-top">
                    <div class="philo-monogram">${esc(s.monogram)}</div>
                    <div class="philo-tile-meta">
                      <div class="philo-tile-dates">${esc(s.book_ref)}</div>
                      <div class="philo-tile-place">👥 ${esc(s.actors)}</div>
                    </div>
                  </div>
                  <h4 class="philo-tile-name">${esc(s.name)}</h4>
                  <p class="philo-tile-tagline">${esc(s.tagline)}</p>
                  <div class="philo-tile-quote">${esc(s.quote)}</div>
                  <div class="philo-tile-foot">
                    <span>Lire l'histoire, le contexte &amp; questionner</span>
                    <span class="philo-tile-arrow">→</span>
                  </div>
                </article>
              `
                )
                .join("")}
            </div>
          </section>
        `;
      })
      .join("");

    el.querySelectorAll("[data-bible-id]").forEach((tile) => {
      const open = () => {
        const st = state.bibleData.bible_stories.find((x) => x.id === tile.dataset.bibleId);
        if (st) openBibleStoryModal(st);
      };
      tile.addEventListener("click", open);
      tile.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
    });
    return;
  }

  // Subtab: Dossiers Apocryphes & Textes Oubliés (organisés par grande famille !)
  const curCat = state.apoCategory || "all";
  const apos = state.bibleData.apocrypha_expanded.filter((t) => {
    if (curCat !== "all" && t.category !== curCat) return false;
    if (!q) return true;
    return `${t.title} ${t.subtitle || ""} ${t.tagline} ${t.date} ${t.status} ${(t.story_paragraphs || []).join(" ")}`.toLowerCase().includes(q);
  });

  const renderApoCard = (t) => `
    <article class="apo-card clickable-card" style="border-top: 3px solid ${t.color}" data-open-apo="${t.id}">
      <div class="apo-head">
        <div class="sym-badge" style="border-color:${t.color}66">${t.icon}</div>
        <div>
          <div class="sym-num" style="color:${t.color}">${esc(t.date)} · ${esc(t.status)}</div>
          <h3>${esc(t.title)}</h3>
          ${t.subtitle ? `<div class="apo-sub">${esc(t.subtitle)}</div>` : ""}
        </div>
      </div>
      <p class="apo-tldr">${esc(t.tagline)}</p>
      <div class="apo-vs">
        <div class="apo-vs-col">
          <div class="apo-vs-label">⛪ Version officielle</div>
          <div>${esc(t.compare_official)}</div>
        </div>
        <div class="apo-vs-col highlight">
          <div class="apo-vs-label">📜 Dans ce texte</div>
          <div>${esc(t.compare_apocrypha)}</div>
        </div>
      </div>
      <div class="apo-card-actions">
        <button class="btn-ghost" data-open-apo="${t.id}">🗂 Lire le dossier</button>
        ${
          t.reader_book_id
            ? `<button class="btn-accent" data-jump-apo-book="${esc(t.reader_book_id)}">📖 Lire le texte intégral →</button>`
            : ""
        }
      </div>
    </article>
  `;

  const sections = state.bibleData.apocrypha_sections || [];
  if (sections.length) {
    el.innerHTML = `
      <div class="intro-banner">
        <strong>Dossiers Apocryphes classés par tradition (Éthiopie, Nag Hammadi : Thomas · Philippe · Marie · Judas, Enfance &amp; Passion, Manuscrits) :</strong> cliquez sur <em>Lire le texte intégral</em> pour ouvrir directement les textes complets de votre bibliothèque dans le Studio !
      </div>
      ${sections
        .map((sec) => {
          const items = apos.filter((t) => t.category === sec.id);
          if (!items.length) return "";
          return `
            <section class="philo-era-section" style="--era-color:${sec.color}">
              <div class="philo-era-header">
                <div class="philo-era-num">${esc(sec.num)}</div>
                <div class="philo-era-titles">
                  <div class="philo-era-title-row">
                    <h3>${esc(sec.label)}</h3>
                    <span class="philo-era-badge">${items.length} dossier${items.length > 1 ? "s" : ""}</span>
                  </div>
                  <p class="philo-era-sub">${esc(sec.subtitle)}</p>
                </div>
              </div>
              <div class="apo-grid">
                ${items.map(renderApoCard).join("")}
              </div>
            </section>
          `;
        })
        .join("")}
    `;
  } else {
    el.innerHTML = `<div class="apo-grid">${apos.map(renderApoCard).join("")}</div>`;
  }

  el.querySelectorAll("[data-open-apo]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const t = state.bibleData.apocrypha_expanded.find((x) => x.id === btn.dataset.openApo);
      if (t) openApocryphaModal(t);
    });
  });
  el.querySelectorAll("[data-jump-apo-book]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const bid = btn.dataset.jumpApoBook;
      const meta = getBibleBookMeta(bid);
      if (!meta) return;
      const targetTab = meta.testament === "ethiopie" ? "ethiopie" : meta.testament === "apocryphes" ? "apocryphes" : "reader";
      state.bibleTestament = targetTab === "reader" ? "all" : targetTab;
      $$("#bible-testament-pills .pill").forEach((p) => p.classList.toggle("active", p.dataset.btest === state.bibleTestament));
      switchBibleSubtab(targetTab);
      openBibleChapter(bid, meta.chapters?.[0]?.num ?? 1, true);
    });
  });
}

/* ================= VIEW 5: RITES & SYMBOLES (FLIP CARDS 30 SEC) ================= */
function setupRitesView() {
  const cats = ["all", ...new Set(state.discovery.rites_flip_cards.map((c) => c.category))];
  const bar = $("#rites-filters");
  bar.innerHTML =
    cats
      .map(
        (c) =>
          `<button class="pill ${state.ritesCategory === c ? "active" : ""}" data-rcat="${esc(c)}">${
            c === "all" ? `Toutes (${state.discovery.rites_flip_cards.length})` : esc(c)
          }</button>`
      )
      .join("") +
    `<button class="pill" id="btn-flip-all-rites">↻ Tout retourner</button>`;

  bar.querySelectorAll("[data-rcat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.ritesCategory = btn.dataset.rcat;
      bar.querySelectorAll("[data-rcat]").forEach((p) => p.classList.toggle("active", p === btn));
      renderRitesView();
    });
  });

  $("#btn-flip-all-rites").addEventListener("click", () => {
    const cards = getVisibleRiteCards();
    const anyUnflipped = cards.some((c) => !state.flippedRites[c.id]);
    cards.forEach((c) => {
      state.flippedRites[c.id] = anyUnflipped;
    });
    renderRitesView();
  });

  renderRitesView();
}

function getVisibleRiteCards() {
  return state.discovery.rites_flip_cards.filter(
    (c) => state.ritesCategory === "all" || c.category === state.ritesCategory
  );
}

function renderRitesView() {
  const el = $("#rites-content");
  if (!el) return;
  const cards = getVisibleRiteCards();

  el.innerHTML = `
    <div class="flip-grid">
      ${cards
        .map((c) => {
          const flipped = !!state.flippedRites[c.id];
          return `
          <div class="flip-card ${flipped ? "flipped" : ""}" data-flip-id="${c.id}" tabindex="0" role="button" aria-pressed="${flipped}">
            <div class="flip-card-inner">
              <div class="flip-face flip-front">
                <div class="flip-cat">${esc(c.category)}</div>
                <div class="flip-big-icon">${c.icon}</div>
                <h3>${esc(c.question)}</h3>
                <div class="flip-hint">Cliquer pour retourner ↻</div>
              </div>
              <div class="flip-face flip-back">
                <div class="flip-cat">${c.icon} En 30 secondes</div>
                <div class="flip-short">${esc(c.short_answer)}</div>
                <p class="flip-detail">${esc(c.detail)}</p>
                <div class="flip-anecdote">💡 ${esc(c.anecdote)}</div>
              </div>
            </div>
          </div>
        `;
        })
        .join("")}
    </div>
  `;

  el.querySelectorAll("[data-flip-id]").forEach((card) => {
    const toggle = () => {
      const id = card.dataset.flipId;
      state.flippedRites[id] = !state.flippedRites[id];
      card.classList.toggle("flipped", state.flippedRites[id]);
      card.setAttribute("aria-pressed", String(state.flippedRites[id]));
    };
    card.addEventListener("click", toggle);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggle();
      }
    });
  });
}

/* ================= VIEW 6: TAROT, NUMÉROLOGIE, SPIRITISME & ORDRES ================= */
function setupSymbolsView() {
  $$("#symbols-tabs .pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.symTab = btn.dataset.symtab;
      $$("#symbols-tabs .pill").forEach((p) => p.classList.toggle("active", p === btn));
      renderSymbolsContent();
    });
  });
  renderSymbolsContent();
}

function shuffleList(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getTarotSlotLabels(mode) {
  if (mode === 1) return ["✨ Éclair du moment"];
  if (mode === 5) return ["1 · Forces", "2 · Défi", "3 · Conseil", "4 · Résultat", "5 · Synthèse"];
  return ["⏮ Passé", "🎯 Présent", "🌅 Horizon"];
}

function ensureTarotDeck() {
  const allCards = state.tarotData?.cards || state.symbols?.tarot_marseille || [];
  if (!state.tarotDeck.length && !state.tarotPicked.length && allCards.length) {
    state.tarotDeck = shuffleList(allCards);
    state.tarotShuffleCount = 1;
  }
}

function resetTarotRitual(newMode, animateShuffle = true) {
  const allCards = state.tarotData?.cards || state.symbols?.tarot_marseille || [];
  if (newMode) state.tarotDrawMode = newMode;
  state.tarotPicked = [];
  state.tarotDeck = shuffleList(allCards);
  state.tarotShuffleCount = 1;
  state.tarotShuffling = false;
  renderTarotWorkshop();
  if (animateShuffle) {
    requestAnimationFrame(() => playTarotShuffleAnimation(false));
  }
}

function setTarotMode(newMode) {
  if (newMode === state.tarotDrawMode && state.tarotPicked.length < newMode) return;
  if (state.tarotPicked.length > 0 && state.tarotPicked.length < newMode) {
    state.tarotDrawMode = newMode;
    renderTarotWorkshop();
  } else {
    resetTarotRitual(newMode, true);
  }
}

function playTarotShuffleAnimation(reshuffleDeck = true) {
  const spread = $("#tarot-deck-spread");
  if (!spread || state.tarotShuffling || !state.tarotDeck.length) return;
  state.tarotShuffling = true;

  if (reshuffleDeck) {
    state.tarotDeck = shuffleList(state.tarotDeck);
    state.tarotShuffleCount += 1;
  }

  const cards = Array.from(spread.querySelectorAll(".tarot-deck-card"));
  cards.forEach((c, idx) => {
    const dir = idx % 2 === 0 ? -1 : 1;
    const dx = dir * (16 + Math.floor(Math.random() * 24));
    const dy = (Math.random() > 0.5 ? -1 : 1) * (6 + Math.floor(Math.random() * 14));
    c.style.setProperty("--dir", String(dir));
    c.style.setProperty("--dx", String(dx));
    c.style.setProperty("--dy", String(dy));
    c.style.setProperty("--stagger", String(idx % 11));
  });

  spread.classList.remove("is-shuffling");
  void spread.offsetWidth;
  spread.classList.add("is-shuffling");

  const badge = $("#tarot-shuffle-badge");
  if (badge) {
    badge.textContent = `🔀 Mélangé ${state.tarotShuffleCount}× · ${state.tarotDeck.length} cartes`;
  }

  setTimeout(() => {
    spread.classList.remove("is-shuffling");
    state.tarotShuffling = false;
  }, 660);
}

function pickTarotCardAt(deckIdx) {
  if (state.tarotShuffling) return;
  if (state.tarotPicked.length >= state.tarotDrawMode) return;
  if (deckIdx < 0 || deckIdx >= state.tarotDeck.length) return;

  const [card] = state.tarotDeck.splice(deckIdx, 1);
  state.tarotPicked.push({ card, flipped: false });
  renderTarotWorkshop();
}

function quickDrawRemainingTarot() {
  if (state.tarotShuffling) return;
  const need = state.tarotDrawMode - state.tarotPicked.length;
  if (need <= 0) return;
  state.tarotDeck = shuffleList(state.tarotDeck);
  for (let i = 0; i < need && state.tarotDeck.length; i++) {
    const [card] = state.tarotDeck.splice(0, 1);
    state.tarotPicked.push({ card, flipped: false });
  }
  renderTarotWorkshop();
  setTimeout(() => flipAllPickedTarot(), 180);
}

function updateTarotSlotCaptionDOM(slotIdx) {
  const item = state.tarotPicked[slotIdx];
  const cap = $(`#tarot-slot-cap-${slotIdx}`);
  if (!item || !cap) return;
  if (item.flipped) {
    const c = item.card;
    cap.innerHTML = `
      <div class="sym-num">Arcane ${esc(c.num)}</div>
      <h4>${esc(c.name)}</h4>
      <p>${esc(c.archetype)}</p>
      <div class="tarot-slot-mini-actions">
        <button class="tarot-mini-btn" data-slot-detail="${slotIdx}">👁 Détails</button>
        <button class="tarot-mini-btn subtle" data-slot-hide="${slotIdx}">↺ Cacher</button>
      </div>
    `;
    cap.querySelector(`[data-slot-detail="${slotIdx}"]`)?.addEventListener("click", (e) => {
      e.stopPropagation();
      openTarotCardModal(c);
    });
    cap.querySelector(`[data-slot-hide="${slotIdx}"]`)?.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleTarotSlotFlip(slotIdx, false);
    });
  } else {
    cap.innerHTML = `<span class="muted" style="font-size:11.5px;">Touchez la carte pour la retourner</span>`;
  }
  syncTarotWorkshopButtons();
}

function toggleTarotSlotFlip(slotIdx, forceState) {
  const item = state.tarotPicked[slotIdx];
  if (!item) return;
  const next = typeof forceState === "boolean" ? forceState : !item.flipped;
  item.flipped = next;
  const cardEl = $(`#tarot-flip-${slotIdx}`);
  if (cardEl) {
    cardEl.classList.toggle("is-flipped", next);
  }
  updateTarotSlotCaptionDOM(slotIdx);
}

function flipAllPickedTarot() {
  let delay = 0;
  state.tarotPicked.forEach((item, idx) => {
    if (!item.flipped) {
      setTimeout(() => toggleTarotSlotFlip(idx, true), delay);
      delay += 170;
    }
  });
}

function syncTarotWorkshopButtons() {
  const hasUnflipped = state.tarotPicked.some((p) => !p.flipped);
  const flipAllBtn = $("#btn-tarot-flip-all");
  if (flipAllBtn) {
    flipAllBtn.classList.toggle("hidden", !hasUnflipped);
  }
  const revealedCount = state.tarotPicked.filter((p) => p.flipped).length;
  const footer = $("#tarot-reveal-footer");
  if (footer) {
    footer.classList.toggle("hidden", revealedCount === 0);
  }
}

function renderTarotWorkshop() {
  const host = $("#tarot-workshop-host");
  if (!host || !state.tarotData) return;
  ensureTarotDeck();

  const mode = state.tarotDrawMode;
  const slotLabels = getTarotSlotLabels(mode);
  const pickedCount = state.tarotPicked.length;
  const remainingToPick = Math.max(0, mode - pickedCount);
  const hasUnflipped = state.tarotPicked.some((p) => !p.flipped);
  const revealedCount = state.tarotPicked.filter((p) => p.flipped).length;

  let statusMsg = "";
  if (remainingToPick > 0) {
    statusMsg =
      pickedCount === 0
        ? `Mélangez autant de fois que vous voulez, puis touchez <strong>${mode} carte${mode > 1 ? "s" : ""}</strong> face cachée.`
        : `Encore <strong>${remainingToPick} carte${remainingToPick > 1 ? "s" : ""}</strong> à tirer — vous pouvez continuer à mélanger avant la suivante ! (${pickedCount}/${mode})`;
  } else if (hasUnflipped) {
    statusMsg = `Vos <strong>${mode} carte${mode > 1 ? "s" : ""}</strong> sont en place — touchez chaque dos pour la retourner en 3D !`;
  } else {
    statusMsg = `Tirage complet (${mode}/${mode}) · Touchez une carte pour lire ses codes Camoin ou demandez l'analyse à Gemini.`;
  }

  host.innerHTML = `
    <div class="interactive-box-head">
      <div>
        <div class="drawer-kicker">RITUEL INTERACTIF · TAROT DE MARSEILLE (JEAN DODAL, 1701)</div>
        <h3>Mélangez, Tirez &amp; Retournez les Arcanes</h3>
        <p class="muted">Les 22 arcanes sont posés face cachée : mélangez autant de fois que vous voulez, choisissez 1, 3 ou 5 cartes, puis retournez-les !</p>
      </div>
    </div>

    <div class="tarot-ritual-bar">
      <div class="tarot-mode-group">
        <button class="pill ${mode === 1 ? "active" : ""}" data-tarot-mode="1">🃏 1 carte</button>
        <button class="pill ${mode === 3 ? "active" : ""}" data-tarot-mode="3">✨ 3 cartes</button>
        <button class="pill ${mode === 5 ? "active" : ""}" data-tarot-mode="5">✚ Croix (5)</button>
      </div>
      <div class="tarot-action-group">
        ${
          remainingToPick > 0
            ? `<button class="btn-accent" id="btn-tarot-shuffle">🔀 Mélanger</button>
               <button class="btn-ghost" id="btn-tarot-quick">⚡ Tirer le reste</button>`
            : ""
        }
        <button class="btn-accent ${hasUnflipped ? "" : "hidden"}" id="btn-tarot-flip-all">👁 Tout retourner</button>
        ${
          pickedCount > 0
            ? `<button class="btn-ghost" id="btn-tarot-reset">↻ Recommencer</button>`
            : ""
        }
      </div>
    </div>

    <div class="tarot-ritual-status">
      <span>${statusMsg}</span>
      <span class="tarot-shuffle-badge" id="tarot-shuffle-badge">🔀 Mélangé ${state.tarotShuffleCount}× · ${state.tarotDeck.length} cartes</span>
    </div>

    ${
      remainingToPick > 0
        ? `<div class="tarot-deck-area">
            <div class="tarot-deck-spread" id="tarot-deck-spread">
              ${state.tarotDeck
                .map((_, idx) => {
                  const tilt = ((idx % 5) - 2) * 1.4;
                  return `
                  <button class="tarot-deck-card" data-deck-idx="${idx}" style="--tilt:${tilt}" aria-label="Tirer une carte face cachée">
                    <div class="tarot-card-back">
                      <div class="tarot-back-emblem">✦</div>
                    </div>
                  </button>
                `;
                })
                .join("")}
            </div>
          </div>`
        : ""
    }

    <div class="tarot-slots-grid mode-${mode}">
      ${slotLabels
        .map((label, idx) => {
          const picked = state.tarotPicked[idx];
          if (!picked) {
            const isNext = idx === pickedCount;
            return `
              <div class="tarot-slot-item">
                <div class="tarot-slot-label">${label}</div>
                <div class="tarot-slot-empty ${isNext ? "is-next" : ""}">
                  <div class="tarot-slot-empty-num">${idx + 1}</div>
                  <span>${isNext ? "Touchez un dos ci-dessus" : "En attente"}</span>
                </div>
              </div>
            `;
          }
          const c = picked.card;
          return `
            <div class="tarot-slot-item">
              <div class="tarot-slot-label">${label}</div>
              <div class="tarot-flip-card ${picked.flipped ? "is-flipped" : ""}" id="tarot-flip-${idx}" data-slot-idx="${idx}" tabindex="0" role="button" aria-label="${picked.flipped ? esc(c.name) : "Retourner la carte"}">
                <div class="tarot-flip-inner">
                  <div class="tarot-flip-face tarot-card-back large">
                    <div class="tarot-back-emblem">✦</div>
                    <div class="tarot-back-tap">Retourner</div>
                  </div>
                  <div class="tarot-flip-face tarot-flip-front">
                    <img src="${esc(c.img)}" alt="${esc(c.name)}" loading="lazy" onerror="this.style.display='none'; this.nextElementSibling.classList.remove('hidden');" />
                    <div class="tarot-img-fallback hidden">${esc(c.symbol)}</div>
                  </div>
                </div>
              </div>
              <div class="tarot-slot-caption" id="tarot-slot-cap-${idx}"></div>
            </div>
          `;
        })
        .join("")}
    </div>

    <div class="tarot-reveal-footer ${revealedCount === 0 ? "hidden" : ""}" id="tarot-reveal-footer">
      <button class="btn-accent" id="btn-ask-draw-gemini">✨ Interpréter ce tirage avec Gemini (méthode Camoin) →</button>
      <button class="btn-ghost" id="btn-tarot-reset-bottom">↻ Nouveau tirage</button>
      <span id="tarot-draw-status" class="deepdive-gemini-status"></span>
    </div>
  `;

  // Populate captions & wire mini buttons for any already-picked slots
  state.tarotPicked.forEach((_, idx) => updateTarotSlotCaptionDOM(idx));

  host.querySelectorAll("[data-tarot-mode]").forEach((btn) => {
    btn.addEventListener("click", () => setTarotMode(Number(btn.dataset.tarotMode)));
  });
  $("#btn-tarot-shuffle")?.addEventListener("click", () => playTarotShuffleAnimation(true));
  $("#btn-tarot-quick")?.addEventListener("click", () => quickDrawRemainingTarot());
  $("#btn-tarot-flip-all")?.addEventListener("click", () => flipAllPickedTarot());
  $("#btn-tarot-reset")?.addEventListener("click", () => resetTarotRitual(state.tarotDrawMode, true));
  $("#btn-tarot-reset-bottom")?.addEventListener("click", () => resetTarotRitual(state.tarotDrawMode, true));

  host.querySelectorAll("[data-deck-idx]").forEach((btn) => {
    btn.addEventListener("click", () => pickTarotCardAt(Number(btn.dataset.deckIdx)));
  });

  host.querySelectorAll("[data-slot-idx]").forEach((cardEl) => {
    const idx = Number(cardEl.dataset.slotIdx);
    const onTap = () => {
      const item = state.tarotPicked[idx];
      if (!item) return;
      if (!item.flipped) {
        toggleTarotSlotFlip(idx, true);
      } else {
        openTarotCardModal(item.card);
      }
    };
    cardEl.addEventListener("click", onTap);
    cardEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onTap();
      }
    });
  });

  $("#btn-ask-draw-gemini")?.addEventListener("click", () => {
    const revealed = state.tarotPicked
      .map((item, i) => ({ item, label: slotLabels[i] || `Carte ${i + 1}` }))
      .filter((x) => x.item.flipped);
    if (!revealed.length) return;
    const names = revealed.map((x) => `${x.label} : ${x.item.card.num} ${x.item.card.name}`).join(" | ");
    const prompt = `Voici un tirage culturel du Tarot de Marseille : ${names}. Analyse-le selon l'approche psychologique et symbolique de Philippe Camoin & Alejandro Jodorowsky (Loi des Regards, dialogue entre les cartes, couleurs, piste de réflexion concrète — pas de voyance fataliste).`;
    triggerGeminiAsk(prompt, $("#tarot-draw-status"), true);
  });
}

function openTarotCardModal(card) {
  if (!card) return;
  openDeepDive(
    `${card.num} — ${card.name}`,
    `🃏 TAROT DE MARSEILLE (1701 · MÉTHODE CAMOIN) · ${card.cycle || "ARCANE MAJEUR"}`,
    {
      story_paragraphs: [
        card.archetype,
        `👁 Détails cachés & méthode Camoin / Jodorowsky : ${card.camoin_details || ""}`,
        `📜 Histoire réelle & origine : ${card.history || ""}`,
      ].filter(Boolean),
      mystic_vs_intellect: `Mots-clés : ${(card.keywords || []).join(" · ")}`,
    },
    "#d99b43",
    {
      heroImage: card.img,
      heroFallbackSymbol: card.symbol,
      metaTags: [
        `Arcane ${card.num}`,
        card.cycle || "Arcane Majeur",
        ...(card.keywords || []),
      ],
      takeawayLabel: "✨ Synthèse symbolique :",
      sampleQuestions: card.sample_questions,
    }
  );
}

function computeNumerology(input) {
  const clean = (input || "").trim();
  if (!clean) return null;

  const digitsOnly = clean.replace(/[^0-9]/g, "");
  const lettersOnly = clean
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z]/g, "");

  let values = [];
  let modeLabel = "";

  if (digitsOnly.length >= 4 && digitsOnly.length >= lettersOnly.length) {
    modeLabel = `Date / Nombre (${clean})`;
    values = digitsOnly.split("").map(Number);
  } else if (lettersOnly.length > 0) {
    modeLabel = `Prénom / Mot (« ${clean} »)`;
    values = lettersOnly.split("").map((ch) => ((ch.charCodeAt(0) - 65) % 9) + 1);
  } else {
    return null;
  }

  let sum = values.reduce((a, b) => a + b, 0);
  const steps = [`${values.join(" + ")} = ${sum}`];
  while (sum > 9 && sum !== 11 && sum !== 22) {
    const parts = String(sum).split("").map(Number);
    sum = parts.reduce((a, b) => a + b, 0);
    steps.push(`${parts.join(" + ")} = ${sum}`);
  }

  const meanings = {
    1: { title: "L'Unité & l'Élan créateur", desc: "Chez Pythagore, le 1 est la Monade : l'origine, l'initiative, l'indépendance et la volonté d'ouvrir une voie neuve." },
    2: { title: "La Dualité & l'Écoute", desc: "Symbole du dialogue, de la coopération, du miroir et de l'équilibre entre deux pôles complémentaires." },
    3: { title: "La Triade & la Création", desc: "Nombre d'harmonie par excellence (Trinité, triangle, 3 étapes alchimiques) : expression, joie et synthèse." },
    4: { title: "Le Carré & les Fondations", desc: "4 éléments, 4 points cardinaux, 4 saisons : la stabilité, la méthode, le travail patient et le concret." },
    5: { title: "L'Humain & la Liberté", desc: "Le pentagramme pythagoricien, les 5 sens : curiosité, voyage, mouvement et goût de l'expérience." },
    6: { title: "L'Harmonie & le Lien", desc: "Nombre « parfait » (1+2+3 = 1×2×3) : beauté, soin des autres, foyer et sens esthétique." },
    7: { title: "La Quête & le Mystère", desc: "7 jours, 7 notes, 7 arts libéraux : introspection, esprit analytique, recherche de sens et contemplation." },
    8: { title: "La Puissance & l'Équilibre", desc: "Symbole de justice, de cycles infinis (∞) et de capacité à transformer une vision en réalisation durable." },
    9: { title: "L'Accomplissement & l'Universel", desc: "Dernier chiffre simple (3×3) : sagesse, ouverture au monde, altruisme et clôture d'un grand cycle." },
    11: { title: "Nombre Maître 11 — L'Intuition", desc: "Dans la numérologie moderne, le 11 amplifie l'élan du 1 et l'écoute du 2 : visionnaire, inspiré et sensible." },
    22: { title: "Nombre Maître 22 — Le Bâtisseur", desc: "Relié aux 22 lettres hébraïques et aux 22 arcanes majeurs du Tarot : capacité à bâtir de grands projets collectifs." },
  };

  return {
    modeLabel,
    steps,
    result: sum,
    info: meanings[sum] || meanings[sum % 9 || 9],
  };
}

function renderSymbolsContent() {
  const el = $("#symbols-content");
  const s = state.symbols;
  const tarot = state.tarotData;

  if (state.symTab === "tarot" && tarot) {
    el.innerHTML = `
      <div class="interactive-box" id="tarot-workshop-host"></div>

      <div class="intro-banner">
        <strong>Les 22 Arcanes Majeurs — Gravures authentiques de 1701 (Jean Dodal, BnF) :</strong> ${esc(tarot.deck_credit)} <strong>Cliquez sur chaque carte</strong> pour agrandir l'image, décoder ses détails cachés et poser vos questions !
      </div>
      <div class="tarot-gallery-grid">
        ${tarot.cards
          .map(
            (c) => `
          <article class="tarot-gallery-card" data-open-tarot="${esc(c.index)}" tabindex="0" role="button">
            <div class="tarot-card-frame">
              <img src="${esc(c.img)}" alt="${esc(c.name)}" loading="lazy" onerror="this.style.display='none'; this.nextElementSibling.classList.remove('hidden');" />
              <div class="tarot-img-fallback hidden">${esc(c.symbol)}</div>
            </div>
            <div class="tarot-gallery-info">
              <div class="sym-num">${esc(c.num)}</div>
              <h3>${esc(c.name)}</h3>
              <div class="tarot-kw-row">
                ${(c.keywords || []).map((kw) => `<span class="tarot-kw">${esc(kw)}</span>`).join("")}
              </div>
              <p>${esc(c.archetype)}</p>
            </div>
          </article>
        `
          )
          .join("")}
      </div>
    `;

    renderTarotWorkshop();

    el.querySelectorAll("[data-open-tarot]").forEach((cardEl) => {
      const open = () => {
        const c = tarot.cards.find((x) => x.index === cardEl.dataset.openTarot);
        if (c) openTarotCardModal(c);
      };
      cardEl.addEventListener("click", open);
      cardEl.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
    });
  } else if (state.symTab === "tarot_history" && tarot) {
    el.innerHTML = `
      <div class="dossier-hero-banner" style="--hero-color:#d99b43">
        <div class="drawer-kicker" style="color:#d99b43">👁 HISTOIRE DE L'ÉSOTÉRISME EUROPÉEN &amp; RESTAURATION CAMOIN</div>
        <h3>De Milan (1440) à Philippe Camoin &amp; Alejandro Jodorowsky : l'Épopée du Tarot de Marseille</h3>
        <p>Comment un jeu de société de la Renaissance italienne est devenu le grand miroir symbolique de l'ésotérisme européen — cliquez sur chaque chapitre pour explorer les coulisses !</p>
      </div>

      <div class="section-label" style="padding:0 0 10px;">🔑 Les 4 Clés Visuelles (Camoin / Jodorowsky)</div>
      <div class="cards-grid" style="margin-bottom:24px;">
        ${tarot.reading_keys
          .map(
            (rk) => `
          <div class="sym-card" style="border-top:3px solid var(--accent)">
            <div class="sym-card-head">
              <div class="sym-badge">${rk.icon}</div>
              <h3>${esc(rk.title)}</h3>
            </div>
            <p>${esc(rk.desc)}</p>
          </div>
        `
          )
          .join("")}
      </div>

      <div class="section-label" style="padding:0 0 10px;">📜 Les 4 Grands Chapitres Historiques (cliquez pour ouvrir &amp; questionner)</div>
      <div class="epopee-grid">
        ${tarot.history_chapters
          .map(
            (ch) => `
          <article class="epopee-card clickable-card" style="border-top:3px solid ${ch.color}" data-open-tchap="${ch.id}">
            <div class="epopee-card-top">
              <div class="epopee-icon" style="border-color:${ch.color}55; background:${ch.color}18">${ch.icon}</div>
              <div>
                <div class="epopee-meta" style="color:${ch.color}">${esc(ch.era)}</div>
                <h3>${esc(ch.title)}</h3>
              </div>
            </div>
            <p class="epopee-pitch">${esc(ch.tagline)}</p>
            <div class="card-cta-row">
              <button class="btn-accent" data-open-tchap="${ch.id}">📖 Lire le chapitre &amp; questionner →</button>
            </div>
          </article>
        `
          )
          .join("")}
      </div>
    `;
    el.querySelectorAll("[data-open-tchap]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const ch = tarot.history_chapters.find((x) => x.id === btn.dataset.openTchap);
        if (!ch) return;
        openDeepDive(
          ch.title,
          `🃏 HISTOIRE DU TAROT · ${ch.era}`,
          {
            story_paragraphs: ch.story_paragraphs,
            juicy_facts: ch.juicy_facts,
          },
          ch.color,
          { sampleQuestions: ch.sample_questions }
        );
      });
    });
  } else if (state.symTab === "numerology") {
    el.innerHTML = `
      <div class="interactive-box">
        <div class="interactive-box-head">
          <div>
            <div class="drawer-kicker">ATELIER LUDIQUE · ARITHMOSOPHIE PYTHAGORICIENNE</div>
            <h3>Décodeur de Numérologie Sacrée</h3>
            <p class="muted">Entrez une <strong>date de naissance</strong> (ex. <code>14/07/1789</code>) ou un <strong>prénom / mot</strong> (ex. <code>Europe</code>) pour voir sa réduction symbolique selon Pythagore.</p>
          </div>
        </div>
        <div class="num-input-row">
          <input id="num-calc-input" type="text" class="text-input" placeholder="Ex : 25/12/1985 ou Emmanuel ou Chartres…" />
          <button class="btn-accent" id="btn-num-calc">🔢 Décoder</button>
        </div>
        <div id="num-calc-output"></div>
      </div>

      <div class="intro-banner">
        <strong>Les nombres sacrés en Europe :</strong> de Pythagore (« Tout est nombre ») aux proportions des cathédrales gothiques et à la Kabbale de la Renaissance.
      </div>
      <div class="cards-grid">
        ${s.numerology_sacred
          .map(
            (n) => `
          <div class="sym-card">
            <div class="sym-card-head">
              <div class="sym-badge" style="font-family:var(--font-display); font-weight:700; font-size:20px;">${esc(n.num)}</div>
              <div>
                <div class="sym-num">${esc(n.tradition)}</div>
                <h3>${esc(n.title)}</h3>
              </div>
            </div>
            <p>${esc(n.meaning)}</p>
          </div>
        `
          )
          .join("")}
      </div>
    `;

    const runCalc = () => {
      const val = $("#num-calc-input").value;
      const res = computeNumerology(val);
      const out = $("#num-calc-output");
      if (!res) {
        out.innerHTML = `<p class="muted" style="margin-top:10px;">Tapez une date ou un prénom pour obtenir son nombre symbolique.</p>`;
        return;
      }
      out.innerHTML = `
        <div class="num-result-card">
          <div class="num-result-circle">${res.result}</div>
          <div>
            <div class="sym-num">${esc(res.modeLabel)}</div>
            <h4>${esc(res.info.title)}</h4>
            <p>${esc(res.info.desc)}</p>
            <div class="num-steps">Calcul : ${res.steps.map((st) => `<code>${esc(st)}</code>`).join(" → ")}</div>
          </div>
        </div>
      `;
    };
    $("#btn-num-calc")?.addEventListener("click", runCalc);
    $("#num-calc-input")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") runCalc();
    });
  } else if (state.symTab === "spiritism") {
    el.innerHTML = `
      <div class="intro-banner">
        <strong>Spiritisme &amp; Théosophie (XIXe siècle) :</strong> en plein essor de la science industrielle, l'Europe invente deux grands mouvements spirituels hors Église — le <strong>spiritisme d'Allan Kardec</strong> à Paris et la <strong>théosophie d'Helena Blavatsky</strong>.
      </div>
      <div class="cards-grid" style="margin-bottom:22px;">
        ${state.discovery.spiritism_highlights
          .map(
            (h) => `
          <div class="sym-card" style="border-top:3px solid #c084fc">
            <div class="sym-num" style="color:#c084fc">${esc(h.badge)}</div>
            <h3>${esc(h.title)}</h3>
            <p>${esc(h.text)}</p>
          </div>
        `
          )
          .join("")}
      </div>
      <div class="section-label" style="padding:4px 0 10px;">Repères express sur l'œuvre de Blavatsky (sans avoir à lire 1 500 pages !)</div>
      <div class="cards-grid">
        ${s.blavatsky_works
          .map(
            (w) => `
          <div class="sym-card">
            <div class="sym-num">${esc(w.year)}</div>
            <h3>${esc(w.title)}</h3>
            <p>${esc(w.summary)}</p>
          </div>
        `
          )
          .join("")}
      </div>
    `;
  } else if (state.symTab === "masonry") {
    el.innerHTML = `
      <div class="intro-banner">
        <strong>La Franc-Maçonnerie Spéculative :</strong> héritière symbolique des bâtisseurs de cathédrales et organisée à Londres en 1717, elle propose une méthode symbolique de réflexion morale et de fraternité.
      </div>
      <div class="cards-grid">
        ${s.freemasonry_symbols
          .map(
            (m) => `
          <div class="sym-card">
            <div class="sym-card-head">
              <div class="sym-badge">${esc(m.icon)}</div>
              <h3>${esc(m.name)}</h3>
            </div>
            <p>${esc(m.meaning)}</p>
          </div>
        `
          )
          .join("")}
      </div>
    `;
  } else if (state.symTab === "orders") {
    el.innerHTML = `
      <div class="intro-banner">
        <strong>Ordres Monastiques, Chevaleresques &amp; Mouvements Contestataires :</strong> des Bénédictins aux Cathares, des Templiers aux Franciscains et aux Rose-Croix.
      </div>
      <div class="cards-grid">
        ${s.orders_and_movements
          .map((o) => {
            const t = getTrad(o.tradition_id);
            return `
            <div class="sym-card" style="border-top:3px solid ${t.color}">
              <div class="sym-num" style="color:${t.color}">${esc(o.category)} · ${esc(o.dates)}</div>
              <h3>${esc(o.name)}</h3>
              <div style="font-size:12px; color:var(--text-dim);">Fondation : ${esc(o.founder)}</div>
              <p>${esc(o.overview)}</p>
            </div>
          `;
          })
          .join("")}
      </div>
    `;
  }
}

/* ================= VIEW 7: LES GRANDS PHILOSOPHES, CAFÉ PHILO & FILIATIONS ================= */
function setupPhilosophyView() {
  $$("#philo-subtabs .pill").forEach((btn) => {
    btn.addEventListener("click", () => switchPhiloTab(btn.dataset.philotab));
  });

  const searchInp = $("#philo-search-input");
  const clearBtn = $("#philo-search-clear");
  if (searchInp) {
    searchInp.addEventListener("input", (e) => {
      state.philoQuery = e.target.value.trim().toLowerCase();
      clearBtn?.classList.toggle("hidden", !state.philoQuery);
      renderPhilosopherTiles();
    });
  }
  clearBtn?.addEventListener("click", () => {
    if (searchInp) searchInp.value = "";
    state.philoQuery = "";
    clearBtn.classList.add("hidden");
    renderPhilosopherTiles();
    searchInp?.focus();
  });

  $("#btn-random-philo")?.addEventListener("click", () => {
    const pool = getFilteredPhilosophers();
    const list = pool.length ? pool : state.philosophersData.philosophers;
    const pick = list[Math.floor(Math.random() * list.length)];
    if (pick) openPhilosopherModal(pick.id);
  });

  $("#btn-open-debate-tab")?.addEventListener("click", () => {
    switchPhiloTab("debate");
  });

  renderPhiloEraPills();
  renderPhilosopherTiles();
  renderDebateStudio();
  renderPhilosophyCurrents();
  renderTimelineFilters();
  renderTimeline();
  renderLineageFilters();
  renderLineagesSVG();
}

function switchPhiloTab(tab) {
  state.philoTab = tab;
  $$("#philo-subtabs .pill").forEach((p) => p.classList.toggle("active", p.dataset.philotab === tab));
  $$(".philo-panel").forEach((panel) => panel.classList.toggle("active", panel.id === `philo-panel-${tab}`));
  if (tab === "debate") renderDebateStudio();
}

function getFilteredPhilosophers() {
  const all = state.philosophersData?.philosophers || [];
  return all.filter((p) => {
    if (state.philoEra !== "all" && p.era_id !== state.philoEra) return false;
    if (state.philoQuery) {
      const ideas = (p.key_ideas || []).map((k) => `${k.title} ${k.desc}`).join(" ");
      const hay = `${p.name} ${p.era_label} ${p.years} ${p.place} ${p.school} ${p.tagline} ${p.quote} ${ideas} ${(p.works || []).join(" ")}`.toLowerCase();
      if (!hay.includes(state.philoQuery)) return false;
    }
    return true;
  });
}

function renderPhiloEraPills() {
  const wrap = $("#philo-era-pills");
  if (!wrap || !state.philosophersData) return;
  const total = state.philosophersData.philosophers.length;
  wrap.innerHTML =
    `<button class="pill ${state.philoEra === "all" ? "active" : ""}" data-pera="all">🌍 Toutes les époques <span class="pill-count">${total}</span></button>` +
    state.philosophersData.eras
      .map((era) => {
        const count = state.philosophersData.philosophers.filter((p) => p.era_id === era.id).length;
        return `<button class="pill ${state.philoEra === era.id ? "active" : ""}" data-pera="${era.id}"><span style="color:${era.color}">●</span> ${esc(era.label)} <span class="pill-count">${count}</span></button>`;
      })
      .join("");

  wrap.querySelectorAll("[data-pera]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.philoEra = btn.dataset.pera;
      renderPhiloEraPills();
      renderPhilosopherTiles();
    });
  });
}

function renderPhilosopherTiles() {
  const stage = $("#philo-tiles-stage");
  if (!stage || !state.philosophersData) return;
  const filtered = getFilteredPhilosophers();

  if (!filtered.length) {
    stage.innerHTML = `
      <div class="philo-empty">
        <div style="font-size:36px; margin-bottom:8px;">🦉</div>
        <h3>Aucun philosophe trouvé pour « ${esc(state.philoQuery)} »</h3>
        <p class="muted">Essayez un autre nom, une époque ou un thème (bonheur, liberté, stoïcisme, amour, mort…), ou posez directement votre question libre à Gemini !</p>
        <div style="display:flex; gap:8px; justify-content:center; margin-top:14px; flex-wrap:wrap;">
          <button class="btn-ghost" id="btn-reset-philo-search">↻ Réinitialiser les filtres</button>
          <button class="btn-accent" id="btn-ask-free-philo">✨ Poser « ${esc(state.philoQuery)} » à Gemini</button>
        </div>
        <div id="philo-free-status" class="deepdive-gemini-status" style="margin-top:8px;"></div>
      </div>
    `;
    $("#btn-reset-philo-search")?.addEventListener("click", () => {
      state.philoEra = "all";
      state.philoQuery = "";
      if ($("#philo-search-input")) $("#philo-search-input").value = "";
      $("#philo-search-clear")?.classList.add("hidden");
      renderPhiloEraPills();
      renderPhilosopherTiles();
    });
    $("#btn-ask-free-philo")?.addEventListener("click", () => {
      const prompt = `En philosophie européenne, parle-moi de « ${state.philoQuery} » : quels grands philosophes en ont parlé, quelles sont leurs idées marquantes et leurs anecdotes ? Réponds de façon vivante et accessible.`;
      triggerGeminiAsk(prompt, $("#philo-free-status"), true);
    });
    return;
  }

  const sectionsHtml = state.philosophersData.eras
    .map((era) => {
      const items = filtered.filter((p) => p.era_id === era.id);
      if (!items.length) return "";
      return `
        <section class="philo-era-section" style="--era-color:${era.color}">
          <div class="philo-era-header">
            <div class="philo-era-num">${esc(era.num)}</div>
            <div class="philo-era-titles">
              <div class="philo-era-title-row">
                <h3>${esc(era.label)}</h3>
                <span class="philo-era-range">${esc(era.range)}</span>
                <span class="philo-era-badge">${items.length} penseur${items.length > 1 ? "s" : ""}</span>
              </div>
              <p class="philo-era-sub">${esc(era.subtitle)}</p>
            </div>
          </div>
          <div class="philo-tiles-grid">
            ${items
              .map((p) => {
                const starred = isFav("philosophers", p.id);
                return `
                <article class="philo-tile" style="--tile-color:${era.color}" data-philo-id="${p.id}" tabindex="0" role="button" aria-label="Ouvrir ${esc(p.name)}">
                  <div class="philo-tile-top">
                    <div class="philo-monogram">${esc(p.monogram)}</div>
                    <div class="philo-tile-meta">
                      <div class="philo-tile-dates">${esc(p.years)}</div>
                      <div class="philo-tile-place">${esc(p.icon)} ${esc(p.place)}</div>
                    </div>
                    ${starred ? `<span class="philo-tile-star" title="Dans vos favoris">★</span>` : ""}
                  </div>
                  <h4 class="philo-tile-name">${esc(p.name)}</h4>
                  <div class="philo-tile-school">${esc(p.school)}</div>
                  <p class="philo-tile-tagline">${esc(p.tagline)}</p>
                  <div class="philo-tile-quote">${esc(p.quote)}</div>
                  <div class="philo-tile-foot">
                    <span>Ouvrir &amp; poser une question</span>
                    <span class="philo-tile-arrow">→</span>
                  </div>
                </article>
              `;
              })
              .join("")}
          </div>
        </section>
      `;
    })
    .join("");

  stage.innerHTML = sectionsHtml;

  stage.querySelectorAll("[data-philo-id]").forEach((tile) => {
    const open = () => openPhilosopherModal(tile.dataset.philoId);
    tile.addEventListener("click", open);
    tile.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
      }
    });
  });
}

function buildDebatePrompt(pA, pB, themeObj, customQ) {
  const topic = customQ
    ? customQ
    : themeObj
    ? themeObj.prompt
    : "qu'est-ce qu'une vie réussie ?";
  return `Imagine un débat vivant, drôle et percutant dans un café parisien entre ${pA.name} (${pA.era_label}, ${pA.school}) et ${pB.name} (${pB.era_label}, ${pB.school}) autour de cette question : « ${topic} ». Fais-les se répondre en 4 répliques chacun en restant fidèle à leur style et leurs vraies idées (sans jargon), puis termine par ce que leur confrontation nous apprend aujourd'hui.`;
}

function renderDebateStudio() {
  const el = $("#philo-panel-debate");
  if (!el || !state.philosophersData) return;
  const { philosophers, eras, debate_themes } = state.philosophersData;
  const pA = getPhilosopher(state.debateA) || philosophers[0];
  const pB = getPhilosopher(state.debateB) || philosophers[1];
  const eraA = getEraObj(pA.era_id);
  const eraB = getEraObj(pB.era_id);
  const themeObj = debate_themes.find((t) => t.id === state.debateTheme) || debate_themes[0];

  const presets = [
    { a: "diogene", b: "marc-aurele", label: "🏮 Diogène vs 🛡 Marc Aurèle" },
    { a: "nietzsche", b: "thomas-daquin", label: "⚡ Nietzsche vs ⚖️ Thomas d'Aquin" },
    { a: "voltaire", b: "rousseau", label: "⚡ Voltaire vs 🌲 Rousseau" },
    { a: "spinoza", b: "descartes", label: "💎 Spinoza vs 🧭 Descartes" },
    { a: "sartre", b: "camus", label: "☕ Sartre vs ☀️ Camus" },
    { a: "machiavel", b: "simone-weil", label: "🦊 Machiavel vs 🌾 Simone Weil" },
  ];

  const makeOptions = (selectedId) =>
    eras
      .map(
        (era) =>
          `<optgroup label="${esc(era.num)} · ${esc(era.label)}">${philosophers
            .filter((p) => p.era_id === era.id)
            .map((p) => `<option value="${p.id}" ${p.id === selectedId ? "selected" : ""}>${esc(p.name)} (${esc(p.years)})</option>`)
            .join("")}</optgroup>`
      )
      .join("");

  const currentPrompt = buildDebatePrompt(pA, pB, themeObj, state.debateCustom);

  el.innerHTML = `
    <div class="debate-studio">
      <div class="intro-banner">
        <strong>⚔️ Café Philo — Confrontez n'importe quels 2 philosophes d'Europe :</strong> choisissez deux penseurs (même séparés par 2 000 ans !) et un thème, puis lancez un débat sur mesure dans Gemini.
      </div>

      <div class="debate-presets">
        <span class="debate-presets-label">Duels cultes :</span>
        ${presets
          .map(
            (pr, idx) =>
              `<button class="pill ${state.debateA === pr.a && state.debateB === pr.b ? "active" : ""}" data-preset="${idx}">${pr.label}</button>`
          )
          .join("")}
        <button class="pill" id="btn-debate-random">🎲 Duo surprise</button>
      </div>

      <div class="debate-arena">
        <div class="debate-fighter" style="--tile-color:${eraA.color}">
          <div class="debate-fighter-label">Penseur A</div>
          <select id="debate-select-a" class="select-input debate-select">${makeOptions(pA.id)}</select>
          <div class="debate-fighter-card" data-open-fighter="${pA.id}">
            <div class="philo-tile-top">
              <div class="philo-monogram">${esc(pA.monogram)}</div>
              <div>
                <div class="philo-tile-dates">${esc(pA.era_label)} · ${esc(pA.years)}</div>
                <h4>${esc(pA.name)}</h4>
                <div class="philo-tile-school">${esc(pA.school)}</div>
              </div>
            </div>
            <p class="philo-tile-tagline">${esc(pA.tagline)}</p>
            <div class="philo-tile-quote">${esc(pA.quote)}</div>
          </div>
        </div>

        <div class="debate-vs-badge">VS</div>

        <div class="debate-fighter" style="--tile-color:${eraB.color}">
          <div class="debate-fighter-label">Penseur B</div>
          <select id="debate-select-b" class="select-input debate-select">${makeOptions(pB.id)}</select>
          <div class="debate-fighter-card" data-open-fighter="${pB.id}">
            <div class="philo-tile-top">
              <div class="philo-monogram">${esc(pB.monogram)}</div>
              <div>
                <div class="philo-tile-dates">${esc(pB.era_label)} · ${esc(pB.years)}</div>
                <h4>${esc(pB.name)}</h4>
                <div class="philo-tile-school">${esc(pB.school)}</div>
              </div>
            </div>
            <p class="philo-tile-tagline">${esc(pB.tagline)}</p>
            <div class="philo-tile-quote">${esc(pB.quote)}</div>
          </div>
        </div>
      </div>

      <div class="interactive-box debate-controls-box">
        <div class="drawer-kicker">SUJET DU DÉBAT</div>
        <div class="filter-bar" id="debate-theme-pills" style="margin:8px 0 12px;">
          ${debate_themes
            .map(
              (t) => `<button class="pill ${!state.debateCustom && state.debateTheme === t.id ? "active" : ""}" data-dtheme="${t.id}">${esc(t.label)}</button>`
            )
            .join("")}
        </div>
        <input id="debate-custom-input" type="text" class="text-input" style="width:100%; margin-bottom:12px;" value="${esc(state.debateCustom)}" placeholder="…ou tapez votre propre sujet libre (ex : L'argent fait-il le bonheur ? Faut-il craindre la mort ?)" />
        <div class="debate-prompt-preview" id="debate-prompt-preview">${esc(currentPrompt)}</div>
        <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:12px;">
          <button class="btn-accent" id="btn-launch-debate">✨ Lancer ce débat dans Gemini →</button>
          <button class="btn-ghost" id="btn-copy-debate">📋 Copier le prompt</button>
        </div>
        <div id="debate-status" class="deepdive-gemini-status" style="margin-top:8px;"></div>
      </div>
    </div>
  `;

  el.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pr = presets[Number(btn.dataset.preset)];
      state.debateA = pr.a;
      state.debateB = pr.b;
      renderDebateStudio();
    });
  });

  $("#btn-debate-random")?.addEventListener("click", () => {
    const i1 = Math.floor(Math.random() * philosophers.length);
    let i2 = Math.floor(Math.random() * philosophers.length);
    if (i2 === i1) i2 = (i1 + 1) % philosophers.length;
    state.debateA = philosophers[i1].id;
    state.debateB = philosophers[i2].id;
    renderDebateStudio();
  });

  $("#debate-select-a")?.addEventListener("change", (e) => {
    state.debateA = e.target.value;
    renderDebateStudio();
  });
  $("#debate-select-b")?.addEventListener("change", (e) => {
    state.debateB = e.target.value;
    renderDebateStudio();
  });

  el.querySelectorAll("[data-open-fighter]").forEach((card) => {
    card.addEventListener("click", () => openPhilosopherModal(card.dataset.openFighter));
  });

  el.querySelectorAll("[data-dtheme]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.debateTheme = btn.dataset.dtheme;
      state.debateCustom = "";
      renderDebateStudio();
    });
  });

  $("#debate-custom-input")?.addEventListener("input", (e) => {
    state.debateCustom = e.target.value.trim();
    const fresh = buildDebatePrompt(pA, pB, themeObj, state.debateCustom);
    const prev = $("#debate-prompt-preview");
    if (prev) prev.textContent = fresh;
  });

  $("#btn-launch-debate")?.addEventListener("click", () => {
    const fresh = buildDebatePrompt(pA, pB, themeObj, state.debateCustom);
    triggerGeminiAsk(fresh, $("#debate-status"), true);
  });
  $("#btn-copy-debate")?.addEventListener("click", () => {
    const fresh = buildDebatePrompt(pA, pB, themeObj, state.debateCustom);
    triggerGeminiAsk(fresh, $("#debate-status"), false);
  });
}

function renderPhilosophyCurrents() {
  const el = $("#philo-panel-currents");
  if (!el) return;
  const currentToPhilos = {
    stoicisme: ["seneque", "epictete", "marc-aurele", "pierre-hadot"],
    platonisme: ["platon", "plotin", "hypatie", "augustin"],
    epicure: ["epicure", "montaigne"],
    scolastique: ["abelard", "averroes", "thomas-daquin"],
    humanisme: ["pic-mirandole", "erasme", "montaigne", "machiavel", "giordano-bruno"],
    rationalisme: ["descartes", "pascal", "spinoza", "locke"],
    lumieres: ["montesquieu", "voltaire", "rousseau", "diderot", "hume", "kant"],
    "nietzsche-moderne": ["schopenhauer", "kierkegaard", "nietzsche", "simone-weil", "camus", "pierre-hadot"],
  };

  el.innerHTML = `
    <div class="intro-banner">
      <strong>Les 8 grands courants philosophiques d'Europe, dans l'ordre chronologique :</strong> cliquez sur un courant pour explorer ses penseurs et poser vos questions !
    </div>
    <div class="epopee-grid">
      ${state.discovery.philosophy_currents
        .map(
          (c) => `
        <article class="epopee-card clickable-card" style="border-top: 3px solid ${c.color}" data-open-current="${c.id}">
          <div class="epopee-card-top">
            <div class="epopee-icon" style="border-color:${c.color}55; background:${c.color}18">${c.icon}</div>
            <div>
              <div class="epopee-meta" style="color:${c.color}">${esc(c.era)}</div>
              <h3>${esc(c.name)}</h3>
              <div style="font-size:12px; color:var(--text-dim);">${esc(c.stars)}</div>
            </div>
          </div>
          <p class="epopee-pitch">${esc(c.one_liner)}</p>
          <div class="philo-quote">${esc(c.quote)}</div>
          <div class="epopee-anecdote">🌱 <em>Héritage aujourd'hui :</em> ${esc(c.legacy)}</div>
          <div class="card-cta-row">
            <button class="btn-accent" data-open-current="${c.id}">✨ Explorer &amp; questionner →</button>
          </div>
        </article>
      `
        )
        .join("")}
    </div>
  `;

  el.querySelectorAll("[data-open-current]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const c = state.discovery.philosophy_currents.find((x) => x.id === btn.dataset.openCurrent);
      if (!c) return;
      const relatedPhilosophers = (currentToPhilos[c.id] || []).map((pid) => getPhilosopher(pid)).filter(Boolean);
      openDeepDive(
        c.name,
        `${c.icon} COURANT PHILOSOPHIQUE · ${c.era}`,
        {
          story_paragraphs: [c.one_liner, `Figures clés : ${c.stars}.`, `Ce qu'il nous laisse aujourd'hui : ${c.legacy}`],
          mystic_vs_intellect: c.legacy,
        },
        c.color,
        {
          quote: c.quote,
          relatedPhilosophers,
          takeawayLabel: "🌱 Héritage concret aujourd'hui :",
          sampleQuestions: [
            `Explique-moi le courant « ${c.name} » avec des exemples très concrets d'aujourd'hui`,
            `Par quel livre ou quel penseur commencer pour découvrir « ${c.name} » ?`,
            `Quelles sont les plus grandes idées reçues sur « ${c.name} » ?`,
          ],
        }
      );
    });
  });
}

/* ================= VIEW 8: QUIZ & DÉFIS ================= */
const QUIZ_MODE_ORDER = ["inquisition", "bible", "folies", "tf", "who", "mix"];
const QUIZ_MODE_META = {
  inquisition: {
    title: "Inquisition & Procès",
    kicker: "⚖️ INQUISITION & PROCÈS",
    nextLabel: "Question suivante →",
    stackChoices: true,
  },
  bible: {
    title: "Bible & Apocryphes",
    kicker: "📖 BIBLE & APOCRYPHES",
    nextLabel: "Question suivante →",
    stackChoices: true,
  },
  folies: {
    title: "Folies : Hier à Demain",
    kicker: "🧭 FOLIES : HIER À DEMAIN",
    nextLabel: "Question suivante →",
    stackChoices: true,
  },
  tf: {
    title: "Vrai ou Mythe ?",
    kicker: "⚡ VRAI OU MYTHE ?",
    nextLabel: "Question suivante →",
    stackChoices: false,
  },
  who: {
    title: "Qui a dit ça ?",
    kicker: "💬 QUI A DIT ÇA ?",
    nextLabel: "Citation suivante →",
    stackChoices: false,
  },
  mix: {
    title: "Mix Aléatoire",
    kicker: "🎲 MIX ALÉATOIRE",
    nextLabel: "Question suivante →",
    stackChoices: true,
  },
};

function shuffleArray(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function prepareQuizQuestion(raw, kind) {
  if (kind === "tf") {
    return {
      kind: "tf",
      tag: raw.tag || "",
      prompt: raw.statement,
      is_true: raw.is_true,
      explanation: raw.explanation,
    };
  }
  const indexed = (raw.options || []).map((text, idx) => ({ text, isCorrect: idx === raw.answer }));
  const shuffled = shuffleArray(indexed);
  return {
    kind, // "inquisition" | "folies" | "who"
    tag: raw.tag || "",
    prompt: kind === "who" ? raw.quote : raw.question,
    options: shuffled.map((o) => o.text),
    answer: shuffled.findIndex((o) => o.isCorrect),
    explanation: raw.explanation,
  };
}

function buildQuizRun(mode, shuffleQuestions = true) {
  const d = state.discovery || {};
  if (mode === "mix") {
    const pool = [
      ...(d.quiz_inquisition || []).map((q) => prepareQuizQuestion(q, "inquisition")),
      ...(d.quiz_bible || []).map((q) => prepareQuizQuestion(q, "bible")),
      ...(d.quiz_folies || []).map((q) => prepareQuizQuestion(q, "folies")),
      ...(d.quiz_true_false || []).map((q) => prepareQuizQuestion(q, "tf")),
      ...(d.quiz_who_said || []).map((q) => prepareQuizQuestion(q, "who")),
    ];
    return shuffleArray(pool).slice(0, 15);
  }
  let rawList = [];
  if (mode === "inquisition") rawList = d.quiz_inquisition || [];
  else if (mode === "bible") rawList = d.quiz_bible || [];
  else if (mode === "folies") rawList = d.quiz_folies || [];
  else if (mode === "tf") rawList = d.quiz_true_false || [];
  else rawList = d.quiz_who_said || [];
  const prepared = rawList.map((q) => prepareQuizQuestion(q, mode));
  return shuffleQuestions ? shuffleArray(prepared) : prepared;
}

function startQuizMode(mode, shuffleQuestions = true) {
  state.quizMode = mode;
  state.quizIndex = 0;
  state.quizScore = 0;
  state.quizAnswered = null;
  state.quizRun = buildQuizRun(mode, shuffleQuestions);
  $$("#quiz-mode-tabs .pill").forEach((p) => p.classList.toggle("active", p.dataset.quizmode === mode));
  renderQuizView();
}

function setupQuizView() {
  $$("#quiz-mode-tabs .pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      startQuizMode(btn.dataset.quizmode, true);
    });
  });
  startQuizMode(state.quizMode || "inquisition", true);
}

function renderQuizView() {
  const el = $("#quiz-content");
  if (!el) return;
  const list = state.quizRun && state.quizRun.length ? state.quizRun : buildQuizRun(state.quizMode, true);
  state.quizRun = list;
  const total = list.length;
  const meta = QUIZ_MODE_META[state.quizMode] || QUIZ_MODE_META.tf;

  if (!total) {
    el.innerHTML = `<div class="quiz-box"><p class="muted">Aucune question chargée pour ce mode.</p></div>`;
    return;
  }

  if (state.quizIndex >= total) {
    const pct = Math.round((state.quizScore / total) * 100);
    const verdict =
      pct >= 80
        ? "Maître des Sagesses Européennes ! 🌟"
        : pct >= 50
        ? "Bel esprit curieux — vous déjouez déjà bien des pièges ! ✨"
        : "Super entraînement ! Rejouez pour retenir toutes les anecdotes en 2 minutes. 🔥";

    const nextModeIdx = (QUIZ_MODE_ORDER.indexOf(state.quizMode) + 1) % QUIZ_MODE_ORDER.length;
    const nextMode = QUIZ_MODE_ORDER[nextModeIdx];
    const nextMeta = QUIZ_MODE_META[nextMode];

    el.innerHTML = `
      <div class="quiz-box quiz-done">
        <div class="quiz-score-big">${state.quizScore} / ${total}</div>
        <h3>${verdict}</h3>
        <p class="muted" style="margin:8px 0 18px;">Vous avez complété le mode « ${esc(meta.title)} ».</p>
        <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
          <button class="btn-accent" id="btn-quiz-replay">↻ Rejouer (ordre mélangé)</button>
          <button class="btn-ghost" id="btn-quiz-switch">Essayer « ${esc(nextMeta.title)} » →</button>
        </div>
      </div>
    `;
    $("#btn-quiz-replay").addEventListener("click", () => {
      startQuizMode(state.quizMode, true);
    });
    $("#btn-quiz-switch").addEventListener("click", () => {
      startQuizMode(nextMode, true);
    });
    return;
  }

  const item = list[state.quizIndex];
  const pct = Math.round((state.quizIndex / total) * 100);
  const itemMeta = QUIZ_MODE_META[item.kind] || meta;
  const answered = state.quizAnswered !== null;
  const isTf = item.kind === "tf";
  const correct = answered && (isTf ? state.quizAnswered === item.is_true : state.quizAnswered === item.answer);
  const okLead = isTf ? "Bien vu !" : "Exact !";
  const koLead = isTf ? "Eh non !" : "Raté !";
  const letters = ["A", "B", "C", "D"];

  let choicesHtml = "";
  if (isTf) {
    choicesHtml = `
      <div class="quiz-tf-btns">
        <button class="quiz-opt-btn ${answered ? (item.is_true ? "correct" : state.quizAnswered === true ? "wrong" : "") : ""}" data-tf="true" ${answered ? "disabled" : ""}>✓ Vrai</button>
        <button class="quiz-opt-btn ${answered ? (!item.is_true ? "correct" : state.quizAnswered === false ? "wrong" : "") : ""}" data-tf="false" ${answered ? "disabled" : ""}>✕ Mythe</button>
      </div>
    `;
  } else {
    const stackClass = itemMeta.stackChoices ? "stack" : "";
    choicesHtml = `
      <div class="quiz-choices ${stackClass}">
        ${item.options
          .map((opt, idx) => {
            let cls = "mcq-opt";
            if (answered) {
              if (idx === item.answer) cls += " correct";
              else if (idx === state.quizAnswered) cls += " wrong";
            }
            return `<button class="quiz-opt-btn ${cls}" data-opt="${idx}" ${answered ? "disabled" : ""}>
              <span class="quiz-opt-letter">${letters[idx] || idx + 1}</span>
              <span>${esc(opt)}</span>
            </button>`;
          })
          .join("")}
      </div>
    `;
  }

  el.innerHTML = `
    <div class="quiz-box">
      <div class="quiz-progress-head">
        <span>${item.kind === "who" ? "Citation" : "Question"} ${state.quizIndex + 1} / ${total}</span>
        <div class="quiz-progress-right">
          <span>Score : <strong>${state.quizScore}</strong></span>
          <button type="button" class="quiz-shuffle-btn" id="btn-quiz-shuffle" title="Mélanger les questions et recommencer">🔀 Mélanger</button>
        </div>
      </div>
      <div class="quiz-progress-bar"><div style="width:${pct}%"></div></div>
      <div class="quiz-meta-row">
        <div class="drawer-kicker" style="margin:0;">${itemMeta.kicker}</div>
        ${item.tag ? `<span class="quiz-tag-pill">${esc(item.tag)}</span>` : ""}
      </div>
      <h3 class="quiz-question ${item.kind === "who" ? "quiz-quote-big" : ""}">${esc(item.prompt)}</h3>
      ${choicesHtml}
      ${
        answered
          ? `<div class="quiz-feedback ${correct ? "ok" : "ko"}">
              <strong>${correct ? okLead : koLead}</strong> ${esc(item.explanation)}
            </div>
            <div style="margin-top:14px; text-align:right;">
              <button class="btn-accent" id="btn-quiz-next">${state.quizIndex + 1 === total ? "Voir mon score →" : meta.nextLabel}</button>
            </div>`
          : ""
      }
    </div>
  `;

  $("#btn-quiz-shuffle")?.addEventListener("click", () => {
    startQuizMode(state.quizMode, true);
  });

  if (isTf) {
    el.querySelectorAll("[data-tf]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pick = btn.dataset.tf === "true";
        state.quizAnswered = pick;
        if (pick === item.is_true) state.quizScore += 1;
        renderQuizView();
      });
    });
  } else {
    el.querySelectorAll("[data-opt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pick = Number(btn.dataset.opt);
        state.quizAnswered = pick;
        if (pick === item.answer) state.quizScore += 1;
        renderQuizView();
      });
    });
  }

  $("#btn-quiz-next")?.addEventListener("click", () => {
    state.quizIndex += 1;
    state.quizAnswered = null;
    renderQuizView();
  });
}

/* ================= VIEW 9: FAVORITES ================= */
function renderFavoritesView() {
  const el = $("#favorites-content");
  const philoFavs = (state.favs.philosophers || []).map((id) => getPhilosopher(id)).filter(Boolean);
  const saintFavs = (state.favs.saints || []).map((id) => getSaint(id)).filter(Boolean);
  const parisFavs = (state.favs.paris || []).map((id) => state.paris.places.find((p) => p.id === id)).filter(Boolean);
  const siteFavs = (state.favs.sites || [])
    .map((id) => state.sacredAtlasData?.sites.find((s) => s.id === id) || state.atlas.europe_sites.find((s) => s.id === id))
    .filter(Boolean);
  const figFavs = (state.favs.figures || []).map((id) => getFigure(id)).filter(Boolean);
  const prayerFavs = (state.favs.prayers || [])
    .map((id) => state.prayersData?.prayers.find((p) => p.id === id))
    .filter(Boolean);
  const bibleFavs = (state.favs.bibleChapters || [])
    .map((key) => {
      const [bid, cnum] = String(key).split(":");
      const meta = getBibleBookMeta(bid);
      if (!meta) return null;
      const ch = (meta.chapters || []).find((c) => String(c.num) === String(cnum));
      return { key, bid, cnum, bookName: meta.name, title: ch?.title || "" };
    })
    .filter(Boolean);
  const zaraFavs = (state.favs.zaraChapters || [])
    .map((id) => state.zaraData?.chapters.find((c) => c.id === id))
    .filter(Boolean);
  const hasAnchors = !!(state.anchors?.bible || state.anchors?.zarathoustra);

  if (
    !hasAnchors &&
    !bibleFavs.length &&
    !prayerFavs.length &&
    !zaraFavs.length &&
    !philoFavs.length &&
    !saintFavs.length &&
    !parisFavs.length &&
    !siteFavs.length &&
    !figFavs.length
  ) {
    el.innerHTML = `<p class="muted">Aucun favori enregistré pour l'instant. Cliquez sur <strong>☆ Favori</strong> ou <strong>🔖 Marquer</strong> dans la Bible, Zarathoustra, les Prières, un philosophe, un saint ou un lieu pour le retrouver ici.</p>`;
    return;
  }

  const anchorsCards = [];
  if (state.anchors?.bible) {
    const a = state.anchors.bible;
    anchorsCards.push(`<div class="sym-card" style="cursor:pointer; border-left:3px solid #ef4444" data-fav-anchor="bible"><div class="sym-num" style="color:#f87171">🔖 MARQUE-PAGE BIBLE</div><h3>${esc(a.bookName)} · Ch. ${esc(a.chapterNum)}</h3><p>Reprendre directement au verset ${esc(a.verse || "1")}</p></div>`);
  }
  if (state.anchors?.zarathoustra) {
    const a = state.anchors.zarathoustra;
    anchorsCards.push(`<div class="sym-card" style="cursor:pointer; border-left:3px solid #ef4444" data-fav-anchor="zarathoustra"><div class="sym-num" style="color:#f87171">🔖 MARQUE-PAGE ZARATHOUSTRA · ${a.pct || 0}%</div><h3>${esc(a.chapterLabel)} — ${esc(a.chapterTitle)}</h3><p>${esc(a.excerpt || "")}</p></div>`);
  }

  el.innerHTML = `
    ${anchorsCards.length ? `<h3 class="fav-section-title">🔖 Reprendre ma lecture (${anchorsCards.length})</h3><div class="cards-grid">${anchorsCards.join("")}</div>` : ""}
    ${bibleFavs.length ? `<h3 class="fav-section-title">📖 Chapitres de la Bible (${bibleFavs.length})</h3><div class="cards-grid">${bibleFavs.map((b) => `<div class="sym-card" style="cursor:pointer" data-fav-bch="${esc(b.bid)}" data-fav-bnum="${esc(b.cnum)}"><div class="sym-num">LA BIBLE · CH. ${esc(b.cnum)}</div><h3>${esc(b.bookName)} ${esc(b.cnum)}</h3><p>${esc(b.title || "Ouvrir le chapitre (NFC & Jérusalem)")}</p></div>`).join("")}</div>` : ""}
    ${prayerFavs.length ? `<h3 class="fav-section-title">🙏 Prières (${prayerFavs.length})</h3><div class="cards-grid">${prayerFavs.map((p) => `<div class="sym-card" style="cursor:pointer" data-fav-prayer="${esc(p.id)}"><div class="sym-num">${p.icon} ${esc(p.addressed_to)}</div><h3>${esc(p.title)}</h3><p>${esc(p.origin)}</p></div>`).join("")}</div>` : ""}
    ${zaraFavs.length ? `<h3 class="fav-section-title">🦅 Ainsi parlait Zarathoustra (${zaraFavs.length})</h3><div class="cards-grid">${zaraFavs.map((c) => `<div class="sym-card" style="cursor:pointer" data-fav-zara="${esc(c.id)}"><div class="sym-num">${esc(c.label)} · ~${c.read_min} min</div><h3>${esc(c.title)}</h3><p>${esc(c.excerpt)}</p></div>`).join("")}</div>` : ""}
    ${philoFavs.length ? `<h3 class="fav-section-title">🏛 Philosophes (${philoFavs.length})</h3><div class="cards-grid">${philoFavs.map((p) => `<div class="sym-card" style="cursor:pointer" data-fav-philo="${p.id}"><div class="sym-num">${esc(p.era_label)} · ${esc(p.years)}</div><h3>${esc(p.name)}</h3><p>${esc(p.tagline)}</p></div>`).join("")}</div>` : ""}
    ${saintFavs.length ? `<h3 class="fav-section-title">✨ Saints &amp; Mystiques (${saintFavs.length})</h3><div class="cards-grid">${saintFavs.map((s) => `<div class="sym-card" style="cursor:pointer" data-fav-saint="${s.id}"><div class="sym-num">${esc(s.era_label)} · ${esc(s.years)}</div><h3>${esc(s.name)}</h3><p>${esc(s.tagline)}</p></div>`).join("")}</div>` : ""}
    ${parisFavs.length ? `<h3 class="fav-section-title">⛪ Paris Sacré (${parisFavs.length})</h3><div class="cards-grid">${parisFavs.map((p) => `<div class="sym-card" style="cursor:pointer" data-fav-paris="${p.id}"><div class="sym-num">Paris ${p.arrondissement === 1 ? "1er" : p.arrondissement + "e"} · ★ ${p.rating.toFixed(1)}</div><h3>${esc(p.name)}</h3><p>${esc(p.description)}</p></div>`).join("")}</div>` : ""}
    ${siteFavs.length ? `<h3 class="fav-section-title">🗺 Abbayes, Monastères &amp; Lieux d'Europe (${siteFavs.length})</h3><div class="cards-grid">${siteFavs.map((s) => `<div class="sym-card" style="cursor:pointer" data-fav-site="${s.id}"><div class="sym-num">${esc(s.country)} · ${esc(s.era)}</div><h3>${esc(s.name)}</h3><p>${esc(s.tagline || s.summary)}</p></div>`).join("")}</div>` : ""}
    ${figFavs.length ? `<h3 class="fav-section-title">🌿 Figures &amp; Chronologie (${figFavs.length})</h3><div class="cards-grid">${figFavs.map((f) => `<div class="sym-card" style="cursor:pointer" data-fav-fig="${f.id}"><div class="sym-num">${esc(f.years)}</div><h3>${esc(f.name)}</h3><p>${esc(f.role)}</p></div>`).join("")}</div>` : ""}
  `;

  el.querySelectorAll("[data-fav-anchor]").forEach((c) => c.addEventListener("click", () => {
    if (c.dataset.favAnchor === "bible") jumpToBibleAnchor();
    else jumpToZaraAnchor();
  }));
  el.querySelectorAll("[data-fav-bch]").forEach((c) => c.addEventListener("click", () => {
    const num = /^\d+$/.test(c.dataset.favBnum) ? Number(c.dataset.favBnum) : c.dataset.favBnum;
    switchView("apocrypha");
    switchBibleSubtab("reader");
    openBibleChapter(c.dataset.favBch, num, true);
  }));
  el.querySelectorAll("[data-fav-prayer]").forEach((c) => c.addEventListener("click", () => {
    const p = state.prayersData?.prayers.find((x) => x.id === c.dataset.favPrayer);
    if (p) openPrayerModal(p);
  }));
  el.querySelectorAll("[data-fav-zara]").forEach((c) => c.addEventListener("click", async () => {
    switchView("zarathoustra");
    await ensureZaraLoadedAndRender();
    openZaraChapter(c.dataset.favZara, true);
  }));
  el.querySelectorAll("[data-fav-philo]").forEach((c) => c.addEventListener("click", () => openPhilosopherModal(c.dataset.favPhilo)));
  el.querySelectorAll("[data-fav-saint]").forEach((c) => c.addEventListener("click", () => openSaintModal(c.dataset.favSaint)));
  el.querySelectorAll("[data-fav-paris]").forEach((c) => c.addEventListener("click", () => {
    const p = state.paris.places.find((x) => x.id === Number(c.dataset.favParis));
    switchView("paris");
    if (p) setTimeout(() => selectParisPlace(p, true), 120);
  }));
  el.querySelectorAll("[data-fav-site]").forEach((c) => c.addEventListener("click", () => {
    jumpToAtlasSite(c.dataset.favSite);
  }));
  el.querySelectorAll("[data-fav-fig]").forEach((c) => c.addEventListener("click", () => {
    const f = getFigure(c.dataset.favFig);
    switchView("philosophy");
    switchPhiloTab("timeline");
    if (f) renderFigureInspector(f, "#timeline-detail");
  }));
}

/* ================= GLOBAL SEARCH (⌘K) ================= */
function setupGlobalSearch() {
  const modal = $("#search-modal");
  const input = $("#global-search-input");
  const open = () => {
    modal.classList.remove("hidden");
    input.focus();
    input.select();
    runGlobalSearch(input.value);
  };
  const close = () => modal.classList.add("hidden");

  $("#open-search-btn").addEventListener("click", open);
  $("#mobile-search-btn")?.addEventListener("click", open);
  $("#close-search-btn").addEventListener("click", close);
  $("#search-backdrop").addEventListener("click", close);

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      open();
    } else if (e.key === "Escape" && !modal.classList.contains("hidden")) {
      close();
    }
  });

  input.addEventListener("input", () => runGlobalSearch(input.value));
}

function runGlobalSearch(raw) {
  const q = raw.trim().toLowerCase();
  const resEl = $("#global-search-results");
  if (!q) {
    resEl.innerHTML = `
      <p class="muted" style="padding:10px 4px;">Tapez un mot-clé : <em>Socrate, Diogène, Spinoza, Assise, Blavatsky, Brésil, Énoch, Apocalypse, Cluny, Tarot…</em></p>
      <div class="search-gemini-cta" id="btn-search-open-gemini">
        <div>
          <div class="search-res-title">✨ Poser n'importe quelle question libre à Gemini</div>
          <div class="search-res-sub">Tapez une question ci-dessus ou ouvrez directement Gemini sur la foi, la philosophie ou l'ésotérisme</div>
        </div>
        <span class="tag star">↗ Gemini</span>
      </div>
    `;
    $("#btn-search-open-gemini")?.addEventListener("click", () => {
      window.open("https://gemini.google.com/app", "_blank", "noopener");
    });
    return;
  }

  const hits = [];
  // Bible, Éthiopie & Apocryphes Books & Chapters
  (state.bibleIndex?.books || []).forEach((b) => {
    const extraKw = b.testament === "ethiopie" ? "ethiopie éthiopie apocryphe enoch kebra" : b.testament === "apocryphes" ? "apocryphe evangile évangile gnose" : "bible";
    const badgePrefix = b.testament === "ethiopie" ? "🇪🇹 Éthiopie" : b.testament === "apocryphes" ? "📜 Apocryphe" : "📖 Bible";
    if (`${b.name} ${b.short_name} ${b.summary} ${extraKw}`.toLowerCase().includes(q)) {
      hits.push({ kind: "bible_book", badge: `${badgePrefix} (${b.chapter_count} ch.)`, title: b.name, sub: b.summary || `${b.chapter_count} chapitres`, obj: { bookId: b.id, chapterNum: b.chapters?.[0]?.num ?? 1 } });
    }
    let chMatchCount = 0;
    (b.chapters || []).forEach((ch) => {
      if (chMatchCount >= 3) return;
      const hay = `${b.name} ${ch.num} ${ch.title} ${(ch.all_headings || []).join(" ")}`.toLowerCase();
      if (hay.includes(q)) {
        const matchTitle = (ch.all_headings || []).find((h) => h.toLowerCase().includes(q)) || ch.title;
        if (matchTitle) {
          chMatchCount++;
          hits.push({ kind: "bible_book", badge: `${b.testament === "ethiopie" ? "🇪🇹" : b.testament === "apocryphes" ? "📜" : "📖"} ${b.short_name} ${ch.num}`, title: `${b.name} — Ch. ${ch.num}`, sub: matchTitle, obj: { bookId: b.id, chapterNum: ch.num } });
        }
      }
    });
  });
  // Prayers (FR / Latin / Italiano)
  (state.prayersData?.prayers || []).forEach((p) => {
    if (`${p.title} ${p.latin_title || ""} ${p.it_title || ""} ${p.addressed_to} ${p.origin} ${p.text} ${p.text_la || ""} ${p.text_it || ""} priere prière latin italien`.toLowerCase().includes(q)) {
      hits.push({ kind: "prayer", badge: `🙏 ${p.addressed_to}`, title: p.title, sub: `${p.latin_title || ""} · ${p.it_title || ""}`, obj: p });
    }
  });
  // Zarathoustra chapters
  (state.zaraData?.chapters || []).forEach((c) => {
    if (`${c.label} ${c.title} ${c.excerpt} zarathoustra nietzsche`.toLowerCase().includes(q)) {
      hits.push({ kind: "zara_ch", badge: `🦅 Zarathoustra · ${c.label}`, title: c.title, sub: `~${c.read_min} min · ${c.excerpt}`, obj: c });
    }
  });
  (state.philosophersData?.philosophers || []).forEach((p) => {
    const ideas = (p.key_ideas || []).map((k) => `${k.title} ${k.desc}`).join(" ");
    if (`${p.name} ${p.era_label} ${p.years} ${p.school} ${p.place} ${p.tagline} ${p.quote} ${ideas}`.toLowerCase().includes(q)) {
      hits.push({ kind: "philosopher", badge: `🏛 ${p.era_label}`, title: p.name, sub: `${p.years} · ${p.school} — ${p.tagline}`, obj: p });
    }
  });
  (state.saintsOrdersData?.saints || []).forEach((s) => {
    if (`${s.name} ${s.era_label} ${s.years} ${s.place} ${s.role} ${s.tagline} ${s.phenomena} saint miracle`.toLowerCase().includes(q)) {
      hits.push({ kind: "saint", badge: `✨ ${s.era_label}`, title: s.name, sub: `${s.years} · ${s.tagline}`, obj: s });
    }
  });
  (state.saintsOrdersData?.orders_branches || []).forEach((f) => {
    if (`${f.name} ${f.dates} ${f.founder} ${f.motto} ${f.tagline} ${f.key_diff}`.toLowerCase().includes(q)) {
      hits.push({ kind: "family", badge: `⚜️ Ordre / Branche`, title: f.name, sub: `${f.dates} · ${f.tagline}`, obj: f });
    }
  });
  (state.blavatskySpiritismData?.blavatsky_theories || []).forEach((b) => {
    if (`${b.name} ${b.badge} ${b.tagline} blavatsky théosophie lémurie atlantide`.toLowerCase().includes(q)) {
      hits.push({ kind: "blavatsky", badge: `🪷 Blavatsky`, title: b.name, sub: b.tagline, obj: b });
    }
  });
  (state.blavatskySpiritismData?.spiritism_dossiers || []).forEach((sp) => {
    if (`${sp.name} ${sp.badge} ${sp.tagline} spiritisme kardec brésil chico xavier`.toLowerCase().includes(q)) {
      hits.push({ kind: "spiritism", badge: `🇧🇷 Spiritisme`, title: sp.name, sub: sp.tagline, obj: sp });
    }
  });
  (state.tarotData?.cards || []).forEach((t) => {
    if (`${t.name} ${t.num} ${t.archetype} ${t.camoin_details} ${(t.keywords || []).join(" ")} tarot camoin`.toLowerCase().includes(q)) {
      hits.push({ kind: "tarot_card", badge: `🃏 Tarot ${t.num}`, title: t.name, sub: t.archetype, obj: t });
    }
  });
  (state.bibleData?.bible_stories || []).forEach((st) => {
    if (`${st.name} ${st.book_ref} ${st.actors} ${st.tagline} ${st.quote || ""} bible`.toLowerCase().includes(q)) {
      hits.push({ kind: "bible_story", badge: `📖 ${st.book_ref}`, title: st.name, sub: `${st.actors} — ${st.tagline}`, obj: st });
    }
  });
  (state.bibleData?.apocrypha_expanded || []).forEach((ap) => {
    if (`${ap.title} ${ap.subtitle || ""} ${ap.tagline} ${ap.status} apocryphe`.toLowerCase().includes(q)) {
      hits.push({ kind: "apo_expanded", badge: `📜 Apocryphe`, title: ap.title, sub: ap.tagline, obj: ap });
    }
  });
  (state.sacredAtlasData?.sites || []).forEach((s) => {
    if (`${s.name} ${s.country} ${s.region || ""} ${s.tagline} ${s.key_date || ""} abbaye monastere cathedrale`.toLowerCase().includes(q)) {
      hits.push({ kind: "sacred_site", badge: `🗺 ${s.country}`, title: s.name, sub: `${s.region || s.country} · ${s.tagline}`, obj: s });
    }
  });
  state.discovery.schisms_duels.forEach((d) => {
    if (`${d.title} ${d.date} ${d.intro} ${d.anecdote}`.toLowerCase().includes(q)) {
      hits.push({ kind: "duel", badge: "⚔️ Schisme / Duel", title: d.title, sub: d.date, obj: d });
    }
  });
  state.discovery.secret_orders_dossiers.forEach((o) => {
    if (`${o.name} ${o.club_type} ${o.secret_question} ${o.reality} ${o.myths}`.toLowerCase().includes(q)) {
      hits.push({ kind: "order", badge: "🎭 Dossier", title: o.name, sub: o.secret_question, obj: o });
    }
  });
  state.discovery.epopee_acts.forEach((a) => {
    if (`${a.title} ${a.pitch} ${a.france_italy_spain} ${a.anecdote}`.toLowerCase().includes(q)) {
      hits.push({ kind: "epopee", badge: `⚡ ${a.num}`, title: a.title, sub: a.era, obj: a });
    }
  });
  state.discovery.rites_flip_cards.forEach((r) => {
    if (`${r.question} ${r.short_answer} ${r.detail} ${r.category}`.toLowerCase().includes(q)) {
      hits.push({ kind: "rite", badge: `🕯 ${r.category}`, title: r.question, sub: r.short_answer, obj: r });
    }
  });
  state.discovery.philosophy_currents.forEach((c) => {
    if (`${c.name} ${c.stars} ${c.one_liner} ${c.quote}`.toLowerCase().includes(q)) {
      hits.push({ kind: "philo", badge: `🏛 ${c.era}`, title: c.name, sub: c.stars, obj: c });
    }
  });
  state.paris.places.forEach((p) => {
    if (`${p.name} ${p.style} ${p.description} ${p.arrondissement}e`.toLowerCase().includes(q)) {
      hits.push({ kind: "paris", badge: `⛪ Paris · ★${p.rating.toFixed(1)}`, title: p.name, sub: `${p.arrondissement}e arr. · ${p.style}`, obj: p });
    }
  });
  state.atlas.figures.forEach((f) => {
    if (`${f.name} ${f.role} ${f.summary} ${(f.key_ideas || []).join(" ")}`.toLowerCase().includes(q)) {
      hits.push({ kind: "figure", badge: `🌿 ${f.years}`, title: f.name, sub: f.role, obj: f });
    }
  });

  const geminiFooter = `
    <div class="search-gemini-cta" id="btn-search-ask-gemini">
      <div>
        <div class="search-res-title">✨ Poser « ${esc(raw)} » à Gemini</div>
        <div class="search-res-sub">Copie la question et ouvre Gemini pour explorer plus loin</div>
      </div>
      <span class="tag star">↗ Gemini</span>
    </div>
  `;

  if (!hits.length) {
    resEl.innerHTML = `<p class="muted" style="padding:10px 4px;">Aucun résultat local pour « ${esc(raw)} ».</p>${geminiFooter}`;
    $("#btn-search-ask-gemini")?.addEventListener("click", () => {
      triggerGeminiAsk(`Explique-moi de façon vivante, claire et avec des anecdotes vraies ce sujet lié à l'histoire européenne, la philosophie, les religions ou l'ésotérisme : ${raw}`, null, true);
    });
    return;
  }

  resEl.innerHTML =
    hits
      .slice(0, 24)
      .map(
        (h, idx) => `
        <div class="search-res-item" data-hit-idx="${idx}">
          <div>
            <div class="search-res-title">${esc(h.title)}</div>
            <div class="search-res-sub">${esc(h.sub)}</div>
          </div>
          <span class="tag">${esc(h.badge)}</span>
        </div>
      `
      )
      .join("") + geminiFooter;

  $("#btn-search-ask-gemini")?.addEventListener("click", () => {
    triggerGeminiAsk(`À propos de « ${raw} » (histoire européenne, philosophie, religions ou ésotérisme) : raconte-moi l'essentiel, les coulisses et les anecdotes marquantes de façon vivante et sans jargon.`, null, true);
  });

  resEl.querySelectorAll("[data-hit-idx]").forEach((el) => {
    el.addEventListener("click", () => {
      const h = hits[Number(el.dataset.hitIdx)];
      $("#search-modal").classList.add("hidden");
      if (h.kind === "bible_book") {
        const bmeta = getBibleBookMeta(h.obj.bookId);
        const ttab = bmeta?.testament === "ethiopie" ? "ethiopie" : bmeta?.testament === "apocryphes" ? "apocryphes" : "reader";
        switchView("apocrypha");
        switchBibleSubtab(ttab);
        openBibleChapter(h.obj.bookId, h.obj.chapterNum, true);
      } else if (h.kind === "prayer") {
        switchView("prayers");
        openPrayerModal(h.obj);
      } else if (h.kind === "zara_ch") {
        switchView("zarathoustra");
        ensureZaraLoadedAndRender().then(() => openZaraChapter(h.obj.id, true));
      } else if (h.kind === "philosopher") {
        switchView("philosophy");
        switchPhiloTab("tiles");
        openPhilosopherModal(h.obj.id);
      } else if (h.kind === "saint") {
        switchView("mystics");
        openSaintModal(h.obj.id);
      } else if (h.kind === "family") {
        switchView("families");
        openFamilyModal(h.obj.id);
      } else if (h.kind === "blavatsky") {
        state.ordersTab = "blavatsky";
        switchView("orders");
        $$("#orders-tabs .pill").forEach((p) => p.classList.toggle("active", p.dataset.ordtab === "blavatsky"));
        renderOrdersView();
        openDeepDive(h.obj.name, `🪷 HELENA BLAVATSKY · ${h.obj.badge}`, { story_paragraphs: h.obj.story_paragraphs, juicy_facts: h.obj.juicy_facts, source_book: h.obj.source_book }, h.obj.color, { quote: h.obj.quote, keyIdeas: h.obj.key_ideas, sampleQuestions: h.obj.sample_questions });
      } else if (h.kind === "spiritism") {
        state.ordersTab = "spiritism";
        switchView("orders");
        $$("#orders-tabs .pill").forEach((p) => p.classList.toggle("active", p.dataset.ordtab === "spiritism"));
        renderOrdersView();
        openDeepDive(h.obj.name, `🔮 SPIRITISME & BRÉSIL · ${h.obj.badge}`, { story_paragraphs: h.obj.story_paragraphs, juicy_facts: h.obj.juicy_facts }, h.obj.color, { quote: h.obj.quote, keyIdeas: h.obj.key_ideas, sampleQuestions: h.obj.sample_questions });
      } else if (h.kind === "tarot_card") {
        state.symTab = "tarot";
        switchView("symbols");
        $$("#symbols-tabs .pill").forEach((p) => p.classList.toggle("active", p.dataset.symtab === "tarot"));
        renderSymbolsContent();
        openTarotCardModal(h.obj);
      } else if (h.kind === "bible_story") {
        switchView("apocrypha");
        switchBibleSubtab("bible");
        openBibleStoryModal(h.obj);
      } else if (h.kind === "apo_expanded") {
        switchView("apocrypha");
        switchBibleSubtab("cards");
        openApocryphaModal(h.obj);
      } else if (h.kind === "sacred_site") {
        jumpToAtlasSite(h.obj.id);
      } else if (h.kind === "abbey") {
        state.epopeeMode = "abbeys";
        switchView("epopee");
        $$("#epopee-mode-tabs .pill").forEach((p) => p.classList.toggle("active", p.dataset.epomode === "abbeys"));
        $("#epopee-country-strip").classList.add("hidden");
        renderEpopeeView();
        openDeepDive(h.obj.name, `🏰 ABBAYE DE FRANCE · ${h.obj.region}`, h.obj.deep_dive, h.obj.color);
      } else if (h.kind === "duel") {
        state.epopeeMode = "duels";
        switchView("epopee");
        $$("#epopee-mode-tabs .pill").forEach((p) => p.classList.toggle("active", p.dataset.epomode === "duels"));
        $("#epopee-country-strip").classList.add("hidden");
        renderEpopeeView();
      } else if (h.kind === "mystic") {
        switchView("mystics");
      } else if (h.kind === "order") {
        state.ordersTab = "dossiers";
        switchView("orders");
        $$("#orders-tabs .pill").forEach((p) => p.classList.toggle("active", p.dataset.ordtab === "dossiers"));
        renderOrdersView();
      } else if (h.kind === "epopee") {
        state.epopeeMode = "acts";
        switchView("epopee");
        $$("#epopee-mode-tabs .pill").forEach((p) => p.classList.toggle("active", p.dataset.epomode === "acts"));
        $("#epopee-country-strip").classList.remove("hidden");
        renderEpopeeView();
      } else if (h.kind === "apocrypha") {
        switchView("apocrypha");
      } else if (h.kind === "rite") {
        state.ritesCategory = "all";
        state.flippedRites[h.obj.id] = true;
        switchView("rites");
        renderRitesView();
      } else if (h.kind === "philo") {
        switchView("philosophy");
        switchPhiloTab("currents");
      } else if (h.kind === "paris") {
        switchView("paris");
        setTimeout(() => selectParisPlace(h.obj, true), 120);
      } else if (h.kind === "site") {
        switchView("atlas");
        setTimeout(() => {
          state.europeMap?.flyTo([h.obj.lat, h.obj.lng], 7);
          renderEuropeSiteDrawer(h.obj);
          $("#atlas-drawer")?.classList.add("sheet-open");
        }, 120);
      } else if (h.kind === "figure") {
        switchView("philosophy");
        switchPhiloTab("timeline");
        renderFigureInspector(h.obj, "#timeline-detail");
      } else if (h.kind === "tarot") {
        state.symTab = "tarot";
        switchView("symbols");
        $$("#symbols-tabs .pill").forEach((p) => p.classList.toggle("active", p.dataset.symtab === "tarot"));
        renderSymbolsContent();
      }
    });
  });
}

function setupCollapsibleToolbars() {
  $$(".philo-toolbar").forEach((tb) => {
    if (tb.previousElementSibling?.classList.contains("toolbar-collapse-bar")) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "toolbar-collapse-bar";
    btn.setAttribute("aria-expanded", "false");
    btn.innerHTML = `<span>🎛 Rechercher &amp; Filtrer</span><span class="collapsible-chevron">▾</span>`;
    tb.classList.add("compact-collapsed");
    tb.parentNode.insertBefore(btn, tb);
    btn.addEventListener("click", () => {
      const collapsed = tb.classList.toggle("compact-collapsed");
      btn.setAttribute("aria-expanded", String(!collapsed));
    });
  });
}

function setupViewportListeners() {
  let resizeTimer = null;
  const handleResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      state.parisMap?.invalidateSize();
      state.europeMap?.invalidateSize();
      if (!isTabletDrawerViewport()) {
        closeStudioBrowserDrawers();
      }
      if (!isCompactViewport()) {
        closeMobileSidebar();
      }
    }, 140);
  };
  window.addEventListener("resize", handleResize);
  window.addEventListener("orientationchange", () => setTimeout(handleResize, 220));
}

/* ================= INIT ================= */
async function init() {
  loadStore();
  applyTheme(state.theme);

  const [atlas, paris, symbols, discovery, philosophersData, saintsOrdersData, blavatskySpiritismData, tarotData, bibleData, bibleIndex, prayersData, sacredAtlasData] = await Promise.all([
    fetchJson("./data/atlas_europe.json"),
    fetchJson("./data/paris_sacred_places.json"),
    fetchJson("./data/symbols_orders.json"),
    fetchJson("./data/discovery_content.json?v=3"),
    fetchJson("./data/philosophers.json"),
    fetchJson("./data/saints_orders.json"),
    fetchJson("./data/blavatsky_spiritism.json"),
    fetchJson("./data/tarot_marseille.json"),
    fetchJson("./data/bible_apocrypha.json"),
    fetchJson("./data/bible_index.json"),
    fetchJson("./data/prayers.json"),
    fetchJson("./data/sacred_atlas.json"),
  ]);

  state.atlas = atlas;
  state.paris = paris;
  state.symbols = symbols;
  state.discovery = discovery;
  state.philosophersData = philosophersData;
  state.saintsOrdersData = saintsOrdersData;
  state.blavatskySpiritismData = blavatskySpiritismData;
  state.tarotData = tarotData;
  state.bibleData = bibleData;
  state.bibleIndex = bibleIndex;
  state.prayersData = prayersData;
  state.sacredAtlasData = sacredAtlasData;

  $("#badge-europe").textContent = sacredAtlasData.sites.length;
  $("#badge-paris").textContent = paris.places.length;
  $("#badge-figures").textContent = philosophersData.philosophers.length;
  if ($("#badge-saints")) $("#badge-saints").textContent = saintsOrdersData.saints.length;
  if ($("#badge-families")) $("#badge-families").textContent = saintsOrdersData.orders_branches.length;
  if ($("#badge-bible")) $("#badge-bible").textContent = `${bibleIndex.books.length} livres`;
  if ($("#badge-prayers")) $("#badge-prayers").textContent = prayersData.prayers.length;
  $("#stat-paris-gems").textContent = paris.meta.hidden_gems_count;
  updateFavBadge();
  renderSidebarAnchors();

  setupNavigation();
  setupDeepDiveModal();
  renderSidebarTraditions();
  setupParisControls();
  initParisMapIfNeeded();
  setTimeout(() => state.parisMap?.invalidateSize(), 120);
  setupEpopeeView();
  setupMysticsView();
  setupFamiliesView();
  setupOrdersView();
  setupApocryphaView();
  setupPrayersView();
  setupRitesView();
  setupSymbolsView();
  setupPhilosophyView();
  setupQuizView();
  setupGlobalSearch();
  setupCollapsibleToolbars();
  setupViewportListeners();

  // Background-prefetch Zarathoustra so ⌘K search and opening Zarathoustra are instant
  ensureZaraData()
    .then((z) => {
      if ($("#badge-zara") && z?.chapters?.length) $("#badge-zara").textContent = `${z.chapters.length} ch.`;
    })
    .catch(() => {});
}

init().catch((err) => {
  console.error("Init error:", err);
  document.body.innerHTML = `<div style="padding:40px;color:#ece7dc;font-family:sans-serif"><h2>Erreur de chargement</h2><p>${esc(err.message)}</p><p>Lancez l'application via un serveur HTTP local (par ex. <code>Lancer_Lumen_Europae.command</code> ou <code>python3 -m http.server</code>).</p></div>`;
});
