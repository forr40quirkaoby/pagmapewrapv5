import { startMusic } from "./audio.js";
import { fill, foundYou, initGate } from "./gate.js";
import { fetchNotes, initNoteDialog } from "./notes.js";
import { initPoll } from "./vote.js";
import { now, syncClock } from "./clock.js";
import { initEggs } from "./eggs.js";
import { iconSvg, mountIconDefs } from "./icons.js";

const $ = (id) => document.getElementById(id);
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const KEY_FIREWORKS = "pe-wrapped:fireworks";

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
const store = {
  get(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {

    }
  },
};

const pick = (rec, key) => rec[key] ?? "";

function buildCopy(data) {
  const { landing, notes } = data;
  return {
    title: pick(landing, "Site title"),
    subtitle: pick(landing, "Subtitle"),
    nameLabel: pick(landing, "Name field label"),
    namePlaceholder: pick(landing, "Name field placeholder"),
    nameRule: pick(landing, "Name rule message"),
    start: pick(landing, "Start button"),
    welcomeBack: pick(landing, "Returning visitor greeting"),
    notYou: pick(landing, '"Not you?" link'),
    coverGreeting: pick(landing, "Cover greeting"),
    foundYou: pick(landing, "Found-you message (shown once next to their card)"),
    notesTitle: pick(notes, "Section title"),
    notesLine: pick(notes, "Section line"),
    noteLabel: pick(notes, "Note field label"),
    senderLabel: pick(notes, "Sender field label"),
    send: pick(notes, "Send button"),
    sent: pick(notes, "After sending"),
    countLine: pick(notes, "Card count line"),
    countZero: pick(notes, "Card count line when zero"),
    countdownLine: pick(notes, "Countdown line"),
    unlockedLine: pick(notes, "After unlock line"),
  };
}

function snowfall(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx || reducedMotion()) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = 0;
  let h = 0;
  let raf = 0;
  let flakes = [];
  const resize = () => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!flakes.length) {
      flakes = Array.from({ length: w < 640 ? 34 : 80 }, () => ({
        x: Math.random() * w, y: Math.random() * h, r: 0.6 + Math.random() * 1.8,
        v: 0.15 + Math.random() * 0.4, d: Math.random() * Math.PI * 2,
      }));
    }
  };
  const tick = () => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "rgb(150, 180, 226)";
    for (const f of flakes) {
      f.y += f.v;
      f.d += 0.008;
      f.x += Math.sin(f.d) * 0.25;
      if (f.y > h + 4) {
        f.y = -4;
        f.x = Math.random() * w;
      }
      ctx.globalAlpha = 0.3 + f.r / 4;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    raf = requestAnimationFrame(tick);
  };

  new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(raf);
    if (entry?.isIntersecting && !document.hidden) {
      resize();
      raf = requestAnimationFrame(tick);
    }
  }).observe(canvas);
  window.addEventListener("resize", resize);
}

