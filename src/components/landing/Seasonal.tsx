"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Pic } from "./Pic";
import { Arrows } from "../shop/Arrows";
import { attachSwipe, useAutoplay } from "../shop/useAutoplay";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/* Figma ships one main image; the extra slides reuse this section's own
 * original fabric photography (reported as a missing-asset fallback). */
const MAIN = [
  { src: "/img/se-main.webp", alt: "Lilac and blush seasonal scarves draped over cream plinths" },
  { src: "/img/se-layer-top.webp", alt: "Close-up of blush rose-jacquard fabric" },
  { src: "/img/se-layer-mid.webp", alt: "Close-up of lilac rose-jacquard fabric" },
];

const MODELS = [
  { kind: "photo" as const, src: "/img/b4-front.webp", alt: "Model in a printed satin scarf in the desert" },
  { kind: "cut" as const, src: "/img/b6-front.webp", bg: "#efd9d4", alt: "Model in a patterned brown hijab" },
  { kind: "cut" as const, src: "/img/ap-silk.webp", bg: "#f9f0ee", alt: "Model in a floral square silk hijab" },
];

const LAYERS = [
  { key: "bottom", src: "/img/se-layer-bottom.webp", ml: 1.41, mt: 75 },
  { key: "mid", src: "/img/se-layer-mid.webp", ml: 0, mt: 39.43 },
  { key: "top", src: "/img/se-layer-top.webp", ml: 2, mt: 0, shadow: true },
];

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Curtain-wipe carousel: the incoming slide is unveiled from the travel side. */
function useWipe(count: number, rootSel: string, mode: "curtain" | "vertical") {
  const [index, setIndex] = useState(0);
  const busy = useRef(false);
  const cur = useRef(0);

  const go = useCallback(
    (dir: number) => {
      const box = document.querySelector<HTMLElement>(rootSel);
      if (!box || busy.current) return;
      const n = (cur.current + dir + count) % count;
      const slides = box.querySelectorAll<HTMLElement>("[data-slide]");
      const inEl = slides[n];
      const outEl = slides[cur.current];
      cur.current = n;
      setIndex(n);
      if (reduced()) {
        slides.forEach((s, i) => gsap.set(s, { autoAlpha: i === n ? 1 : 0, zIndex: i === n ? 2 : 1, clipPath: "none" }));
        return;
      }
      busy.current = true;
      slides.forEach((s) => s !== inEl && s !== outEl && gsap.set(s, { zIndex: 0, autoAlpha: 0 }));
      gsap.set(outEl, { zIndex: 1 });
      const from =
        mode === "curtain"
          ? dir > 0
            ? "inset(0% 0% 0% 100% round 24px)"
            : "inset(0% 100% 0% 0% round 24px)"
          : dir > 0
            ? "inset(100% 0% 0% 0% round 24px)"
            : "inset(0% 0% 100% 0% round 24px)";
      gsap
        .timeline({
          onComplete: () => {
            gsap.set(outEl, { autoAlpha: 0, zIndex: 0 });
            gsap.set(outEl.querySelector("[data-slide-img]"), { clearProps: "transform" });
            busy.current = false;
          },
        })
        .set(inEl, { autoAlpha: 1, zIndex: 2 })
        .fromTo(inEl, { clipPath: from }, { clipPath: "inset(0% 0% 0% 0% round 24px)", duration: mode === "curtain" ? 0.95 : 0.8, ease: "power2.inOut" }, 0)
        .fromTo(inEl.querySelector("[data-slide-img]"), mode === "curtain" ? { xPercent: 8 * dir, scale: 1.08 } : { yPercent: 8 * dir, scale: 1.06 }, { xPercent: 0, yPercent: 0, scale: 1, duration: 1.1, ease: "power3.out" }, 0)
        .to(outEl.querySelector("[data-slide-img]"), mode === "curtain" ? { xPercent: -6 * dir, duration: 0.95, ease: "power2.inOut" } : { yPercent: -6 * dir, duration: 0.8, ease: "power2.inOut" }, 0);
    },
    [count, rootSel, mode],
  );
  return { index, go };
}

