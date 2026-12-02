(() => {
  const B = window.BRAND;
  const $ = (s) => document.querySelector(s);
  const keysEl = $("#keys");
  const screenText = $("#screenText");
  const screenPage = $("#screenPage");
  const screenCount = $("#screenCount");
  const led = $("#led");
  const knobCap = $("#knobCap");
  const indexEl = $("#index");

  // 9개 키 = 9개 카테고리 (마지막은 건의사항)
  const slots = [...B.categories];

  /* ---------- render keys ---------- */
  keysEl.innerHTML = slots.map((s, i) => `
    <a class="key" href="${s.isIndex ? "#index" : "#" + s.id}" data-i="${i}"
       style="--bg:${s.key.bg};--dark:${s.key.dark};--ink:${s.key.ink}"
       aria-label="${s.no}. ${s.title} — ${s.ko}">
      <span class="key__face"></span>
      <span class="key__no">P${s.no}</span>
      <span class="key__icon">${B.icons[s.icon]}</span>
      <span class="key__label">${s.title}</span>
    </a>`).join("");
  const keyEls = [...keysEl.children];

  /* ---------- screen typewriter ---------- */
  let typeTimer;
  function type(lines, { speed = 16 } = {}) {
    clearTimeout(typeTimer);
    const L = lines.map((l) => (typeof l === "string" ? { t: l } : l));
    const total = L.reduce((a, l) => a + l.t.length, 0);
    let n = 0;
    const render = () => {
      let left = n;
      const out = [];
      for (const l of L) {
        if (left < 0) break;
        out.push(wrap(l, l.t.slice(0, Math.max(0, left))));
        left -= l.t.length;
      }
      screenText.innerHTML = out.join("\n") + '<span class="cursor"></span>';
    };
    const step = () => {
      render();
      if (n < total) { n += 2; if (n > total) n = total; typeTimer = setTimeout(step, speed); }
    };
    step();
  }
  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  const wrap = (l, t) => (l.dim ? `<span class="dim">${esc(t)}</span>` : esc(t));

  function showIdle() {
    screenPage.textContent = "P0";
    screenCount.textContent = String(B.categories.length);
    type([B.name, { t: B.tagline, dim: false }]);
  }

  function show(i) {
    const s = slots[i];
    screenPage.textContent = "P" + s.no;
    screenCount.textContent = String(s.items.length);
    const t = s.items.map((it) => it.title.replace(/ /g, "\u00a0"));
    const list = t.join(" · ");
    type([s.title.toUpperCase(), { t: list, dim: true }]);
  }

  /* ---------- selection ---------- */
  let sel = -1;
  // 3D 씬(main3d.js)이 읽어가는 상태
  const state = { sel: -1, press: null, busy: false, rot: 0 };
  function select(i, { fromKnob = false } = {}) {
    if (i === sel) return;
    sel = i;
    state.sel = i;
    keyEls.forEach((k, idx) => k.classList.toggle("is-selected", idx === i));
    if (i < 0) return showIdle();
    show(i);
    if (fromKnob) tick();
  }
  function setKnob(i) {
    state.rot = (i + 1) * (300 / slots.length) - 150;
    knobCap.style.setProperty("--rot", `${state.rot}deg`);
  }

  /* ---------- press / navigate ---------- */
  let busy = false;
  function press(i) {
    if (busy || i < 0) return;
    const s = slots[i];
    const k = keyEls[i];
    k.classList.add("is-pressed");
    state.press = { i, t: performance.now() };
    click();
    if (s.isIndex) {
      setTimeout(() => k.classList.remove("is-pressed"), 140);
      openIndex();
      return;
    }
    busy = true;
    state.busy = true;
    led.classList.add("is-busy");
    screenPage.textContent = "P" + s.no;
    type([`OPENING`, s.title.toUpperCase() + " …"], { speed: 10 });
    setTimeout(() => {
      openWin(i);
      busy = false;
      state.busy = false;
      state.press = null;
      led.classList.remove("is-busy");
      k.classList.remove("is-pressed");
    }, 320);
  }

  keyEls.forEach((k, i) => {
    k.addEventListener("mouseenter", () => { select(i); setKnob(i); });
    k.addEventListener("focus", () => { select(i); setKnob(i); });
    k.addEventListener("click", (e) => { e.preventDefault(); press(i); });
  });
  keysEl.addEventListener("mouseleave", () => { if (!busy) select(-1); });

  // knob: wheel to rotate through keys, click to open
  let wheelAcc = 0;
  const knob = $("#knob");
  const onWheel = (e) => {
    e.preventDefault();
    wheelAcc += e.deltaY;
    if (Math.abs(wheelAcc) < 40) return;
    const dir = wheelAcc > 0 ? 1 : -1;
    wheelAcc = 0;
    const n = (sel < 0 ? (dir > 0 ? -1 : slots.length) : sel) + dir;
    const next = (n + slots.length) % slots.length;
    select(next, { fromKnob: true });
    setKnob(next);
  };
  knob.addEventListener("wheel", onWheel, { passive: false });
  $("#device").addEventListener("wheel", (e) => { if (!e.target.closest(".knob")) onWheel(e); }, { passive: false });
  function knobClick() {
    state.knobPress = performance.now();
    if (sel < 0) { select(0, { fromKnob: true }); setKnob(0); return; }
    press(sel);
  }
  knob.addEventListener("click", knobClick);

  // keyboard
  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (!indexEl.hidden) { if (e.key === "Escape") closeIndex(); return; }
    if (!winEl.hidden) {
      if (e.key === "Escape") closeWin();
      else if (/^[1-9]$/.test(e.key)) openWin(+e.key - 1);
      else if (e.key === "ArrowLeft") openWin((winIdx - 1 + B.categories.length) % B.categories.length);
      else if (e.key === "ArrowRight") openWin((winIdx + 1) % B.categories.length);
      return;
    }
    if (/^[1-9]$/.test(e.key)) { const i = +e.key - 1; select(i); setKnob(i); press(i); return; }
    const cols = 3;
    const move = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key];
    if (move !== undefined) {
      e.preventDefault();
      const next = sel < 0 ? 0 : (sel + move + slots.length) % slots.length;
      select(next, { fromKnob: true }); setKnob(next); keyEls[next].focus({ preventScroll: true });
    } else if (e.key === "Enter" && sel >= 0 && document.activeElement === document.body) {
      press(sel);
    } else if (e.key === "Escape") { select(-1); }
  });

  /* ---------- index overlay ---------- */
  $("#indexGrid").innerHTML = B.categories.map((c) => `
    <a class="index-card" data-group="${c.group}" href="${c.href}">
      <img class="index-card__ic" src="${c.keycap}" alt="" width="64" height="64">
      <h3>${c.title}</h3>
      <ol>${c.items.map((it) => `<li>${it.title}</li>`).join("")}</ol>
    </a>`).join("");
  // 하위 항목 클릭 시 해당 섹션으로
  $("#indexGrid").querySelectorAll(".index-card").forEach((card, ci) => {
    card.querySelectorAll("li").forEach((li, ii) => {
      li.addEventListener("click", (e) => {
        e.preventDefault(); e.stopPropagation();
        closeIndex();
        openWin(ci, B.categories[ci].items[ii].id);
      });
      li.style.cursor = "pointer";
    });
  });
  let lastFocus;
  function openIndex() {
    lastFocus = document.activeElement;
    indexEl.hidden = false;
    $("#indexPanel").focus({ preventScroll: true });
  }
  function closeIndex() {
    indexEl.hidden = true;
    lastFocus && lastFocus.focus && lastFocus.focus();
  }
  $("#indexGrid").querySelectorAll(".index-card").forEach((card, ci) => {
    card.addEventListener("click", (e) => { e.preventDefault(); closeIndex(); openWin(ci); });
  });
  $("#indexClose").addEventListener("click", closeIndex);
  indexEl.addEventListener("click", (e) => { if (e.target === indexEl) closeIndex(); });

  /* ---------- category window (iframe) ---------- */
  const winEl = $("#win");
  const frame = $("#winFrame");
  const winTitle = $("#winTitle");
  const winChip = $("#winChip");
  const winExt = $("#winExt");
  let winIdx = -1, winTimer;

  function setWinMeta(i) {
    const s = slots[i];
    winIdx = i;
    winTitle.querySelector("b").textContent = s.title;
    winTitle.querySelector("span").textContent = `P${s.no} / ${String(B.categories.length).padStart(2, "0")}`;
    winChip.innerHTML = "";
    winExt.href = s.href;
  }
  function openWin(i, anchor) {
    const s = slots[i];
    if (!s || s.isIndex) return;
    clearTimeout(winTimer);
    setWinMeta(i);
    const url = s.href + (anchor ? "#" + anchor : "");
    winEl.classList.remove("show-title");
    if (frame.getAttribute("src") !== url) {
      if (!winEl.hidden) frame.classList.add("is-loading");
      frame.setAttribute("src", url);
    }
    if (winEl.hidden) {
      lastFocus = document.activeElement;
      winEl.hidden = false;
      document.body.classList.add("win-open");
      winEl.classList.remove("is-closing");
    }
    state.win = true;
    select(i); setKnob(i);
    history.replaceState(null, "", "#" + s.id + (anchor ? "/" + anchor : ""));
    $("#winPanel").focus({ preventScroll: true });
  }
  function closeWin() {
    if (winEl.hidden) return;
    winEl.classList.add("is-closing");
    document.body.classList.remove("win-open");
    state.win = false;
    history.replaceState(null, "", location.pathname + location.search);
    winTimer = setTimeout(() => {
      winEl.hidden = true;
      winEl.classList.remove("is-closing");
      frame.removeAttribute("src");
      winIdx = -1;
      select(-1);
    }, 220);
    lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true });
  }
  $("#winClose").addEventListener("click", closeWin);
  const nCat = B.categories.length;
  $("#winPrev").addEventListener("click", () => openWin((winIdx - 1 + nCat) % nCat));
  $("#winNext").addEventListener("click", () => openWin((winIdx + 1) % nCat));
  frame.addEventListener("load", () => frame.classList.remove("is-loading"));
  winEl.addEventListener("click", (e) => { if (e.target === winEl) closeWin(); });

  // 창 안 페이지(page.js)에서 오는 신호
  window.addEventListener("message", (e) => {
    if (e.source !== frame.contentWindow || !e.data || typeof e.data !== "object") return;
    const { type, id } = e.data;
    if (type === "bh:close") closeWin();
    else if (type === "bh:index") { closeWin(); openIndex(); }
    else if (type === "bh:title") winEl.classList.toggle("show-title", !!e.data.show);
    else if (type === "bh:loaded") {
      const i = slots.findIndex((s) => s.id === id);
      if (i >= 0 && i !== winIdx) {
        setWinMeta(i); select(i); setKnob(i);
        history.replaceState(null, "", "#" + id);
      }
    }
  });

  // 주소의 #로 상태 복원 (#index, #logo-system, #logo-system/symbol)
  function fromHash() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (!h) return;
    if (h === "index") { if (indexEl.hidden) openIndex(); return; }
    const [id, anchor] = h.split("/");
    const i = slots.findIndex((s) => s.id === id);
    if (i >= 0 && (i !== winIdx || winEl.hidden)) openWin(i, anchor);
  }
  window.addEventListener("hashchange", fromHash);
  fromHash();

  /* ---------- sound ---------- */
  const soundOn = true;
  let ctx;
  function blip(freq, dur, vol) {
    if (!soundOn) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "square"; o.frequency.value = freq;
      g.gain.setValueAtTime(vol, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
      o.connect(g).connect(ctx.destination);
      o.start(); o.stop(ctx.currentTime + dur);
    } catch (_) {}
  }
  const click = () => blip(180, 0.05, 0.05);
  const tick = () => blip(900, 0.02, 0.02);

  /* ---------- restore when returning via back button ---------- */
  window.addEventListener("pageshow", () => {
    busy = false;
    state.busy = false;
    state.press = null;
    led.classList.remove("is-busy");
    keyEls.forEach((k) => k.classList.remove("is-pressed"));
    if (winEl.hidden) { sel = -1; select(-1); showIdle(); }
  });

  if (winEl.hidden && indexEl.hidden) showIdle();
  window.BH = { state, slots, select, press, knobClick, wheel: onWheel, isIndexOpen: () => !indexEl.hidden || !winEl.hidden, openWin, closeWin };
})();
