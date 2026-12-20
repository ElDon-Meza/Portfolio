(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  document.querySelectorAll(".year").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------- Loader: film countdown ---------- */
  document.body.classList.add("loading");
  const leaderNum = $("#leaderNum"), loaderEl = $("#loader");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let loadedFlag = document.readyState === "complete", countDone = false, finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    loaderEl.classList.add("flash");
    setTimeout(() => {
      loaderEl.classList.add("done");
      document.body.classList.remove("loading");
      document.body.classList.add("loaded");
    }, 260);
  };
  const tryFinish = () => { if (loadedFlag && countDone) finish(); };
  window.addEventListener("load", () => { loadedFlag = true; tryFinish(); });
  [["3", 0], ["2", 650], ["1", 1300]].forEach(([n, t]) =>
    setTimeout(() => {
      leaderNum.textContent = n;
      leaderNum.classList.remove("pop"); void leaderNum.offsetWidth; leaderNum.classList.add("pop");
    }, reduced ? 0 : t));
  setTimeout(() => { countDone = true; tryFinish(); }, reduced ? 300 : 1950);
  setTimeout(finish, 5000); // never hang

  /* ---------- Cursor ---------- */
  const cursor = $("#cursor"), cursorText = $("#cursorText");
  let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
  let cursorRunning = false;
  function cursorLoop() {
    cx += (mx - cx) * 0.25; cy += (my - cy) * 0.25;
    cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
    if (Math.abs(mx - cx) > 0.3 || Math.abs(my - cy) > 0.3) requestAnimationFrame(cursorLoop); else cursorRunning = false;
  }
  addEventListener("mousemove", (e) => { mx = e.clientX; my = e.clientY; if (!cursorRunning) { cursorRunning = true; requestAnimationFrame(cursorLoop); } }, { passive: true });
  document.addEventListener("mouseover", (e) => {
    const labelled = e.target.closest("[data-cursor]");
    const hoverable = e.target.closest("a, button");
    cursor.classList.toggle("label", !!labelled);
    cursor.classList.toggle("hover", !labelled && !!hoverable);
    cursorText.textContent = labelled ? labelled.dataset.cursor : "";
  });

  /* ---------- Nav ---------- */
  const nav = $("#nav");
  let lastY = 0;
  addEventListener("scroll", () => {
    const y = scrollY;
    nav.classList.toggle("scrolled", y > 40);
    nav.classList.toggle("hide", y > lastY && y > 400 && !$("#menu").classList.contains("open"));
    lastY = y;
  }, { passive: true });

  const burger = $("#burger"), menu = $("#menu");
  burger.addEventListener("click", () => {
    burger.classList.toggle("open");
    menu.classList.toggle("open");
    document.body.style.overflow = menu.classList.contains("open") ? "hidden" : "";
  });
  $$("#menu a").forEach((a) => a.addEventListener("click", () => {
    burger.classList.remove("open"); menu.classList.remove("open"); document.body.style.overflow = "";
  }));

  /* ---------- Editing timeline ---------- */
  const tl = $("#timeline");
  if (tl) {
    const secs = [["Intro", ".hero"], ["About", "#about"], ["Work", "#work"], ["Services", "#services"], ["Projects", "#projects"], ["Contact", "#contact"]]
      .map(([label, sel]) => ({ label, el: $(sel) })).filter((x) => x.el);
    tl.innerHTML = `<div class="tl-time" id="tlTime">00:00:00:00</div><div class="tl-track" id="tlTrack"><div class="tl-clips" id="tlClips"></div><div class="tl-head" id="tlHead"></div></div>`;
    const clipsEl = $("#tlClips"), head = $("#tlHead"), time = $("#tlTime"), track = $("#tlTrack");
    clipsEl.innerHTML = secs.map((x, i) => `<button class="tl-clip" tabindex="-1" data-i="${i}"><span>${x.label}</span></button>`).join("");
    const clipBtns = $$(".tl-clip", clipsEl);
    let maxScroll = 1;
    const clamp01 = (n) => Math.min(1, Math.max(0, n));
    const layout = () => {
      maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      secs.forEach((x, i) => {
        const at = (el) => clamp01((el.getBoundingClientRect().top + scrollY - innerHeight / 2) / maxScroll);
        x.start = i === 0 ? 0 : at(x.el);
        x.end = secs[i + 1] ? at(secs[i + 1].el) : 1;
        clipBtns[i].style.left = `${x.start * 100}%`;
        clipBtns[i].style.width = `calc(${Math.max(0.03, x.end - x.start) * 100}% - 2px)`;
      });
    };
    const pad = (n) => String(n).padStart(2, "0");
    const update = () => {
      const p = clamp01(scrollY / maxScroll);
      head.style.left = `${p * 100}%`;
      const f = Math.round(p * 90 * 24); // a 90-second "timeline" at 24 fps
      time.textContent = `00:${pad(Math.floor(f / 24 / 60))}:${pad(Math.floor(f / 24) % 60)}:${pad(f % 24)}`;
      secs.forEach((x, i) => clipBtns[i].classList.toggle("active", p >= x.start && (p < x.end || i === secs.length - 1)));
    };
    layout(); update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", () => { layout(); update(); });
    addEventListener("load", () => { layout(); update(); });
    setTimeout(() => { layout(); update(); }, 1500);

    // click a clip to jump to that section, or drag across the track to scrub the page
    let down = false, moved = 0, startX = 0;
    const scrubTo = (clientX) => {
      const r = track.getBoundingClientRect();
      scrollTo({ top: clamp01((clientX - r.left) / r.width) * maxScroll, behavior: "auto" });
    };
    track.addEventListener("pointerdown", (e) => { down = true; moved = 0; startX = e.clientX; track.setPointerCapture(e.pointerId); });
    track.addEventListener("pointermove", (e) => { if (!down) return; moved = Math.max(moved, Math.abs(e.clientX - startX)); if (moved > 4) scrubTo(e.clientX); });
    track.addEventListener("pointerup", (e) => {
      if (!down) return; down = false;
      if (moved > 4) return;
      const r = track.getBoundingClientRect(), p = clamp01((e.clientX - r.left) / r.width);
      const i = secs.findIndex((x, k) => p >= x.start && (p < x.end || k === secs.length - 1));
      if (i >= 0) scrollTo({ top: secs[i].el.getBoundingClientRect().top + scrollY - 60, behavior: "smooth" });
    });
  }

  /* ---------- Secret: click the MK logo 3 times ---------- */
  let logoClicks = 0, logoTimer = 0;
  function glitch() {
    if ($(".glitch-ov")) return;
    const ov = document.createElement("div");
    ov.className = "glitch-ov";
    ov.innerHTML = `<div class="g-text" data-t="MOAA'Z KHALED">MOAA'Z KHALED</div><div class="g-sub">You found the secret</div>`;
    document.body.appendChild(ov);
    document.body.classList.add("glitching");
    setTimeout(() => {
      ov.classList.add("out");
      document.body.classList.remove("glitching");
      setTimeout(() => ov.remove(), 400);
    }, 1800);
  }
  $$(".nav-logo, .footer-mark").forEach((el) => el.addEventListener("click", () => {
    logoClicks++; clearTimeout(logoTimer);
    logoTimer = setTimeout(() => (logoClicks = 0), 1200);
    if (logoClicks >= 3) { logoClicks = 0; glitch(); }
  }));

  /* ---------- Work grid ---------- */
  const grid = $("#workGrid");
  const works = typeof WORKS !== "undefined" ? WORKS : [];
  const clients = typeof CLIENTS !== "undefined" ? CLIENTS : [];

  const ytId = (url) => {
    const m = String(url).match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);
    return m ? m[1] : null;
  };
  const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const placeholderHTML = (text = "Video coming soon") =>
    `<div class="placeholder"><div class="placeholder-inner"><img src="mk-mark.png" alt="" /><p>${text}</p></div></div>`;

  // Client names marquee
  const cm = $("#clientMarquee");
  if (cm && clients.length) {
    const row = clients.map((c) => `${esc(c.name)} <i>✦</i> `).join("");
    cm.innerHTML = `<span>${row}</span><span>${row}</span>`;
  } else if (cm) cm.closest(".clients-strip").remove();

  // Lazy-load card videos when they come near the screen
  const lazy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      const v = en.target;
      if (en.isIntersecting) {
        if (!v.getAttribute("src") && v.dataset.src) { v.src = v.dataset.src + "#t=0.5"; }
      } else if (v.getAttribute("src") && !v.closest(".modal")) {
        // far off screen: release the video so the page stays light
        v.pause(); v.removeAttribute("src"); v.load();
      }
    });
  }, { rootMargin: "350px 0px" });

  function mediaFor(item) {
    if (item.video) {
      return `<video data-src="${esc(item.video)}" ${item.poster ? `poster="${esc(item.poster)}"` : ""} muted loop playsinline preload="metadata"></video>`;
    }
    if (item.poster) return `<img src="${esc(item.poster)}" alt="" loading="lazy" />`;
    if (item.youtube && ytId(item.youtube)) return `<img src="https://i.ytimg.com/vi/${ytId(item.youtube)}/hqdefault.jpg" alt="" loading="lazy" />`;
    return placeholderHTML(item.link ? "Open project" : "Video coming soon");
  }

  function makeCard({ category, label, title, badge, media, kind, onOpen }) {
    const card = document.createElement("article");
    card.className = "card reveal";
    card.dataset.category = category;
    card.dataset.kind = kind || "single";
    if (kind === "summary") card.classList.add("summary");
    card.innerHTML = `
      ${media}
      <span class="card-play">▶</span>
      <div class="card-info">
        <div><small>${esc(label)}</small><h3>${esc(title)}</h3></div>
        <span class="card-cat">${esc(badge)}</span>
      </div>`;
    const canHover = matchMedia("(hover: hover)").matches;
    const scrubbable = kind !== "summary" && canHover;
    card.dataset.cursor = kind === "summary" ? "Open" : scrubbable ? "Scrub" : "Play";
    if (scrubbable) card.insertAdjacentHTML("beforeend", '<div class="scrub-bar"><span></span></div>');
    const vids = $$("video", card);
    vids.forEach((vid) => {
      lazy.observe(vid);
      vid.addEventListener("error", () => {
        if (kind === "summary") { vid.style.visibility = "hidden"; return; }
        vid.replaceWith(document.createRange().createContextualFragment(placeholderHTML()));
        card.classList.add("missing");
      });
    });
    if (scrubbable) {
      // move the mouse across the card to scrub through the video
      const v = vids[0], bar = $(".scrub-bar span", card);
      let raf = 0;
      card.addEventListener("mousemove", (e) => {
        if (!v || !v.isConnected || !v.duration) return;
        const r = card.getBoundingClientRect();
        const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => { v.pause(); v.currentTime = Math.min(v.duration - 0.05, x * v.duration); bar.style.width = `${x * 100}%`; });
      });
      card.addEventListener("mouseleave", () => { cancelAnimationFrame(raf); if (v && v.isConnected) v.currentTime = 0.5; bar.style.width = "0"; });
    } else {
      card.addEventListener("mouseenter", () => vids.forEach((v) => v.isConnected && v.play().catch(() => {})));
      card.addEventListener("mouseleave", () => vids.forEach((v) => v.isConnected && v.pause()));
    }
    card.addEventListener("click", () => { if (!card.classList.contains("missing")) onOpen(); });
    grid.appendChild(card);
    return card;
  }

  // ONE card per category in the All view. Clicking it opens that category.
  function summaryCard({ category, title, label, badge, covers }) {
    if (!covers.length) return;
    const n = Math.min(covers.length, 4);
    makeCard({
      category,
      kind: "summary",
      label,
      title,
      badge,
      media: `<div class="collage n${n}">${covers.slice(0, 4).map((v) => `<video data-src="${esc(v)}" muted loop playsinline preload="metadata"></video>`).join("")}</div>`,
      onOpen: () => {
        $(`#filters button[data-filter="${category}"]`).click();
        const top = $("#work").getBoundingClientRect().top + scrollY - 10;
        window.scrollTo({ top, behavior: "smooth" });
      },
    });
  }
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const totalVids = clients.reduce((n, c) => n + (c.videos || []).filter(Boolean).length, 0);
  summaryCard({
    category: "Clients", title: "Clients",
    label: plural(totalVids, "video"), badge: plural(clients.length, "company").replace("companys", "companies"),
    covers: clients.slice(0, 4).map((c) => (c.videos || [])[0]).filter(Boolean),
  });
  [["Brand Motion", "Concepts"], ["Reels", "Reels"], ["Playground", "Playground"]].forEach(([cat, title]) => {
    const list = works.filter((w) => w.category === cat && w.video);
    summaryCard({
      category: cat, title,
      label: "Collection", badge: plural(list.length, "video"),
      covers: list.map((w) => w.video),
    });
  });

  // One card per client company (shown inside Clients)
  clients.forEach((c) => {
    const vids = (c.videos || []).filter(Boolean);
    if (!vids.length) return;
    const items = vids.map((v, i) => ({ video: v, title: `${c.name} — ${String(i + 1).padStart(2, "0")}` }));
    makeCard({
      category: "Clients",
      kind: "client",
      label: "Client",
      title: c.name,
      badge: vids.length === 1 ? "1 video" : `${vids.length} videos`,
      media: mediaFor({ video: vids[0], poster: c.poster }),
      onOpen: () => openGallery(items, 0),
    });
  });

  // Single works
  works.forEach((w) => {
    const sameCat = works.filter((x) => x.category === w.category);
    makeCard({
      category: w.category || "",
      label: w.client || "",
      title: w.title,
      badge: w.category || "",
      media: mediaFor(w),
      onOpen: () => {
        if (w.link && !w.video && !w.youtube) { window.open(w.link, "_blank", "noopener"); return; }
        openGallery(sameCat, sameCat.indexOf(w), { phone: w.category === "Reels" });
      },
    });
  });

  function applyFilter(f) {
    $$(".card", grid).forEach((c) => {
      const k = c.dataset.kind;
      let show;
      if (f === "All") show = k === "summary";
      else if (f === "Clients") show = k === "client";
      else show = c.dataset.category === f && k === "single";
      c.classList.toggle("hidden", !show);
    });
  }
  $$("#filters button").forEach((btn) =>
    btn.addEventListener("click", () => {
      $$("#filters button").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      applyFilter(btn.dataset.filter);
    })
  );
  applyFilter("All");

  /* ---------- Client spotlight ---------- */
  const spot = $("#spotGrid");
  if (spot && typeof FEATURED !== "undefined") FEATURED.forEach((f) => {
    const c = clients.find((x) => x.name === f.name);
    if (!c) return;
    const vids = c.videos.filter(Boolean), items = vids.map((v, i) => ({ video: v, title: `${c.name} — ${String(i + 1).padStart(2, "0")}` }));
    const el = document.createElement("button");
    el.type = "button"; el.className = "spot reveal"; el.dataset.cursor = "Watch";
    el.innerHTML = `<div class="spot-media">${mediaFor({ video: f.cover || vids[0] })}<span class="card-play">▶</span></div><small>${esc(f.kind)} · ${plural(vids.length, "video")}</small><h3>${esc(c.name)}</h3><p>${esc(f.text)}</p>`;
    const v = $("video", el);
    lazy.observe(v);
    el.addEventListener("mouseenter", () => v.play().catch(() => {}));
    el.addEventListener("mouseleave", () => v.pause());
    el.addEventListener("click", () => openGallery(items, Math.max(0, vids.indexOf(f.cover))));
    spot.appendChild(el);
  });

  /* ---------- Modal gallery ---------- */
  const modal = $("#modal"), body = $("#modalBody"), mnav = $("#modalNav");
  let list = [], idx = 0, phoneMode = false, phoneIO = null;

  function updateCaption() {
    $("#modalTitle").textContent = (list[idx] && list[idx].title) || "";
    $("#modalCount").textContent = list.length > 1 ? `${idx + 1} / ${list.length}` : "";
  }
  function renderPhone() {
    body.innerHTML = `<div class="phone"><span class="phone-notch"></span><div class="phone-feed" id="phoneFeed">${list.map((w, i) =>
      `<div class="phone-slide" data-i="${i}">${w.video ? `<video data-src="${esc(w.video)}" loop playsinline muted preload="metadata"></video>` : placeholderHTML()}<div class="phone-cap"><b>${esc(w.title)}</b><span>${esc(w.client || "")}</span></div></div>`).join("")}</div><button class="phone-sound" id="phoneSound" type="button">Sound off</button><span class="phone-home"></span></div>`;
    const feed = $("#phoneFeed"), slides = $$(".phone-slide", feed);
    let soundOn = false, jumpDone = false;
    const jumped = () => jumpDone;
    const load = (i) => [i - 1, i, i + 1].forEach((k) => {
      const v = slides[k] && $("video", slides[k]);
      if (v && !v.getAttribute("src")) {
        v.addEventListener("error", () => {
          // missing / broken file: show "coming soon" instead of a black slide
          const slide = v.closest(".phone-slide");
          v.replaceWith(document.createRange().createContextualFragment(placeholderHTML("Video coming soon")));
          slide.classList.add("missing");
        }, { once: true });
        v.src = v.dataset.src;
      }
    });
    if (phoneIO) phoneIO.disconnect();
    phoneIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        const v = $("video", en.target);
        if (en.isIntersecting && en.intersectionRatio > 0.6) {
          if (!jumped()) return;
          idx = +en.target.dataset.i; load(idx); updateCaption();
          if (v) { v.muted = !soundOn; v.play().catch(() => {}); }
        } else if (v) v.pause();
      });
    }, { root: feed, threshold: [0, 0.6, 1] });
    slides.forEach((x) => phoneIO.observe(x));
    feed.addEventListener("click", (e) => { const v = e.target.closest("video"); if (v) (v.paused ? v.play() : v.pause()); });
    $("#phoneSound").addEventListener("click", (e) => {
      soundOn = !soundOn;
      $$("video", feed).forEach((v) => (v.muted = !soundOn));
      e.currentTarget.textContent = soundOn ? "Sound on" : "Sound off";
    });
    load(idx);
    // jump to the reel that was clicked (retry until the phone frame has its real size)
    const target = idx; let tries = 0;
    feed.style.scrollBehavior = "auto";
    (function jump() {
      const h = feed.clientHeight;
      if (h > 0) feed.scrollTop = target * h;
      if ((h === 0 || Math.abs(feed.scrollTop - target * h) > 2) && tries++ < 40) requestAnimationFrame(jump);
      else { jumpDone = true; idx = target; load(idx); updateCaption(); const v = $("video", slides[target]); if (v) { v.muted = !soundOn; v.play().catch(() => {}); } }
    })();
  }

  function render() {
    if (phoneMode) { renderPhone(); updateCaption(); mnav.classList.toggle("single", list.length < 2); return; }
    const w = list[idx];
    if (w.video) {
      body.innerHTML = `<video src="${esc(w.video)}" controls autoplay playsinline></video>`;
      $("video", body).addEventListener("error", () => (body.innerHTML = `<div class="modal-missing">${placeholderHTML()}</div>`));
    } else if (w.youtube && ytId(w.youtube)) {
      const vertical = w.vertical || /shorts\//.test(w.youtube);
      body.innerHTML = `<div class="yt${vertical ? " vertical" : ""}"><iframe src="https://www.youtube.com/embed/${ytId(w.youtube)}?autoplay=1&rel=0" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe></div>`;
    } else {
      body.innerHTML = `<div class="modal-missing">${placeholderHTML()}</div>`;
    }
    updateCaption();
    mnav.classList.toggle("single", list.length < 2);
  }
  function openGallery(items, start, opts = {}) {
    list = items; idx = Math.max(0, start);
    phoneMode = !!opts.phone;
    $("#modalPrev").textContent = phoneMode ? "↑" : "←";
    $("#modalNext").textContent = phoneMode ? "↓" : "→";
    render();
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  const step = (d) => {
    if (list.length < 2) return;
    idx = (idx + d + list.length) % list.length;
    if (phoneMode) { const f = $("#phoneFeed"); if (f) f.scrollTo({ top: idx * f.clientHeight, behavior: "smooth" }); updateCaption(); return; }
    render();
  };
  $("#modalPrev").addEventListener("click", () => step(-1));
  $("#modalNext").addEventListener("click", () => step(1));
  function closeModal() {
    modal.classList.remove("open");
    document.body.style.overflow = "";
    if (phoneIO) { phoneIO.disconnect(); phoneIO = null; }
    setTimeout(() => { if (!modal.classList.contains("open")) body.innerHTML = ""; }, 300);
  }
  $("#modalClose").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  addEventListener("keydown", (e) => {
    if (!modal.classList.contains("open")) return;
    if (e.key === "Escape") closeModal();
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); step(1); }
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); step(-1); }
  });

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("in");
      const c = en.target.querySelector("[data-count]");
      if (c) countUp(c);
      io.unobserve(en.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal").forEach((el, i) => { el.style.transitionDelay = (i % 4) * 0.06 + "s"; io.observe(el); });

  function countUp(el) {
    const to = +el.dataset.count; let n = 0;
    const step = () => { n++; el.textContent = n; if (n < to) setTimeout(step, 90); };
    step();
  }

  /* ---------- Hero: kinetic name + parallax ---------- */
  const portrait = $(".portrait-img"), bgType = $(".hero-bg-type"), heroTitle = $(".hero-title");
  // split the name into letters so each one can fly apart as you scroll
  const letters = [];
  $$(".hero-title .line > span").forEach((word, row) => {
    const chars = [...word.textContent.trim()];
    word.innerHTML = chars.map((ch) => `<i class="k" aria-hidden="true">${ch}</i>`).join("");
    const els = $$(".k", word);
    els.forEach((el, i) => letters.push({ el, row, off: i - (els.length - 1) / 2, wave: Math.sin(i * 1.7 + row * 2) }));
  });
  heroTitle.setAttribute("aria-label", "Moaa'z Khaled");
  let heroRaf = 0;
  const heroFrame = () => {
    heroRaf = 0;
    const y = scrollY;
    if (y > innerHeight * 1.2) return;
    const p = Math.min(1, y / (innerHeight * 0.65));
    if (document.body.classList.contains("loaded")) portrait.style.transform = `translateY(${y * 0.15}px) scale(${1 + p * 0.12})`;
    bgType.style.transform = `translateY(${y * 0.3}px)`;
    if (reduced) return;
    heroTitle.classList.toggle("flying", p > 0);
    heroTitle.style.opacity = String(Math.max(0, 1 - p * 1.05));
    letters.forEach(({ el, row, off, wave }) => {
      const dir = row === 0 ? -1 : 1; // first word drifts up-left, second down-right
      el.style.transform = p === 0 ? "" :
        `translate(${off * p * 0.34 + dir * p * 0.5}em, ${dir * p * 0.28 + wave * p * 0.14}em) rotate(${off * p * 7}deg)`;
    });
  };
  addEventListener("scroll", () => { if (!heroRaf) heroRaf = requestAnimationFrame(heroFrame); }, { passive: true });

  /* ================= Extra tricks ================= */
  const canHoverFine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

  /* --- 1. Camera viewfinder (REC mode) --- */
  const recBtn = $("#recBtn"), vfTime = $("#vfTime");
  let recStart = 0, recTimer = 0;
  const pad = (n, l = 2) => String(n).padStart(l, "0");
  function setRec(on) {
    document.body.classList.toggle("rec", on);
    recBtn.setAttribute("aria-pressed", String(on));
    clearInterval(recTimer);
    if (on) {
      recStart = performance.now();
      const tick = () => {
        const t = performance.now() - recStart, f = Math.floor((t % 1000) / 1000 * 24), s = Math.floor(t / 1000);
        vfTime.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(f)}`;
      };
      tick(); recTimer = setInterval(tick, 41);
    }
  }
  recBtn.addEventListener("click", () => setRec(!document.body.classList.contains("rec")));
  addEventListener("keydown", (e) => {
    if ((e.key === "r" || e.key === "R") && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) setRec(!document.body.classList.contains("rec"));
  });

  /* --- 2. Accent colour switcher --- */
  const root = document.documentElement;
  function setAccent(hex) {
    const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
    root.style.setProperty("--lime", hex);
    root.style.setProperty("--lime-dim", `rgba(${r},${g},${b},0.14)`);
    $$("#swatches button").forEach((x) => x.classList.toggle("on", x.dataset.c === hex));
    const tc = document.querySelector('meta[name="theme-color"]'); if (tc) tc.content = "#0a0a0a";
    lsSet("mk-accent", hex);
  }
  $$("#swatches button").forEach((b) => b.addEventListener("click", () => setAccent(b.dataset.c)));
  const saved = lsGet("mk-accent");
  if (saved && /^#[0-9a-f]{6}$/i.test(saved)) setAccent(saved);

  /* --- 3. 3D tilt on cards (event delegation, so it covers filtered/re-rendered cards) --- */
  if (canHoverFine && !reduced) {
    let tiltEl = null;
    let tiltRaf = 0, tiltEv = null;
    const tiltFrame = () => {
      tiltRaf = 0; const e = tiltEv; if (!e) return;
      const card = e.target.closest && e.target.closest(".card");
      if (tiltEl && tiltEl !== card) { tiltEl.style.transform = ""; tiltEl.classList.remove("tilting"); tiltEl = null; }
      if (!card || !card.classList.contains("in")) return;
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      card.classList.add("tilting"); tiltEl = card;
      card.style.transform = `perspective(900px) rotateX(${(-py * 7).toFixed(2)}deg) rotateY(${(px * 9).toFixed(2)}deg)`;
    };
    document.addEventListener("mousemove", (e) => { tiltEv = e; if (!tiltRaf) tiltRaf = requestAnimationFrame(tiltFrame); }, { passive: true });
    document.addEventListener("mouseleave", () => { if (tiltEl) { tiltEl.style.transform = ""; tiltEl.classList.remove("tilting"); tiltEl = null; } });
  }

  /* --- 4. Marquees react to scroll speed (and reverse when you scroll up) --- */
  if (!reduced) {
    const tracks = $$(".marquee-track");
    let lastY = scrollY, rate = 1, target = 1, mqRunning = false;
    const getAnims = () => tracks.flatMap((t) => t.getAnimations());
    function mqLoop() {
      target += (Math.sign(target) - target) * 0.05; // ease back to normal speed
      rate += (target - rate) * 0.15;
      const settled = Math.abs(rate - 1) < 0.02 && Math.abs(target - 1) < 0.02;
      if (settled) rate = target = 1;
      getAnims().forEach((a) => { try { a.playbackRate = rate; } catch (e) {} });
      if (settled) mqRunning = false; else requestAnimationFrame(mqLoop);
    }
    addEventListener("scroll", () => {
      const dy = scrollY - lastY; lastY = scrollY;
      if (Math.abs(dy) < 2) return;
      const boost = Math.min(7, Math.abs(dy) * 0.35);
      target = dy < 0 ? -(1 + boost) : 1 + boost;
      if (!mqRunning) { mqRunning = true; requestAnimationFrame(mqLoop); }
    }, { passive: true });
  }

  /* --- 5. Text decode (scrambled letters resolve into the real title) --- */
  if (!reduced) {
    const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&@$";
    const decode = (el) => {
      if (el.dataset.dec) return; el.dataset.dec = "1";
      const nodes = []; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) if (w.currentNode.nodeValue.trim()) nodes.push({ n: w.currentNode, t: w.currentNode.nodeValue });
      const total = nodes.reduce((a, x) => a + x.t.length, 0), dur = 900, t0 = performance.now();
      (function step(now) {
        const p = Math.min(1, (now - t0) / dur); let done = 0;
        nodes.forEach((x) => {
          x.n.nodeValue = [...x.t].map((ch, i) => {
            if (ch === " " || ch === "\n") return ch;
            const at = (done + i) / total * 0.6; // letters lock in left to right
            return p >= at + 0.4 ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
          }).join("");
          done += x.t.length;
        });
        if (p < 1) requestAnimationFrame(step); else nodes.forEach((x) => (x.n.nodeValue = x.t));
      })(t0);
    };
    const decIO = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { decode(en.target); decIO.unobserve(en.target); } }), { threshold: 0.6 });
    $$(".section-title, .contact-title, .big-statement").forEach((el) => decIO.observe(el));
    // nav links scramble on hover
    $$(".nav-links a").forEach((a) => { const orig = a.textContent; a.addEventListener("mouseenter", () => { delete a.dataset.dec; a.textContent = orig; decode(a); }); });
  }

  /* --- 6. Magnetic buttons (only checks buttons that are on screen) --- */
  if (canHoverFine && !reduced) {
    const SEL = ".btn, .filters button, .c-link, .modal-close";
    const visible = new Set();
    const vio = new IntersectionObserver((es) => es.forEach((en) => { en.isIntersecting ? visible.add(en.target) : (visible.delete(en.target), (en.target.style.translate = "")); }));
    const watch = () => $$(SEL).forEach((b) => { if (!b._mg) { b._mg = 1; vio.observe(b); } });
    watch(); new MutationObserver(watch).observe($("#workGrid") || document.body, { childList: true });
    let mgRaf = 0, mgEv = null;
    const mgFrame = () => {
      mgRaf = 0; const e = mgEv; if (!e) return;
      const list = [...visible], rects = list.map((b) => b.getBoundingClientRect()); // read all first
      list.forEach((b, i) => {
        const r = rects[i], dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        const near = Math.hypot(dx, dy) < Math.max(r.width, r.height) * 0.9;
        if (near) b.style.translate = `${(dx * 0.28).toFixed(1)}px ${(dy * 0.38).toFixed(1)}px`;
        else if (b.style.translate) b.style.translate = "";
      });
    };
    document.addEventListener("mousemove", (e) => { mgEv = e; if (!mgRaf) mgRaf = requestAnimationFrame(mgFrame); }, { passive: true });
  }

  /* --- Pause CSS animations that are off screen --- */
  const animIO = new IntersectionObserver((es) => es.forEach((en) => en.target.classList.toggle("offscreen", !en.isIntersecting)), { rootMargin: "100px" });
  $$(".hero-bg-type, .marquee").forEach((el) => animIO.observe(el));

  /* --- 7. Live Egypt clock + online status --- */
  const clockEl = $("#clock"), statusEl = $("#status");
  function tickClock() {
    const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Cairo", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
    const hh = +parts.find((p) => p.type === "hour").value % 24, mm = parts.find((p) => p.type === "minute").value;
    const h12 = hh % 12 || 12;
    clockEl.textContent = `${h12}:${mm} ${hh < 12 ? "AM" : "PM"}`;
    const online = hh >= 10 && hh < 23;
    statusEl.textContent = online ? "Online now" : "Usually replies within a day";
    statusEl.classList.toggle("off", !online);
  }
  tickClock(); setInterval(tickClock, 15000);

  /* ================= Round 3 ================= */
  /* --- Beat engine (synthesised in the browser: no audio file needed) --- */
  const beat = (() => {
    let ctx, analyser, data, master, timer, nextT = 0, step = 0, on = false, raf = 0, level = 0, lastLevel = 0;
    const BPM = 108, spb = 60 / BPM / 2; // 8th notes
    function kick(t) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14); g.gain.setValueAtTime(1, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3); o.connect(g).connect(master); o.start(t); o.stop(t + 0.32); }
    function noise(t, dur, freq, vol) {
      const b = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = b; f.type = "highpass"; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      s.connect(f).connect(g).connect(master); s.start(t);
    }
    function bass(t, hz) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sawtooth"; o.frequency.value = hz; const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 380; g.gain.setValueAtTime(0.28, t); g.gain.exponentialRampToValueAtTime(0.001, t + spb * 1.7); o.connect(f).connect(g).connect(master); o.start(t); o.stop(t + spb * 2); }
    const line = [55, 0, 55, 0, 65.4, 0, 49, 0, 55, 0, 55, 0, 73.4, 0, 65.4, 0];
    function schedule() {
      while (nextT < ctx.currentTime + 0.25) {
        const i = step % 16;
        if (i % 4 === 0) kick(nextT);
        if (i % 4 === 2) noise(nextT, 0.05, 7000, 0.22);        // hat
        if (i === 4 || i === 12) noise(nextT, 0.16, 1800, 0.35); // snare-ish
        if (line[i]) bass(nextT, line[i]);
        nextT += spb; step++;
      }
    }
    function loop() {
      analyser.getByteFrequencyData(data);
      let sum = 0; for (let i = 1; i < 8; i++) sum += data[i];
      const v = Math.min(1, Math.max(0, (sum / 7 / 255 - 0.35) * 2.2));
      level = Math.max(v, level * 0.88);
      if (Math.abs(level - lastLevel) > 0.02) { lastLevel = level; root.style.setProperty("--beat", level.toFixed(2)); }
      raf = requestAnimationFrame(loop);
    }
    return {
      get on() { return on; },
      start() {
        if (on) return;
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
        if (!ctx) { ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.55; analyser = ctx.createAnalyser(); analyser.fftSize = 256; data = new Uint8Array(analyser.frequencyBinCount); master.connect(analyser); analyser.connect(ctx.destination); }
        ctx.resume(); on = true; step = 0; nextT = ctx.currentTime + 0.05;
        timer = setInterval(schedule, 60); loop();
        document.body.classList.add("beating");
      },
      stop() {
        if (!on) return; on = false; clearInterval(timer); cancelAnimationFrame(raf);
        document.body.classList.remove("beating"); root.style.setProperty("--beat", "0");
        if (ctx) ctx.suspend();
      },
    };
  })();
  const sndBtn = $("#sndBtn");
  const syncSnd = () => sndBtn.setAttribute("aria-pressed", String(beat.on));
  sndBtn.addEventListener("click", () => { beat.on ? beat.stop() : beat.start(); syncSnd(); });

  /* --- 3. Showreel --- */
  const reel = $("#reel"), rA = $("#reelA"), rB = $("#reelB"), rBars = $("#reelBars");
  const CLIP = 2.8;
  const reelClips = [];
  clients.forEach((c) => { if (c.videos && c.videos[0]) reelClips.push({ src: c.videos[0], client: "Client", title: c.name }); });
  works.forEach((w) => { if (w.video && (w.category === "Brand Motion" || w.category === "Reels")) reelClips.push({ src: w.video, client: w.client, title: w.title }); });
  works.filter((w) => w.category === "Playground" && w.video).slice(0, 2).forEach((w) => reelClips.push({ src: w.video, client: w.client, title: w.title }));
  let reelIdx = 0, reelTimer = 0, reelStart = 0, reelRaf = 0, reelOpen = false, reelBeatWasOn = false, front = rA, back = rB;
  function reelPlay(i) {
    if (!reelOpen) return;
    if (i >= reelClips.length) { closeReel(); return; }
    reelIdx = i; const clip = reelClips[i];
    const next = back; // preload into hidden element
    const go = () => {
      if (!reelOpen || reelIdx !== i) return;
      next.currentTime = 0.4; next.play().catch(() => {});
      front.classList.remove("on"); front.pause(); next.classList.add("on");
      back = front; front = next;
      $("#reelClient").textContent = clip.client; $("#reelTitle").textContent = clip.title;
      reelStart = performance.now();
      $$("#reelBars i").forEach((b, k) => { b.firstChild.style.width = k < i ? "100%" : "0"; });
      clearTimeout(reelTimer); reelTimer = setTimeout(() => reelPlay(i + 1), CLIP * 1000);
    };
    let moved = false; const once = () => { if (!moved) { moved = true; go(); } };
    next.onerror = () => { if (!moved) { moved = true; reelPlay(i + 1); } };
    next.onloadeddata = once;
    next.src = clip.src; next.load();
    setTimeout(() => { if (!moved && reelOpen && reelIdx === i) { moved = true; reelPlay(i + 1); } }, 6000); // too slow / missing: skip
  }
  function reelTick() {
    if (!reelOpen) return;
    const k = Math.min(1, (performance.now() - reelStart) / (CLIP * 1000));
    const cur = rBars.children[reelIdx]; if (cur) cur.firstChild.style.width = (k * 100) + "%";
    reelRaf = requestAnimationFrame(reelTick);
  }
  function openReel() {
    if (!reelClips.length) return;
    reelOpen = true; reelBeatWasOn = beat.on; beat.start(); syncSnd();
    rBars.innerHTML = reelClips.map(() => "<i><b></b></i>").join("");
    reel.classList.add("open"); reel.setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden";
    reelPlay(0); reelStart = performance.now(); cancelAnimationFrame(reelRaf); reelTick();
  }
  function closeReel() {
    if (!reelOpen) return; reelOpen = false; clearTimeout(reelTimer); cancelAnimationFrame(reelRaf);
    reel.classList.remove("open"); reel.setAttribute("aria-hidden", "true"); document.body.style.overflow = "";
    [rA, rB].forEach((v) => { v.pause(); v.onerror = v.onloadeddata = null; });
    if (!reelBeatWasOn) { beat.stop(); syncSnd(); }
  }
  $("#reelBtn").addEventListener("click", openReel);
  $("#reelClose").addEventListener("click", closeReel);
  $("#reelSkip").addEventListener("click", () => { clearTimeout(reelTimer); reelPlay(reelIdx + 1); });
  addEventListener("keydown", (e) => {
    if (!reelOpen) return;
    if (e.key === "Escape") closeReel();
    if (e.key === "ArrowRight") { clearTimeout(reelTimer); reelPlay(reelIdx + 1); }
  });

  /* --- 1. Before / After slider --- */
  const BA = typeof BEFORE_AFTER !== "undefined" ? BEFORE_AFTER : [];
  const baSec = $("#compare");
  if (!BA.length) baSec.remove(); else {
    const stage = $("#baStage"), tabs = $("#baTabs"), note = $("#baNote");
    let cur = 0, vA, vB, loaded = false;
    const setP = (pct) => { pct = Math.min(100, Math.max(0, pct)); stage.style.setProperty("--p", pct + "%"); handle.setAttribute("aria-valuenow", Math.round(pct)); };
    stage.innerHTML = `<video class="ba-v" muted loop playsinline preload="metadata"></video><div class="ba-clip"><video class="ba-v" muted loop playsinline preload="metadata"></video></div><span class="ba-lab l"></span><span class="ba-lab r"></span><div class="ba-handle" tabindex="0" role="slider" aria-label="Before and after" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"><i>◂ ▸</i></div>`;
    const handle = $(".ba-handle", stage), vids = $$("video", stage), labL = $(".ba-lab.l", stage), labR = $(".ba-lab.r", stage);
    [vA, vB] = vids;
    function show(i) {
      cur = i; const it = BA[i], real = !!it.before;
      vB.classList.toggle("flat", !real);
      labL.textContent = real ? "Before" : "Flat look"; labR.textContent = real ? "After" : "Final look";
      note.textContent = real ? `${it.title} — raw footage vs the finished edit.` : `${it.title} — the same video with the grade and colour removed, to show what the finish adds.`;
      vA.src = it.after; vB.src = it.before || it.after;
      [vA, vB].forEach((v) => { v.currentTime = 0; if (loaded) v.play().catch(() => {}); });
      $$("button", tabs).forEach((b, k) => b.classList.toggle("active", k === i));
    }
    tabs.innerHTML = BA.length > 1 ? BA.map((b, k) => `<button>${esc(b.title)}</button>`).join("") : "";
    $$("button", tabs).forEach((b, k) => b.addEventListener("click", () => show(k)));
    // keep both clips frame-locked
    vA.addEventListener("timeupdate", () => { if (Math.abs(vB.currentTime - vA.currentTime) > 0.12) vB.currentTime = vA.currentTime; });
    let dragging = false, touched = false;
    const fromEvent = (e) => { const r = stage.getBoundingClientRect(); setP(((e.clientX - r.left) / r.width) * 100); };
    stage.addEventListener("pointerdown", (e) => { dragging = true; touched = true; stage.setPointerCapture(e.pointerId); fromEvent(e); });
    stage.addEventListener("pointermove", (e) => { if (dragging || (e.pointerType === "mouse" && !e.buttons && canHoverFine)) { touched = true; fromEvent(e); } });
    stage.addEventListener("pointerup", () => { dragging = false; });
    handle.addEventListener("keydown", (e) => { const v = parseFloat(stage.style.getPropertyValue("--p")) || 50; if (e.key === "ArrowLeft") setP(v - 4); if (e.key === "ArrowRight") setP(v + 4); touched = true; });
    show(0);
    new IntersectionObserver((es, o) => es.forEach((en) => {
      if (en.isIntersecting && !loaded) {
        loaded = true; [vA, vB].forEach((v) => v.play().catch(() => {}));
        if (!reduced) { const t0 = performance.now(); (function sweep(n) { if (touched) return; const k = Math.min(1, (n - t0) / 2400); setP(50 + Math.sin(k * Math.PI * 2) * 30 * (1 - k * 0.3)); if (k < 1) requestAnimationFrame(sweep); else setP(50); })(t0); }
      }
      if (!en.isIntersecting) [vA, vB].forEach((v) => v.pause()); else if (loaded) [vA, vB].forEach((v) => v.play().catch(() => {}));
    }), { threshold: 0.35 }).observe(stage);
    vA.addEventListener("error", () => { note.textContent = "Video coming soon — upload the file named in works.js."; });
  }

  /* --- 5. Cursor trail: little film frames that follow the mouse --- */
  if (canHoverFine && !reduced) {
    const cv = $("#trail"), cx = cv.getContext("2d"); let W = 0, H = 0, pts = [], running = false;
    const fit = () => { const d = Math.min(2, devicePixelRatio || 1); W = cv.width = innerWidth * d; H = cv.height = innerHeight * d; cx.setTransform(d, 0, 0, d, 0, 0); };
    fit(); addEventListener("resize", fit);
    let lx = -1, ly = -1;
    addEventListener("mousemove", (e) => {
      if (lx < 0) { lx = e.clientX; ly = e.clientY; }
      const dx = e.clientX - lx, dy = e.clientY - ly;
      if (Math.hypot(dx, dy) > 26) { pts.push({ x: e.clientX, y: e.clientY, a: Math.atan2(dy, dx), life: 1 }); lx = e.clientX; ly = e.clientY; if (!running) { running = true; requestAnimationFrame(draw); } }
    }, { passive: true });
    function draw() {
      cx.clearRect(0, 0, innerWidth, innerHeight);
      const col = root.style.getPropertyValue("--lime").trim() || "#dcf801";
      pts = pts.filter((p) => (p.life -= 0.025) > 0);
      pts.forEach((p) => {
        cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.globalAlpha = p.life * 0.9;
        const w = 22 * (0.5 + p.life * 0.5), h = 15 * (0.5 + p.life * 0.5);
        cx.strokeStyle = col; cx.lineWidth = 1.5; cx.strokeRect(-w / 2, -h / 2, w, h);
        cx.fillStyle = col; for (let k = -1; k <= 1; k += 2) { cx.fillRect(-w / 2 + 3, k * (h / 2 - 2.5) - 1, 3, 2); cx.fillRect(w / 2 - 6, k * (h / 2 - 2.5) - 1, 3, 2); }
        cx.restore();
      });
      if (pts.length) requestAnimationFrame(draw); else { running = false; cx.clearRect(0, 0, innerWidth, innerHeight); }
    }
  }
})();
