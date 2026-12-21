"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Pic } from "./Pic";
import { Arrows, Stars } from "../shop/Arrows";
import { AddButton } from "../shop/AddButton";
import { usePillIndicator } from "../ui/usePillIndicator";
import { useAutoplay } from "../shop/useAutoplay";
import { CATEGORIES, ROWS, rupiah, type ListProduct } from "../shop/products";

gsap.registerPlugin(Flip, ScrollTrigger, useGSAP);

const SLOT_LEFT = [0, 20, 26.67, 30.26];
const PILL_ROWS = [CATEGORIES.slice(0, 4), CATEGORIES.slice(4)];

/* ───────── Luxurious Elegance: stacked colour-variant carousel ───────── */
function LuxStack({ p, order, onMove }: { p: ListProduct; order: number[]; onMove: (dir: number) => void }) {
  const v = p.variants!;
  return (
    <div className="lux" data-lux aria-roledescription="carousel" aria-label={`${p.name} colours`}>
      {v.map((it, i) => {
        const slot = order.indexOf(i);
        return (
          <div
            key={it.img}
            className="lux__item"
            data-lux-item={i}
            aria-hidden={slot !== 0}
            style={{ left: `${SLOT_LEFT[slot]}%`, zIndex: 4 - slot, background: it.bg }}
          >
            <div className="lux__img" style={{ "--sx": slot === 0 ? 1 : -1 } as React.CSSProperties} data-lux-img>
              <Pic src={it.img} crop={it.crop} sizes="(max-width: 767px) 70vw, 280px" alt={slot === 0 ? `${p.name} in ${it.color.replace(".", "")}` : ""} />
            </div>
            <span className="lux__shade" style={{ opacity: slot === 0 ? 0 : 1 }} data-lux-shade aria-hidden />
          </div>
        );
      })}
      <button type="button" className="lux__hit" aria-label="Show next colour" onClick={() => onMove(1)} tabIndex={-1} />
    </div>
  );
}

function ProductCard({ p, children, variant }: { p: ListProduct; children?: React.ReactNode; variant?: number }) {
  const vv = p.variants?.[variant ?? 0];
  const accentWord = vv ? vv.color : p.desc[1];
  const tone = vv ? vv.tone : p.accent;
  return (
    <article className={`pcard${p.wide ? " pcard--wide" : ""}`} data-pcard={p.id} data-cat={p.category}>
      <span className="tag" data-pc-text>
        {p.category}
      </span>
      <h3 className="pcard__title" data-pc-text>
        {p.name}
      </h3>
      <p className="pcard__desc" data-pc-text>
        {p.desc[0]}
        {accentWord && (
          <b style={{ color: tone }} className="pcard__accent" aria-live={vv ? "polite" : undefined}>
            {accentWord}
          </b>
        )}
        {p.desc[2]}
      </p>
      <div className="pcard__price" data-pc-text>
        <span>{rupiah(p.price)}</span>
        <Stars rating={p.rating} />
      </div>
      <div className="pcard__media" data-pc-media>
        {children ?? (
          <div className="pcard__img" style={{ background: p.bg }}>
            <div className="pcard__zoom">
              <Pic src={p.img} crop={p.crop} sizes="(max-width: 767px) 90vw, 300px" alt={p.name} />
            </div>
          </div>
        )}
      </div>
      <div className="pcard__foot">
        <AddButton product={{ id: vv ? `${p.id}-${vv.color.replace(".", "").toLowerCase().replace(/\s+/g, "-")}` : p.id, name: vv ? `${p.name} (${vv.color.replace(".", "")})` : p.name, price: p.price, img: vv ? vv.img : p.img }} />
      </div>
    </article>
  );
}

