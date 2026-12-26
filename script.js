(() => {
  const S = window.SITE, T = window.I18N;
  S.rates = S.rates.filter(r => r.to > new Date().toISOString().slice(0, 10)); // past seasons drop out by themselves
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // GSAP is a progressive enhancement: without it (or with reduced motion) everything stays visible and static.
  const G = window.gsap && window.ScrollTrigger ? window.gsap : null;
  if (G) { G.registerPlugin(ScrollTrigger); document.documentElement.classList.add("gsap"); }
  const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } },
                  set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  const icons = () => window.lucide && lucide.createIcons();
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------------- Language ---------------- */
  const langs = Object.keys(T);
  // hr.html, de.html and it.html have a fixed language; the main page follows the visitor.
  let lang = document.documentElement.dataset.lang || store.get("lang") || (navigator.language || "hr").slice(0, 2);
  if (!langs.includes(lang)) lang = "en";
  const t = k => T[lang][k] ?? T.en[k] ?? k;
  let firstRender = true, galCat = "all", galAll = false;
  const dist = d => lang === "en" ? d.replace(",", ".") : d;

  const PH = {
    exterior: ["home", "#2a8a96", "#0b4f58"], pool: ["sun", "#f2a07b", "#e07a5f"], living: ["sofa", "#c9a27e", "#8b6a4f"],
    kitchen: ["chef-hat", "#8fb996", "#4f7d5a"], bedroom: ["bed-double", "#b6a6d6", "#6f5c9c"], terrace: ["armchair", "#f7c59f", "#d58c55"],
    bathroom: ["bath", "#9cc7d6", "#4f8ea6"], rovinj: ["church", "#e9806e", "#6b3b4a"],
  };
  const media = () => S.photos.length
    ? S.photos.map(p => ({ src: p.src, thumb: p.src.replace(/^images\//, "images/thumb/"), cat: p.cat, cap: (p.caption && (p.caption[lang] || p.caption.en)) || "" }))
    : S.placeholders.map(k => ({ ph: k, cap: t("ph")[k] || k }));
  const phArt = (k, label) => {
    const [ic, a, b] = PH[k] || ["image", "#7ec8d8", "#2f8fa3"];
    return `<div class="ph-art" style="background:linear-gradient(135deg,${a},${b})"><div class="ph-inner"><i data-lucide="${ic}"></i><span>${esc(label)}</span></div></div>`;
  };

  function render() {
    document.documentElement.lang = lang; document.title = t("meta.title");
    $$(".priv-link").forEach(a => { a.href = "privatnost.html#" + lang; });
    $$("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); if (el.matches(".letters")) { el.classList.remove("letters", "go", "in"); el.removeAttribute("aria-label"); } });
    $$(".lang button").forEach(b => b.classList.toggle("on", b.dataset.lang === lang));

    // Hero title word-split animation
    const h1 = $(".hero h1.split");
    h1.innerHTML = t("hero.title").split(" ").map((w, i) => `<span class="w"><span style="--i:${i}">${esc(w)}</span></span>`).join(" ");

    $("#rooms").innerHTML = t("rooms").map(([ic, a, b]) => `<li><i data-lucide="${ic}"></i><div><strong>${esc(a)}</strong><span>${esc(b)}</span></div></li>`).join("");

    const am = t("amen");
    $("#amenities-grid").innerHTML = S.amenities.map(([ic, k], i) =>
      `<div class="amen" data-reveal="up" style="--d:${(i % 4) * .08}s"><span class="ic"><i data-lucide="${ic}"></i></span><span>${esc(am[k] || k)}</span></div>`).join("");
    $("#amen-groups").innerHTML = t("amenGroups").map(([title, items], i) =>
      `<div class="amen-group"><h3><i data-lucide="${S.amenityGroupIcons[i] || "check"}"></i>${esc(title)}</h3><ul>${items.map(x => `<li><i data-lucide="check"></i>${esc(x)}</li>`).join("")}</ul></div>`).join("");
    $("#amen-toggle span").textContent = t($("#amen-all").classList.contains("open") ? "amen.less" : "amen.all");

    const m = media();
    $("#gallery-grid").innerHTML = m.map((x, i) =>
      `<button class="tile" data-reveal="zoom" style="--d:${(i % 4) * .08}s" data-i="${i}" aria-label="${esc(x.cap)}">
        ${x.src ? `<img class="img" src="${esc(x.thumb)}" alt="" loading="lazy" decoding="async" width="900" height="601">` : phArt(x.ph, x.cap)}
        <span class="zoom"><i data-lucide="maximize-2"></i></span><span class="cap">${esc(x.cap)}</span></button>`).join("");
    const cats = t("cats");
    $("#gal-filter").innerHTML = Object.keys(cats).map(k => { const n = k === "all" ? m.length : m.filter(x => x.cat === k).length;
      return n ? `<button type="button" data-cat="${k}" aria-pressed="${k === galCat}">${esc(cats[k])}<small>${n}</small></button>` : ""; }).join("");
    layoutGallery();
    renderTour();
    $$("[data-photo]").forEach(el => {
      const x = m[+el.dataset.photo] || m[0];
      el.innerHTML = x.src ? "" : phArt(x.ph, x.cap);
      el.style.backgroundImage = x.src ? `url('${x.thumb}')` : "";
    });
    setupHero();
    $("#story-photos").innerHTML = S.storyPhotos.map((p, i) => `<div class="story-photo${i <= storyStep ? " on" : ""}" style="background-image:url('${esc(p)}')"></div>`).join("");
    $("#story-steps").innerHTML = t("story").map(([a, b], i) => `<div class="story-step${i === storyStep ? " on" : ""}"><h3>${esc(a)}</h3><p>${esc(b)}</p></div>`).join("");
    $("#story-bars").innerHTML = S.storyPhotos.map(() => "<span><i></i></span>").join("");
    renderRoute();
    $("#cursor span").textContent = t("gal.view");

    $("#rates-grid").innerHTML = !S.rates.length
      ? `<div class="rate rate-onreq" data-reveal="up"><i data-lucide="calendar-search"></i><div><h3>${esc(t("rates.onreq"))}</h3><p class="muted">${esc(t("rates.onreqText"))}</p></div><a href="#book" class="btn btn-small">${esc(t("rates.ask"))}</a></div>`
      : S.rates.map(r => `<button type="button" class="rate" data-reveal="up" data-from="${r.from}"><h3>${esc(rateSpan(r))}</h3>
        <p class="price">${money(r.price)}<small> ${esc(t("rates.night"))}</small></p><p class="muted small">${esc(t("rates.week"))}: ${money(r.price * 7)}</p>
        <span class="rate-go">${esc(t("rates.pick"))} <i data-lucide="arrow-right"></i></span></button>`).join("");
    $("#rates-note").textContent = S.rates.length ? stayText("rates.min") : "";

    const rl = t("rules");
    $("#rules-grid").innerHTML = S.rules.map(([ic, k], i) => rl[k] ? `<div class="rule" data-reveal="up" style="--d:${(i % 4) * .08}s">
      <span class="ic"><i data-lucide="${ic}"></i></span><div><h3>${esc(rl[k][0])}</h3><p>${esc(rl[k][1])}</p></div></div>` : "").join("");

    const dg = t("distGroups"), pl = t("places");
    $("#distances").innerHTML = S.distanceGroups.map((g, i) => `<div class="dist-group" data-reveal="up" style="--d:${i * .08}s">
      <h3><i data-lucide="${g.icon}"></i>${esc(dg[g.key] || g.key)}</h3>
      <ul>${g.items.map(([n, d]) => `<li><span>${esc(pl[n] || n)}</span><b>${esc(dist(d))}</b></li>`).join("")}</ul></div>`).join("");

    $("#track").innerHTML = S.reviews.map(r =>
      `<div class="review"><div><p>${esc(r.text[lang] || r.text.en)}</p><div class="who"><span class="avatar">${esc(r.name[0])}</span><span><strong>${esc(r.name)}</strong><small>${r.flag || ""} ${esc((r.country && (r.country[lang] || r.country.en)) || "")}</small></span></div></div></div>`).join("");
    $("#score-num").textContent = S.facts.rating.toLocaleString(lang, { minimumFractionDigits: 1 });
    $("#rev-count").textContent = S.facts.reviews;

    const fq = t("faq");
    $("#faq-list").innerHTML = S.faq.map((k, i) => fq[k] ? `<div class="faq-item" data-reveal="up" style="--d:${i * .06}s">
      <button class="faq-q" aria-expanded="false">${esc(fq[k][0])}<span class="pm"><i data-lucide="plus"></i></span></button>
      <div class="faq-a"><div><p>${esc(fq[k][1])}</p></div></div></div>` : "").join("");

    const gs = $("#guests-select"), cur = gs.value;
    gs.innerHTML = Array.from({ length: S.facts.guests }, (_, i) => `<option${i + 1 == (cur || S.facts.guests) ? " selected" : ""}>${i + 1}</option>`).join("");

    $("#booking-link").href = S.bookingUrl;
    $("#maps-link").href = S.mapsUrl;
    $("#footer-address").textContent = S.address;
    const fe = $("#footer-email"); fe.href = "mailto:" + S.contactEmail; $("span", fe).textContent = S.contactEmail;
    const fp = $("#footer-phone"); fp.href = "tel:" + S.phone.replace(/\s/g, ""); $("span", fp).textContent = S.phone;
    $("#send-addr").textContent = S.contactEmail;
    $("#send-phone").textContent = S.phone;
    renderCal();

    icons();
    observeReveals(!firstRender);
    setupCarousel();
    updateEstimate();
    firstRender = false;
  }

  $$(".lang button").forEach(b => b.addEventListener("click", () => { lang = b.dataset.lang; store.set("lang", lang); render(); onScroll();
    const alt = $(`link[rel="alternate"][hreflang="${lang}"]`); // keep the address in step with the language
    if (alt && new URL(alt.href).origin === location.origin) history.replaceState(null, "", new URL(alt.href).pathname + location.hash); }));
  /* Google only hears about a visitor who asks for its map. */
  $("#map-load").addEventListener("click", () => {
    const box = $("#map-card"), f = document.createElement("iframe");
    Object.assign(f, { src: box.dataset.src, title: "Villa Maria Nives – Google Maps", referrerPolicy: "no-referrer-when-downgrade" }); box.replaceWith(f);
  });

  /* ---------------- Intro ---------------- */
  const root = document.documentElement, intro = $("#intro");
  if (root.classList.contains("intro")) {
    const endIntro = () => intro.remove();
    intro.addEventListener("click", endIntro);
    setTimeout(endIntro, 2700);
    setTimeout(() => root.classList.remove("intro"), 5000); // after the delayed headline has finished
  } else intro.remove();

  /* ---------------- Hero: drone video, or slow zooming slideshow ---------------- */
  let heroReady = false, slide = 0, heroTimer, heroPlaying = !reduce;
  function setupHero() {
    const nav = $("#hero-nav"), hp = $("#hero-photo");
    if (!heroReady) {
      heroReady = true; hp.classList.add("on");
      const conn = navigator.connection;
      if (conn && conn.saveData) S.heroVideo = "";
      if (S.heroVideo) {
        hp.innerHTML = `<video muted loop playsinline preload="auto" poster="${esc(S.heroPoster || S.heroSlides[0])}"></video>`;
        const v = $("video", hp); v.muted = true;
        v.addEventListener("error", () => { S.heroVideo = ""; heroReady = false; setupHero(); }, { once: true }); // no video: slideshow instead
        v.src = innerWidth < 760 && S.heroVideoSmall || S.heroVideo;
        new IntersectionObserver(([e]) => { if (!v.isConnected || !heroPlaying) return; e.isIntersecting ? v.play().catch(() => {}) : v.pause(); }).observe(hero);
      } else {
        hp.innerHTML = S.heroSlides.map((p, i) => `<div class="slide${i ? "" : " on"}" data-src="${esc(p)}"${i ? "" : ` style="background-image:url('${esc(p)}')"`}></div>`).join("");
      }
      nav.innerHTML = (S.heroVideo ? "" : S.heroSlides.map(() => "<i></i>").join("")) + `<button type="button"></button>`;
      $("button", nav).addEventListener("click", () => { heroPlaying = !heroPlaying; heroState(); });
    }
    heroState();
  }
  function heroState() {
    const b = $("#hero-nav button"); if (!b) return;
    b.innerHTML = `<i data-lucide="${heroPlaying ? "pause" : "play"}"></i>`; icons();
    b.setAttribute("aria-label", t(heroPlaying ? "hero.pause" : "hero.play"));
    $("#hero").classList.toggle("paused", !heroPlaying);
    const v = $("#hero-photo video");
    if (v) { if (heroPlaying) v.play().catch(e => { if (e.name === "NotAllowedError") { heroPlaying = false; heroState(); } }); else v.pause(); return; }
    markSlide(); clearInterval(heroTimer);
    if (heroPlaying) heroTimer = setInterval(nextSlide, 6500);
  }
  const markSlide = () => $$("#hero-nav > i").forEach((d, i) => d.classList.toggle("on", i === slide));
  function nextSlide() {
    if (document.hidden || scrollY > innerHeight) return;
    const all = $$("#hero-photo .slide"), n = (slide + 1) % all.length, el = all[n];
    const swap = () => { if (!heroPlaying) return; all.forEach((x, i) => { x.classList.toggle("was", i === slide); x.classList.toggle("on", i === n); }); slide = n; markSlide(); };
    if (el.style.backgroundImage) return swap();
    const im = new Image(); // decode before showing, so a slide never fades in half-loaded
    im.onload = () => { el.style.backgroundImage = `url('${el.dataset.src}')`; swap(); };
    im.src = el.dataset.src;
  }

  /* ---------------- Story + route: driven by scroll position ---------------- */
  let storyStep = 0;
  const story = $("#story"), route = $("#route"), stage = $(".route-stage", route);
  /* Three ways out of the villa. Scrolling draws them all; a button below the map shows one, and the walk zooms in. */
  const WAYS = Object.fromEntries([["bike", "#route-road", 5200], ["car", "#route-by-car", 3600], ["walk", "#route-by-foot", 4200]].map(([k, sel, ms]) => {
    const path = $(sel), len = path.getTotalLength(); path.style.strokeDasharray = len; return [k, { path, len, ms, mark: $("#mk-" + k) }]; }));
  const wayAt = (k, p) => { const q = WAYS[k].path.getPointAtLength(WAYS[k].len * p); return [q.x / 21, q.y / 13.97]; }; // % of the map box
  let way = "", wayAnim = 0;
  function drawWay(k, p) {
    const w = WAYS[k], [x, y] = wayAt(k, p);
    w.path.style.strokeDashoffset = w.len * (1 - p);
    w.mark.style.left = x + "%"; w.mark.style.top = y + "%";
    if (k === "car") w.mark.style.setProperty("--lift", way ? 0 : Math.max(0, (p - .85) / .15)); // phones: both end in town, so park below the bike
    $$(`#route-stops li[data-way="${k}"]`).forEach(li => li.classList.toggle("on", p >= +li.dataset.p - .01));
  }
  function showWay(k) {
    way = k; cancelAnimationFrame(wayAnim); route.dataset.way = k;
    $$(".route-modes button", route).forEach(b => b.setAttribute("aria-pressed", b.dataset.mode === k));
    $("#route-hint").textContent = t(k === "walk" ? "route.walkHint" : k ? "route.km" : "route.tap");
    if (k === "walk") { const d = $("#route-detail"); if (!d.src) d.src = d.dataset.src; }
    Object.keys(WAYS).forEach(x => drawWay(x, x === k && !reduce ? 0 : 1));
    if (!k || reduce) return;
    const t0 = performance.now() + (k === "walk" ? 700 : 150);
    const step = now => { const p = Math.min(1, Math.max(0, (now - t0) / WAYS[k].ms)); drawWay(k, p < .5 ? 2 * p * p : 1 - 2 * (1 - p) ** 2); if (p < 1) wayAnim = requestAnimationFrame(step); };
    wayAnim = requestAnimationFrame(step);
  }
  $(".route-modes", route).addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return;
    showWay(way === b.dataset.mode ? "" : b.dataset.mode);
    const m = $(".route-map", route).getBoundingClientRect(); // phones: bring the map back into view
    if (way && (m.top < 60 || m.top > innerHeight * .5)) { if (lenis) lenis.scrollTo(route, { offset: -90 }); else scrollBy({ top: m.top - 90, behavior: reduce ? "auto" : "smooth" }); } });
  function renderRoute() {
    const pl = t("places"), camp = $(".to-camp", route), end = camp.getPointAtLength(camp.getTotalLength());
    const label = n => esc(n.startsWith("route.") ? t(n) : pl[n] || n);
    const li = (k, cls, [x, y], n, d, p) => `<li class="${cls}" data-way="${k}" data-p="${p}" style="left:${x}%;top:${y}%"><b></b><span><strong>${label(n)}</strong>${d ? `<small>${esc(dist(d))}</small>` : ""}</span></li>`;
    $("#route-stops").innerHTML = S.route.map(([n, d, p], i) => li("bike", (i % 2 ? "up" : "down") + (p === 1 ? " town" : ""), wayAt("bike", p), n, d, p)).join("")
      + li("walk", "left", wayAt("walk", 1), ...S.walk.beach, 1) + li("walk", "left camp", [end.x / 21, end.y / 13.97], S.walk.camp, "", .5)
      + li("home", "up home on", wayAt("bike", 0), "route.villa", "", 0);
    $(".route-modes", route).setAttribute("aria-label", t("route.modes"));
    $("#route-hint").textContent = t(way === "walk" ? "route.walkHint" : way ? "route.km" : "route.tap");
    Object.keys(WAYS).forEach(k => { if (way) drawWay(k, 1); });
  }
  /* ---------------- Film: loads only when asked for ---------------- */
  $("#film-play").addEventListener("click", () => {
    const box = $("#film-frame"), v = document.createElement("video");
    Object.assign(v, { controls: true, playsInline: true, poster: "images/film-poster.webp", src: S.film }); v.setAttribute("aria-label", t("film.title"));
    box.replaceChildren(v); box.classList.add("playing"); v.focus({ preventScroll: true });
    v.play().catch(() => {});
    new IntersectionObserver(([e]) => { if (!e.isIntersecting) v.pause(); }).observe(v); // no music from off-screen
  });
  /* ---------------- House tour: sideways strip ---------------- */
  const tour = $("#tour"), tourView = $("#tour-view"), tourTrack = $("#tour-track");
  const TOUR_PACE = .65; // page scroll per pixel of sideways travel
  let tourMax = 0, tourPinned = false;
  function renderTour() {
    const m = media();
    tourTrack.innerHTML = S.tour.map(k => { const i = m.findIndex(x => x.src.includes(k)); if (i < 0) return ""; const x = m[i];
      return `<button type="button" class="room" data-i="${i}"><span class="room-img"><img src="${esc(x.thumb)}" srcset="${esc(x.thumb)} 900w, ${esc(x.src)} 1600w" sizes="(max-width: 980px) 82vw, 60vw" alt="" loading="lazy" decoding="async"></span><span class="room-cap">${esc(x.cap)}</span></button>`; }).join("");
    sizeTour();
  }
  function sizeTour() {
    tourPinned = !reduce && innerWidth > 980 && innerHeight > 520;
    tour.classList.toggle("pinned", tourPinned);
    tourTrack.style.transform = "";
    tourMax = Math.max(0, tourTrack.scrollWidth - tourView.clientWidth);
    tour.style.height = tourPinned ? `${innerHeight + tourMax * TOUR_PACE}px` : "";
    moveTour();
  }
  function moveTour() {
    let p;
    if (tourPinned) {
      p = Math.min(1, Math.max(0, -tour.getBoundingClientRect().top / (tourMax * TOUR_PACE || 1)));
      tourTrack.style.transform = `translate3d(${-p * tourMax}px,0,0)`;
    } else p = tourView.scrollLeft / (tourView.scrollWidth - tourView.clientWidth || 1);
    $("#tour-bar").style.transform = `scaleX(${p})`;
    const n = tourTrack.children.length;
    $("#tour-count").textContent = `${Math.min(n, Math.round(p * (n - 1)) + 1)} / ${n}`;
    if (!reduce) $$(".room", tourTrack).forEach(r => { const b = r.getBoundingClientRect(); // photo drifts inside its frame
      if (b.right > -200 && b.left < innerWidth + 200) r.firstElementChild.firstElementChild.style.translate = `${((b.left + b.width / 2) / innerWidth - .5) * -9}% 0`; });
  }
  tourView.addEventListener("scroll", () => { if (!tourPinned) moveTour(); }, { passive: true });
  addEventListener("resize", sizeTour);
  tourTrack.addEventListener("click", e => { const r = e.target.closest(".room"); if (r) { lbSet = [...tourTrack.children].map(x => +x.dataset.i); openLb(+r.dataset.i, $("img", r)); } });
  tourTrack.addEventListener("focusin", e => { const r = e.target.closest(".room"); // keyboard: bring the focused room into view
    if (!r || !tourPinned || !r.matches(":focus-visible")) return;
    const b = r.getBoundingClientRect(); if (b.left >= 0 && b.right <= innerWidth) return;
    const x = Math.min(tourMax, Math.max(0, r.offsetLeft - 80)), y = tour.getBoundingClientRect().top + scrollY + x * TOUR_PACE;
    if (lenis) lenis.scrollTo(y, { immediate: true }); else scrollTo(0, y); });

  function scrollScenes() {
    if (tourPinned) moveTour();
    const n = S.storyPhotos.length, r = story.getBoundingClientRect(), span = r.height - innerHeight;
    if (r.top < innerHeight && r.bottom > 0) {
      const p = Math.min(.9999, Math.max(0, -r.top / span)) * n, step = Math.floor(p);
      $$("#story-bars i").forEach((b, i) => { b.style.transform = `scaleY(${Math.min(1, Math.max(0, p - i))})`; });
      if (step !== storyStep) {
        storyStep = step;
        $$(".story-photo").forEach((x, i) => x.classList.toggle("on", i <= step));
        $$(".story-step").forEach((x, i) => { x.classList.toggle("on", i === step); x.classList.toggle("past", i < step); });
      }
    }
    if (way) return; // a chosen route plays by itself
    const m = route.getBoundingClientRect();
    const q = reduce ? 1 : Math.min(1, Math.max(0, (innerHeight * .82 - m.top) / (innerHeight * .55)));
    drawWay("bike", q); drawWay("car", Math.min(1, q * 1.25)); drawWay("walk", Math.min(1, q * 1.5));
  }

  /* ---------------- Scroll reveal (GSAP ScrollTrigger.batch) ---------------- */
  const FROM = { up: { y: 50 }, left: { x: -60 }, right: { x: 60 }, zoom: { scale: .9 },
    wipe: { clipPath: "inset(0% 100% 0% 0% round 22px)" }, circle: { clipPath: "circle(0% at 50% 50%)" } };
  const OPEN = { wipe: "inset(0% 0% 0% 0% round 22px)", circle: "circle(75% at 50% 50%)" };
  const CLIP_OPEN = "inset(0% 0% 0% 0% round 18px)";
  let revealST = [];
  function observeReveals() {
    const els = $$("[data-reveal]:not(.in)");
    els.forEach(el => el.classList.add("in"));
    if (!G || reduce) return;
    revealST.forEach(s => s.kill()); revealST = [];
    // Only hide what is still below the fold, so the first frame is always complete.
    const pending = els.filter(el => el.offsetParent !== null && el.getBoundingClientRect().top > innerHeight * .92);
    if (!pending.length) return;
    pending.forEach(el => {
      if (el.matches("h2")) { splitHeading(el); return; }
      el.classList.add("is-revealing");
      const isTile = el.classList.contains("tile");
      G.set(el, { opacity: 0, ...(isTile ? { y: 40, clipPath: "inset(28% 0% 0% 0% round 18px)" } : FROM[el.dataset.reveal] || FROM.up) });
    });
    revealST.push(...ScrollTrigger.batch(pending.filter(el => !el.matches("h2")), {
      start: "top 90%", once: true,
      onEnter: all => {
        // After a jump (menu, reload), what was skipped appears at once so the visible part does not wait in line.
        const past = all.filter(el => el.getBoundingClientRect().bottom < 0), batch = all.filter(el => !past.includes(el));
        past.forEach(el => { el.classList.remove("is-revealing"); G.set(el, { clearProps: "opacity,transform,clipPath" }); });
        if (batch.length) G.to(batch, {
        opacity: 1, x: 0, y: 0, scale: 1,
        clipPath: (i, el) => el.classList.contains("tile") ? CLIP_OPEN : OPEN[el.dataset.reveal] || "none",
        duration: .9, ease: "power3.out", stagger: .09, overwrite: true,
        onComplete: () => batch.forEach(el => { el.classList.remove("is-revealing"); G.set(el, { clearProps: "opacity,transform,clipPath" }); }),
        });
      },
    }));
  }

  // Section headings: letters rise out of a mask one after another, then the plain text is put back.
  function splitHeading(h) {
    const text = h.textContent; let n = 0;
    h.setAttribute("aria-label", text);
    h.innerHTML = text.split(" ").map(w => `<span class="lw" aria-hidden="true">${[...w].map(c => `<span style="--n:${n++}">${esc(c)}</span>`).join("")}</span>`).join(" ");
    h.classList.add("letters");
    revealST.push(ScrollTrigger.create({ trigger: h, start: "top 88%", once: true, onEnter: () => {
      h.classList.add("go");
      setTimeout(() => { if (h.classList.contains("letters")) { h.textContent = text; h.classList.remove("letters", "go"); h.removeAttribute("aria-label"); } }, 900 + n * 25);
    } }));
  }

  /* ---------------- Counters ---------------- */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, end = S.facts[el.dataset.count], dec = +el.dataset.decimals || 0, t0 = performance.now(), dur = reduce ? 0 : 1600;
    const step = now => { const p = dur ? Math.min(1, (now - t0) / dur) : 1, v = end * (1 - Math.pow(1 - p, 3));
      el.textContent = v.toLocaleString(lang, { minimumFractionDigits: dec, maximumFractionDigits: dec }); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: .5 });
  $$("[data-count]").forEach(el => cio.observe(el));

  /* ---------------- Header, progress, parallax, active nav, FAB ---------------- */
  const header = $(".site-header"), bar = $(".progress"), fab = $(".fab"), layers = $$(".hero-art .layer"), hero = $("#hero");
  const sections = $$("main section[id]"), links = $$("#nav a");
  let ticking = false;
  function onScroll() {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    header.classList.toggle("scrolled", y > 40);
    if (!G) bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    fab.classList.toggle("show", y > innerHeight * .8 && $("#book").getBoundingClientRect().top > innerHeight);
    if (!G && !reduce && y < hero.offsetHeight) layers.forEach(l => l.style.transform = `translateY(${y * l.dataset.depth}px)`);
    let cur = ""; sections.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .4) cur = s.id; });
    links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + cur));
    scrollScenes();
    ticking = false;
  }
  addEventListener("resize", () => onScroll());
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  /* ---------------- Mobile nav ---------------- */
  const nav = $("#nav"), toggle = $(".nav-toggle");
  toggle.addEventListener("click", () => { const o = nav.classList.toggle("open"); toggle.setAttribute("aria-expanded", o); });
  nav.addEventListener("click", e => { if (e.target.tagName === "A") { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", false); } });

  /* ---------------- Tilt on hover ---------------- */
  if (!reduce && matchMedia("(hover: hover)").matches) {
    $$(".tilt").forEach(el => {
      el.addEventListener("mousemove", e => { const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) scale(1.02)`; });
      el.addEventListener("mouseleave", () => el.style.transform = "");
      el.style.transition = "transform .5s cubic-bezier(.22,1,.36,1)";
    });
  }

  /* ---------------- Smooth scrolling (mouse wheel; touch keeps its native feel) ---------------- */
  let lenis = null;
  if (window.Lenis && G && !reduce) {
    lenis = new Lenis({ lerp: .11, anchors: { offset: -80 } });
    lenis.on("scroll", ScrollTrigger.update);
    G.ticker.add(time => lenis.raf(time * 1000));
    G.ticker.lagSmoothing(0);
  }

  /* ---------------- Magnetic buttons + cursor ring (mouse only) ---------------- */
  if (!reduce && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let mag = null;
    addEventListener("pointermove", e => {
      const b = e.target.closest && e.target.closest(".btn, .fab, .cal-btn");
      if (mag && mag !== b) mag.style.translate = "";
      mag = b;
      if (b) { const r = b.getBoundingClientRect(); b.style.translate = `${(e.clientX - r.left - r.width / 2) * .18}px ${(e.clientY - r.top - r.height / 2) * .28}px`; }
    }, { passive: true });

    const cur = $("#cursor"); let mx = 0, my = 0, px = 0, py = 0, live = false;
    addEventListener("pointermove", e => {
      mx = e.clientX; my = e.clientY;
      if (!live) { live = true; px = mx; py = my; cur.classList.add("on"); requestAnimationFrame(follow); }
      cur.classList.toggle("view", !!e.target.closest(".tile, .room"));
      cur.classList.toggle("link", !!e.target.closest("a, button, input, select, textarea, iframe"));
    }, { passive: true });
    document.addEventListener("mouseleave", () => { live = false; cur.classList.remove("on"); });
    const follow = () => { px += (mx - px) * .2; py += (my - py) * .2; cur.style.transform = `translate(${px}px, ${py}px)`;
      if (live) requestAnimationFrame(follow); };
  }

  /* ---------------- Gallery lightbox ---------------- */
  const lb = $("#lightbox"), lbImg = $("#lb-img"), lbCap = $("#lb-cap");
  let idx = 0, lbSet = [], lbFrom = null;
  const step = d => { const k = lbSet.indexOf(idx); show(lbSet[(k + d + lbSet.length) % lbSet.length]); };
  function show(i) {
    const m = media(); idx = i; const x = m[idx];
    lbImg.className = "lb-img" + (x.src ? "" : " is-ph");
    lbImg.style.backgroundImage = x.src ? `url('${x.src}'), url('${x.thumb}')` : ""; // thumbnail shows until the full photo is in
    lbImg.innerHTML = x.src ? "" : phArt(x.ph, x.cap);
    lbCap.textContent = `${x.cap} · ${lbSet.indexOf(idx) + 1}/${lbSet.length}`;
    lbImg.style.animation = "none"; lbImg.offsetHeight; lbImg.style.animation = "";
    icons();
  }
  // The clicked photo itself grows into the lightbox and shrinks back (View Transitions API; plain fade elsewhere).
  const onScreen = el => { if (!el) return null; const r = el.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth ? el : null; };
  const homeOf = i => $(`#${lbFrom} [data-i="${i}"]`);
  const imgOf = i => { const h = homeOf(i); return onScreen(h && $("img", h)); };
  function morph(from, change, to) {
    if (!document.startViewTransition || reduce || !from) return change();
    root.classList.add("morphing"); from.style.viewTransitionName = "photo";
    const vt = document.startViewTransition(() => { from.style.viewTransitionName = ""; change(); const el = to(); if (el) el.style.viewTransitionName = "photo"; });
    vt.finished.finally(() => { root.classList.remove("morphing"); [lbImg, ...$$(".tile .img, .room img")].forEach(el => { el.style.viewTransitionName = ""; }); });
  }
  const openLb = (i, img) => { lbFrom = img && img.closest("#tour-track") ? "tour-track" : "gallery-grid";
    morph(onScreen(img), () => { show(i); lb.hidden = false; document.body.style.overflow = "hidden"; if (lenis) lenis.stop(); $(".lb-close").focus({ preventScroll: true }); }, () => lbImg); };
  const closeLb = () => { if (lb.hidden) return; morph(imgOf(idx) && lbImg, () => { lb.hidden = true; document.body.style.overflow = ""; if (lenis) lenis.start();
    const h = homeOf(idx); if (h) h.focus({ preventScroll: true }); }, () => imgOf(idx)); };
  $("#gallery-grid").addEventListener("click", e => { const tl = e.target.closest(".tile"); if (tl) { lbSet = galTiles().map(x => +x.dataset.i); openLb(+tl.dataset.i, $(".img", tl)); } });
  $(".lb-close").addEventListener("click", closeLb);
  $(".lb-prev").addEventListener("click", () => step(-1));
  $(".lb-next").addEventListener("click", () => step(1));
  lb.addEventListener("click", e => { if (e.target === lb) closeLb(); });
  addEventListener("keydown", e => { if (lb.hidden) return;
    if (e.key === "Escape") closeLb(); if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1);
    if (e.key === "Tab") { const f = $$("button", lb), i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); } });
  let sx = 0; lb.addEventListener("touchstart", e => sx = e.touches[0].clientX, { passive: true });
  lb.addEventListener("touchend", e => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); });

  /* ---------------- Reviews carousel ---------------- */
  let page = 0, timer;
  function perView() { return innerWidth <= 640 ? 1 : innerWidth <= 980 ? 2 : 3; }
  function pages() { return Math.max(1, S.reviews.length - perView() + 1); }
  function go(p) { page = (p + pages()) % pages(); $("#track").style.transform = `translateX(${-page * 100 / perView()}%)`;
    $$("#dots button").forEach((d, i) => d.classList.toggle("on", i === page)); }
  function setupCarousel() {
    $("#dots").innerHTML = Array.from({ length: pages() }, (_, i) => `<button aria-label="${i + 1}"></button>`).join("");
    $$("#dots button").forEach((d, i) => d.addEventListener("click", () => { go(i); restart(); }));
    go(Math.min(page, pages() - 1)); restart();
  }
  function restart() { clearInterval(timer); if (!reduce) timer = setInterval(() => go(page + 1), 5500); }
  const car = $("#carousel");
  car.addEventListener("mouseenter", () => clearInterval(timer)); car.addEventListener("mouseleave", restart);
  let cx = 0; car.addEventListener("touchstart", e => cx = e.touches[0].clientX, { passive: true });
  car.addEventListener("touchend", e => { const dx = e.changedTouches[0].clientX - cx; if (Math.abs(dx) > 50) { go(page + (dx < 0 ? 1 : -1)); restart(); } });
  addEventListener("resize", () => setupCarousel());

  /* ---------------- Gallery layout: fill last row, "show all" ---------------- */
  const GAL_LIMIT = 12;
  const galTiles = () => $$("#gallery-grid .tile").filter(tl => galCat === "all" || media()[+tl.dataset.i].cat === galCat);
  function layoutGallery() {
    const tiles = galTiles(), n = tiles.length, cols = innerWidth <= 980 ? 2 : 4;
    const visible = galAll || n <= GAL_LIMIT + 2 ? n : GAL_LIMIT;
    $$("#gallery-grid .tile").forEach(tl => { tl.classList.add("extra"); tl.classList.remove("big"); tl.style.setProperty("--span", "1"); });
    tiles.slice(0, visible).forEach(tl => tl.classList.remove("extra"));
    if (n) tiles[0].classList.add("big");
    const r = (visible + 3) % cols;
    if (r && visible > 1) tiles[visible - 1].style.setProperty("--span", String(cols - r + 1));
    $("#gal-more-wrap").hidden = visible === n;
    $("#gal-more span").textContent = `${t("gal.more")} (${n})`;
  }
  const popTiles = els => { if (G && !reduce) G.fromTo(els, { opacity: 0, scale: .92 }, { opacity: 1, scale: 1, duration: .6, ease: "power3.out", stagger: { amount: .35 }, overwrite: true, clearProps: "opacity,transform,clipPath" }); };
  const shown = () => $$("#gallery-grid .tile:not(.extra)");
  $("#gal-more").addEventListener("click", () => { const before = new Set(shown()); galAll = true; layoutGallery(); popTiles(shown().filter(x => !before.has(x))); });
  $("#gal-filter").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return;
    galCat = b.dataset.cat; galAll = false;
    $$("#gal-filter button").forEach(x => x.setAttribute("aria-pressed", x === b));
    layoutGallery(); popTiles(shown()); });
  addEventListener("resize", layoutGallery);

  /* ---------------- All amenities toggle ---------------- */
  $("#amen-toggle").addEventListener("click", () => {
    const all = $("#amen-all"), open = all.classList.toggle("open");
    $("#amen-toggle").setAttribute("aria-expanded", open);
    $("#amen-toggle span").textContent = t(open ? "amen.less" : "amen.all");
  });

  /* ---------------- FAQ accordion ---------------- */
  $("#faq-list").addEventListener("click", e => {
    const q = e.target.closest(".faq-q"); if (!q) return;
    const item = q.parentElement, open = !item.classList.contains("open");
    $$(".faq-item.open").forEach(i => { i.classList.remove("open"); $(".faq-q", i).setAttribute("aria-expanded", false); });
    item.classList.toggle("open", open); q.setAttribute("aria-expanded", open);
  });

  /* ---------------- Enquiry form + price estimate ---------------- */
  const form = $("#enquiry"), note = $("#form-note"), est = $("#estimate");
  const today = new Date().toISOString().split("T")[0];
  form.arrival.min = today; form.departure.min = today;
  /* Seasonal prices: a night outside every season is closed. */
  function rateFor(d) { return S.rates.find(r => d >= r.from && d < r.to); }
  function money(n) { return new Intl.NumberFormat(lang, { style: "currency", currency: "EUR", maximumFractionDigits: 0, useGrouping: "always" }).format(n); }
  function stayText(key) { return t(key).replace("{n}", S.minNights).replace("{s}", S.shortNights); }
  function rateSpan(r) {
    const end = new Date(r.to + "T12:00"); end.setDate(end.getDate() - 1);
    return new Intl.DateTimeFormat(lang, { day: "numeric", month: "short" }).formatRange(new Date(r.from + "T12:00"), end);
  }
  function nightsBetween(a, d) { return Math.round((new Date(d + "T12:00") - new Date(a + "T12:00")) / 864e5); }
  function updateEstimate() {
    const a = form.arrival.value, d = form.departure.value;
    if (!S.rates.length || !a || !d || d <= a || !isFreeStay(a, d) || nightsBetween(a, d) < S.shortNights) { est.textContent = ""; return; }
    let total = 0; const n = nightsBetween(a, d);
    for (let x = a; x < d; x = addDays(x, 1)) total += rateFor(x).price;
    est.textContent = `${n} ${t("form.nights")} · ${t("form.est")}: ${money(total)}`;
    est.classList.remove("pop"); est.offsetWidth; est.classList.add("pop");
  }
  /* Says what is wrong (or worth knowing) about a chosen stay. */
  function stayHint() {
    if (!selA || !selD) return calHint();
    if (!isFreeStay(selA, selD)) return calHint(t("cal.taken"), true);
    if (nightsBetween(selA, selD) < S.shortNights) return calHint(stayText("cal.short"), true);
    calHint();
  }
  const syncFromInputs = () => {
    selA = form.arrival.value; selD = form.departure.value > selA ? form.departure.value : "";
    stayHint();
    renderCal();
  };
  form.arrival.addEventListener("change", () => { form.departure.min = form.arrival.value || today; updateEstimate(); syncFromInputs(); });
  form.departure.addEventListener("change", () => { updateEstimate(); syncFromInputs(); });

  /* Sending: mailto: links are unreliable inside an artifact, so the enquiry is handed to the
     guest ready to send by WhatsApp (an https link that always opens), e-mail, or copy-paste. */
  const fmtDate = s => new Date(s + "T12:00").toLocaleDateString(lang, { day: "numeric", month: "long", year: "numeric" });
  form.addEventListener("submit", e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    const fail = msg => { note.textContent = msg; note.className = "form-note full"; note.offsetWidth; note.classList.add("error"); $("#send").hidden = true; };
    if (!d.name || !/^\S+@\S+\.\S+$/.test(d.email || "") || !d.arrival || !d.departure) return fail(t("form.err"));
    if (d.departure <= d.arrival) return fail(t("form.err2"));
    if (!isFreeStay(d.arrival, d.departure)) return fail(t("cal.taken"));
    if (nightsBetween(d.arrival, d.departure) < S.shortNights) return fail(stayText("cal.short"));
    note.className = "form-note full"; note.textContent = "";
    const lines = [
      `Villa Maria Nives – ${t("send.subject")}`,
      `${t("form.name")}: ${d.name}`, `${t("form.email")}: ${d.email}`,
      `${t("form.arrival")}: ${fmtDate(d.arrival)}`, `${t("form.departure")}: ${fmtDate(d.departure)}`,
      `${t("form.guests")}: ${d.guests}`,
    ];
    if (est.textContent) lines.push(est.textContent);
    if (d.message) lines.push("", d.message);
    const msg = lines.join("\n");
    $("#send-text").value = msg;
    $("#send-wa").href = `https://wa.me/${S.phone.replace(/\D/g, "")}?text=${encodeURIComponent(msg)}`;
    $("#send-mail").href = `mailto:${S.contactEmail}?subject=${encodeURIComponent("Villa Maria Nives – " + d.arrival + " → " + d.departure)}&body=${encodeURIComponent(msg)}`;
    const box = $("#send"); box.hidden = false;
    if (lenis) lenis.scrollTo(box, { offset: -120 }); else box.scrollIntoView({ block: "nearest" });
  });
  $("#send-copy").addEventListener("click", async () => {
    const ta = $("#send-text"), label = $("#send-copy span");
    try { await navigator.clipboard.writeText(ta.value); label.textContent = t("send.copied"); setTimeout(() => { label.textContent = t("send.copy"); }, 2000); }
    catch { ta.focus(); ta.select(); }
  });

  /* ---------------- Availability calendar ----------------
     availability.json holds booked stays as [arrival, departure) ranges; a "night" is the
     date of the evening, so a departure day stays free for the next arrival. */
  const iso = dt => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
  const addDays = (s, n) => { const dt = new Date(s + "T12:00"); dt.setDate(dt.getDate() + n); return iso(dt); };
  const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
  const todayIso = iso(new Date());
  let booked = new Set(), avail = null, selA = "", selD = "", editing = false, draft = null;
  const monthStart = dt => new Date(dt.getFullYear(), dt.getMonth(), 1);
  const firstMonth = monthStart(new Date());
  const firstOpen = S.rates.find(r => r.to > todayIso);
  let calStart = firstOpen && firstOpen.from > todayIso ? monthStart(new Date(firstOpen.from + "T12:00")) : firstMonth;
  function nightsFrom(ranges) {
    const s = new Set();
    (Array.isArray(ranges) ? ranges : []).forEach(r => {
      if (!Array.isArray(r) || !DAY_RE.test(r[0]) || !DAY_RE.test(r[1])) return;
      for (let d = r[0], i = 0; d < r[1] && i < 400; d = addDays(d, 1), i++) s.add(d);
    });
    return s;
  }
  function rangesFrom(set) {
    const out = [];
    [...set].sort().forEach(d => { const last = out[out.length - 1]; if (last && last[1] === d) last[1] = addDays(d, 1); else out.push([d, addDays(d, 1)]); });
    return out;
  }
  function isFreeStay(a, b) { for (let d = a, i = 0; d < b && i < 400; d = addDays(d, 1), i++) if (isTaken(d)) return false; return true; }
  function isClosed(d) { return S.rates.length > 0 && !rateFor(d); }
  function isTaken(d) { return booked.has(d) || isClosed(d); }
  function defaultHint() {
    if (editing) return t("own.hint");
    if (selA && !selD) return t("cal.pickDep");
    return selA && nightsBetween(selA, selD) < S.minNights ? stayText("cal.ask") : t("cal.hint");
  }
  function calHint(msg, warn) { const h = $("#cal-hint"); h.textContent = msg || defaultHint(); h.classList.toggle("warn", !!warn); }

  function renderCal() {
    const nights = editing ? draft : booked, count = innerWidth <= 640 ? 1 : 2;
    const wd = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 1 + i).toLocaleDateString(lang, { weekday: "short" })); // 1 Jan 2024 = Monday
    let html = "";
    for (let k = 0; k < count; k++) {
      const m = new Date(calStart.getFullYear(), calStart.getMonth() + k, 1);
      const days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
      html += `<div class="cal-month"><h4>${esc(m.toLocaleDateString(lang, { month: "long", year: "numeric" }))}</h4><div class="cal-grid">`
        + wd.map(w => `<span class="cal-wd" aria-hidden="true">${esc(w)}</span>`).join("")
        + "<span></span>".repeat((m.getDay() + 6) % 7);
      for (let n = 1; n <= days; n++) {
        const d = iso(new Date(m.getFullYear(), m.getMonth(), n)), past = d < todayIso, taken = nights.has(d), closed = !editing && !taken && isClosed(d), rate = !editing && !past && !taken && rateFor(d);
        const inSel = !editing && selA && (selD ? d >= selA && d <= selD : d === selA);
        const edge = !editing && (d === selA || d === selD);
        const cls = ["cal-day", taken && "taken", closed && "closed", inSel && "sel", edge && "edge"].filter(Boolean).join(" ");
        const label = `${fmtDate(d)} · ${t(taken ? "cal.booked" : closed ? "cal.closed" : "cal.free")}${rate ? ` · ${money(rate.price)}` : ""}`;
        html += `<button type="button" class="${cls}" data-d="${d}"${past ? " disabled" : ""} aria-label="${esc(label)}" aria-pressed="${editing ? taken : !!inSel}">${n}${rate ? `<small>${money(rate.price)}</small>` : ""}</button>`;
      }
      html += "</div></div>";
    }
    $("#cal-months").innerHTML = html;
    $("#cal").classList.toggle("editing", editing);
    $("#cal-prev").disabled = calStart <= firstMonth;
    $("#cal-next").disabled = calStart >= new Date(firstMonth.getFullYear(), firstMonth.getMonth() + 18, 1);
    $("#cal-prev").setAttribute("aria-label", t("cal.prev"));
    $("#cal-next").setAttribute("aria-label", t("cal.next"));
    $("#cal-updated").textContent = avail && DAY_RE.test(avail.updated || "") ? `${t("cal.updated")}: ${fmtDate(avail.updated)}` : "";
    if (!$("#cal-hint").classList.contains("warn")) calHint();
  }
  $("#cal-prev").addEventListener("click", () => { calStart = new Date(calStart.getFullYear(), calStart.getMonth() - 1, 1); renderCal(); });
  $("#cal-next").addEventListener("click", () => { calStart = new Date(calStart.getFullYear(), calStart.getMonth() + 1, 1); renderCal(); });
  addEventListener("resize", () => renderCal());
  $("#cal-months").addEventListener("click", e => {
    const b = e.target.closest(".cal-day"); if (!b || b.disabled) return;
    const d = b.dataset.d;
    if (editing) { draft.has(d) ? draft.delete(d) : draft.add(d); renderCal(); return; }
    if (!selA || selD || d <= selA) {
      if (isTaken(d)) { selA = selD = ""; calHint(t(isClosed(d) ? "cal.isClosed" : "cal.noArrival"), true); }
      else { selA = d; selD = ""; calHint(); }
    } else if (!isFreeStay(selA, d)) {
      selA = isTaken(d) ? "" : d; selD = ""; calHint(t("cal.taken"), true);
    } else if (nightsBetween(selA, d) < S.shortNights) { calHint(stayText("cal.short"), true); }
    else { selD = d; stayHint(); }
    form.arrival.value = selA; form.departure.value = selD; form.departure.min = selA || today;
    updateEstimate(); renderCal();
  });
  $("#rates-grid").addEventListener("click", e => {
    const b = e.target.closest("[data-from]"); if (!b) return;
    const m = monthStart(new Date(b.dataset.from + "T12:00")); calStart = m < firstMonth ? firstMonth : m; renderCal();
    if (lenis) lenis.scrollTo("#cal", { offset: -110 }); else $("#cal").scrollIntoView();
  });
  fetch("availability.json", { cache: "no-store" })
    .then(r => r.ok ? r.json() : null)
    .then(j => { if (j && Array.isArray(j.booked)) { avail = j; booked = nightsFrom(j.booked); renderCal(); } })
    .catch(() => {});

  /* Owner tools: only someone who can edit this artifact sees them. Saving publishes a new
     availability.json next to the page; every visitor then sees the updated calendar. */
  (async () => {
    try {
      const user = window.claude && window.claude.use ? await window.claude.use("user") : null;
      if (!user || !(await user.canEdit())) return;
      const art = await window.claude.use("artifact"); if (!art) return;
      const ownEdit = $("#own-edit"), ownSave = $("#own-save"), ownCancel = $("#own-cancel"), ownMsg = $("#own-msg");
      const setMode = on => { editing = on; ownEdit.hidden = on; ownSave.hidden = ownCancel.hidden = !on; renderCal(); };
      $("#cal-owner").hidden = false;
      ownEdit.addEventListener("click", () => { draft = new Set(booked); selA = selD = ""; ownMsg.textContent = ""; setMode(true); });
      ownCancel.addEventListener("click", () => { draft = null; ownMsg.textContent = ""; setMode(false); });
      ownSave.addEventListener("click", async () => {
        ownSave.disabled = true;
        const data = { updated: todayIso, booked: rangesFrom(draft) };
        try {
          await art.publish({ "availability.json": { content: JSON.stringify(data, null, 1), contentType: "application/json" } });
          avail = data; booked = draft; draft = null; ownMsg.textContent = t("own.saved"); setMode(false);
        } catch (err) {
          const code = err && err.code;
          if (code === "conflict") ownMsg.textContent = t("own.conflict");
          else if (code === "rate_limited" || code === "upstream_error") ownMsg.textContent = t("own.err");
          else { ownMsg.textContent = t("own.na"); draft = null; setMode(false); ownEdit.hidden = true; }
        } finally { ownSave.disabled = false; }
      });
    } catch { /* not in a viewer that offers these capabilities: no owner tools */ }
  })();

  $("#year").textContent = new Date().getFullYear();
  render();
  onScroll();

  /* ---------------- GSAP: hero scroll scene + progress bar ---------------- */
  if (G) {
    // Recalculate trigger positions when content changes height (gallery "show all", FAQ, amenities, language).
    let rt; const refresh = () => { clearTimeout(rt); rt = setTimeout(() => ScrollTrigger.refresh(), 150); };
    new ResizeObserver(refresh).observe($("main"));
    if (document.fonts) document.fonts.ready.then(refresh);
  }
  if (G && !reduce) {
    const hp = $("#hero-photo");
    G.fromTo(hp, { scale: 1.12 }, { scale: 1, duration: 2.6, ease: "power2.out" });
    // As the hero scrolls away: photo sinks slower than the page, the headline lifts and fades.
    G.fromTo("#film-frame", { scale: .84, borderRadius: 60 }, { scale: 1, borderRadius: 24, ease: "none", scrollTrigger: { trigger: "#film-frame", start: "top 95%", end: "top 25%", scrub: .5 } });
    G.timeline({ scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: .6, invalidateOnRefresh: true } })
      .to(hp, { yPercent: 18, ease: "none" }, 0)
      .to(layers, { y: (i, el) => hero.offsetHeight * el.dataset.depth, ease: "none" }, 0)
      .to(".hero-inner", { y: -90, opacity: 0, ease: "none" }, 0)
      .to(".scroll-cue", { opacity: 0, ease: "none", duration: .25 }, 0);
    G.to(bar, { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: true } });
  } else if (G) {
    G.set(bar, { scaleX: 0 });
    ScrollTrigger.create({ start: 0, end: "max", onUpdate: s => G.set(bar, { scaleX: s.progress }) });
  }
})();
