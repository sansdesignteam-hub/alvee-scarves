"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";

/**
 * Autoplay timer that pauses on hover, focus, drag, offscreen, hidden tab,
 * reduced motion, or an explicit user pause. `delay` offsets the first tick so
 * two carousels on one screen never move in the same beat.
 */
export function useAutoplay<T extends HTMLElement>(step: () => void, intervalMs: number, delayMs = 0) {
  const ref = useRef<T>(null);
  const holds = useRef(new Set<string>());
  const timer = useRef<gsap.core.Tween | null>(null);
  const first = useRef(true);
  const stepRef = useRef(step);
  const [userPaused, setUserPaused] = useState(false);
  const again = useRef<() => void>(() => {});

  useEffect(() => {
    stepRef.current = step;
  }, [step]);

  const schedule = useCallback(() => {
    timer.current?.kill();
    timer.current = null;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (userPaused || holds.current.size) return;
    const wait = (intervalMs + (first.current ? delayMs : 0)) / 1000;
    timer.current = gsap.delayedCall(wait, () => {
      first.current = false;
      stepRef.current();
      again.current();
    });
  }, [intervalMs, delayMs, userPaused]);

  useEffect(() => {
    again.current = schedule;
  }, [schedule]);

  const hold = useCallback(
    (why: string, on: boolean) => {
      if (on) holds.current.add(why);
      else holds.current.delete(why);
      schedule();
    },
    [schedule],
  );

  useEffect(() => {
    schedule();
    return () => {
      timer.current?.kill();
    };
  }, [schedule]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => hold("offscreen", !e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    const vis = () => hold("hidden", document.hidden);
    document.addEventListener("visibilitychange", vis);
    const enter = (e: PointerEvent) => e.pointerType === "mouse" && hold("hover", true);
    const leave = (e: PointerEvent) => e.pointerType === "mouse" && hold("hover", false);
    const fin = () => hold("focus", true);
    const fout = (e: FocusEvent) => !el.contains(e.relatedTarget as Node) && hold("focus", false);
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("focusin", fin);
    el.addEventListener("focusout", fout);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("focusin", fin);
      el.removeEventListener("focusout", fout);
    };
  }, [hold]);

  /** Restart the interval after a manual step so autoplay doesn't double-fire. */
  const bump = useCallback(() => schedule(), [schedule]);

  return { ref, hold, userPaused, setUserPaused, bump };
}

/** Horizontal swipe on touch/pen/mouse; vertical scrolling is left alone. */
export function attachSwipe(el: HTMLElement, onSwipe: (dir: number) => void, onHold?: (on: boolean) => void) {
  let x0 = 0;
  let y0 = 0;
  let on = false;
  let dragging = false;
  let moved = false;
  const down = (e: PointerEvent) => {
    if ((e.pointerType === "mouse" && e.button !== 0) || (e.target as HTMLElement).closest("button, a")) return;
    on = true;
    dragging = false;
    x0 = e.clientX;
    y0 = e.clientY;
  };
  const move = (e: PointerEvent) => {
    if (!on || dragging) return;
    const dx = e.clientX - x0;
    if (Math.abs(dx) < 8) return;
    if (Math.abs(e.clientY - y0) > Math.abs(dx)) {
      on = false;
      return;
    }
    dragging = true;
    moved = true;
    onHold?.(true);
  };
  const up = (e: PointerEvent) => {
    if (!on) return;
    on = false;
    if (!dragging) return;
    const dx = e.clientX - x0;
    if (Math.abs(dx) > 40) onSwipe(dx < 0 ? 1 : -1);
    onHold?.(false);
  };
  const click = (e: MouseEvent) => {
    if (moved) {
      e.preventDefault();
      e.stopPropagation();
      moved = false;
    }
  };
  el.addEventListener("pointerdown", down);
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerup", up);
  el.addEventListener("pointercancel", up);
  el.addEventListener("click", click, true);
  return () => {
    el.removeEventListener("pointerdown", down);
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerup", up);
    el.removeEventListener("pointercancel", up);
    el.removeEventListener("click", click, true);
  };
}