export function Seasonal() {
  const root = useRef<HTMLElement>(null);
  const main = useWipe(MAIN.length, "[data-sea-main]", "curtain");
  const model = useWipe(MODELS.length, "[data-sea-model]", "vertical");
  const { go: mainGo } = main;
  const { go: modelGo } = model;
  const { ref: mainRef, hold: mainHold, bump: mainBump, userPaused: mainPaused, setUserPaused: setMainPaused } = useAutoplay<HTMLDivElement>(() => mainGo(1), 3800);
  // the secondary carousel runs on a different phase
  const { ref: modelRef, hold: modelHold, bump: modelBump, userPaused: modelPaused, setUserPaused: setModelPaused } = useAutoplay<HTMLDivElement>(() => modelGo(1), 3800, 1900);

  useEffect(() => {
    const a = mainRef.current;
    const b = modelRef.current;
    const offs = [
      a && attachSwipe(a, (d) => (mainGo(d), mainBump()), (on) => mainHold("drag", on)),
      b && attachSwipe(b, (d) => (modelGo(d), modelBump()), (on) => modelHold("drag", on)),
    ];
    return () => offs.forEach((o) => o && o());
  }, [mainRef, modelRef, mainGo, modelGo, mainBump, modelBump, mainHold, modelHold]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        {
          desktop: "(min-width: 1024px)",
          mobile: "(max-width: 767px)",
          reduce: "(prefers-reduced-motion: reduce)",
          fine: "(hover: hover) and (pointer: fine)",
        },
        (ctx) => {
          const { desktop, mobile, reduce, fine } = ctx.conditions as Record<string, boolean>;
          if (reduce) return;
          const f = desktop ? 1 : mobile ? 0.5 : 0.7;
          const el = root.current!;

          const tl = gsap.timeline({ defaults: { ease: "power3.out" }, scrollTrigger: { trigger: el, start: "top 72%" } });
          tl.from("[data-sea-eyebrow]", { y: 14 * f, autoAlpha: 0, duration: 0.7 })
            .from("[data-sea-line]", { yPercent: 110, duration: 0.9, stagger: 0.12 }, 0.1)
            .from("[data-sea-desc]", { y: 16 * f, autoAlpha: 0, duration: 0.8 }, 0.35)
            .fromTo(
              "[data-sea-main-enter]",
              { clipPath: "inset(0% 100% 0% 0% round 24px)" },
              { clipPath: "inset(0% 0% 0% 0% round 24px)", duration: 1.1, ease: "power2.inOut", clearProps: "clipPath" },
              0.15,
            )
            .from("[data-sea-main-enter] [data-slide-img]", { scale: 1.12, duration: 1.4 }, 0.15)
            .from("[data-sea-model-enter]", { y: 70 * f, autoAlpha: 0, duration: 1 }, 0.4)
            .from("[data-sea-arrows]", { autoAlpha: 0, y: 10, duration: 0.6, stagger: 0.1 }, 0.9);

          // fabric stack assembles from an exploded state
          const layers = gsap.utils.toArray<HTMLElement>("[data-sea-layer-enter]");
          gsap
            .timeline({ scrollTrigger: { trigger: "[data-sea-fabric]", start: "top 85%" } })
            .from(layers, { y: (i) => [70, 20, -40][i] * f, autoAlpha: 0, rotation: (i) => [-6, 4, -3][i], duration: 1, stagger: 0.12, ease: "power3.out" })
            .from("[data-sea-caption] p", { y: 14 * f, autoAlpha: 0, duration: 0.7, stagger: 0.1, ease: "power3.out" }, 0.4)
            .fromTo(
              "[data-sea-display-enter]",
              { clipPath: "inset(100% 0% 0% 0% round 24px)" },
              { clipPath: "inset(0% 0% 0% 0% round 24px)", duration: 1, ease: "power2.inOut", clearProps: "clipPath" },
              0.1,
            )
            .add(() => {
              // ambient float, each layer on its own phase
              layers.forEach((l, i) => {
                const fl = l.querySelector("[data-sea-float]");
                gsap.to(fl, { y: [-5, 4, -7][i], duration: 2.6 + i * 0.5, yoyo: true, repeat: -1, ease: "sine.inOut", delay: i * 0.3 });
              });
            });

          // parallax (wrappers separate from the entrance wrappers)
          const par = (sel: string, d: number) =>
            gsap.fromTo(sel, { y: d * f }, { y: -d * f, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1.1 } });
          par("[data-par='main']", 25);
          par("[data-par='model']", 20);
          par("[data-par='fabric']", 28);
          par("[data-par='display']", 18);

          if (fine) {
            // exploded hover on the fabric stack
            const stack = el.querySelector<HTMLElement>("[data-sea-fabric]")!;
            const seps = stack.querySelectorAll("[data-sea-sep]");
            const open = () => gsap.to(seps, { y: (i) => [26, 0, -26][i], rotation: (i) => [-3, 0, 3][i], duration: 0.6, ease: "power3.out", overwrite: true });
            const close = () => gsap.to(seps, { y: 0, rotation: 0, duration: 0.6, ease: "power3.out", overwrite: true });
            stack.addEventListener("pointerenter", open);
            stack.addEventListener("pointerleave", close);

            // cursor parallax on the display image
            const disp = el.querySelector<HTMLElement>("[data-sea-display]")!;
            const img = disp.querySelector("[data-sea-display-img]")!;
            const qx = gsap.quickTo(img, "x", { duration: 0.6, ease: "power3.out" });
            const qy = gsap.quickTo(img, "y", { duration: 0.6, ease: "power3.out" });
            const mv = (e: PointerEvent) => {
              const r = disp.getBoundingClientRect();
              qx(((e.clientX - r.left) / r.width - 0.5) * -14);
              qy(((e.clientY - r.top) / r.height - 0.5) * -14);
            };
            const out = () => (qx(0), qy(0));
            disp.addEventListener("pointermove", mv);
            disp.addEventListener("pointerleave", out);
            return () => {
              stack.removeEventListener("pointerenter", open);
              stack.removeEventListener("pointerleave", close);
              disp.removeEventListener("pointermove", mv);
              disp.removeEventListener("pointerleave", out);
            };
          }
        },
      );
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section className="sea" id="seasonal" ref={root} aria-labelledby="sea-title">
      <div className="sea__left">
        <div className="sea__text">
          <p className="eyebrow" data-sea-eyebrow>
            Special Edition
          </p>
          <h2 className="h2" id="sea-title">
            <span className="line-mask">
              <span data-sea-line>
                Explore our <span className="serif-italic">special</span>
              </span>
            </span>
            <span className="line-mask">
              <span data-sea-line>seasonal collection</span>
            </span>
          </h2>
          <p className="lead" data-sea-desc>
            Explore our seasonal collection, made with quality materials for a timeless style.
          </p>
        </div>

        <div data-par="model" className="sea__model-par">
          <div data-sea-model-enter>
            <div
              className="sea-model"
              ref={modelRef}
              data-sea-model
              role="region"
              aria-roledescription="carousel"
              aria-label="Pattern looks"
            >
              {MODELS.map((m, i) => (
                <div
                  key={m.src}
                  className="sea-model__slide"
                  data-slide
                  aria-hidden={i !== model.index}
                  style={{ opacity: i === 0 ? 1 : 0, visibility: i === 0 ? "visible" : "hidden", zIndex: i === 0 ? 2 : 0, background: m.kind === "cut" ? m.bg : undefined }}
                >
                  <div className="sea-model__img" data-slide-img>
                    <div className="sea-model__mirror">
                    {m.kind === "photo" ? (
                      <>
                        <Pic src="/img/se-main.webp" sizes="240px" />
                        <Pic src={m.src} crop={{ w: 100, h: 137.02, l: 0, t: -6.16 }} sizes="240px" alt={m.alt} />
                      </>
                    ) : (
                      <Pic src={m.src} crop={{ w: 100, h: 137.02, l: 0, t: -3.81 }} sizes="240px" alt={m.alt} />
                    )}
                    </div>
                  </div>
                </div>
              ))}
              <span className="sea-model__tag">Pattern</span>
              <div className="sea-model__arrows" data-sea-arrows>
                <Arrows label="Pattern looks" onPrev={() => (modelGo(-1), modelBump())} onNext={() => (modelGo(1), modelBump())} />
              </div>
              <button type="button" className="sr-only-focusable carousel-pause" aria-pressed={modelPaused} onClick={() => setModelPaused((p) => !p)}>
                {modelPaused ? "Play pattern looks" : "Pause pattern looks"}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="sea__right">
        <div data-par="main">
          <div data-sea-main-enter className="sea-main-enter">
            <div className="sea-main" ref={mainRef} data-sea-main role="region" aria-roledescription="carousel" aria-label="Seasonal collection">
              {MAIN.map((m, i) => (
                <div
                  key={m.src}
                  className="sea-main__slide"
                  data-slide
                  aria-hidden={i !== main.index}
                  style={{ opacity: i === 0 ? 1 : 0, visibility: i === 0 ? "visible" : "hidden", zIndex: i === 0 ? 2 : 0 }}
                >
                  <div className="sea-main__img" data-slide-img>
                    <Pic src={m.src} sizes="(max-width: 767px) 100vw, 680px" alt={m.alt} />
                  </div>
                </div>
              ))}
              <div className="sea-main__arrows" data-sea-arrows>
                <Arrows label="Seasonal collection" onPrev={() => (mainGo(-1), mainBump())} onNext={() => (mainGo(1), mainBump())} />
              </div>
              <button type="button" className="sr-only-focusable carousel-pause" aria-pressed={mainPaused} onClick={() => setMainPaused((p) => !p)}>
                {mainPaused ? "Play seasonal slideshow" : "Pause seasonal slideshow"}
              </button>
              <p className="sr-only" aria-live="polite">
                Slide {main.index + 1} of {MAIN.length}
              </p>
            </div>
          </div>
        </div>

        <div className="sea__bottom">
          <div className="sea__fabric-col">
            <div data-par="fabric">
              <div className="sea-stack" data-sea-fabric aria-hidden>
                {LAYERS.map((l) => (
                  <div key={l.key} className="sea-stack__layer" style={{ marginLeft: l.ml, marginTop: l.mt }} data-sea-layer-enter>
                    <div data-sea-float className="sea-stack__fill">
                      <div data-sea-sep className="sea-stack__fill">
                        <div className={`sea-stack__shape${l.shadow ? " sea-stack__shape--shadow" : ""}`}>
                          <Pic src={l.src} sizes="200px" />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="sea__caption" data-sea-caption>
              <p>Chic hijab patterns for comfort</p>
              <p className="muted">available now</p>
            </div>
          </div>
          <div data-par="display" className="sea__display-par">
            <div data-sea-display-enter className="sea__display-enter">
              <div className="sea__display" data-sea-display>
                <div className="sea__display-img" data-sea-display-img>
                  <div className="sea__display-zoom">
                    <Pic src="/img/se-display.webp" sizes="(max-width: 767px) 50vw, 340px" alt="Navy and teal scarves arranged on cream steps" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
