"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useShopFilters, type Filters } from "../shop/filters";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Pic } from "./Pic";
import { Dropdown } from "./Header";
import { Arrows, Stars } from "../shop/Arrows";
import { AddButton } from "../shop/AddButton";
import { CtaLink } from "../ui/Cta";
import { usePillIndicator } from "../ui/usePillIndicator";
import { FEATURED, FEATURED_FILTERS, rupiah, type Featured as Product } from "../shop/products";

gsap.registerPlugin(Flip, ScrollTrigger, useGSAP);

const PILLS = ["Pashmina", "Square", "Instant"] as const;
const AUTOPLAY_MS = 4000;
const COPIES = 3; // clone | real | clone, for a seamless loop


function Card({ p, clone, hide }: { p: Product; clone?: boolean; hide?: boolean }) {
  return (
    <li
      className={`fcard${p.tall ? " fcard--tall fcard--flip" : ""}`}
      data-fcard={p.id}
      data-clone={clone || undefined}
      hidden={hide}
      aria-hidden={clone || undefined}
      inert={clone || undefined}
    >
      <div className="fcard__stage">
        <span className="fcard__bg" aria-hidden>
          <span />
        </span>
        <div className="fcard__photo">
          <div className="fcard__img">
            <Pic src={p.img} position={p.pos} sizes="(max-width: 767px) 70vw, 240px" alt={clone ? "" : p.name} />
          </div>
          <AddButton className="fcard__add" product={{ id: p.id, name: p.name, price: p.price, img: p.img }} />
        </div>
      </div>
      <div className="fcard__meta">
        <div className="fcard__row">
          <h3 className="fcard__name">{p.name}</h3>
          <span className="fcard__price">{rupiah(p.price)}</span>
        </div>
        <Stars rating={p.rating} />
      </div>
    </li>
  );
}

