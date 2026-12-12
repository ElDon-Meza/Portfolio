(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  document.querySelectorAll(".year").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------- Loader ---------- */
  document.body.classList.add("loading");
  const bar = $(".loader-bar span");
  let p = 0;
  const tick = setInterval(() => { p = Math.min(p + Math.random() * 22, 90); bar.style.width = p + "%"; }, 120);
  const finish = () => {
    clearInterval(tick);
    bar.style.width = "100%";
    setTimeout(() => {
      $("#loader").classList.add("done");
      document.body.classList.remove("loading");
      document.body.classList.add("loaded");
    }, 300);
  };
  if (document.readyState === "complete") finish();
  else window.addEventListener("load", finish);
  setTimeout(finish, 3500); // never hang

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
    card.dataset.cursor = "Play";
    const vids = $$("video", card);
    vids.forEach((vid) => {
      lazy.observe(vid);
      vid.addEventListener("error", () => {
        if (kind === "summary") { vid.style.visibility = "hidden"; return; }
        vid.replaceWith(document.createRange().createContextualFragment(placeholderHTML()));
        card.classList.add("missing");
      });
    });
    card.addEventListener("mouseenter", () => vids.forEach((v) => v.isConnected && v.play().catch(() => {})));
    card.addEventListener("mouseleave", () => vids.forEach((v) => v.isConnected && v.pause()));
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
        openGallery(sameCat, sameCat.indexOf(w));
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
  let list = [], idx = 0;

  function render() {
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
    $("#modalTitle").textContent = w.title || "";
    $("#modalCount").textContent = list.length > 1 ? `${idx + 1} / ${list.length}` : "";
    mnav.classList.toggle("single", list.length < 2);
  }
  function openGallery(items, start) {
    list = items; idx = Math.max(0, start);
    render();
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  const step = (d) => { if (list.length < 2) return; idx = (idx + d + list.length) % list.length; render(); };
  $("#modalPrev").addEventListener("click", () => step(-1));
  $("#modalNext").addEventListener("click", () => step(1));
  function closeModal() {
    modal.classList.remove("open");
    document.body.style.overflow = "";
    setTimeout(() => (body.innerHTML = ""), 300);
  }
  $("#modalClose").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  addEventListener("keydown", (e) => {
    if (!modal.classList.contains("open")) return;
    if (e.key === "Escape") closeModal();
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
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
