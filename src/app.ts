import {
  CATEGORIES,
  INTENSITIES,
  pickExcuse,
  rollRatings,
  type Category,
  type Excuse,
  type Intensity,
  type Ratings,
} from "./excuses";

const FAVORITES_KEY = "excuse-o-matic:favorites";
const THEME_KEY = "excuse-o-matic:theme";
const MUTE_KEY = "excuse-o-matic:muted";

const LOADING_MESSAGES = [
  "Consulting the excuse department...",
  "Asking the intern who lost the paperwork...",
  "Checking with the cat's lawyer...",
  "Reviewing the Department of Plausible Lies...",
  "Polishing the excuse until it shines...",
];

interface FavoriteItem {
  id: string;
  text: string;
  intensity: Intensity;
}

const state = {
  category: "random" as Category,
  intensity: "believable" as Intensity,
  current: null as Excuse | null,
  lastId: undefined as string | undefined,
  busy: false,
  muted: false,
  favorites: [] as FavoriteItem[],
};

// ---------- small helpers ----------

function $<T extends HTMLElement = HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Missing element #${id}`);
  return node as T;
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

// localStorage can throw (private mode, blocked storage), so every access is guarded.
function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

function writeStorage(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage unavailable: the app still works, favorites just won't persist.
  }
}

/** Temporarily changes a button's label, then restores the original. */
function flash(button: HTMLButtonElement, message: string): void {
  const original = button.dataset.label ?? button.textContent ?? "";
  button.dataset.label = original;
  button.textContent = message;
  setTimeout(() => {
    button.textContent = original;
  }, 1600);
}

// ---------- sound ----------

let audioCtx: AudioContext | null = null;

function playTone(frequency: number, duration: number, type: OscillatorType = "sine"): void {
  if (state.muted) return;
  try {
    audioCtx ??= new AudioContext();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration);
  } catch {
    // No audio support: stay silent.
  }
}

function playFanfare(): void {
  [523, 659, 784, 1046].forEach((freq, i) => {
    setTimeout(() => playTone(freq, 0.18, "triangle"), i * 110);
  });
}

function renderMuteButton(): void {
  $("sound-toggle").textContent = state.muted ? "🔇 Muted" : "🔊 Sound on";
}

// ---------- theme ----------

function applyTheme(theme: "light" | "dark"): void {
  document.documentElement.dataset.theme = theme;
  $("theme-toggle").textContent = theme === "dark" ? "☀️ Light" : "🌙 Dark";
}

function initTheme(): void {
  const stored = readStorage<string | null>(THEME_KEY, null);
  if (stored === "light" || stored === "dark") {
    applyTheme(stored);
    return;
  }
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(prefersDark ? "dark" : "light");
}

function toggleTheme(): void {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(next);
  writeStorage(THEME_KEY, next);
}

// ---------- category + intensity controls ----------

function buildCategoryButtons(): void {
  const wrap = $("categories");
  for (const category of CATEGORIES) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "chip";
    button.dataset.category = category.id;
    button.innerHTML = `<span class="chip-emoji">${category.emoji}</span><span>${category.label}</span>`;
    button.addEventListener("click", () => selectCategory(category.id));
    wrap.appendChild(button);
  }
  selectCategory(state.category);
}

function selectCategory(id: Category): void {
  state.category = id;
  document.querySelectorAll<HTMLButtonElement>("#categories .chip").forEach((button) => {
    const active = button.dataset.category === id;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

function setIntensity(index: number): void {
  const level = INTENSITIES[index];
  state.intensity = level.id;
  $("intensity-label").textContent = `${level.emoji} ${level.label}`;
  document.querySelectorAll<HTMLElement>(".scale span").forEach((span, i) => {
    span.classList.toggle("on", i === index);
  });
}

// ---------- excuse generation ----------

function setActionsDisabled(disabled: boolean): void {
  for (const id of ["generate-btn", "emergency-btn", "try-again-btn"]) {
    $<HTMLButtonElement>(id).disabled = disabled;
  }
}

async function generate(mode: "normal" | "emergency" = "normal"): Promise<void> {
  if (state.busy) return;
  state.busy = true;
  setActionsDisabled(true);

  $("output").hidden = true;
  $("loading").hidden = false;
  playTone(520, 0.12, "square");

  // Cycle through the funny loading messages while "thinking".
  const loadingText = $("loading-text");
  let messageIndex = 0;
  loadingText.textContent = LOADING_MESSAGES[0];
  const ticker = setInterval(() => {
    messageIndex = (messageIndex + 1) % LOADING_MESSAGES.length;
    loadingText.textContent = LOADING_MESSAGES[messageIndex];
  }, 450);

  await sleep(1600);
  clearInterval(ticker);

  const excuse =
    mode === "emergency"
      ? pickExcuse("random", "ridiculous", state.lastId)
      : pickExcuse(state.category, state.intensity, state.lastId);
  const ratings = rollRatings(excuse.intensity);

  state.current = excuse;
  state.lastId = excuse.id;
  showExcuse(excuse, ratings);

  const wild = mode === "emergency" || excuse.intensity === "ridiculous" || ratings.creativity >= 90;
  if (wild) {
    celebrate();
  } else {
    playTone(780, 0.15, "triangle");
  }

  state.busy = false;
  setActionsDisabled(false);
}

function showExcuse(excuse: Excuse, ratings: Ratings): void {
  $("loading").hidden = true;
  const output = $("output");
  output.hidden = false;

  // Restart the pop-in animation each time a new excuse appears.
  output.classList.remove("pop-in");
  void output.offsetWidth;
  output.classList.add("pop-in");

  const categoryInfo = CATEGORIES.find((c) => c.id === excuse.category);
  const intensityInfo = INTENSITIES.find((i) => i.id === excuse.intensity);
  $("excuse-tag").textContent = `${categoryInfo?.emoji ?? ""} ${categoryInfo?.label ?? ""} · ${intensityInfo?.emoji ?? ""} ${intensityInfo?.label ?? ""}`;
  $("excuse-text").textContent = `"${excuse.text}"`;

  setMeter("believe", ratings.believability);
  setMeter("creative", ratings.creativity);
  setMeter("boss", ratings.bossBelieves);

  refreshFavoriteButton();
}

/** Animates a rating bar from 0 to the value. */
function setMeter(key: "believe" | "creative" | "boss", value: number): void {
  const fill = $(`meter-${key}`);
  fill.style.width = "0%";
  $(`meter-${key}-value`).textContent = `${value}%`;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      fill.style.width = `${value}%`;
    });
  });
}

