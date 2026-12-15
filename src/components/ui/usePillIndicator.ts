"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

/**
 * One shared "active" background that glides between selected pills.
 * The container must be position:relative and contain `.pill-ind` as a child.
 * Pills are found by `[aria-pressed]`; none pressed → the indicator fades out.
 */
export function usePillIndicator<T extends HTMLElement>(dep: unknown) {
  const ref = useRef<T>(null);
  const first = useRef(true);

  useLayoutEffect(() => {
    const box = ref.current;
    if (!box) return;
    const ind = box.querySelector<HTMLElement>(".pill-ind");
    if (!ind) return;
    const place = (animate: boolean) => {
      const on = box.querySelector<HTMLElement>('[aria-pressed="true"]');
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const d = animate && !reduce ? 0.5 : 0;
      if (!on) {
        gsap.to(ind, { autoAlpha: 0, scale: 0.92, duration: d * 0.6, ease: "power2.inOut" });
        return;
      }
      // Layout offsets (not bounding rects) so pills that are mid-entrance (translated)
      // or wrapped onto a second, centred row still give their final resting position.
      let x = 0;
      let y = 0;
      for (let el: HTMLElement | null = on; el && el !== box; el = el.offsetParent as HTMLElement | null) {
        x += el.offsetLeft;
        y += el.offsetTop;
      }
      const wasHidden = gsap.getProperty(ind, "autoAlpha") === 0 || !ind.style.width;
      const geo = { x, y, width: on.offsetWidth, height: on.offsetHeight };
      if (wasHidden) gsap.set(ind, { ...geo, scale: 0.92 });
      gsap.to(ind, { ...geo, autoAlpha: 1, scale: 1, duration: d, ease: "power3.out", overwrite: true });
    };
    place(!first.current);
    first.current = false;
    const ro = new ResizeObserver(() => place(false));
    ro.observe(box);
    return () => ro.disconnect();
  }, [dep]);

  return ref;
}