function fireworks(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx || reducedMotion()) return;
  canvas.hidden = false;
  const w = (canvas.width = window.innerWidth);
  const h = (canvas.height = window.innerHeight);
  const colors = ["#f0c060", "#e8f1ff", "#e2584d", "#9cc9f0"];
  let sparks = [];
  let frame = 0;
  const bursts = w < 640 ? 4 : 6;
  const perBurst = w < 640 ? 36 : 60;
  const tick = () => {
    if (frame % 34 === 0 && frame / 34 < bursts) {
      const x = w * (0.15 + Math.random() * 0.7);
      const y = h * (0.15 + Math.random() * 0.35);
      const color = colors[(frame / 34) % colors.length];
      for (let i = 0; i < perBurst; i++) {
        const angle = (i / perBurst) * Math.PI * 2;
        const speed = 1.5 + Math.random() * 3;
        sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1, color });
      }
    }
    frame++;
    ctx.clearRect(0, 0, w, h);
    for (const s of sparks) {
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.035;
      s.vx *= 0.985;
      s.life -= 0.014;
      ctx.globalAlpha = Math.max(0, s.life);
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    sparks = sparks.filter((s) => s.life > 0);
    if (frame > bursts * 34 && sparks.length === 0) canvas.hidden = true;
    else requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

const lengthInDays = (length) => {
  const days = Number(/(\d+)\s*days?/.exec(length)?.[1] ?? 0);
  const hours = Number(/(\d+)\s*hours?/.exec(length)?.[1] ?? 0);
  return days + hours / 24;
};
const dayOf = (when) => when.split(",")[0] ?? when;

function renderVoyage({ seasons, combined }) {
  const [s1, gap, s2] = seasons;
  if (!s1 || !gap || !s2) return;
  $("voyage-title").textContent = combined.charAt(0).toUpperCase() + combined.slice(1);
  const grid = el("div", "season-grid");
  for (const [s, icon] of [[s1, "anchor"], [s2, "snowflake"]]) {
    const card = el("article", "glass-tile season");
    const slot = el("span", "slot season-slot");
    slot.innerHTML = iconSvg(icon, 28);
    card.append(slot);
    const dl = el("dl");
    for (const [k, v] of [["Start", `${s.start} IST`], ["End", `${s.end} IST`]]) {
      dl.append(el("dt", "", k), el("dd", "", v));
    }
    card.append(el("h3", "", s.label), el("p", "season-length", s.length), dl);
    grid.append(card);
  }
  const note = el("p", "voyage-note", `Between them: ${dayOf(gap.start)} to ${dayOf(gap.end)}, ${gap.length} ashore.`);
  $("voyage-card").append(grid, note);
}

const avatarUrl = (p) => `/avatars/${p.slug}.svg`;

function renderAwards({ awards, players }) {
  const bySeed = new Map(players.map((p) => [p.seed, p]));

  const items = ["pickaxe", "sword", "hourglass", "crown", "duo"];
  awards.forEach((a, i) => {
    const li = el("li", "glass-card award");
    const h3 = el("h3");
    const slot = el("span", "slot");
    slot.innerHTML = iconSvg(items[i % items.length], 28);
    h3.append(slot, a.award);
    const ul = el("ul");
    for (const seed of a.winners) {
      const row = el("li");
      const player = bySeed.get(seed);
      if (player) {
        const img = el("img", "avatar-tile");
        Object.assign(img, { src: avatarUrl(player), alt: "", width: 44, height: 44, loading: "lazy" });
        row.append(img);
      }
      row.append(el("span", "", seed));
      ul.append(row);
    }
    li.append(h3, ul);
    $("awards-list").append(li);
  });
}

function renderFarewell({ farewell }) {
  for (const paragraph of farewell) $("farewell-text").append(el("p", "", paragraph));
}

function renderGallery() {
  const pictures = Array.from({ length: 6 }, (_, i) => ({
    src: `/gallery/gallery-${i + 1}.webp`,
    alt: `PiratesEra server screenshot ${i + 1}`,
  }));
  const viewer = $("viewer");
  const img = $("viewer-img");
  let index = 0;
  const show = (i) => {
    index = (i + pictures.length) % pictures.length;
    img.src = pictures[index].src;
    img.alt = pictures[index].alt;
    $("viewer-count").textContent = `${index + 1} / ${pictures.length}`;
  };
  pictures.forEach((picture, i) => {
    const li = el("li");
    const button = el("button", "gallery-btn");
    button.type = "button";
    button.setAttribute("aria-label", `Open ${picture.alt}`);
    const thumb = el("img");
    Object.assign(thumb, { src: picture.src, alt: picture.alt, width: 1600, height: 900, loading: "lazy", decoding: "async" });
    button.append(thumb);
    button.addEventListener("click", () => {
      show(i);
      viewer.showModal();
    });
    li.append(button);
    $("gallery-list").append(li);
  });
  $("viewer-prev").addEventListener("click", () => show(index - 1));
  $("viewer-next").addEventListener("click", () => show(index + 1));
  viewer.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) viewer.close();
  });
  viewer.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") show(index + 1);
    if (e.key === "ArrowLeft") show(index - 1);
  });
}

export function leadSpans(count) {
  const need = (cols) => (count % cols === 0 ? 1 : 1 + ((cols - (count % cols)) % cols));
  return { three: need(3), two: need(2) };
}

function renderCrew({ players }, copy, openNote, getVisitor) {
  $("crew-title").textContent = `All ${players.length} pirates`;
  const template = $("crew-card");
  const cards = new Map();

  for (const player of players) {
    const li = template.content.firstElementChild.cloneNode(true);
    li.id = `crew-${player.slug}`;
    if (player.stayed) {
      li.classList.add("stayed");
      li.querySelector(".stayed-badge").hidden = false;
    }
    const img = li.querySelector("img");
    img.src = avatarUrl(player);
    li.querySelector(".crew-name").textContent = player.name;
    const time = li.querySelector("time");
    time.dateTime = player.joinedIso;
    time.textContent = `${player.joined} IST`;
    li.querySelector(".crew-line").textContent = player.line;
    li.querySelector(".bottle-count").textContent = copy.countZero;
    const button = li.querySelector("button");
    button.setAttribute("aria-label", `Leave a note for ${player.name}`);
    button.addEventListener("click", () => openNote(player, getVisitor()));
    cards.set(player.seed, { li, player });
    $("crew-list").append(li);
  }

  const lead = $("crew-list").firstElementChild;
  const spans = leadSpans(players.length);
  if (lead && spans.three > 1) lead.classList.add(`lead-d${spans.three}`);
  if (lead && spans.two > 1) lead.classList.add(`lead-t${spans.two}`);

  const status = $("crew-status");
  const empty = $("crew-empty");
  const defaultStatus = "Thanks for sailing, every one of you.";
  status.textContent = defaultStatus;
  $("crew-search").addEventListener("input", (e) => {
    const key = e.target.value.trim().toLowerCase();
    let shown = 0;
    for (const { li, player } of cards.values()) {
      const match = !key || player.name.toLowerCase().includes(key);
      li.hidden = !match;
      if (match) shown++;
    }
    $("crew-list").classList.toggle("filtering", !!key);
    status.textContent = key ? `${shown} of ${players.length} pirates` : defaultStatus;
    empty.hidden = shown > 0;
  });

  return function applyNotes({ counts, notes }) {
    for (const [seed, { li }] of cards) {
      const n = counts?.[seed] ?? 0;
      li.querySelector(".bottle-count").textContent = n === 0 ? copy.countZero : fill(copy.countLine, { n });
      const list = li.querySelector(".bottles");
      const items = notes?.[seed] ?? [];
      list.replaceChildren();
      list.hidden = items.length === 0;
      for (const note of items) {
        const item = el("li");
        item.append(el("q", "", note.text), el("p", "from", `from ${note.from}`));
        list.append(item);
      }
    }
  };
}

