// Animate meaningful visual units, so icons and labels stay together and text
// keeps its natural wrapping in every language. No layout wrappers are needed.
const groups = [
  [".header .logo", "nav"],
  [".header .lang-switch", "nav", 40],
  [".navlinks > a, .nav-actions > a, .mobile > *", "nav", 60, 30],
  [".hero-mantra", "eyebrow", 60],
  [".hero-copy h1", "heading", 130],
  [".hero-copy > p", "text", 230],
  [".hero-badge", "detail", 310, 55],
  [".hero-cta > a", "button", 410, 70],
  [".welcome-media", "image", 80],
  [".welcome-eyebrow, .apartment-eyebrow, main .eyebrow, .sec03-eyebrow, .sec04-eyebrow, .sec05-eyebrow, .compare-eyebrow", "eyebrow"],
  ["main h2", "heading", 70],
  // Long descriptions enter as one block, including all of their paragraphs.
  [".welcome-description", "text", 120],
  [".apartment-heading > p, .sec03-desc, .sec04-desc, .compare-desc, .compare-note, .heading-row > p, .faq-grid > div > p, .host-grid > div > p, .final-cta p", "text", 140],
  // Fade surfaces containing sticky elements without changing their position.
  [".apartment-tabs, .map, .services-layout", "surface"],
  [".compare-scroll .compare-table tr", "row", 0, 80],
  [".services-tab, .map-tab", "detail", 60, 40],
  [".apartment-group-title", "eyebrow", 50],
  [".apartment-item", "amenity", 110, 85],
  [".transport > article, .service, .booking-flow > .plans > .plan, .review-card", "card", 60, 75],
  [".service-actions > button, .booking-flow > .plans .plan-choose", "button", 180, 45],
  [".custom-dates-btn, .faq-grid .btn, .final-cta .btn", "button", 180],
  [".faq-list > details", "question", 50, 100],
  [".host-social-label", "eyebrow", 180],
  [".host-social-links > a", "button", 230, 55],
  [".footer-mantra, .footer-row .tiny, footer .rule", "text", 40, 50],
  ["footer nav > a", "detail", 80, 40],
  [".dm-fab", "button", 650],
];

const overlays = 'dialog, [role="dialog"], .drawer, .mobile-nav, .lang-menu, .dm-pop';

function delayHeroStage() {
  return new Promise((resolve) => setTimeout(resolve, 150));
}

