import { T, REFS, CITE } from "./content.js";
import { ITEMS, ITEM_SET } from "./items.js";

const $ = (s) => document.querySelector(s);
const store = {
  get(k) { try { return localStorage.getItem("ed300." + k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem("ed300." + k, v); } catch { /* private mode */ } },
};

const cite = (html) => html.replace(/\[([a-z0-9]+)\]/g, (_, k) => (CITE[k] ? `<a class="cite" href="#ref-${k}">(${CITE[k]})</a>` : ""));

// ---- state ----
const sid = store.get("sid") || (crypto.randomUUID ? crypto.randomUUID() : fallbackUUID());
store.set("sid", sid);
const source = new URLSearchParams(location.search).get("mode") === "session" ? "session" : "web";
const lang = "tr";
const state = { phase: store.get("pre") ? "post" : "pre", answers: Array(ITEMS.length).fill(null), role: store.get("role") || "" };

function fallbackUUID() {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

// The API may live on another origin (static site on Cloudflare, API on the home server): <meta name="api-base">.
const API_BASE = document.querySelector('meta[name="api-base"]')?.content || "";
async function api(path, body) {
  const r = await fetch(API_BASE + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(String(r.status));
  return r.status === 204 ? null : r.json();
}

// ---- static text ----
function pick(obj, path) { return path.split(".").reduce((o, k) => (o == null ? o : o[k]), obj); }

function renderText() {
  const t = T;
  for (const el of document.querySelectorAll("[data-t]")) {
    const v = pick(t, el.dataset.t);
    if (typeof v === "string") el.innerHTML = cite(v);
  }

  $("#nav").innerHTML = Object.entries(t.nav).map(([id, label]) => `<a href="#${id}">${label}</a>`).join("");

  $("#facts").innerHTML = t.facts.list.map((f) => `<div class="fact"><b>${f.n}</b><p>${cite(f.d + (f.r ? ` [${f.r}]` : ""))}</p></div>`).join("");
  const R = t.research;
  $("#rcards").innerHTML = R.cards.map((c) => `<article class="rcard"><figure><img src="img/${c.img}" alt="${c.alt}" loading="lazy"></figure><div><h3>${c.h}</h3><p>${cite(c.t)}</p><details><summary>${R.method}</summary><p class="fine">${cite(c.m + ` [${c.r}]`)}</p></details></div></article>`).join("");
  $("#limits").innerHTML = R.limits.map((l) => `<li>${l}</li>`).join("");
  $("#bands").innerHTML = t.typical.bands.map((b) => `<div class="ageband"><h3>${b.age}</h3><ul>${b.items.map((i) => `<li>${i}</li>`).join("")}</ul></div>`).join("");
  $("#take").innerHTML = t.typical.take.map((i) => `<li>${i}</li>`).join("");
  $("#mythList").innerHTML = t.myths.list.map((m) => `<div class="myth"><p class="m">${m.m}</p><p class="e">${cite(m.e)}</p></div>`).join("");

  const help = (l) => l.map((h) => `<li><span class="badge ${h.b}">${t.help.badge[h.b]}</span><b>${h.t}</b><p>${h.d} ${cite(`[${h.r}]`)}</p></li>`).join("");
  $("#classList").innerHTML = help(t.help.classList);
  $("#homeList").innerHTML = help(t.help.homeList);

  $("#path").innerHTML = t.pathway.steps.map((s) => `<li><b>${s.who}</b><p>${cite(s.what)}</p></li>`).join("");

  const sheet = (k) => `<article class="sheet" id="sheet-${k}"><h3>${t.handouts[k].h}</h3><ul>${t.handouts[k].items.map((i) => `<li>${i}</li>`).join("")}</ul><p class="fine">${t.handouts.foot} · ${(location.host + location.pathname).replace(/index\.html$/, "").replace(/\/$/, "")}</p><button class="btn" type="button" data-print="${k}">${t.handouts.print}</button></article>`;
  $("#sheets").innerHTML = sheet("teacher") + sheet("parent");

  $("#refs").innerHTML = Object.entries(REFS)
    .sort((a, b) => a[1].localeCompare(b[1], "tr"))
    .map(([k, r]) => `<li id="ref-${k}">${r.replace(/(https:\/\/\S+)$/, '<a href="$1" rel="noopener">$1</a>')}</li>`).join("");

  $("#aboutBody").innerHTML = `<h2>${t.about.h}</h2>` + t.about.body.map((p) => `<p>${p}</p>`).join("");

  renderLensControls();
  renderLens();
  renderCheck();
}

// ---- age lens ----
function renderLensControls() {
  const L = T.lens;
  const now = new Date();
  const keepM = $("#bMonth").value, keepY = $("#bYear").value, keepC = $("#cutMonth").value;
  $("#bMonth").innerHTML = L.monthsLong.map((m, i) => `<option value="${i}">${m}</option>`).join("");
  const years = []; for (let y = now.getFullYear() - 2; y >= now.getFullYear() - 8; y--) years.push(y);
  $("#bYear").innerHTML = years.map((y) => `<option>${y}</option>`).join("");
  $("#cutMonth").innerHTML = L.monthsLong.map((m, i) => `<option value="${i}">${m}</option>`).join("");
  $("#bMonth").value = keepM || "10";
  $("#bYear").value = keepY || String(now.getFullYear() - 5);
  $("#cutMonth").value = keepC || "8";
}

/** Pure calculation, exported for reuse. Months are 0-11. */
export function lensCalc({ bMonth, bYear, start, today = new Date() }) {
  const age = Math.max(0, (today.getFullYear() - bYear) * 12 + (today.getMonth() - bMonth));
  const gap = (bMonth - start + 12) % 12; // months after the oldest possible classmate
  const pct = age > 0 ? Math.round((gap / age) * 100) : 0;
  const band = gap <= 3 ? 0 : gap <= 7 ? 1 : 2;
  return { age, gap, pct, band };
}

function renderLens() {
  const L = T.lens;
  const bMonth = +$("#bMonth").value, bYear = +$("#bYear").value;
  const byCut = document.querySelector("input[name=grp]:checked").value === "cut";
  $("#cutWrap").hidden = !byCut;
  const start = byCut ? +$("#cutMonth").value : 0;
  const r = lensCalc({ bMonth, bYear, start });

  // 12 classmates, oldest first; heights proportional to age in months (axis starts at 0: honest scale)
  const oldest = r.age + r.gap;
  const kids = Array.from({ length: 12 }, (_, i) => ({ m: (start + i) % 12, age: oldest - i, me: i === r.gap }));
  $("#ruler").innerHTML = kids.map((k) => {
    const h = oldest > 0 ? Math.max(8, (k.age / oldest) * 92) : 8;
    return `<div class="kid${k.me ? " me" : ""}" title="${L.monthsLong[k.m]}: ${k.age}">${k.me ? `<span class="you">${L.you}</span>` : ""}<div class="person" style="height:${h}%"><i></i><b></b></div><span class="m">${L.months[k.m]}</span></div>`;
  }).join("");
  $("#ruler").setAttribute("aria-label", L.chartCap);

  const cls = ["old", "mid", ""][r.band];
  const note = [L.oldNote, L.midNote, L.youngNote][r.band];
  $("#lensOut").innerHTML = `<span class="pill ${cls}">${L.band[r.band]}</span><p>${L.ageNow(r.age)} ${L.gap(r.gap, r.pct)}</p><p>${cite(note)}</p>`;
}

// ---- self-check ----
function renderCheck() {
  const C = T.check;
  $("#phaseTabs").innerHTML = ["pre", "post"].map((p) => `<button type="button" role="tab" data-phase="${p}" aria-selected="${state.phase === p}">${C[p]}</button>`).join("");
  $("#role").innerHTML = `<option value="">—</option>` + Object.entries(C.roles).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");
  $("#role").value = state.role;
  $("#items").innerHTML = ITEMS.map((it, i) => `<li><span>${it.text}</span><div class="opts">${C.choose.map((c, v) =>
    `<label><input type="radio" name="q${i}" value="${v}"${state.answers[i] === v ? " checked" : ""}>${c}</label>`).join("")}</div></li>`).join("");
  for (const box of document.querySelectorAll(".lik")) {
    const n = box.dataset.name;
    box.querySelector(".scale")?.remove();
    box.insertAdjacentHTML("beforeend", `<div class="scale">${C.scale.map((s, i) => `<label><input type="radio" name="${n}" value="${i + 1}">${s}</label>`).join("")}</div>`);
  }
}

function showExplanations(correct) {
  const items = document.querySelectorAll("#items > li");
  items.forEach((li, i) => {
    li.querySelector(".why")?.remove();
    const why = ITEMS[i].why;
    li.insertAdjacentHTML("beforeend", `<p class="why ${correct[i] ? "ok" : "no"}">${why}</p>`);
  });
}

async function submitCheck(e) {
  e.preventDefault();
  const C = T.check;
  state.role = $("#role").value;
  if (!state.role || state.answers.some((a) => a === null)) { $("#checkErr").textContent = C.need; $("#checkErr").hidden = false; return; }
  $("#checkErr").hidden = true;
  store.set("role", state.role);
  const body = { sid, lang, role: state.role, phase: state.phase, itemSet: ITEM_SET, answers: state.answers, source };
  let res, offline = false;
  try { res = await api("/api/check", body); } catch {
    offline = true;
    const correct = ITEMS.map((it, i) => (state.answers[i] === it.key ? 1 : 0));
    res = { score: correct.reduce((a, b) => a + b, 0), max: ITEMS.length, correct };
  }
  // Explanations only after the post-test: showing them after the pre-test would teach the answers and inflate the gain.
  if (state.phase === "post") showExplanations(res.correct);
  store.set(state.phase, String(res.score));
  let html = `<p>${C.result(res.score, res.max)}</p>`;
  if (state.phase === "post" && store.get("pre") !== null) html += `<p>${C.compare(store.get("pre"), res.score)}</p>`;
  if (state.phase === "pre") html += `<p>${C.again}</p>`;
  if (offline) html += `<p class="fine">${C.offline}</p>`;
  $("#result").innerHTML = html; $("#result").hidden = false;
  $("#precta").hidden = true;
  if (state.phase === "post") { $("#fbForm").hidden = false; }
  $("#result").scrollIntoView({ block: "center" });
}

async function submitFeedback(e) {
  e.preventDefault();
  const C = T.check;
  const val = (n) => document.querySelector(`input[name=${n}]:checked`)?.value;
  const useful = +val("useful"), clear = +val("clear"), rec = val("recommend");
  if (!useful || !clear || rec === undefined) { $("#fbErr").textContent = C.need; $("#fbErr").hidden = false; return; }
  $("#fbErr").hidden = true;
  try {
    await api("/api/feedback", { sid, lang, role: state.role || "other", source, useful, clear, recommend: +rec,
      change: $("#fbChange").value, comment: $("#fbComment").value });
    $("#fbForm").hidden = true; $("#fbOk").hidden = false;
  } catch { $("#fbErr").textContent = C.offline; $("#fbErr").hidden = false; }
}

// ---- events ----
{
  renderText();

  $("#lensForm").addEventListener("change", renderLens);
  $("#lensForm").addEventListener("submit", (e) => e.preventDefault());

  $("#phaseTabs").addEventListener("click", (e) => {
    const p = e.target.closest("button")?.dataset.phase; if (!p) return;
    state.phase = p; state.answers.fill(null); $("#result").hidden = true; renderCheck();
  });
  $("#items").addEventListener("change", (e) => { const m = e.target.name?.match(/^q(\d+)$/); if (m) state.answers[+m[1]] = +e.target.value; });
  $("#checkForm").addEventListener("submit", submitCheck);
  $("#fbForm").addEventListener("submit", submitFeedback);
  $("#result").addEventListener("click", (e) => { if (e.target.id === "toPost") { state.phase = "post"; renderCheck(); } });

  if (!store.get("pre") && !store.get("preLater")) $("#precta").hidden = false;
  $("#preLater").addEventListener("click", () => { store.set("preLater", "1"); $("#precta").hidden = true; });
  $("#preGo").addEventListener("click", () => { state.phase = "pre"; renderCheck(); });

  $("#sheets").addEventListener("click", (e) => {
    const k = e.target.dataset?.print; if (!k) return;
    document.querySelectorAll(".sheet").forEach((s) => s.classList.toggle("print-me", s.id === "sheet-" + k));
    document.body.classList.add("printing");
    window.print();
  });
  window.addEventListener("afterprint", () => document.body.classList.remove("printing"));

  // Cookie-free reach statistics: first view of each section, deduplicated server-side.
  const seen = new Set();
  const navLinks = () => document.querySelectorAll("#nav a");
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      const id = en.target.id;
      navLinks().forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + id));
      if (!seen.has(id)) { seen.add(id); api("/api/view", { sid, lang, module: en.target.dataset.module }).catch(() => {}); }
    }
  }, { threshold: 0.35 });
  document.querySelectorAll("[data-module]").forEach((s) => io.observe(s));
}