export function Featured() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const { filters, query, setFilter, setQuery, clear: clearShared, onBeforeChange } = useShopFilters();
  const [openId, setOpenId] = useState<string | null>(null);
  const [start, setStart] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const flipState = useRef<Flip.FlipState | null>(null);
  const pillsRef = usePillIndicator<HTMLDivElement>(filters.category);
  const busy = useRef(false);
  const holds = useRef(new Set<string>());
  const timer = useRef<gsap.core.Tween | null>(null);
  const again = useRef<() => void>(() => {});

  const N = FEATURED.length;
  const q = query.trim().toLowerCase();
  const filtering = !!(filters.category || filters.color || filters.material || q);
  const matches = useCallback(
    (p: Product) =>
      (!filters.category || p.category === filters.category) &&
      (!filters.color || p.color === filters.color) &&
      (!filters.material || p.material === filters.material) &&
      (!q || `${p.name} ${p.category} ${p.color} ${p.material}`.toLowerCase().includes(q)),
    [filters, q],
  );
  const shown = useMemo(() => FEATURED.filter(matches).length, [matches]);
  const rotated = useMemo(() => FEATURED.map((_, i) => FEATURED[(i + start) % N]), [start, N]);

  /* ── Flip: snapshot before any filter change, animate after React commits ── */
  const snapshot = () => {
    const els = track.current?.querySelectorAll("[data-fcard]");
    if (els?.length) flipState.current = Flip.getState(els, { props: "opacity" });
  };
  // every change (from this row or the nav's filter row) snapshots the cards first, then rewinds the loop
  useEffect(() => {
    onBeforeChange(() => {
      snapshot();
      setStart(0);
    });
    return () => onBeforeChange(null);
  }, [onBeforeChange]);
  const updateFilter = (key: keyof Filters, v: string | null) => setFilter(key, v);
  const onQuery = (v: string) => setQuery(v);
  const clear = () => clearShared();

  useLayoutEffect(() => {
    const t = track.current;
    if (!t) return;
    gsap.set(t, { x: 0 });
    const state = flipState.current;
    flipState.current = null;
    if (!state) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    Flip.from(state, {
      targets: t.querySelectorAll("[data-fcard]"),
      duration: reduce ? 0 : 0.7,
      ease: "power2.inOut",
      absolute: true,
      scale: true,
      nested: true,
      onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: reduce ? 0 : 0.6, ease: "power3.out" }),
      onLeave: (els) => gsap.to(els, { autoAlpha: 0, scale: 0.94, duration: reduce ? 0 : 0.35, ease: "power2.inOut" }),
    });
  }, [filters, query]);

  // after a loop step React re-orders the copies; snap the track back to rest
  useLayoutEffect(() => {
    if (track.current) gsap.set(track.current, { x: 0 });
    busy.current = false;
  }, [start]);

  const step = () => {
    const cards = track.current?.querySelectorAll<HTMLElement>("[data-fcard]:not([hidden])");
    if (!cards || cards.length < 2) return 0;
    return cards[1].offsetLeft - cards[0].offsetLeft;
  };

  const go = useCallback(
    (dir: number, fromX = 0) => {
      const t = track.current;
      if (!t || busy.current || filtering) return;
      busy.current = true;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      gsap.fromTo(
        t,
        { x: fromX },
        {
          x: -dir * step(),
          duration: reduce ? 0 : 0.85,
          ease: "power2.inOut",
          onComplete: () => setStart((s) => (s + dir + N) % N),
        },
      );
    },
    [filtering, N],
  );

  /* ── Autoplay with every pause condition ── */
  const schedule = useCallback(() => {
    timer.current?.kill();
    timer.current = null;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || userPaused || filtering || holds.current.size) return;
    timer.current = gsap.delayedCall(AUTOPLAY_MS / 1000, () => {
      go(1);
      again.current();
    });
  }, [userPaused, filtering, go]);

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
    const el = root.current?.querySelector<HTMLElement>("[data-fcarousel]");
    if (!el) return;
    const io = new IntersectionObserver(([e]) => hold("offscreen", !e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    const vis = () => hold("hidden", document.hidden);
    document.addEventListener("visibilitychange", vis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
    };
  }, [hold]);

  /* ── Carousel "weight": cards lean slightly into the direction of travel, proportional
        to the track's speed, then settle upright. Drives a CSS variable only, so it never
        fights the hover/drag transforms. ── */
  useEffect(() => {
    const t = track.current;
    if (!t || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let last = Number(gsap.getProperty(t, "x"));
    let sk = 0;
    const tick = () => {
      const x = Number(gsap.getProperty(t, "x"));
      const v = x - last;
      last = x;
      const target = gsap.utils.clamp(-2.5, 2.5, -v * 0.12);
      const next = sk + (target - sk) * 0.14;
      if (Math.abs(next - sk) < 0.002 && Math.abs(next) < 0.01) {
        if (sk !== 0) t.style.setProperty("--sk", "0deg");
        sk = 0;
        return;
      }
      sk = next;
      t.style.setProperty("--sk", `${sk.toFixed(3)}deg`);
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      t.style.removeProperty("--sk");
    };
  }, []);

  /* ── Pointer drag / swipe with snap; suppress clicks after a drag ── */
  useEffect(() => {
    const t = track.current;
    if (!t) return;
    let x0 = 0;
    let y0 = 0;
    let dx = 0;
    let t0 = 0;
    let active = false;
    let dragging = false;
    let moved = false;
    const down = (e: PointerEvent) => {
      if (filtering || busy.current || (e.pointerType === "mouse" && e.button !== 0)) return;
      if ((e.target as HTMLElement).closest("button, a, input")) return;
      active = true;
      dragging = false;
      moved = false;
      x0 = e.clientX;
      y0 = e.clientY;
      dx = 0;
      t0 = performance.now();
    };
    const move = (e: PointerEvent) => {
      if (!active) return;
      dx = e.clientX - x0;
      if (!dragging) {
        if (Math.abs(dx) < 6) return;
        if (Math.abs(e.clientY - y0) > Math.abs(dx)) {
          active = false; // vertical scroll wins
          return;
        }
        dragging = true;
        moved = true;
        t.setPointerCapture(e.pointerId);
        t.dataset.dragging = "";
        hold("drag", true);
      }
      const s = step();
      gsap.set(t, { x: gsap.utils.clamp(-s * 1.2, s * 1.2, dx) });
    };
    const up = () => {
      if (!active) return;
      active = false;
      if (!dragging) return;
      dragging = false;
      delete t.dataset.dragging;
      const s = step();
      const v = dx / Math.max(1, performance.now() - t0);
      const dir = Math.abs(dx) > s * 0.3 || Math.abs(v) > 0.45 ? (dx < 0 ? 1 : -1) : 0;
      const x = Number(gsap.getProperty(t, "x"));
      if (dir) go(dir, x);
      else gsap.to(t, { x: 0, duration: 0.5, ease: "power3.out" });
      hold("drag", false);
    };
    const click = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    };
    t.addEventListener("pointerdown", down);
    t.addEventListener("pointermove", move);
    t.addEventListener("pointerup", up);
    t.addEventListener("pointercancel", up);
    t.addEventListener("click", click, true);
    return () => {
      t.removeEventListener("pointerdown", down);
      t.removeEventListener("pointermove", move);
      t.removeEventListener("pointerup", up);
      t.removeEventListener("pointercancel", up);
      t.removeEventListener("click", click, true);
    };
  }, [filtering, go, hold]);

  // dropdown outside click / Escape
  useEffect(() => {
    if (!openId) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.querySelector(".nav-dd[data-open]")?.contains(e.target as Node)) setOpenId(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenId(null);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [openId]);

  /* ── Scroll motion ── */
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        { desktop: "(min-width: 1024px)", mobile: "(max-width: 767px)", reduce: "(prefers-reduced-motion: reduce)" },
        (ctx) => {
          const { desktop, mobile, reduce } = ctx.conditions as Record<string, boolean>;
          if (reduce) return;
          const f = desktop ? 1 : mobile ? 0.5 : 0.7;
          const el = root.current!;
          gsap
            .timeline({ defaults: { ease: "power3.out" }, scrollTrigger: { trigger: el, start: "top 75%" } })
            .from("[data-f-eyebrow]", { y: 14 * f, opacity: 0, duration: 0.7 })
            .from("[data-f-line]", { yPercent: 110, duration: 0.9, stagger: 0.12 }, 0.1)
            .from("[data-f-desc]", { y: 18 * f, opacity: 0, duration: 0.8 }, 0.3)
            .from("[data-f-cta]", { scale: 0.95, opacity: 0, duration: 0.6 }, 0.45);

          const bar = gsap.timeline({ defaults: { ease: "power2.inOut" }, scrollTrigger: { trigger: "[data-f-banner]", start: "top 85%" } });
          bar
            .fromTo("[data-f-banner]", { clipPath: "inset(0% 100% 0% 0% round 0px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 0.9 })
            .from("[data-f-banner] p", { opacity: 0, y: 8, duration: 0.6, ease: "power3.out" }, 0.45)
            .fromTo("[data-f-filters]", { clipPath: "inset(-20% 100% -400% 0%)" }, { clipPath: "inset(-20% 0% -400% 0%)", duration: 1, clearProps: "clipPath" }, 0.2)
            .from("[data-f-filters] [data-f-item]", { opacity: 0, x: 16 * f, duration: 0.6, stagger: 0.06, ease: "power3.out" }, 0.35);

          const real = el.querySelectorAll("[data-fcard]:not([data-clone])");
          gsap
            .timeline({ scrollTrigger: { trigger: "[data-fcarousel]", start: "top 80%" } })
            .from(real, { x: 90 * f, opacity: 0, duration: 0.9, stagger: 0.12, ease: "power3.out" })
            .from(el.querySelectorAll("[data-fcard]:not([data-clone]) .fcard__bg"), { rotation: 9.79, duration: 1, stagger: 0.12, ease: "power3.out" }, 0.15)
            .from("[data-f-arrows]", { opacity: 0, y: 10, duration: 0.6, ease: "power3.out" }, 0.3);

          // 03 → 04: outgoing composition drifts up while the neutral section arrives
          gsap.to("[data-f-parallax]", {
            y: -36 * f,
            ease: "none",
            scrollTrigger: { trigger: el, start: "bottom 95%", end: "bottom top", scrub: 1.1 },
          });
        },
      );
      return () => mm.revert();
    },
    { scope: root },
  );

  const setPill = (p: string) => updateFilter("category", filters.category === p ? null : p);

  return (
    <section className="feat" id="featured" ref={root} aria-labelledby="feat-title">
      <div className="feat__inner" data-f-parallax>
        <div className="feat__head">
          <div className="feat__title-col">
            <p className="eyebrow" data-f-eyebrow>
              What Sets Us Apart?
            </p>
            <h2 className="h2" id="feat-title">
              <span className="line-mask">
                <span data-f-line>The ideal hijab for</span>
              </span>
              <span className="line-mask">
                <span data-f-line>
                  an <span className="serif-italic">unbeatable</span> price
                </span>
              </span>
            </h2>
          </div>
          <div className="feat__aside">
            <p className="lead" data-f-desc>
              Skillfully designed using premium materials to provide a sophisticated, classic appearance that you can appreciate daily.
            </p>
            <div data-f-cta>
              <CtaLink href="#all-products">All Products</CtaLink>
            </div>
          </div>
        </div>

        <div className="feat__shop">
          <div className="feat__banner" data-f-banner>
            <p>
              Seasonal collection only available on <b>May, 2025.</b>&nbsp; special offer from <span className="ink">May until June</span>, 2025
            </p>
          </div>
          <div className="feat__filters" data-f-filters>
            <div className="nav__selects">
              {FEATURED_FILTERS.map((fl) => (
                <div key={fl.id} className="nav__select" data-f-item>
                  <Dropdown
                    idPrefix="feat"
                    label={fl.label}
                    options={fl.options}
                    value={filters[fl.id as keyof Filters]}
                    onChange={(v) => updateFilter(fl.id as keyof Filters, v)}
                    open={openId === fl.id}
                    onOpenChange={(o) => setOpenId(o ? fl.id : null)}
                  />
                </div>
              ))}
            </div>
            <form className="nav-field nav-field--search" role="search" aria-label="Search featured products" data-f-item onSubmit={(e) => e.preventDefault()}>
              <label htmlFor="feat-search" className="sr-only">
                Search featured products
              </label>
              <input id="feat-search" type="search" placeholder="Search" value={query} onChange={(e) => onQuery(e.target.value)} autoComplete="off" />
              <button type="submit" className="nav-field__icon" aria-label="Submit search">
                <img src="/img/icon-search.svg" alt="" width={20} height={20} />
              </button>
            </form>
            <div className="nav__pills pill-group" role="group" aria-label="Quick categories" ref={pillsRef}>
              <span className="pill-ind" aria-hidden />
              {PILLS.map((p) => (
                <button key={p} type="button" className="pill pill--soft" aria-pressed={filters.category === p} onClick={() => setPill(p)} data-f-item>
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div
          className="fcarousel"
          data-fcarousel
          data-filtering={filtering || undefined}
          role="region"
          aria-roledescription="carousel"
          aria-label="Featured products"
          onPointerEnter={(e) => e.pointerType === "mouse" && hold("hover", true)}
          onPointerLeave={(e) => e.pointerType === "mouse" && hold("hover", false)}
          onFocus={() => hold("focus", true)}
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && hold("focus", false)}
        >
          <div className="fcarousel__controls" data-f-arrows>
            <button type="button" className="fcarousel__pause sr-only-focusable" onClick={() => setUserPaused((p) => !p)} aria-pressed={userPaused}>
              {userPaused ? "Play carousel" : "Pause carousel"}
            </button>
            <Arrows
              label="Featured products carousel"
              controls="feat-track"
              onPrev={() => go(-1)}
              onNext={() => go(1)}
              className={filtering ? "is-disabled" : ""}
            />
          </div>
          <div className="fcarousel__viewport">
            <div className="fcarousel__shift">
            <ul className="fcarousel__track" id="feat-track" ref={track} aria-live={userPaused || filtering ? "polite" : "off"}>
              {Array.from({ length: COPIES }, (_, c) =>
                rotated.map((p) => {
                  const clone = c !== 1;
                  const hidden = filtering && (clone || !matches(p));
                  return (
                    <Card key={`${c}-${p.id}`} p={p} clone={clone} hide={hidden} />
                  );
                }),
              )}
            </ul>
            </div>
            {filtering && shown === 0 && (
              <div className="fcarousel__empty" role="status">
                <p>No featured products match these filters.</p>
                <button type="button" className="pill pill--soft" onClick={clear}>
                  Clear filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
