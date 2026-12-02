(() => {
  const B = window.BRAND;
  const body = document.body;
  const cats = B.categories;
  const idx = cats.findIndex((c) => c.id === body.dataset.page);
  const current = cats[idx];
  const href = (c) => `${c.id}.html`;
  const go = (i) => { location.href = href(cats[(i + cats.length) % cats.length]); };

  /* ---------- 메인 화면의 창(iframe) 안인지 ---------- */
  let embedded = false;
  try { embedded = window.self !== window.top; } catch (_) { embedded = true; }
  const tell = (type, extra = {}) => { try { parent.postMessage({ type, ...extra }, "*"); } catch (_) {} };
  if (embedded) {
    body.classList.add("is-embedded");
    tell("bh:loaded", { id: body.dataset.page });
  }

  /* ---------- 단독 페이지 상단바 ---------- */
  const top = document.getElementById("top");
  if (top && !embedded) {
    top.innerHTML = `
      <a class="top__home" href="../index.html" aria-label="BRAND HUB 메인으로">
        <svg viewBox="210 210 660 660" aria-hidden="true"><path fill="#FF6000" d="M673.6 380.6h185.1L673.6 496.5ZM443.8 624.6h229.8v74.7H406.4V496.5L221.3 380.6h222.5Z"/></svg>
        <span>BRAND HUB</span>
      </a>
      <nav class="top__nav" aria-label="카테고리">
        ${cats.map((c) => `<a href="${href(c)}"${c === current ? ' aria-current="page"' : ""}>${c.title}</a>`).join("")}
      </nav>
      <a class="icon-btn" href="features.html" aria-label="브랜드 자산 검색" title="검색 ( / )">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>
      </a>`;
    const cur = top.querySelector('[aria-current="page"]');
    if (cur) cur.scrollIntoView({ inline: "center", block: "nearest" });
  }

  /* ---------- 탭 바: 고정 상태 / 넘침 표시 ---------- */
  const tabBar = document.querySelector(".tabs");
  if (tabBar) {
    const sentinel = document.createElement("div");
    sentinel.style.cssText = "height:1px;margin-bottom:-1px";
    tabBar.before(sentinel);
    const topPx = embedded ? 0 : 60;
    new IntersectionObserver(([e]) => tabBar.classList.toggle("is-stuck", !e.isIntersecting && e.boundingClientRect.top < topPx + 1),
      { rootMargin: `-${topPx + 1}px 0px 0px 0px`, threshold: 0 }).observe(sentinel);
    const inner = tabBar.querySelector(".tabs__inner");
    const ov = () => {
      tabBar.classList.toggle("is-overflow", inner.scrollWidth > inner.clientWidth + 1);
      tabBar.classList.toggle("at-end", inner.scrollLeft + inner.clientWidth >= inner.scrollWidth - 2);
    };
    inner.addEventListener("scroll", ov, { passive: true });
    addEventListener("resize", ov);
    ov();
  }

  /* ---------- 하위 항목 탭 + 스크롤 위치 표시 ---------- */
  const tabs = [...document.querySelectorAll(".tabs a")];
  const secs = [...document.querySelectorAll(".sec")];
  if (tabs.length) {
    const inner = document.querySelector(".tabs__inner");
    const tabBarH = () => (document.querySelector(".tabs")?.offsetHeight || 0) + (embedded ? 0 : 60);
    // 탭 줄 안에서만 가로로 맞춤 (페이지 세로 스크롤에는 영향 없음)
    const reveal = (a) => {
      const l = a.offsetLeft - inner.offsetLeft, r = l + a.offsetWidth;
      if (l < inner.scrollLeft + 8) inner.scrollTo({ left: Math.max(0, l - 16), behavior: "smooth" });
      else if (r > inner.scrollLeft + inner.clientWidth - 32) inner.scrollTo({ left: r - inner.clientWidth + 48, behavior: "smooth" });
    };
    let lockUntil = 0;
    const setActive = (id) => {
      tabs.forEach((a) => {
        const on = a.getAttribute("href") === "#" + id;
        if (on && !a.classList.contains("is-active")) reveal(a);
        a.classList.toggle("is-active", on);
      });
    };
    const spy = () => {
      if (performance.now() < lockUntil) return;
      const line = tabBarH() + 40;
      let id = secs[0].id;
      secs.forEach((s) => { if (s.getBoundingClientRect().top <= line) id = s.id; });
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) id = secs[secs.length - 1].id;
      setActive(id);
    };
    addEventListener("scroll", spy, { passive: true });
    spy();
    // 탭 클릭: 해당 섹션으로 직접 스크롤
    tabs.forEach((a) => a.addEventListener("click", (e) => {
      e.preventDefault();
      const id = a.getAttribute("href").slice(1);
      const el = document.getElementById(id);
      if (!el) return;
      const top = el.getBoundingClientRect().top + scrollY - tabBarH() - 12;
      lockUntil = performance.now() + 700;
      setActive(id);
      window.scrollTo({ top: Math.max(0, top), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      history.replaceState(null, "", "#" + id);
    }));
  }

  /* ---------- 토스트 ---------- */
  const toastEl = document.getElementById("toast");
  let toastTimer;
  const toast = (msg, kind = "ok") => {
    if (!toastEl) return;
    toastEl.innerHTML = `<i class="${kind === "info" ? "is-info" : ""}"></i>${msg}`;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), 1600);
  };

  /* ---------- 컬러 값 클릭 복사 ---------- */
  const copyText = async (t) => {
    try { await navigator.clipboard.writeText(t); return true; } catch (_) {}
    try {
      const ta = Object.assign(document.createElement("textarea"), { value: t });
      ta.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(ta); ta.select();
      const ok = document.execCommand("copy"); ta.remove(); return ok;
    } catch (_) { return false; }
  };
  document.addEventListener("click", async (e) => {
    const b = e.target.closest(".copy");
    if (!b) return;
    const label = b.querySelector("span")?.textContent || "";
    const ok = await copyText(b.dataset.copy);
    toast(ok ? `${label} 값을 복사했어요` : "복사하지 못했어요", ok ? "ok" : "info");
  });

  /* ---------- 칩 토글, 준비 중 링크 ---------- */
  document.querySelectorAll(".chips:not([data-filters])").forEach((g) => {
    g.addEventListener("click", (e) => {
      const c = e.target.closest(".chip");
      if (c) g.querySelectorAll(".chip").forEach((x) => x.classList.toggle("is-on", x === c));
    });
  });
  document.querySelectorAll('[aria-disabled="true"], .tile__dl').forEach((a) =>
    a.addEventListener("click", (e) => { e.preventDefault(); toast("파일을 준비하고 있어요", "info"); }));

  /* ---------- 키보드 ---------- */
  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
    if (e.key === "/" && !typing) {
      e.preventDefault();
      const input = document.querySelector("[data-search] input");
      if (input) input.focus(); else location.href = "features.html";
      return;
    }
    if (typing) { if (e.key === "Escape") document.activeElement.blur(); return; }
    if (/^[1-9]$/.test(e.key)) go(+e.key - 1);
    else if (e.key === "ArrowLeft") go(idx - 1);
    else if (e.key === "ArrowRight") go(idx + 1);
    else if (e.key === "Escape") { if (embedded) tell("bh:close"); else location.href = "../index.html"; }
  });

  /* ---------- Feedback: 건의사항 → 메일 ---------- */
  const fb = document.querySelector("[data-feedback]");
  if (fb) {
    const typeBtns = [...fb.querySelectorAll(".fb__types .chip")];
    typeBtns.forEach((b) => b.addEventListener("click", () => {
      typeBtns.forEach((x) => { x.classList.toggle("is-on", x === b); x.setAttribute("aria-checked", String(x === b)); });
    }));
    const ta = fb.querySelector("textarea");
    setTimeout(() => ta.focus({ preventScroll: true }), embedded ? 250 : 0);
    fb.addEventListener("submit", (e) => {
      e.preventDefault();
      const body = ta.value.trim();
      if (!body) { ta.focus(); toast("내용을 입력해 주세요", "info"); return; }
      const type = (typeBtns.find((x) => x.classList.contains("is-on")) || typeBtns[0]).textContent;
      const name = fb.querySelector("input[name=name]").value.trim();
      const to = (B.feedback && B.feedback.email) || "";
      const subject = `[브랜드허브 건의] ${type}`;
      const text = `유형: ${type}\n${name ? `보낸 사람: ${name}\n` : ""}\n${body}\n\n—\n브랜드허브에서 보냄`;
      location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
      toast("메일 앱에서 보내기를 눌러 주세요");
    });
  }

  /* ---------- Features: 브랜드 자산 검색 ---------- */
  const search = document.querySelector("[data-search]");
  if (!search) return;
  const input = search.querySelector("input");
  const list = search.querySelector(".search__results");
  const count = search.querySelector(".search__count");
  const filtersEl = search.querySelector("[data-filters]");

  const index = [];
  cats.forEach((c) => {
    if (c.id === "features" || c.id === "feedback") return;
    c.items.forEach((it) => index.push({
      title: it.title, type: "가이드", where: c.title, page: c.id,
      url: `${c.id}.html#${it.id}`, text: `${it.title} ${c.title} ${c.ko}`.toLowerCase(),
    }));
  });
  B.assets.forEach((a) => {
    const c = cats.find((x) => x.id === a.page);
    index.push({
      title: a.title, type: a.type, where: c ? c.title : "", page: a.page,
      url: `${a.page}.html#${a.anchor}`, text: `${a.title} ${a.type} ${a.tags.join(" ")}`.toLowerCase(),
    });
  });

  const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const ICON = {
    "가이드": svg('<path d="M7 3.5h7l4 4V19a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 19V5A1.5 1.5 0 0 1 7.5 3.5Z"/><path d="M14 3.5V8h4M9 12.5h6M9 16h4"/>'),
    "로고": svg('<rect x="3.5" y="6" width="10" height="10" rx="3.2"/><rect x="10.5" y="8" width="10" height="10" rx="5"/>'),
    "슬로건": svg('<path d="M5 18.5V13c0-3.6 1.7-5.8 4.5-6.8M13.5 18.5V13c0-3.6 1.7-5.8 4.5-6.8"/><path d="M5 13h4.5v5.5H5zM13.5 13H18v5.5h-4.5z"/>'),
    "컬러": svg('<circle cx="8.5" cy="8.5" r="3.5"/><circle cx="15.5" cy="8.5" r="3.5"/><circle cx="8.5" cy="15.5" r="3.5"/><circle cx="15.5" cy="15.5" r="3.5"/>'),
    "서체": svg('<path d="M4 18 9 5.5 14 18M5.8 13.5h6.4M16 11.5c.6-.8 1.5-1.2 2.5-1.2 1.6 0 2.5.9 2.5 2.4V18M21 14.2c-3.9 0-5.4.8-5.4 2.2 0 1 .8 1.7 2 1.7 1.8 0 3.4-1.3 3.4-3.2"/>'),
    "사진": svg('<rect x="3.5" y="5" width="17" height="14" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 5-4.5 3.5 3 3-2.5 4.5 4"/>'),
    "그래픽": svg('<path d="M12 3.5 20.5 12 12 20.5 3.5 12Z"/><circle cx="12" cy="12" r="2.5"/>'),
    "프로젝트": svg('<path d="M6 20.5V4M6 4.5h11l-2.5 4 2.5 4H6"/>'),
  };
  const CHEV = '<svg class="chev" viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3.5 4.5 4.5L6 12.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const icon = (t) => ICON[t] || ICON["가이드"];
  const types = ["전체", ...new Set(index.map((x) => x.type))];
  let activeType = "전체";
  filtersEl.innerHTML = types.map((t) => `<button class="chip${t === "전체" ? " is-on" : ""}" type="button" data-t="${t}">${t}</button>`).join("");
  filtersEl.addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (!b) return;
    activeType = b.dataset.t;
    filtersEl.querySelectorAll(".chip").forEach((c) => c.classList.toggle("is-on", c === b));
    run();
  });

  const esc = (s) => s.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
  const hl = (s, q) => {
    if (!q) return esc(s);
    const i = s.toLowerCase().indexOf(q);
    return i < 0 ? esc(s) : esc(s.slice(0, i)) + "<mark>" + esc(s.slice(i, i + q.length)) + "</mark>" + esc(s.slice(i + q.length));
  };

  function run() {
    const raw = input.value.trim();
    const terms = raw.toLowerCase().split(/\s+/).filter(Boolean);
    const res = index.filter((x) => (activeType === "전체" || x.type === activeType) && terms.every((t) => x.text.includes(t)));
    list.innerHTML = res.length
      ? res.map((x) => `<li><a href="${x.url}"><span class="res__ic">${icon(x.type)}</span><span class="res__txt"><b>${hl(x.title, terms[0])}</b><small>${esc(x.type)} · ${esc(x.where)}</small></span>${CHEV}</a></li>`).join("")
      : `<li class="search__empty">‘${esc(raw)}’에 맞는 자산을 찾지 못했어요</li>`;
    count.textContent = "";
    const url = new URL(location.href);
    raw ? url.searchParams.set("q", raw) : url.searchParams.delete("q");
    history.replaceState(null, "", url);
  }
  input.addEventListener("input", run);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { const first = list.querySelector("a"); if (first) location.href = first.getAttribute("href"); }
  });
  input.value = new URLSearchParams(location.search).get("q") || "";
  run();
  setTimeout(() => input.focus({ preventScroll: true }), embedded ? 250 : 0);
})();
