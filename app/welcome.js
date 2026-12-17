const photoColumns = [
  [
    ['welcome-langli.webp', 'Langli lifestyle district in Chengdu at night', '3 / 4'],
    ['IMG_4680.webp', 'Modern towers beyond a neighborhood park', '6 / 5'],
    ['IMG_4682.webp', 'An illuminated pagoda above a Chengdu avenue', '4 / 5'],
    ['IMG_4677.webp', 'A shopping center at a busy Chengdu intersection', '1 / 1'],
    ['IMG_4634.webp', 'A tree-lined street near Langli', '4 / 5'],
  ],
  [
    ['IMG_4679.webp', 'Glass towers against a bright blue sky', '5 / 4'],
    ['IMG_4681.webp', 'A golden pagoda at dusk', '5 / 9'],
    ['IMG_4684.webp', 'High-rise buildings along a Chengdu street', '4 / 5'],
    ['IMG_4678.webp', 'A Chengdu shopping street at twilight', '3 / 5'],
  ],
];

const photoSet = (repeat = false) => `
  <div class="welcome-photo-set"${repeat ? ' aria-hidden="true"' : ''}>
    ${photoColumns.map((photos) => `<div class="welcome-photo-column">
      ${photos.map(([file, alt, ratio]) => `<img class="welcome-photo" src="/images/welcome/${file}" alt="${repeat ? '' : alt}" style="--photo-ratio:${ratio}" loading="lazy" decoding="async">`).join('')}
    </div>`).join('')}
  </div>`;

export function initializeWelcome(root) {
  const media = root?.querySelector(".welcome-media");
  const waterfall = media?.querySelector(".welcome-waterfall");
  const track = waterfall?.querySelector(".welcome-photo-track");
  const photoSet = track?.firstElementChild;
  if (!photoSet) return;

  const grid = root.querySelector(".welcome-grid");
  const title = root.querySelector("#welcome-title");
  const mobileQuery = window.matchMedia("(max-width: 760px)");
  const placeMedia = () => {
    if (!media || !grid || !title) return;
    if (mobileQuery.matches) {
      if (title.nextElementSibling !== media) title.insertAdjacentElement("afterend", media);
    } else if (media.parentElement !== grid) {
      grid.insertBefore(media, grid.querySelector(".welcome-copy"));
    }
  };
  placeMedia();
  mobileQuery.addEventListener?.("change", placeMedia);

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const pauseInput = media.querySelector(".welcome-motion input");
  const duration = Number.parseFloat(getComputedStyle(track).animationDuration) * 1000;
  let offset = 0;
  let target = 0;
  let frame = 0;
  let last = 0;
  let lastWheelAt = -Infinity;

  const DAMPING_MS = 140;
  const AUTO_RESUME_DELAY = 500;

  function tick(now) {
    const dt = Math.min(now - last, 100);
    last = now;
    const ease = 1 - Math.exp(-dt / DAMPING_MS);
    const auto = now - lastWheelAt > AUTO_RESUME_DELAY;
    const height = photoSet.getBoundingClientRect().height;
    if (height > 0) {
      if (auto && !pauseInput?.checked && duration > 0) target += height / duration * dt;
      offset += (target - offset) * ease;
      // Move the current and target offsets by the same number of loops, so
      // a fast scroll keeps its direction even when it crosses the seam.
      const completedLoops = Math.floor(offset / height) * height;
      offset -= completedLoops;
      target -= completedLoops;
      track.style.transform = `translateY(${-offset}px)`;
    }
    frame = requestAnimationFrame(tick);
  }

  function activate() {
    if (frame) return;
    const transform = getComputedStyle(track).transform;
    offset = transform === "none" ? 0 : -new DOMMatrixReadOnly(transform).m42;
    target = offset;
    track.style.transform = `translateY(${-offset}px)`;
    track.style.animation = "none";
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function onWheel(event) {
    if (event.ctrlKey || !event.deltaY) return;
    activate();
    event.preventDefault();
    const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? waterfall.clientHeight : 1;
    const delta = event.deltaY * scale;
    lastWheelAt = performance.now();
    target += delta;
  }

  waterfall.addEventListener("wheel", onWheel, { passive: false });

  return () => {
    cancelAnimationFrame(frame);
    waterfall.removeEventListener("wheel", onWheel);
    track.style.removeProperty("animation");
    track.style.removeProperty("transform");
  };
}

export const welcomeMarkup = `<section class="welcome-section" id="welcome" aria-labelledby="welcome-title">
  <div class="wrap welcome-grid">
    <div class="welcome-media">
      <label class="welcome-motion">
        <input type="checkbox" aria-label="Pause photo gallery">
        <svg class="welcome-pause-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5v14m6-14v14"/></svg>
        <svg class="welcome-play-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 10 7-10 7z"/></svg>
      </label>
      <div class="welcome-waterfall">
        <div class="welcome-photo-track">${photoSet()}${photoSet(true)}</div>
      </div>
    </div>
    <div class="welcome-copy">
      <div class="welcome-eyebrow reveal-fade">01 / Welcome</div>
      <h2 id="welcome-title" class="reveal-heading">Modern convenience.<br><span>Authentic Chengdu living.</span></h2>
      <div class="welcome-description">
        <p>Located in one of Chengdu’s emerging premium business and lifestyle districts, the apartment brings modern urban convenience and authentic local culture together.</p>
        <p>Just downstairs, <strong>Langli (廊里)</strong> is a boutique lifestyle and arts district featuring specialty cafés, independent restaurants, designer stores and creative spaces. A <strong>Freshippo (Hema Fresh) supermarket</strong> on Level B1 makes everyday grocery shopping effortless.</p>
        <p>An underground passage on Level B1 connects directly to the <strong>metro station</strong>, with <strong>Chengdu East Railway Station just one stop away</strong>, making city exploration and high-speed rail travel incredibly convenient.</p>
        <p>The surrounding neighborhood offers premium shopping malls, luxury spas, fitness centers, sports facilities and top-tier hospitals, alongside vibrant local food streets and night markets.</p>
        <p>From your morning coffee and daily workout to weekend adventures across China, everything starts right at your doorstep.</p>
      </div>
    </div>
  </div>
</section>`;
