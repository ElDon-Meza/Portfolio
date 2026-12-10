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

  const ytId = (url) => {
    const m = String(url).match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);
    return m ? m[1] : null;
  };

  works.forEach((w, i) => {
    const card = document.createElement("article");
    card.className = "card reveal" + (w.vertical ? " vertical" : "");
    card.dataset.category = w.category || "";
    let media = "";
    const hasMedia = w.video || w.youtube || w.link;

    if (w.video) {
      media = `<video src="${w.video}" ${w.poster ? `poster="${w.poster}"` : ""} muted loop playsinline preload="metadata"></video>`;
    } else if (w.poster) {
      media = `<img src="${w.poster}" alt="${w.title}" loading="lazy" />`;
    } else if (w.youtube && ytId(w.youtube)) {
      media = `<img src="https://i.ytimg.com/vi/${ytId(w.youtube)}/hqdefault.jpg" alt="${w.title}" loading="lazy" />`;
    } else {
      media = `<div class="placeholder"><div class="placeholder-inner"><img src="assets/mk-mark.png" alt="" /><p>${hasMedia ? "Open project" : "Video coming soon"}</p></div></div>`;
    }

    card.innerHTML = `
      ${media}
      ${hasMedia ? `<span class="card-play">${w.link && !w.video && !w.youtube ? "↗" : "▶"}</span>` : ""}
      <div class="card-info">
        <div><small>${w.client || ""}</small><h3>${w.title}</h3></div>
        <span class="card-cat">${w.category || ""}</span>
      </div>`;
    if (hasMedia) card.dataset.cursor = w.link && !w.video && !w.youtube ? "Open" : "Play";

    const vid = $("video", card);
    if (vid) {
      card.addEventListener("mouseenter", () => vid.play().catch(() => {}));
      card.addEventListener("mouseleave", () => { vid.pause(); });
    }
    card.addEventListener("click", () => openWork(w));
    grid.appendChild(card);
  });

  $$("#filters button").forEach((btn) =>
    btn.addEventListener("click", () => {
      $$("#filters button").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const f = btn.dataset.filter;
      $$(".card", grid).forEach((c) => c.classList.toggle("hidden", f !== "All" && c.dataset.category !== f));
    })
  );

  /* ---------- Modal ---------- */
  const modal = $("#modal"), body = $("#modalBody");
  function openWork(w) {
    if (w.link && !w.video && !w.youtube) { window.open(w.link, "_blank", "noopener"); return; }
    if (w.video) {
      body.innerHTML = `<video src="${w.video}" controls autoplay playsinline></video>`;
    } else if (w.youtube && ytId(w.youtube)) {
      const vertical = w.vertical || /shorts\//.test(w.youtube);
      body.innerHTML = `<div class="yt${vertical ? " vertical" : ""}"><iframe src="https://www.youtube.com/embed/${ytId(w.youtube)}?autoplay=1&rel=0" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe></div>`;
    } else return;
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    modal.classList.remove("open");
    document.body.style.overflow = "";
    setTimeout(() => (body.innerHTML = ""), 300);
  }
  $("#modalClose").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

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
