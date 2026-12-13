document.querySelectorAll("[data-year]").forEach(element => {
  element.textContent = new Date().getFullYear();
});

const catalogPage = document.querySelector(".catalog-page");
if (catalogPage) {
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  enableHeroMotion(catalogPage);
  const reveal = enableCatalogMotion(catalogPage);
  enableCatalogFilters(catalogPage.querySelector(".catalog"), motion, reveal);
}

function enableCatalogFilters(catalog, motion, reveal) {
  const search = catalog.querySelector("#catalog-query");
  const filters = [...catalog.querySelectorAll("[data-filter]")];
  const results = catalog.querySelector("#catalog-results");
  const count = catalog.querySelector(".result-count");
  const emptyState = catalog.querySelector("[data-empty]");
  const isPortuguese = document.documentElement.lang === "pt-BR";
  const normalize = text => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const entries = [...results.children].map(card => ({
    card,
    group: card.dataset.group,
    text: normalize([...card.querySelectorAll(".tag, .card-link, .card-summary")]
      .map(element => element.textContent)
      .join(" "))
  }));
  const params = new URLSearchParams(location.search);
  let group = params.get("etapa");
  if (!filters.some(button => button.dataset.filter === group)) group = "all";
  search.value = params.get("q") ?? "";

  const bar = filters[0].parentElement;
  let countAnimation;

  function syncPipeline() {
    const active = filters.find(button => button.dataset.filter === group);
    const center = active.offsetLeft + active.offsetWidth / 2;
    bar.style.setProperty("--fill", Math.min(1, center / Math.max(bar.clientWidth, 1)));
  }

  function updateResults(animate = false) {
    const terms = normalize(search.value).trim().split(/\s+/).filter(Boolean);
    const visible = [];
    let changed = false;

    for (const { card, group: category, text } of entries) {
      const matches = (group === "all" || group === category) && terms.every(term => text.includes(term));
      if (card.hidden === matches) {
        card.hidden = !matches;
        changed = true;
      }
      if (matches) visible.push(card);
    }

    const total = visible.length;
    const label = isPortuguese
      ? (total === 1 ? "1 ferramenta" : `${total} ferramentas`)
      : (total === 1 ? "1 tool" : `${total} tools`);
    if (count.textContent !== label) {
      count.textContent = label;
      countAnimation?.cancel();
      if (animate && motion.matches) {
        countAnimation = count.animate([
          { opacity: .55, transform: "translateY(3px)" },
          { opacity: 1, transform: "translateY(0)" }
        ], { duration: 200, easing: "ease-out" });
      }
    }
    results.hidden = total === 0;
    emptyState.hidden = total > 0;
    if (animate && changed) visible.forEach(reveal);
  }

  function selectGroup(nextGroup) {
    group = nextGroup;
    bar.dataset.group = group;
    for (const button of filters) {
      button.setAttribute("aria-pressed", button.dataset.filter === group);
    }
    syncPipeline();
  }

  function updateAddress() {
    const url = new URL(location.href);
    url.searchParams.delete("q");
    url.searchParams.delete("etapa");
    if (search.value.trim()) url.searchParams.set("q", search.value.trim());
    if (group !== "all") url.searchParams.set("etapa", group);
    if (url.href !== location.href) history.replaceState(history.state, "", url);
  }

  search.addEventListener("input", () => updateResults(true));
  search.addEventListener("change", updateAddress);
  window.addEventListener("pageshow", () => {
    updateResults();
    syncPipeline();
  });

  for (const button of filters) {
    button.addEventListener("click", () => {
      if (group !== button.dataset.filter) {
        selectGroup(button.dataset.filter);
        updateResults(true);
      }
      updateAddress();
    });
  }

  catalog.querySelector("[data-reset]").addEventListener("click", () => {
    search.value = "";
    selectGroup("all");
    search.focus();
    updateResults(true);
    updateAddress();
  });

  updateResults();
  catalog.querySelector("[data-search]").hidden = false;
  catalog.querySelector("[data-controls]").hidden = false;
  selectGroup(group);
  document.fonts?.ready.then(syncPipeline);
  addEventListener("resize", syncPipeline);
  motion.addEventListener("change", () => countAnimation?.cancel());
}

function enableHeroMotion(page) {
  const hero = page.querySelector(".hero");
  const motionToggle = hero.querySelector(".hero-motion-toggle");
  if (!motionToggle || !("IntersectionObserver" in window)) return;

  const pauseLabel = motionToggle.textContent;
  const { resumeLabel } = motionToggle.dataset;
  const pointerMotion = matchMedia("(hover: hover) and (pointer: fine)");

  const observer = new IntersectionObserver(([entry]) => {
    hero.classList.toggle("is-motion-visible", entry.isIntersecting);
    if (entry.isIntersecting) hero.classList.add("has-hero-motion");
  }, { threshold: .08 });

  motionToggle.addEventListener("click", () => {
    const paused = hero.classList.toggle("is-motion-paused");
    page.classList.toggle("is-motion-paused", paused);
    if (paused) page.querySelectorAll(".is-revealing").forEach(target => target.classList.remove("is-revealing"));
    motionToggle.textContent = paused ? resumeLabel : pauseLabel;
  });

  motionToggle.hidden = false;
  observer.observe(hero);
  enablePointerLight(hero, pointerMotion);
}

