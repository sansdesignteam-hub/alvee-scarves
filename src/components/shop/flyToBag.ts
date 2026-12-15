import gsap from "gsap";

let landingAt = 0;

/** Milliseconds until the current flight (if any) reaches the bag; 0 when nothing is in the air. */
export function flightDelay() {
  return Math.max(0, landingAt - performance.now());
}

/**
 * After an item has really been added: a small copy of the product photo arcs from its card
 * into the bag icon. Purely decorative (aria-hidden, pointer-events none); skipped for reduced
 * motion, when the bag or a photo can't be found, or when the bag is off-screen.
 */
export function flyToBag(from: Element | null) {
  if (!from || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const card = from.closest(".fcard, .pcard, .glass-card") ?? from.parentElement;
  const img = card?.querySelector<HTMLImageElement>("img:not([aria-hidden='true'])") ?? card?.querySelector("img");
  const bag = document.querySelector<HTMLElement>("[data-bag]");
  if (!img || !bag) return;
  const a = img.getBoundingClientRect();
  const b = bag.getBoundingClientRect();
  if (!a.width || b.bottom < 0) return;

  const start = Math.min(a.width, a.height, 160);
  const ghost = document.createElement("div");
  ghost.className = "fly-ghost";
  ghost.setAttribute("aria-hidden", "true");
  ghost.style.backgroundImage = `url("${img.currentSrc || img.src}")`;
  ghost.style.width = ghost.style.height = `${start}px`;
  document.body.appendChild(ghost);

  const x0 = a.left + a.width / 2 - start / 2;
  const y0 = a.top + a.height / 2 - start / 2;
  const x1 = b.left + b.width / 2 - start / 2;
  const y1 = b.top + b.height / 2 - start / 2;
  const dur = 0.85;
  landingAt = performance.now() + dur * 1000;

  gsap.set(ghost, { x: x0, y: y0, scale: 0.55, autoAlpha: 0, borderRadius: 24 });
  gsap
    .timeline({ onComplete: () => ghost.remove() })
    .to(ghost, { autoAlpha: 1, scale: 0.5, duration: 0.18, ease: "power2.out" }, 0)
    .to(ghost, { x: x1, duration: dur, ease: "power1.inOut" }, 0)
    // a soft lift first, then a quicker drop into the bag: reads as an arc
    .to(ghost, { y: y0 - Math.min(80, Math.abs(y0 - y1) * 0.25), duration: dur * 0.35, ease: "power2.out" }, 0)
    .to(ghost, { y: y1, duration: dur * 0.65, ease: "power2.in" }, dur * 0.35)
    .to(ghost, { scale: 28 / start, borderRadius: 999, duration: dur, ease: "power2.in" }, 0)
    .to(ghost, { autoAlpha: 0, duration: 0.15, ease: "none" }, dur - 0.1);
}