export function initializeEntrance(root) {
  if (!root) return () => {};

  const gallery = root.querySelector(".hero-gallery");
  const cover = gallery?.querySelector("#heroImg");
  const thumbRail = gallery?.querySelector(".thumbs");
  const thumbs = [...(thumbRail?.querySelectorAll(".thumb") || [])];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let stopped = false;

  function showGallery() {
    cover?.setAttribute("data-in", "");
    gallery?.setAttribute("data-thumbs-in", "");
    gallery?.setAttribute("data-controls-in", "");
    if (thumbRail) thumbRail.inert = false;
  }

  if (reducedMotion.matches || !("IntersectionObserver" in window)) {
    showGallery();
    return () => {};
  }

  async function revealGallery() {
    const thumbnailsReady = Promise.allSettled(thumbs.map((thumb) => thumb.querySelector("img").decode()));
    // A failed image should not block the rest of the gallery.
    await cover.decode().catch(() => {});
    if (stopped) return;
    cover.setAttribute("data-in", "");
    await Promise.all([delayHeroStage(), thumbnailsReady]);
    if (stopped) return;

    thumbRail.inert = true;
    gallery.setAttribute("data-thumbs-in", "");
    await delayHeroStage();
    if (!stopped) showGallery();
  }

  const revealImages = new Map();
  const revealThreshold = 0.15;
  const revealObserver = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting, intersectionRatio } of entries) {
      if (!isIntersecting || intersectionRatio < revealThreshold) continue;
      revealObserver.unobserve(target);
      const image = revealImages.get(target);
      if (!image) continue;
      if (image === cover && thumbRail) revealGallery();
      else image.setAttribute("data-in", "");
    }
  }, { threshold: revealThreshold });

  for (const frame of root.querySelectorAll(".main-photo, .host-portrait")) {
    const image = frame.querySelector(":scope > img");
    if (!image) continue;
    frame.setAttribute("data-rf", "");
    image.setAttribute("data-rf-img", "");
    revealImages.set(frame, image);
    revealObserver.observe(frame);
  }

  const elements = new Set();
  let refreshFrame = 0;

  function finish(element) {
    element.dataset.entranceState = "done";
    observer.unobserve(element);
  }

  const observer = new IntersectionObserver((entries) => {
    // Start each newly visible batch of facility rows promptly. Scrolling to a
    // later group should not wait for the delays of rows already passed.
    const firstAmenityDelay = new Map();
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting || target.dataset.entrance !== "amenity") return;
      const grid = target.parentElement;
      const delay = Number(target.dataset.entranceLocalDelay);
      firstAmenityDelay.set(grid, Math.min(firstAmenityDelay.get(grid) ?? delay, delay));
    });
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      // Offscreen sections get a short local stagger, even when the page was
      // loaded at an anchor or the user reaches the gallery on a small screen.
      if (target.dataset.entrance === "amenity") {
        const delay = Number(target.dataset.entranceLocalDelay) - firstAmenityDelay.get(target.parentElement) + 110;
        target.style.setProperty("--entrance-delay", delay + "ms");
      } else if (performance.now() - startedAt > 1600) {
        target.style.setProperty("--entrance-delay", target.dataset.entranceLocalDelay + "ms");
      }
      target.dataset.entranceState = "running";
      observer.unobserve(target);
    });
  }, { threshold: 0.06, rootMargin: "0px 0px -24px 0px" });
  const startedAt = performance.now();

  function register() {
    if (stopped) return;
    elements.forEach((element) => {
      if (!root.contains(element)) {
        observer.unobserve(element);
        elements.delete(element);
      }
    });
    groups.forEach(([selector, kind, delay = 0, stagger = 0]) => {
      const siblings = new Map();
      root.querySelectorAll(selector).forEach((element) => {
        const parent = kind === "row" ? element.closest("table") : element.parentElement;
        if (!siblings.has(parent)) {
          const style = getComputedStyle(parent);
          const repeated = style.gridTemplateColumns.match(/^repeat\((\d+),/);
          const columns = repeated ? Number(repeated[1]) : style.gridTemplateColumns.split(" ").length;
          siblings.set(parent, { index: 0, columns: style.display === "grid" ? Math.min(columns, 4) : 4 });
        }
        const rhythm = siblings.get(parent);
        const index = rhythm.index++;
        // Table rows and FAQ questions follow one continuous top-to-bottom
        // sequence; resetting every four items would make later items jump ahead.
        const sequential = kind === "row" || kind === "question";
        const step = kind === "amenity" ? Math.floor(index / rhythm.columns) : sequential ? index : index % rhythm.columns;
        const offset = step * stagger;
        if (elements.has(element) || element.closest(overlays)) return;
        // Reset each row's rhythm rather than accumulating seconds of delay
        // through long amenity lists or the looping thumbnail strip.
        const localDelay = Math.min(delay, 120) + offset;
        element.dataset.entrance = kind;
        element.dataset.entranceState = "pending";
        element.dataset.entranceLocalDelay = localDelay;
        element.style.setProperty("--entrance-delay", delay + offset + "ms");
        elements.add(element);
        observer.observe(element);
      });
    });
  }

  // Cards, thumbnails, FAQs and translated blocks are rendered by the existing
  // page scripts. Watch new DOM nodes, not scroll position or text changes.
  const mutations = new MutationObserver((records) => {
    if (!records.some((record) => [...record.addedNodes].some((node) => node.nodeType === 1))) return;
    cancelAnimationFrame(refreshFrame);
    refreshFrame = requestAnimationFrame(register);
  });

  function onAnimationEnd(event) {
    if (["nest-enter", "nest-fade"].includes(event.animationName) && elements.has(event.target)) finish(event.target);
  }

  function onFocus(event) {
    // A keyboard user can always reach and see controls immediately, including
    // controls inside a card that is still waiting for its entrance.
    for (let element = event.target; element && element !== root; element = element.parentElement) {
      if (elements.has(element)) finish(element);
    }
    event.target.querySelectorAll("[data-entrance]").forEach(finish);
  }

  function stopMotion(event) {
    if (!event.matches) return;
    stopped = true;
    revealObserver.disconnect();
    showGallery();
    for (const image of revealImages.values()) image.setAttribute("data-in", "");
    observer.disconnect();
    mutations.disconnect();
    cancelAnimationFrame(refreshFrame);
    elements.forEach(finish);
    root.removeAttribute("data-entrance-ready");
  }

  register();
  root.setAttribute("data-entrance-ready", "");
  mutations.observe(root, { childList: true, subtree: true });
  root.addEventListener("animationend", onAnimationEnd);
  root.addEventListener("focusin", onFocus);
  reducedMotion.addEventListener("change", stopMotion);

  return () => {
    stopped = true;
    gallery?.removeAttribute("data-thumbs-in");
    gallery?.removeAttribute("data-controls-in");
    if (thumbRail) thumbRail.inert = false;
    revealObserver.disconnect();
    observer.disconnect();
    mutations.disconnect();
    cancelAnimationFrame(refreshFrame);
    root.removeEventListener("animationend", onAnimationEnd);
    root.removeEventListener("focusin", onFocus);
    reducedMotion.removeEventListener("change", stopMotion);
    root.removeAttribute("data-entrance-ready");
    for (const [frame, image] of revealImages) {
      if (frame.id !== "heroMain") {
        frame.removeAttribute("data-rf");
        image.removeAttribute("data-rf-img");
      }
      image.removeAttribute("data-in");
    }
    elements.forEach((element) => {
      delete element.dataset.entrance;
      delete element.dataset.entranceState;
      delete element.dataset.entranceLocalDelay;
      element.style.removeProperty("--entrance-delay");
    });
  };
}