function enableCatalogMotion(page) {
  const progress = page.querySelector(".reading-progress");
  const targets = [...page.querySelectorAll("[data-reveal]")];
  const pointerMotion = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  let progressFrame = 0;
  let scrollRange = 0;

  function updateProgress() {
    progressFrame = 0;
    const ratio = scrollRange > 0 ? Math.max(0, Math.min(scrollY / scrollRange, 1)) : 0;
    progress.style.setProperty("--reading-progress", ratio);
  }

  function scheduleProgress() {
    if (!progressFrame) progressFrame = requestAnimationFrame(updateProgress);
  }

  function measureProgress() {
    scrollRange = document.documentElement.scrollHeight - innerHeight;
    scheduleProgress();
  }

  addEventListener("scroll", scheduleProgress, { passive: true });
  addEventListener("resize", measureProgress);
  addEventListener("pageshow", measureProgress);
  if ("ResizeObserver" in window) new ResizeObserver(measureProgress).observe(document.body);
  measureProgress();

  page.querySelectorAll(".card").forEach(card => enablePointerLight(card, pointerMotion));

  if (!("IntersectionObserver" in window)) return () => {};

  const observer = new IntersectionObserver(entries => {
    const paused = page.classList.contains("is-motion-paused");
    let stagger = 0;
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting || target.hidden) continue;
      observer.unobserve(target);
      if (paused) continue;
      target.style.setProperty("--reveal-order", Math.min(stagger, 4));
      target.classList.add("is-revealing");
      stagger += 1;
    }
  }, { threshold: .04 });

  page.addEventListener("animationend", event => {
    if (event.animationName === "scroll-reveal" || event.animationName === "scroll-fade") {
      event.target.classList.remove("is-revealing");
    }
  });
  targets.forEach(target => observer.observe(target));

  return target => {
    target.classList.remove("is-revealing");
    observer.unobserve(target);
    observer.observe(target);
  };
}

function enablePointerLight(element, motion) {
  const isHero = element.classList.contains("hero");
  let frame = 0;
  let x;
  let y;

  function applyLight() {
    frame = 0;
    const box = element.getBoundingClientRect();
    const offsetX = Math.max(0, Math.min(x - box.left, box.width)) - box.width / 2;
    const offsetY = Math.max(0, Math.min(y - box.top, box.height)) - box.height / 2;
    element.style.setProperty("--light-x", `${offsetX}px`);
    element.style.setProperty("--light-y", `${offsetY}px`);
    if (isHero) {
      element.style.setProperty("--parallax-x", `${offsetX / Math.max(box.width, 1) * 32}px`);
      element.style.setProperty("--parallax-y", `${offsetY / Math.max(box.height, 1) * 24}px`);
    }
  }

  function resetLight() {
    cancelAnimationFrame(frame);
    frame = 0;
    for (const property of ["--light-x", "--light-y", "--parallax-x", "--parallax-y"]) {
      element.style.removeProperty(property);
    }
  }

  element.addEventListener("pointermove", event => {
    if (!motion.matches || event.pointerType === "touch") return;
    if (isHero && !element.matches(".has-hero-motion:not(.is-motion-paused)")) return;
    x = event.clientX;
    y = event.clientY;
    if (!frame) frame = requestAnimationFrame(applyLight);
  }, { passive: true });
  element.addEventListener("pointerleave", resetLight);
  element.addEventListener("pointercancel", resetLight);
}

// Medidor de leitura no índice das páginas de detalhe
const detailIndex = document.querySelector(".detail-index");
if (detailIndex) enableReadingMeter(detailIndex);

function enableReadingMeter(index) {
  const guide = document.querySelector(".tool-guide");
  const links = [...index.querySelectorAll("a[href^='#']")];
  const sections = links.map(link => document.getElementById(link.hash.slice(1))).filter(Boolean);
  const readout = document.createElement("span");
  readout.className = "read-pct";
  readout.setAttribute("aria-hidden", "true");
  index.querySelector("p").append(readout);
  let queued = false;

  function update() {
    queued = false;
    const box = guide.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, (innerHeight * .35 - box.top) / Math.max(box.height - innerHeight * .5, 1)));
    index.style.setProperty("--p", progress.toFixed(3));
    readout.textContent = `${Math.round(progress * 100)}%`;
    let current = sections[0];
    for (const section of sections) if (section.getBoundingClientRect().top < innerHeight * .4) current = section;
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) current = sections.at(-1);
    for (const link of links) {
      if (link.hash.slice(1) === current?.id) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }

  const schedule = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  update();
}

// Capa 3D (para a futura seção do produto): <div class="cover-3d" data-tilt><img ...></div>
if (matchMedia("(hover: hover) and (pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.querySelectorAll("[data-tilt]").forEach(element => {
    element.addEventListener("pointermove", event => {
      const box = element.getBoundingClientRect();
      element.style.setProperty("--ry", `${((event.clientX - box.left) / box.width - .5) * 16}deg`);
      element.style.setProperty("--rx", `${(.5 - (event.clientY - box.top) / box.height) * 12}deg`);
    });
    element.addEventListener("pointerleave", () => {
      element.style.removeProperty("--ry");
      element.style.removeProperty("--rx");
    });
  });
}
