"use client";

import { useCallback, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { useGSAP } from "@gsap/react";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { Why } from "./Why";
import { Featured } from "./Featured";
import { Collection } from "./Collection";
import { Seasonal } from "./Seasonal";
import { Footer } from "./Footer";
import { CartProvider, useCart } from "../shop/cart";

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, useGSAP);

const EASE = "power3.out";
const EASE_2 = "power2.inOut";
const SCRUB = 1.2;

/** Layer offsets of the hero fabric stack (local px) and the bento stack,
 * expressed in hero units, so the flight ends exactly on the bento layout. */
const HERO_LAYER_Y = [93.05, 52, 0];
const BENTO_LAYER_Y_IN_HERO_UNITS = [86.43, 59.9, 0].map((v) => (v * 300.93) / 279.514);

export function Landing() {
  return (
    <CartProvider>
      <LandingInner />
    </CartProvider>
  );
}

function LandingInner() {
  const cart = useCart();
  const root = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<string | null>(null);

  const onSelect = useCallback((id: string) => setSelected((s) => (s === id ? null : id)), []);

  const { contextSafe } = useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const one = <T extends Element = HTMLElement>(sel: string) => root.current!.querySelector<T>(sel)!;
      const html = document.documentElement;

      /* ───────── Sticky / compact navigation (every mode) ───────── */
      const nav = one<HTMLElement>("[data-nav]");
      let navState = "top";
      const setNav = (s: string) => {
        if (s !== navState) {
          navState = s;
          nav.dataset.state = s;
        }
      };
      const navST = ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate(self) {
          const y = self.scroll();
          if (y < 24) setNav("top");
          else if (self.direction === 1 && y > 180) setNav("compact");
          else if (self.direction === -1) setNav("sticky");
          else if (navState === "top") setNav("sticky");
        },
      });

      const mm = gsap.matchMedia();

      mm.add(
        {
          desktop: "(min-width: 1024px)",
          tablet: "(min-width: 768px) and (max-width: 1023px)",
          mobile: "(max-width: 767px)",
          reduce: "(prefers-reduced-motion: reduce)",
          fine: "(hover: hover) and (pointer: fine)",
        },
        (ctx) => {
          const { desktop, tablet, mobile, reduce, fine } = ctx.conditions as Record<string, boolean>;
          html.classList.add("motion-ready");
          if (reduce) {
            // Everything is already in its resting state; only bento tap states remain.
            return;
          }

          // distance factor: full on desktop, reduced on tablet, ~50% on mobile
          const f = desktop ? 1 : tablet ? 0.65 : 0.5;

          /* ───────── Hero entrance master timeline ───────── */
          const hero = one<HTMLElement>("[data-hero]");
          const item = (n: string) => one<HTMLElement>(`[data-item="${n}"]`);
          const enter = (n: string) => item(n).querySelector<HTMLElement>("[data-enter]")!;
          const heroFabLayers = q('[data-fab="hero"] [data-fab-layer]') as HTMLElement[];
          const heroFabEnter = heroFabLayers.map((l) => l.querySelector<HTMLElement>("[data-fab-enter]")!);

          const ambient: gsap.core.Tween[] = [];

          const intro = gsap.timeline({ defaults: { ease: EASE } });
          intro
            .from(q("[data-nav-item]"), { y: -16, autoAlpha: 0, duration: 0.5, stagger: 0.05 }, 0)
            .from(q("[data-hero-badge]"), { x: -40 * f, autoAlpha: 0, duration: 0.7 }, 0.2)
            .from(q("[data-hero-line]"), { yPercent: 110, duration: 0.9, stagger: 0.12 }, 0.28)
            .from(q("[data-hero-desc], [data-hero-cta]"), { y: 24 * f, autoAlpha: 0, duration: 0.7, stagger: 0.1 }, 0.5)
            .from(
              enter("phone"),
              { scale: 0.9, autoAlpha: 0, rotation: -3, y: 50 * f, duration: 1, ease: "power3.out" },
              0.45,
            )
            .from([enter("l1"), enter("l2"), enter("glass")], { x: -70 * f, autoAlpha: 0, duration: 0.85, stagger: 0.09 }, 0.68)
            .from([enter("r2"), enter("r1")], { x: 70 * f, autoAlpha: 0, duration: 0.85, stagger: 0.09 }, 0.78)
            .from(
              [...heroFabEnter],
              { y: (i: number) => (2 - i) * 18 + 28, autoAlpha: 0, duration: 0.75, stagger: 0.1 },
              0.82,
            )
            .from(q("[data-glow-enter]"), { autoAlpha: 0, scale: 0.85, duration: 1.2, ease: EASE_2 }, 0.5)
            .from(
              [enter("value"), ...q(".hero__stage [data-info-text]"), ...q("[data-mobile-info] .m-info")],
              { y: 20 * f, autoAlpha: 0, duration: 0.7, stagger: 0.08 },
              1.05,
            );

          /* ───────── Ambient loops (start after the intro) ───────── */
          const startAmbient = () => {
            const phoneFloat = item("phone").querySelector("[data-float]")!;
            ambient.push(
              gsap.to(phoneFloat, { y: -8 * f, rotation: 1.2, duration: 3, ease: "sine.inOut", yoyo: true, repeat: -1 }),
            );
            const cards = ["l1", "l2", "glass", "r1", "r2", "value"];
            cards.forEach((n, i) => {
              const el = item(n).querySelector("[data-float]")!;
              ambient.push(
                gsap.to(el, {
                  y: (i % 2 ? 7 : -7) * f,
                  duration: 2.6 + i * 0.35,
                  ease: "sine.inOut",
                  yoyo: true,
                  repeat: -1,
                  delay: i * 0.27,
                }),
              );
            });
            heroFabLayers.forEach((l, i) => {
              const t = gsap.to(l.querySelector("[data-fab-float]"), {
                y: -(3 + i * 2.5) * f,
                duration: 2.4 + i * 0.45,
                ease: "sine.inOut",
                yoyo: true,
                repeat: -1,
              });
              ambient.push(t);
            });
            ambient.push(
              gsap.to(q("[data-glow-a]"), {
                x: 34,
                y: -22,
                scale: 1.08,
                opacity: 0.8,
                duration: 5,
                ease: "sine.inOut",
                yoyo: true,
                repeat: -1,
              }),
              gsap.to(q("[data-glow-b]"), {
                x: -28,
                y: 20,
                scale: 1.14,
                opacity: 0.85,
                duration: 4.5,
                ease: "sine.inOut",
                yoyo: true,
                repeat: -1,
                delay: 0.8,
              }),
            );
            // pause every loop while the hero is off-screen
            ScrollTrigger.create({
              trigger: hero,
              start: "top bottom",
              end: "bottom top",
              onToggle: (s) => ambient.forEach((t) => (s.isActive ? t.resume() : t.pause())),
            });
          };
          intro.eventCallback("onComplete", startAmbient);

          /* ───────── Cursor interactions (fine pointers only) ───────── */
          if (fine && !mobile) {
            const tilt = item("phone").querySelector("[data-tilt]")!;
            gsap.set(tilt, { transformPerspective: 1400 });
            const rx = gsap.quickTo(tilt, "rotationX", { duration: 0.9, ease: EASE });
            const ry = gsap.quickTo(tilt, "rotationY", { duration: 0.9, ease: EASE });
            const depth: Record<string, number> = { l1: 16, l2: 11, glass: 8, r1: 10, r2: 15 };
            const px = Object.entries(depth).map(([n, d]) => {
              const el = item(n).querySelector("[data-parallax]")!;
              return {
                d: d * f,
                x: gsap.quickTo(el, "x", { duration: 1.1, ease: EASE }),
                y: gsap.quickTo(el, "y", { duration: 1.1, ease: EASE }),
              };
            });
            const maxTilt = desktop ? 7 : 4;
            const onMove = (e: PointerEvent) => {
              const r = hero.getBoundingClientRect();
              const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
              const ny = ((e.clientY - r.top) / Math.min(r.height, window.innerHeight)) * 2 - 1;
              ry(gsap.utils.clamp(-1, 1, nx) * maxTilt);
              rx(gsap.utils.clamp(-1, 1, -ny) * (maxTilt * 0.75));
              px.forEach((p) => {
                p.x(nx * p.d);
                p.y(ny * p.d * 0.6);
              });
            };
            const onLeave = () => {
              rx(0);
              ry(0);
              px.forEach((p) => {
                p.x(0);
                p.y(0);
              });
            };
            hero.addEventListener("pointermove", onMove);
            hero.addEventListener("pointerleave", onLeave);

            // magnetic Shop Now
            const cta = one<HTMLElement>("[data-magnetic]");
            const mx = gsap.quickTo(cta, "x", { duration: 0.5, ease: EASE });
            const my = gsap.quickTo(cta, "y", { duration: 0.5, ease: EASE });
            const onCtaMove = (e: PointerEvent) => {
              const r = cta.getBoundingClientRect();
              mx((e.clientX - (r.left + r.width / 2)) * 0.28);
              my((e.clientY - (r.top + r.height / 2)) * 0.32);
            };
            const onCtaLeave = () => {
              mx(0);
              my(0);
            };
            cta.addEventListener("pointermove", onCtaMove);
            cta.addEventListener("pointerleave", onCtaLeave);

            // Card 04: exchange prominence of the two photos
            const c4 = one<HTMLElement>('[data-bento="04"]');
            const c4front = c4.querySelector<HTMLElement>('[data-piece="front"]')!;
            const c4back = c4.querySelector<HTMLElement>('[data-piece="back"]')!;
            const swap = gsap
              .timeline({ paused: true, defaults: { duration: 0.5, ease: "power2.inOut" } })
              .to(c4front.querySelector("[data-art-hover]"), { x: 46, y: 10, rotation: 7, scale: 0.96 }, 0)
              .to(c4back.querySelector("[data-art-hover]"), { x: -14, y: -6, rotation: 4, scale: 1.04 }, 0)
              .set(c4back, { zIndex: 3 }, 0.25)
              .to(c4front.querySelector("[data-art-hover]"), { x: 30, y: 14, rotation: 9, duration: 0.3 }, 0.5)
              .to(c4back.querySelector("[data-art-hover]"), { x: 8, y: -2, rotation: 8, scale: 1.05, duration: 0.3 }, 0.5);
            const c4enter = () => swap.timeScale(1).play();
            const c4leave = () => swap.timeScale(1.25).reverse();
            c4.addEventListener("pointerenter", c4enter);
            c4.addEventListener("pointerleave", c4leave);

            return () => {
              hero.removeEventListener("pointermove", onMove);
              hero.removeEventListener("pointerleave", onLeave);
              cta.removeEventListener("pointermove", onCtaMove);
              cta.removeEventListener("pointerleave", onCtaLeave);
              c4.removeEventListener("pointerenter", c4enter);
              c4.removeEventListener("pointerleave", c4leave);
            };
          }
        },
      );

      /* ───────── Scroll-driven hero + fabric flight + bento (separate context so the
         cursor cleanup above can return early) ───────── */
      mm.add(
        {
          desktop: "(min-width: 1024px)",
          tablet: "(min-width: 768px) and (max-width: 1023px)",
          mobile: "(max-width: 767px)",
          reduce: "(prefers-reduced-motion: reduce)",
        },
        (ctx) => {
          const { desktop, tablet, reduce } = ctx.conditions as Record<string, boolean>;
          if (reduce) return;
          const f = desktop ? 1 : tablet ? 0.65 : 0.5;
          const hero = one<HTMLElement>("[data-hero]");
          const item = (n: string) => one<HTMLElement>(`[data-item="${n}"]`);
          const scrollEl = (n: string) => item(n).querySelector<HTMLElement>("[data-scroll]")!;

          /* Hero parallax, scrubbed by scroll progress through the hero */
          if (!ctx.conditions!.mobile) {
            const st = { trigger: hero, start: "top top", end: "bottom top", scrub: SCRUB };
            const tl = gsap.timeline({ scrollTrigger: st, defaults: { ease: "none" } });
            tl.to(".hero__head", { y: -56 * f, duration: 1 }, 0)
              .to(".hero__head", { autoAlpha: 0, duration: 0.55 }, 0.12)
              .to(scrollEl("phone"), { y: 90 * f, scale: 0.85, skewX: -8, duration: 1 }, 0)
              .to(scrollEl("l1"), { y: -80 * f, x: -36 * f, duration: 1 }, 0)
              .to(scrollEl("l2"), { y: -60 * f, x: -24 * f, duration: 1 }, 0)
              .to(scrollEl("glass"), { y: -44 * f, x: -12 * f, duration: 1 }, 0)
              .to(scrollEl("value"), { y: -56 * f, x: -20 * f, duration: 1 }, 0)
              .to(scrollEl("r1"), { y: -50 * f, x: 18 * f, duration: 1 }, 0)
              .to(scrollEl("r2"), { y: -78 * f, x: 34 * f, duration: 1 }, 0)
              .to(".hero__stage [data-info-scroll]", { y: -40 * f, autoAlpha: 0, duration: 0.6 }, 0.25)
              .to("[data-glow-scroll]", { scale: 1.3, autoAlpha: 0, duration: 1, ease: "power1.in" }, 0);
          } else {
            // mobile: a single light parallax on the phone
            gsap.to(scrollEl("phone"), {
              y: 40,
              scale: 0.94,
              ease: "none",
              scrollTrigger: { trigger: ".hero__stage-wrap", start: "top 40%", end: "bottom top", scrub: SCRUB },
            });
          }

          /* Hero fabric: separation, then the shared-element flight into card 01 */
          const flight = one<HTMLElement>("[data-fab-flight]");
          const heroSlot = one<HTMLElement>("[data-hero-fabric-slot]");
          const bentoSlot = one<HTMLElement>("[data-bento-fabric-slot]");
          const bentoCard = one<HTMLElement>('[data-bento="01"]');
          const heroSep = (q('[data-fab="hero"] [data-fab-sep]') as HTMLElement[]).slice();
          const bentoLayers = q('[data-fab="bento"] [data-fab-layer]') as HTMLElement[];
          const bentoEnter = bentoLayers.map((l) => l.querySelector<HTMLElement>("[data-fab-enter]")!);

          if (desktop) {
            const geom = { x: 0, y: 0, s: 1 };
            // heroSlot and bentoSlot are never transformed by this file (only their
            // children are), so their rects give the true source/destination.
            const measure = () => {
              const a = heroSlot.getBoundingClientRect();
              const b = bentoSlot.getBoundingClientRect();
              const k = a.width / heroSlot.offsetWidth || 1; // hero canvas scale
              const cardY = Number(gsap.getProperty(bentoCard, "y")) || 0;
              geom.x = (b.left - a.left) / k;
              geom.y = (b.top - cardY - a.top) / k;
              geom.s = b.width / a.width;
            };
            measure();

            const fabFloatEls = q('[data-fab="hero"] [data-fab-float]');
            let settled = false;
            const fabFloatSettle = (on: boolean) => {
              if (on === settled) return;
              settled = on;
              const loops = gsap.getTweensOf(fabFloatEls).filter((t) => t.repeat() === -1);
              if (on) {
                loops.forEach((t) => t.pause());
                gsap.to(fabFloatEls, { y: 0, duration: 0.5, ease: EASE });
              } else {
                // loops start from y:0, so restarting them is seamless
                loops.forEach((t) => t.progress(0).resume());
              }
            };

            gsap.set(bentoEnter, { autoAlpha: 0 });
            const journey = gsap.timeline({
              defaults: { ease: "none" },
              scrollTrigger: {
                trigger: heroSlot,
                start: "top 30%",
                endTrigger: bentoSlot,
                end: "center 58%",
                scrub: SCRUB,
                invalidateOnRefresh: true,
                onRefreshInit: measure,
                onUpdate(self) {
                  // settle the ambient float while the swatches travel so they land exactly
                  const travelling = self.progress > 0.12;
                  fabFloatSettle(travelling);
                },
              },
            });

            journey
              // 1. layers drift apart while the hero leaves
              .to(heroSep[0], { y: 26, duration: 0.3, ease: "sine.inOut" }, 0)
              .to(heroSep[2], { y: -24, duration: 0.3, ease: "sine.inOut" }, 0)
              .to(heroSep[1], { y: 2, duration: 0.3, ease: "sine.inOut" }, 0)
              // 2. travel: position, scale and a soft arc of rotation
              // x leads (so the swatches clear the centred heading early), y follows the page
              // x: glide along the left margin past the centred heading, then dock
              .to(flight, { x: () => geom.x - 230, duration: 0.36, ease: "power2.inOut" }, 0.12)
              .to(flight, { x: () => geom.x, duration: 0.26, ease: "power2.inOut" }, 0.56)
              .to(flight, { y: () => geom.y, duration: 0.85, ease: "power1.inOut" }, 0.12)
              .to(flight, { scale: () => geom.s, duration: 0.6, ease: EASE_2 }, 0.3)
              .to(flight, { rotation: -6, duration: 0.35, ease: "sine.out" }, 0.12)
              .to(flight, { rotation: 0, duration: 0.45, ease: "sine.inOut" }, 0.5)
              // 3. assemble into the bento card's arrangement
              .to(heroSep[0], { y: BENTO_LAYER_Y_IN_HERO_UNITS[0] - HERO_LAYER_Y[0], duration: 0.25, ease: "power2.out" }, 0.72)
              .to(heroSep[1], { y: BENTO_LAYER_Y_IN_HERO_UNITS[1] - HERO_LAYER_Y[1], duration: 0.25, ease: "power2.out" }, 0.72)
              .to(heroSep[2], { y: 0, duration: 0.25, ease: "power2.out" }, 0.72)
              // 4. hand-off: identical position, so the swap is invisible
              .to(flight, { autoAlpha: 0, duration: 0.001 }, 0.999)
              .to(bentoEnter, { autoAlpha: 1, duration: 0.001 }, 0.999);
          } else {
            // tablet & mobile: no flight. Hero layers just separate gently; bento layers assemble on reveal.
            gsap
              .timeline({ scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: SCRUB } })
              .to(heroSep[0], { y: 18 * f, ease: "none" }, 0)
              .to(heroSep[2], { y: -18 * f, ease: "none" }, 0);
            gsap.from(bentoEnter, {
              y: (i: number) => (2 - i) * -22 - 30,
              autoAlpha: 0,
              duration: 0.8,
              stagger: { each: 0.12, from: "end" },
              ease: EASE,
              scrollTrigger: { trigger: bentoCard, start: "top 78%" },
            });
          }

          /* ───────── Section 02 — heading + bento reveals ───────── */
          const why = one<HTMLElement>("[data-why]");
          gsap
            .timeline({ defaults: { ease: EASE }, scrollTrigger: { trigger: why, start: "top 72%" } })
            .from("[data-why-eyebrow]", { y: 14 * f, autoAlpha: 0, duration: 0.7 })
            .from("[data-why-line]", { yPercent: 110, duration: 0.9, stagger: 0.12 }, 0.12);

          const D = 40 * f;
          (q("[data-bento-row]") as HTMLElement[]).forEach((row) => {
            const cards = row.querySelectorAll<HTMLElement>("[data-bento]");
            const tl = gsap.timeline({ defaults: { ease: EASE }, scrollTrigger: { trigger: row, start: "top 85%" } });
            tl.from(cards, { y: D, autoAlpha: 0, duration: 0.8, stagger: 0.12 }, 0);
            cards.forEach((card, i) => {
              const id = card.dataset.bento!;
              const art = (name: string) => card.querySelector<HTMLElement>(`[data-piece="${name}"] [data-art]`)!;
              const t0 = 0.15 + i * 0.12;
              if (id === "02") {
                tl.from(art("back-l"), { autoAlpha: 0, x: -24 * f, rotation: 6, duration: 0.8 }, t0)
                  .from(art("back-r"), { autoAlpha: 0, x: 24 * f, rotation: -6, duration: 0.8 }, t0 + 0.06)
                  .from(art("front"), { autoAlpha: 0, y: 36 * f, x: 18 * f, rotation: 7, duration: 0.9 }, t0 + 0.22);
              } else if (id === "04" || id === "06") {
                tl.from(art("back"), { autoAlpha: 0, y: 24 * f, rotation: -6, duration: 0.8 }, t0)
                  .from(
                    art("front"),
                    id === "04"
                      ? { autoAlpha: 0, y: 30 * f, x: 26 * f, rotation: 8, duration: 0.9 }
                      : { autoAlpha: 0, y: 26 * f, scale: 0.92, duration: 0.9 },
                    t0 + 0.18,
                  );
              } else if (id === "05") {
                tl.from(art("fab-blue"), { autoAlpha: 0, x: -36 * f, duration: 0.8 }, t0)
                  .from(art("fab-pink"), { autoAlpha: 0, x: 36 * f, y: 18 * f, duration: 0.8 }, t0 + 0.08)
                  .from(art("img1"), { autoAlpha: 0, y: -34 * f, duration: 0.8 }, t0 + 0.16)
                  .from(art("img2"), { autoAlpha: 0, scale: 0.86, duration: 0.85 }, t0 + 0.24)
                  .from(art("img3"), { autoAlpha: 0, x: 30 * f, y: 10 * f, duration: 0.8 }, t0 + 0.32);
              }
            });
          });
        },
      );

      // Tap equivalents on touch devices
      const onTap = (e: Event) => {
        const card = (e.target as HTMLElement).closest<HTMLElement>("[data-bento]");
        if (!card || window.matchMedia("(hover: hover)").matches) return;
        const on = !card.hasAttribute("data-tapped");
        q("[data-bento][data-tapped]").forEach((c) => c.removeAttribute("data-tapped"));
        if (on) card.setAttribute("data-tapped", "");
      };
      root.current!.addEventListener("click", onTap);

      // Recalculate geometry once fonts and images have settled.
      const refresh = () => ScrollTrigger.refresh();
      document.fonts?.ready.then(refresh);
      window.addEventListener("load", refresh);

      return () => {
        navST.kill();
        mm.revert();
        root.current?.removeEventListener("click", onTap);
        window.removeEventListener("load", refresh);
      };
    },
    { scope: root },
  );

  // Smooth in-page navigation for every "#section" link (no scroll hijacking).
  const scrollToShop = contextSafe((e: React.MouseEvent<HTMLElement>) => {
    if (e.defaultPrevented) return;
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[href^='#']");
    const id = a?.getAttribute("href")?.slice(1);
    const target = id ? document.getElementById(id) : null;
    if (!a || !target) return;
    e.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.to(window, {
      scrollTo: { y: target, offsetY: id === "top" ? 0 : 72 },
      duration: reduce ? 0 : 1.2,
      ease: EASE_2,
    });
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  });

  // Hero glass card: the bag only reacts once the cart has really accepted it.
  const onAddToBag = useCallback(() => {
    cart.add({ id: "hero-pick", name: "Alvee Instant", price: 129000 }).catch(() => {
      const btn = document.querySelector(".glass-card__add");
      if (btn) gsap.fromTo(btn, { x: -4 }, { x: 0, duration: 0.4, ease: "elastic.out(1, 0.3)" });
    });
  }, [cart]);

  return (
    <div ref={root} onClick={scrollToShop}>
      <Header />
      <main>
        <Hero selected={selected} onSelect={onSelect} onAddToBag={onAddToBag} />
        <Why />
        <Featured />
        <Collection />
        <Seasonal />
      </main>
      <Footer />
    </div>
  );
}