export function Collection() {
  const root = useRef<HTMLElement>(null);
  const [cat, setCat] = useState<string>("All products");
  const [luxOrder, setLuxOrder] = useState([0, 1, 2, 3]);
  const [row2, setRow2] = useState(ROWS[1].map((p) => p.id));
  const flip = useRef<Flip.FlipState | null>(null);
  const pillsRef = usePillIndicator<HTMLDivElement>(cat);
  const luxBusy = useRef(false);

  const isOn = (p: ListProduct) => cat === "All products" || p.category === cat;

  const gridH = useRef(0);
  const snapshot = (sel: string) => {
    const els = root.current?.querySelectorAll(sel);
    gridH.current = root.current?.querySelector<HTMLElement>(".ap__grid")?.offsetHeight ?? 0;
    if (els?.length) flip.current = Flip.getState(els, { props: "opacity" });
  };

  const choose = (c: string) => {
    if (c === cat) return;
    snapshot("[data-pcell], [data-row-arrows]");
    setCat(c);
  };

  // footer category links pre-select a pill
  const chooseRef = useRef(choose);
  useEffect(() => {
    chooseRef.current = choose;
  });
  useEffect(() => {
    const on = (e: Event) => chooseRef.current((e as CustomEvent<string>).detail);
    window.addEventListener("alvee:category", on);
    return () => window.removeEventListener("alvee:category", on);
  }, []);

  const rotateRow2 = (dir: number) => {
    snapshot("[data-row='2'] [data-pcell], [data-row='2'] [data-row-arrows]");
    setRow2((o) => (dir > 0 ? [...o.slice(1), o[0]] : [o[o.length - 1], ...o.slice(0, -1)]));
  };

  useLayoutEffect(() => {
    const state = flip.current;
    flip.current = null;
    if (!state) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // While Flip lifts the cards out of flow (absolute), the grid would collapse and the
    // Seasonal section below would jump up over the cards. Hold the grid at its old height
    // and ease it to the new one, then let ScrollTrigger re-measure the page.
    const grid = root.current!.querySelector<HTMLElement>(".ap__grid");
    const toH = grid?.offsetHeight ?? 0;
    const dur = reduce ? 0 : 0.75;
    if (grid && gridH.current) {
      gsap.killTweensOf(grid, "height");
      gsap.fromTo(grid, { height: gridH.current }, { height: toH, duration: dur, ease: "power2.inOut", clearProps: "height" });
    }
    Flip.from(state, {
      targets: root.current!.querySelectorAll("[data-pcell], [data-row-arrows]"),
      onComplete: () => ScrollTrigger.refresh(),
      duration: dur,
      ease: "power2.inOut",
      absolute: true,
      scale: true,
      onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, scale: 0.96 }, { autoAlpha: 1, scale: 1, duration: reduce ? 0 : 0.6, ease: "power3.out" }),
      onLeave: (els) => gsap.to(els, { autoAlpha: 0, scale: 0.96, duration: reduce ? 0 : 0.35, ease: "power2.inOut" }),
    });
  }, [cat, row2]);

  /* Lux stack: a card deck. Next = the front card is flicked off to the left, then tucks in
     at the back while the others slide forward one slot. Prev = the back card slips out to
     the right and lands on top. Everything moves with transforms (x / rotation / scale);
     the resting slots stay the Figma layout and are written back once the move ends. */
  const luxSettle = useRef(false);
  const moveLux = useCallback(
    (dir: number) => {
      if (luxBusy.current) return;
      const next = dir > 0 ? [...luxOrder.slice(1), luxOrder[0]] : [luxOrder[3], ...luxOrder.slice(0, 3)];
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const box = root.current!.querySelector<HTMLElement>("[data-lux]")!;
      if (reduce) {
        setLuxOrder(next);
        return;
      }
      luxBusy.current = true;
      const W = box.offsetWidth;
      const slotX = (from: number, to: number) => ((SLOT_LEFT[to] - SLOT_LEFT[from]) / 100) * W;
      const tl = gsap.timeline({
        onComplete: () => {
          luxSettle.current = true;
          setLuxOrder(next);
        },
      });
      next.forEach((vi, slot) => {
        const el = box.querySelector<HTMLElement>(`[data-lux-item="${vi}"]`)!;
        const img = el.querySelector("[data-lux-img]");
        const shade = el.querySelector("[data-lux-shade]");
        const was = luxOrder.indexOf(vi);
        const flipX = { "--sx": slot === 0 ? 1 : -1 };
        if (dir > 0 && was === 0) {
          // front card: flicked out to the left, then tucked in behind the deck
          tl.to(el, { x: -0.24 * W, y: -8, rotation: -8, scale: 0.97, duration: 0.42, ease: "power2.in" }, 0)
            .set(el, { zIndex: 0 }, 0.42)
            .to(shade, { opacity: 1, duration: 0.5, ease: "power1.out" }, 0.3)
            .to(img, { ...flipX, duration: 0.5, ease: "power2.inOut" }, 0.35)
            .to(el, { x: slotX(was, slot), y: 0, rotation: 0, scale: 1, duration: 0.62, ease: "power3.out" }, 0.42);
        } else if (dir < 0 && was === 3) {
          // back card: slips out to the right, then lands on top of the deck
          tl.to(el, { x: slotX(was, 3) + 0.24 * W, y: -8, rotation: 7, scale: 0.97, duration: 0.42, ease: "power2.in" }, 0)
            .set(el, { zIndex: 5 }, 0.42)
            .to(shade, { opacity: 0, duration: 0.45, ease: "power1.out" }, 0.4)
            .to(img, { ...flipX, duration: 0.5, ease: "power2.inOut" }, 0.35)
            .to(el, { x: slotX(was, slot), y: 0, rotation: 0, scale: 1, duration: 0.62, ease: "power3.out" }, 0.42);
        } else {
          // everyone else slides one slot, the new front lifts a touch as it arrives
          const t0 = dir > 0 ? 0.12 : 0.3;
          tl.set(el, { zIndex: 4 - slot }, dir > 0 ? 0.42 : 0)
            .to(el, { x: slotX(was, slot), duration: 0.75, ease: "power3.inOut" }, t0)
            .to(shade, { opacity: slot === 0 ? 0 : 1, duration: 0.6, ease: "power1.inOut" }, t0)
            .to(img, { ...flipX, duration: 0.6, ease: "power2.inOut" }, t0 + 0.05);
          if (slot === 0) tl.fromTo(el, { scale: 1 }, { scale: 1.015, duration: 0.35, ease: "power2.out", yoyo: true, repeat: 1 }, t0 + 0.2);
        }
      });
    },
    [luxOrder],
  );

  // once React has written the new resting slots, drop the temporary transforms
  useLayoutEffect(() => {
    if (!luxSettle.current) return;
    luxSettle.current = false;
    const items = root.current?.querySelectorAll("[data-lux-item]");
    if (items) gsap.set(items, { clearProps: "x,y,rotation,scale" });
    luxBusy.current = false;
  }, [luxOrder]);

  /* Swipe the deck: the front card follows the finger with a little rotation; past a
     threshold (or a quick flick) it continues into the move, otherwise it springs back. */
  const moveLuxRef = useRef(moveLux);
  useEffect(() => {
    moveLuxRef.current = moveLux;
  });

  /* Auto-advance the colour deck; pauses on hover, focus, drag, offscreen, hidden tab,
     reduced motion, or while the card is filtered out. Manual moves restart the timer. */
  const {
    ref: luxCellRef,
    hold: luxHold,
    bump: luxBump,
  } = useAutoplay<HTMLDivElement>(() => moveLuxRef.current(1), 2800, 600);
  const luxStep = (dir: number) => {
    moveLux(dir);
    luxBump();
  };
  const luxHoldRef = useRef(luxHold);
  useEffect(() => {
    luxHoldRef.current = luxHold;
  });
  useEffect(() => {
    const box = root.current?.querySelector<HTMLElement>("[data-lux]");
    if (!box) return;
    let x0 = 0;
    let y0 = 0;
    let dx = 0;
    let t0 = 0;
    let active = false;
    let dragging = false;
    let front: HTMLElement | null = null;
    const down = (e: PointerEvent) => {
      if (luxBusy.current || (e.pointerType === "mouse" && e.button !== 0)) return;
      active = true;
      dragging = false;
      x0 = e.clientX;
      y0 = e.clientY;
      dx = 0;
      t0 = performance.now();
      front = box.querySelector<HTMLElement>('[data-lux-item][aria-hidden="false"]');
    };
    const move = (e: PointerEvent) => {
      if (!active || !front) return;
      dx = e.clientX - x0;
      if (!dragging) {
        if (Math.abs(dx) < 6) return;
        if (Math.abs(e.clientY - y0) > Math.abs(dx)) {
          active = false;
          return;
        }
        dragging = true;
        box.setPointerCapture(e.pointerId);
        box.dataset.dragging = "";
        luxHoldRef.current("drag", true);
      }
      const r = dx > 0 ? dx * 0.35 : dx; // resist dragging the front card to the right
      gsap.set(front, { x: r, rotation: r * 0.03, y: -Math.min(6, Math.abs(r) * 0.04) });
    };
    const up = () => {
      if (!active) return;
      active = false;
      if (!dragging || !front) return;
      delete box.dataset.dragging;
      luxHoldRef.current("drag", false);
      const v = dx / Math.max(1, performance.now() - t0);
      const far = Math.abs(dx) > box.offsetWidth * 0.18 || Math.abs(v) > 0.5;
      if (far && dx < 0) moveLuxRef.current(1);
      else if (far && dx > 0) {
        gsap.to(front, { x: 0, y: 0, rotation: 0, duration: 0.35, ease: "power3.out" });
        moveLuxRef.current(-1);
      } else gsap.to(front, { x: 0, y: 0, rotation: 0, duration: 0.6, ease: "elastic.out(1, 0.6)" });
      // the hit button sits on top: swallow the click that follows a drag
      const swallow = (ev: Event) => {
        ev.stopPropagation();
        ev.preventDefault();
      };
      box.addEventListener("click", swallow, { capture: true, once: true });
      window.setTimeout(() => box.removeEventListener("click", swallow, { capture: true }), 50);
    };
    box.addEventListener("pointerdown", down);
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerup", up);
    box.addEventListener("pointercancel", up);
    return () => {
      box.removeEventListener("pointerdown", down);
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerup", up);
      box.removeEventListener("pointercancel", up);
    };
  }, []);

  /* ───────── Scroll motion ───────── */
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

          // neutral background arrives as section 03 leaves
          gsap.fromTo(
            "[data-col-bg]",
            { clipPath: "inset(6% 3% 0% 3% round 40px)" },
            { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 35%", scrub: 1 } },
          );

          // brand statement
          const brand = el.querySelector("[data-brand]");
          const tl = gsap.timeline({ defaults: { ease: "power3.out" }, scrollTrigger: { trigger: brand, start: "top 78%" } });
          tl.from("[data-brand-line]", { yPercent: 110, duration: 0.9, stagger: 0.12 })
            .fromTo(
              "[data-brand-pill]",
              { clipPath: "inset(0% 50% 0% 50% round 100px)" },
              { clipPath: "inset(0% 0% 0% 0% round 100px)", duration: 0.9, stagger: 0.15, ease: "power2.inOut" },
              0.35,
            )
            .from("[data-brand-pill] [data-pill-img]", { scale: 1.25, duration: 1.2, stagger: 0.15 }, 0.35)
            .from("[data-mini-fab]", { y: 18 * f, opacity: 0, rotation: -8, duration: 0.8, stagger: 0.1 }, 0.45)
            .from("[data-brand-sub]", { y: 16 * f, opacity: 0, duration: 0.8, stagger: 0.1 }, 0.6);

          // restrained ambient fallback for the inline images (no alternates in Figma)
          tl.add(() => {
            gsap.to("[data-brand-pill] [data-pill-img]", { scale: 1.06, duration: 3.5, yoyo: true, repeat: -1, ease: "sine.inOut", stagger: 1.7 });
          });

          gsap.to(brand, { y: -40 * f, ease: "none", scrollTrigger: { trigger: brand, start: "top 30%", end: "bottom top", scrub: 1.1 } });

          // all-products header
          gsap
            .timeline({ defaults: { ease: "power3.out" }, scrollTrigger: { trigger: "[data-ap-head]", start: "top 80%" } })
            .from("[data-ap-line]", { yPercent: 110, duration: 0.9 })
            .from("[data-ap-sub]", { y: 14 * f, opacity: 0, duration: 0.7 }, 0.15)
            .from("[data-ap-pills] .pill", { y: 12 * f, opacity: 0, duration: 0.5, stagger: 0.05 }, 0.2);

          // row-by-row reveals with image masks
          (gsap.utils.toArray(el.querySelectorAll("[data-row]")) as HTMLElement[]).forEach((row) => {
            const cards = row.querySelectorAll("[data-pcard]");
            const rtl = gsap.timeline({ scrollTrigger: { trigger: row, start: "top 82%" } });
            cards.forEach((c, i) => {
              const t0 = i * 0.12;
              rtl
                .from(c.querySelectorAll("[data-pc-text]"), { y: 16 * f, opacity: 0, duration: 0.7, stagger: 0.06, ease: "power3.out" }, t0)
                .fromTo(
                  c.querySelector("[data-pc-media]"),
                  { clipPath: "inset(100% 0% 0% 0% round 24px)" },
                  { clipPath: "inset(0% 0% 0% 0% round 24px)", duration: 0.9, ease: "power2.inOut", clearProps: "clipPath" },
                  t0 + 0.15,
                )
                .from(c.querySelector(".pcard__foot"), { scale: 0.6, opacity: 0, duration: 0.5, ease: "back.out(2)" }, t0 + 0.55);
            });
            rtl.from(row.querySelectorAll("[data-row-arrows]"), { opacity: 0, y: 10, duration: 0.6, ease: "power3.out" }, 0.4);
          });
        },
      );
      return () => mm.revert();
    },
    { scope: root },
  );

  const [r1] = ROWS;
  const lux = r1[2];
  const luxShown = isOn(lux);
  useEffect(() => {
    luxHold("filtered", !luxShown);
  }, [luxShown, luxHold]);
  const row2Items = row2.map((id) => ROWS[1].find((p) => p.id === id)!);

  return (
    <section className="col" ref={root} aria-label="Collection">
      <div className="col__bg" data-col-bg aria-hidden />
      <div className="col__inner">
        {/* 04 — Brand statement */}
        <div className="brand" data-brand>
          <h2 className="brand__title">
            <span className="line-mask brand__line">
              <span data-brand-line>
                Elevate your{" "}
                <span className="ipill" data-brand-pill>
                  <span className="ipill__in">
                    <span className="ipill__anim" data-pill-img>
                      <Pic src="/img/fabric-1-blue.webp" sizes="160px" />
                      <Pic src="/img/bs-pill-1.webp" crop={{ w: 100, h: 328.12, l: 0, t: -33.75 }} sizes="160px" />
                    </span>
                  </span>
                </span>{" "}
                everyday
              </span>
            </span>
            <span className="line-mask brand__line">
              <span data-brand-line>
                look with <span className="serif-italic">effortless</span>
              </span>
            </span>
            <span className="line-mask brand__line">
              <span data-brand-line>
                <span className="mini-fab" aria-hidden>
                  <span className="mini-fab__layer mini-fab__layer--pink" data-mini-fab>
                    <span className="mini-fab__shape">
                      <Pic src="/img/fabric-2-pink.webp" sizes="80px" />
                    </span>
                  </span>
                  <span className="mini-fab__layer mini-fab__layer--green" data-mini-fab>
                    <span className="mini-fab__shape">
                      <Pic src="/img/fabric-3-green.webp" sizes="60px" />
                    </span>
                  </span>
                </span>
                elegance{" "}
                <span className="ipill" data-brand-pill>
                  <span className="ipill__in">
                    <span className="ipill__anim" data-pill-img>
                      <Pic src="/img/fabric-1-blue.webp" sizes="160px" />
                      <Pic src="/img/b2-back-right.webp" crop={{ w: 100, h: 328.12, l: 0, t: -18.56 }} sizes="160px" />
                    </span>
                  </span>
                </span>
              </span>
            </span>
          </h2>
          <div className="brand__sub">
            <p data-brand-sub>Experience Comfort and Style That Lasts</p>
            <p data-brand-sub className="brand__sub-muted">
              Our hijabs use fabrics for comfort.
            </p>
          </div>
        </div>

        {/* 05 — All products */}
        <div className="ap" id="all-products" tabIndex={-1}>
          <div className="ap__head" data-ap-head>
            <div>
              <h2 className="h2">
                <span className="line-mask">
                  <span data-ap-line>Our all products</span>
                </span>
              </h2>
              <p className="lead" data-ap-sub>
                Our products bring elegance to your life.
              </p>
            </div>
            <div className="ap__pills pill-group" role="group" aria-label="Filter products by category" data-ap-pills ref={pillsRef}>
              <span className="pill-ind" aria-hidden />
              {PILL_ROWS.map((row, i) => (
                <div key={i} className="ap__pill-row">
                  {row.map((c) => (
                    <button key={c} type="button" className="pill pill--soft pill--sm" aria-pressed={cat === c} onClick={() => choose(c)}>
                      {c}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="ap__grid" aria-live="polite">
            <div className="ap__row ap__row--1" data-row="1">
              {r1.slice(0, 2).map((p) => (
                <div key={p.id} className="ap__cell" hidden={!isOn(p)} data-pcell>
                  <ProductCard p={p} />
                </div>
              ))}
              <div className="ap__arrows ap__arrows--mid" data-row-arrows hidden={!isOn(lux)}>
                <Arrows label={`${lux.name} colours`} onPrev={() => luxStep(-1)} onNext={() => luxStep(1)} />
              </div>
              <div className="ap__cell ap__cell--wide" hidden={!isOn(lux)} data-pcell ref={luxCellRef}>
                <ProductCard p={lux} variant={luxOrder[0]}>
                  <LuxStack p={lux} order={luxOrder} onMove={luxStep} />
                </ProductCard>
              </div>
            </div>
            <div className="ap__row ap__row--2" data-row="2">
              {row2Items.map((p) => (
                <div key={p.id} className="ap__cell" hidden={!isOn(p)} data-pcell>
                  <ProductCard p={p} />
                </div>
              ))}
              <div className="ap__arrows ap__arrows--end" data-row-arrows hidden={!row2Items.some(isOn)}>
                <Arrows label="Square collection" onPrev={() => rotateRow2(-1)} onNext={() => rotateRow2(1)} />
              </div>
            </div>
            {!ROWS.flat().some(isOn) && (
              <div className="ap__empty" role="status">
                <p>New {cat.toLowerCase()} pieces are coming soon.</p>
                <button type="button" className="pill pill--soft pill--sm" onClick={() => choose("All products")}>
                  Show all products
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
