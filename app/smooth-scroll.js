const DAMPING_MS = 140;

export function initializeSmoothScroll() {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let target = window.scrollY;
  let current = target;
  let applied = target;
  let frame = 0;
  let last = 0;

  const clamp = (value) =>
    Math.max(0, Math.min(value, Math.max(0, document.documentElement.scrollHeight - window.innerHeight)));

  const pageLocked = () => {
    const rootStyle = getComputedStyle(document.documentElement);
    const bodyStyle = getComputedStyle(document.body);
    return rootStyle.overflowY === "hidden" || bodyStyle.overflowY === "hidden";
  };

  const canScroll = (el, deltaY) => {
    const style = getComputedStyle(el);
    if (!/(auto|scroll|overlay)/.test(style.overflowY)) return false;
    if (el.scrollHeight <= el.clientHeight + 1) return false;
    return deltaY > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 1;
  };

  const shouldYield = (start, deltaY) => {
    for (let el = start; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
      if (canScroll(el, deltaY)) return true;
    }
    return false;
  };

  function tick(now) {
    const dt = Math.min(now - last, 100);
    last = now;
    const ease = 1 - Math.exp(-dt / DAMPING_MS);
    current += (target - current) * ease;
    const done = Math.abs(target - current) < 0.4;
    if (done) current = target;
    applied = current;
    window.scrollTo({ top: current, left: window.scrollX, behavior: "instant" });
    if (done) {
      frame = 0;
      return;
    }
    frame = requestAnimationFrame(tick);
  }

  function onWheel(event) {
    if (event.defaultPrevented) return;
    if (event.ctrlKey || !event.deltaY) return;
    if (pageLocked()) return;
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1);
    if (shouldYield(event.target, delta)) return;
    event.preventDefault();
    if (!frame) target = current;
    target = clamp(target + delta);
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function onScroll() {
    if (frame) return;
    if (Math.abs(window.scrollY - applied) > 1.5) {
      target = current = applied = window.scrollY;
    }
  }

  function onResize() {
    if (frame) return;
    target = current = applied = window.scrollY;
  }

  window.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize, { passive: true });
}
