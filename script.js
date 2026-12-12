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
  addEventListener("mousemove", (e) => { mx = e.clientX; my = e.clientY; });
  (function loop() {
    cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2;
    cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
    requestAnimationFrame(loop);
  })();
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
      if (!en.isIntersecting) return;
      const v = en.target;
      v.src = v.dataset.src + "#t=0.5";
      lazy.unobserve(v);
    });
  }, { rootMargin: "300px" });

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
    let soundOn = false;
    const load = (i) => [i - 1, i, i + 1].forEach((k) => {
      const v = slides[k] && $("video", slides[k]);
      if (v && !v.src) v.src = v.dataset.src;
    });
    if (phoneIO) phoneIO.disconnect();
    phoneIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        const v = $("video", en.target);
        if (en.isIntersecting && en.intersectionRatio > 0.6) {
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
    setTimeout(() => { feed.scrollTop = idx * feed.clientHeight; }, 60);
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

  /* ---------- Hero parallax ---------- */
  const portrait = $(".portrait-img"), bgType = $(".hero-bg-type");
  addEventListener("scroll", () => {
    const y = scrollY;
    if (y > innerHeight) return;
    if (document.body.classList.contains("loaded")) portrait.style.transform = `translateY(${y * 0.15}px)`;
    bgType.style.transform = `translateY(${y * 0.3}px)`;
  }, { passive: true });
})();