// ---------- copy, share, favorites ----------

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for browsers or contexts where the Clipboard API is blocked.
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

async function copyExcuse(): Promise<void> {
  if (!state.current) return;
  const ok = await copyText(state.current.text);
  flash($<HTMLButtonElement>("copy-btn"), ok ? "Copied! 📋" : "Copy failed 😵");
}

async function shareExcuse(): Promise<void> {
  if (!state.current) return;
  const text = `"${state.current.text}" — Excuse-O-Matic 3000 🤖`;
  const button = $<HTMLButtonElement>("share-btn");
  if (navigator.share) {
    try {
      await navigator.share({ text });
    } catch {
      // The user closed the share sheet; nothing to do.
    }
    return;
  }
  const ok = await copyText(text);
  flash(button, ok ? "Copied for sharing! 🔗" : "Sharing unavailable 😵");
}

function isFavorite(id: string): boolean {
  return state.favorites.some((f) => f.id === id);
}

function refreshFavoriteButton(): void {
  const button = $<HTMLButtonElement>("favorite-btn");
  const saved = state.current !== null && isFavorite(state.current.id);
  button.textContent = saved ? "❤️ Saved to Favorites" : "🤍 Save to Favorites";
  button.setAttribute("aria-pressed", String(saved));
}

function toggleFavorite(): void {
  const excuse = state.current;
  if (!excuse) return;
  if (isFavorite(excuse.id)) {
    state.favorites = state.favorites.filter((f) => f.id !== excuse.id);
  } else {
    state.favorites.unshift({ id: excuse.id, text: excuse.text, intensity: excuse.intensity });
    playTone(900, 0.1, "sine");
  }
  writeStorage(FAVORITES_KEY, state.favorites);
  renderFavorites();
  refreshFavoriteButton();
}

function removeFavorite(id: string): void {
  state.favorites = state.favorites.filter((f) => f.id !== id);
  writeStorage(FAVORITES_KEY, state.favorites);
  renderFavorites();
  refreshFavoriteButton();
}

function renderFavorites(): void {
  const list = $("favorites-list");
  list.replaceChildren();
  for (const favorite of state.favorites) {
    const item = document.createElement("li");
    const text = document.createElement("span");
    text.textContent = favorite.text;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.title = "Remove from favorites";
    remove.setAttribute("aria-label", "Remove from favorites");
    remove.textContent = "✖";
    remove.addEventListener("click", () => removeFavorite(favorite.id));
    item.append(text, remove);
    list.appendChild(item);
  }
  $("favorites-empty").hidden = state.favorites.length > 0;
}

function loadFavorites(): void {
  const saved = readStorage<FavoriteItem[]>(FAVORITES_KEY, []);
  // Guard against malformed data in storage.
  state.favorites = Array.isArray(saved)
    ? saved.filter((f) => typeof f?.id === "string" && typeof f?.text === "string")
    : [];
  renderFavorites();
}

// ---------- confetti ----------

function celebrate(): void {
  const layer = $("confetti");
  const colors = ["#ff5e7e", "#feca57", "#48dbfb", "#1dd1a1", "#ff9ff3", "#7b5cff"];
  for (let i = 0; i < 120; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[i % colors.length];
    piece.style.animationDelay = `${Math.random() * 0.6}s`;
    piece.style.animationDuration = `${2.2 + Math.random() * 1.8}s`;
    layer.appendChild(piece);
  }
  playFanfare();
  setTimeout(() => layer.replaceChildren(), 4500);
}

// ---------- startup ----------

function init(): void {
  initTheme();
  $("theme-toggle").addEventListener("click", toggleTheme);

  state.muted = readStorage<boolean>(MUTE_KEY, false);
  renderMuteButton();
  $("sound-toggle").addEventListener("click", () => {
    state.muted = !state.muted;
    writeStorage(MUTE_KEY, state.muted);
    renderMuteButton();
  });

  buildCategoryButtons();

  const slider = $<HTMLInputElement>("intensity");
  setIntensity(Number(slider.value));
  slider.addEventListener("input", () => setIntensity(Number(slider.value)));

  $("generate-btn").addEventListener("click", () => generate("normal"));
  $("try-again-btn").addEventListener("click", () => generate("normal"));
  $("emergency-btn").addEventListener("click", () => generate("emergency"));
  $("copy-btn").addEventListener("click", copyExcuse);
  $("share-btn").addEventListener("click", shareExcuse);
  $("favorite-btn").addEventListener("click", toggleFavorite);

  loadFavorites();
}

init();