function formatCountdown(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const two = (n) => String(n).padStart(2, "0");
  return `${Math.floor(total / 86400)}d ${two(Math.floor((total % 86400) / 3600))}h ${two(Math.floor((total % 3600) / 60))}m ${two(total % 60)}s`;
}

function initCountdown(copy, unlockMs, onUnlock) {
  const line = $("countdown");
  const local = $("countdown-local");
  const when =
    new Intl.DateTimeFormat(undefined, { dateStyle: "full", timeStyle: "short" }).format(unlockMs) +
    ` (${new Intl.DateTimeFormat(undefined, { timeZoneName: "short" }).formatToParts(unlockMs).find((p) => p.type === "timeZoneName")?.value ?? "your time"})`;

  const unlocked = () => {
    line.textContent = copy.unlockedLine;
    line.classList.add("done");
    local.textContent = `Opened ${when}.`;
  };
  if (now() >= unlockMs) {
    unlocked();
    onUnlock(false);
    return;
  }
  local.textContent = `That's ${when} where you are.`;
  const tick = () => {
    const left = unlockMs - now();
    if (left <= 0) {
      clearInterval(timer);
      unlocked();
      onUnlock(true);
      return;
    }
    line.textContent = fill(copy.countdownLine, { time: formatCountdown(left) });
  };
  const timer = setInterval(tick, 1000);
  tick();
}

async function main() {
  const data = await fetch("/data.json").then((r) => r.json());
  const copy = buildCopy(data);
  const { rules, players, poll } = data;
  const unlockMs = Date.parse(rules.unlockAt);
  let visitor = "";

  for (const node of document.querySelectorAll("[data-copy]")) node.textContent = copy[node.dataset.copy] ?? "";
  $("gate-name").placeholder = copy.namePlaceholder;

  mountIconDefs();
  const openNote = initNoteDialog({ copy, rules });
  renderVoyage(data);
  renderAwards(data);
  renderFarewell(data);
  const applyNotes = renderCrew(data, copy, openNote, () => visitor);
  renderGallery();
  initPoll({ poll });
  initEggs({ siteTitle: copy.title });
  $("egg-open-icon").innerHTML = iconSvg("gift", 24);
  document.querySelectorAll(".snow").forEach(snowfall);

  let retryTimer;
  const refreshNotes = async (attempt = 0) => {
    const result = await fetchNotes();
    applyNotes(result);
    clearTimeout(retryTimer);
    if (now() >= unlockMs && !result.unlocked && attempt < 8) {
      retryTimer = setTimeout(() => refreshNotes(attempt + 1), 2000 * (attempt + 1));
    }
  };

  const begin = (name) => {
    visitor = name;
    startMusic();
    $("gate").hidden = true;
    $("site").hidden = false;
    window.scrollTo(0, 0);
    $("cover-greeting").textContent = fill(copy.coverGreeting, { name });

    const match = foundYou(players, name);
    if (match) {
      const card = $(`crew-${match.slug}`);
      card.classList.add("found");
      const line = card.querySelector(".found-line");
      line.textContent = fill(copy.foundYou, { name });
      line.hidden = false;

      setTimeout(() => card.scrollIntoView({ block: "center", behavior: reducedMotion() ? "auto" : "smooth" }), 1600);
    }

    initCountdown(copy, unlockMs, (justNow) => {
      if (justNow) refreshNotes();
      if (store.get(KEY_FIREWORKS) !== "1") {
        store.set(KEY_FIREWORKS, "1");
        fireworks($("fireworks"));
      }
    });
  };

  await syncClock();
  refreshNotes();
  initGate({ copy, nameMax: rules.nameMax, onStart: begin });
}

if (typeof document !== "undefined") main().catch((err) => {
  console.error(err);
  document.querySelector("#gate-card, .gate-card")?.append(
    Object.assign(document.createElement("p"), { className: "error", textContent: "The logbook failed to load. Refresh to try again." }),
  );
});
