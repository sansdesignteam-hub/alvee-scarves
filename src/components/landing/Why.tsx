"use client";

import { useId, useRef, type CSSProperties, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { FabricStack } from "./FabricStack";
import { Pic } from "./Pic";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const TILT = "rotate(-28.32deg) scaleY(0.87) skewX(29.69deg)";
const EASE = "power3.out";
const EASE_2 = "power2.inOut";

/** Absolutely placed art piece inside a bento collage. Wrappers, outermost first:
 * .piece = Figma resting position · data-art = scroll entrance ·
 * data-art-cursor = cursor parallax · data-art-hover = hover choreography. */
function Piece({
  x,
  y,
  w,
  h,
  z,
  name,
  children,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  z?: number;
  name: string;
  children: ReactNode;
}) {
  return (
    <div className="piece" style={{ left: x, top: y, width: w, height: h, zIndex: z }} data-piece={name}>
      <div data-art className="st-fill">
        <div data-art-cursor className="st-fill">
          <div data-art-hover className="st-fill piece__hover">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

function Photo({
  w,
  h,
  rotate,
  flip,
  bordered,
  bg,
  children,
}: {
  w: number;
  h: number;
  rotate?: number;
  flip?: boolean;
  bordered?: boolean;
  bg?: string;
  children: ReactNode;
}) {
  const t = [rotate ? `rotate(${rotate}deg)` : "", flip ? "scaleX(-1)" : ""].join(" ").trim();
  const style: CSSProperties = { width: w, height: h, transform: t || undefined, background: bg };
  return (
    <div className="st-center">
      <div className={"photo" + (bordered ? " photo--bordered" : "")} style={style}>
        {children}
      </div>
    </div>
  );
}

/** Decorative icon: the circle stays put, only the inner glyph reacts. */
function BentoIcon() {
  const id = useId().replace(/:/g, "");
  return (
    <span className="bento__icon" aria-hidden>
      <svg viewBox="0 0 64 64" width="64" height="64">
        <defs>
          <linearGradient id={`g${id}`} x1="32" y1="20" x2="32" y2="44" gradientUnits="userSpaceOnUse">
            <stop className="bento-icon__s1" offset="0.274" />
            <stop className="bento-icon__s2" offset="1" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="31.5" fill="#fff" stroke="rgba(0,0,0,0.1)" />
        <g className="bento-icon__glyph">
          <path
            fill={`url(#g${id})`}
            d="M43.14 26.88V37.12c0 .31-.08.61-.24.87-.16.26-.38.48-.65.63l-9.43 5.16c-.25.14-.53.21-.82.21s-.57-.07-.82-.21l-9.43-5.16c-.27-.15-.49-.37-.65-.63-.16-.26-.24-.56-.24-.87V26.88c0-.31.08-.61.24-.87.16-.26.38-.48.65-.63l9.43-5.16c.25-.14.53-.21.82-.21s.57.07.82.21l9.43 5.16c.27.15.49.37.65.63.16.26.24.56.24.87Z"
          />
        </g>
      </svg>
    </span>
  );
}

function CardHead({ num, icon }: { num: string; icon?: boolean }) {
  if (!icon) return <p className="bento__num">{num}</p>;
  return (
    <div className="bento__head">
      <BentoIcon />
      <p className="bento__num">{num}</p>
    </div>
  );
}

function CardText({ title, body }: { title: string; body: string }) {
  return (
    <div className="bento__text">
      <h3 className="bento__title">{title}</h3>
      <p className="bento__body">{body}</p>
    </div>
  );
}

/** article = entrance · data-bento-par = scroll parallax · data-bento-tilt = cursor tilt ·
 * .bento = CSS hover elevation + spotlight. */
function Card({ id, wide, children, className }: { id: string; wide?: boolean; children: ReactNode; className?: string }) {
  return (
    <article className={"bento-wrap" + (wide ? " bento-wrap--wide" : "")} data-bento={id}>
      <div className="bento-par" data-bento-par>
        <div className="bento-tilt" data-bento-tilt>
          <div className={"bento " + (className ?? "")} data-bento-surface>
            <span className="bento__spot" aria-hidden />
            {children}
          </div>
        </div>
      </div>
    </article>
  );
}

type Vec = { x: number; y: number };

export function Why() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const card = (id: string) => el.querySelector<HTMLElement>(`[data-bento="${id}"]`)!;
      const pick = (c: HTMLElement, piece: string, layer: "data-art" | "data-art-cursor" | "data-art-hover") =>
        c.querySelector<HTMLElement>(`[data-piece="${piece}"] [${layer}]`)!;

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
          const { desktop, tablet, reduce, fine } = ctx.conditions as Record<string, boolean>;
          if (reduce) return;
          const f = desktop ? 1 : tablet ? 0.7 : 0.5;

          /* ───────── Heading ───────── */
          gsap
            .timeline({ defaults: { ease: EASE }, scrollTrigger: { trigger: el, start: "top 72%" } })
            .from("[data-why-eyebrow]", { y: 14 * f, autoAlpha: 0, duration: 0.7 })
            .from("[data-why-line]", { yPercent: 110, duration: 0.9, stagger: 0.12 }, 0.12);

          /* ───────── Progressive bento assembly ───────── */
          const FROM: Record<string, gsap.TweenVars> = {
            "01": { x: -20 * f, y: 44 * f }, // lower-left
            "02": { x: 20 * f, y: 44 * f }, // lower-right
            "04": { y: 40 * f },
            "05": { y: 40 * f },
            "06": { y: 40 * f },
          };
          const art = (c: HTMLElement, p: string) => pick(c, p, "data-art");
          const enter = (c: HTMLElement, delay: number) => {
            const id = c.dataset.bento!;
            const tl = gsap.timeline({ delay, defaults: { ease: EASE, duration: 0.75 } });
            tl.to(c, { x: 0, y: 0, autoAlpha: 1, duration: 0.8 }, 0);
            if (id === "02") {
              tl.from(art(c, "back-l"), { autoAlpha: 0, y: 24 * f, rotation: -5, duration: 0.7 }, 0.18)
                .from(art(c, "back-r"), { autoAlpha: 0, y: 24 * f, x: 10 * f, rotation: 5, duration: 0.7 }, 0.28)
                .from(art(c, "front"), { autoAlpha: 0, x: -42 * f, y: 26 * f, rotation: -7, duration: 0.8 }, 0.46);
            } else if (id === "04") {
              tl.from(art(c, "back"), { autoAlpha: 0, scale: 0.94, y: 12 * f, duration: 0.7 }, 0.2).from(
                art(c, "front"),
                { autoAlpha: 0, rotation: 7, scale: 0.9, transformOrigin: "60% 80%", duration: 0.8 },
                0.42,
              );
            } else if (id === "05") {
              tl.from(art(c, "fab-blue"), { autoAlpha: 0, x: -40 * f, y: 10 * f, rotation: -8 }, 0.18)
                .from(art(c, "fab-pink"), { autoAlpha: 0, x: 40 * f, y: 22 * f, rotation: 8 }, 0.26)
                .from(art(c, "img1"), { autoAlpha: 0, y: -30 * f, rotation: -5, scale: 0.94 }, 0.36)
                .from(art(c, "img2"), { autoAlpha: 0, scale: 0.86, rotation: -6 }, 0.46)
                .from(art(c, "img3"), { autoAlpha: 0, x: 26 * f, rotation: 8, scale: 0.92 }, 0.56);
            } else if (id === "06") {
              tl.from(art(c, "back"), { autoAlpha: 0, x: -18 * f, duration: 0.7 }, 0.2).from(
                art(c, "front"),
                { autoAlpha: 0, y: 30 * f, scale: 0.95, duration: 0.75 },
                0.42,
              );
            }
            return tl;
          };
          // cards wait off-position until their own batch fires (card 01's offset is
          // compensated by the fabric flight's measure())
          el.querySelectorAll<HTMLElement>("[data-bento]").forEach((c) => gsap.set(c, { ...FROM[c.dataset.bento!], autoAlpha: 0 }));
          ScrollTrigger.batch(el.querySelectorAll<HTMLElement>("[data-bento]"), {
            start: "top 86%",
            interval: 0.12,
            once: true,
            onEnter: (batch) => (batch as HTMLElement[]).forEach((c, i) => enter(c, i * 0.13)),
          });

          /* ───────── Leaving the section: differential parallax + softer ambient shadow ───────── */
          const row2 = el.querySelector(".why__row--2");
          const leave = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: row2, start: "top 35%", end: () => `+=${window.innerHeight * 0.9}`, scrub: 1.2 },
          });
          ["04", "05", "06"].forEach((id, i) => {
            leave.to(card(id).querySelector("[data-bento-par]"), { y: [-18, -32, -24][i] * f }, 0);
          });
          leave.to(el, { "--amb": 0.4 }, 0);

          if (!fine) return;

          /* ───────── Shared hover: tilt + spotlight (no React re-renders) ───────── */
          const offs: (() => void)[] = [];
          const on = (t: EventTarget, type: string, fn: EventListener) => {
            t.addEventListener(type, fn);
            offs.push(() => t.removeEventListener(type, fn));
          };
          const cursor: Record<string, (v: Vec) => void> = {};
          const hoverIn: Record<string, () => void> = {};
          const hoverOut: Record<string, () => void> = {};

          el.querySelectorAll<HTMLElement>("[data-bento]").forEach((c) => {
            const id = c.dataset.bento!;
            const tilt = c.querySelector<HTMLElement>("[data-bento-tilt]")!;
            const surf = c.querySelector<HTMLElement>("[data-bento-surface]")!;
            const rx = gsap.quickTo(tilt, "rotationX", { duration: 0.8, ease: EASE });
            const ry = gsap.quickTo(tilt, "rotationY", { duration: 0.8, ease: EASE });
            on(c, "pointermove", ((e: PointerEvent) => {
              if (e.pointerType !== "mouse") return;
              const r = surf.getBoundingClientRect();
              const px = (e.clientX - r.left) / r.width;
              const py = (e.clientY - r.top) / r.height;
              surf.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
              surf.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
              ry((px - 0.5) * 3.2); // ±1.6°
              rx((0.5 - py) * 4.4);
              cursor[id]?.({ x: px - 0.5, y: py - 0.5 });
            }) as EventListener);
            on(c, "pointerenter", ((e: PointerEvent) => e.pointerType === "mouse" && hoverIn[id]?.()) as EventListener);
            on(c, "pointerleave", () => {
              rx(0);
              ry(0);
              cursor[id]?.({ x: 0, y: 0 });
              hoverOut[id]?.();
            });
          });

          /* (01) Premium Material — exploded fabric */
          {
            const c = card("01");
            const seps = gsap.utils.toArray<HTMLElement>(c.querySelectorAll('[data-fab="bento"] [data-fab-sep]'));
            const floats = gsap.utils.toArray<HTMLElement>(c.querySelectorAll('[data-fab="bento"] [data-fab-float]'));
            gsap.set(seps, { transformPerspective: 700 });
            const qs = floats.map((fl) => ({
              rx: gsap.quickTo(fl, "rotationX", { duration: 0.9, ease: EASE }),
              ry: gsap.quickTo(fl, "rotationY", { duration: 0.9, ease: EASE }),
            }));
            const k = [4, 7, 10]; // bottom → top: more travel the higher the layer
            cursor["01"] = (v) => qs.forEach((q, i) => (q.ry(v.x * k[i] * 2), q.rx(-v.y * k[i] * 1.4)));
            hoverIn["01"] = () => {
              c.setAttribute("data-exploded", "");
              gsap.to(seps, { y: (i) => [16, -4, -32][i], rotationX: (i) => [10, 16, 22][i], rotationZ: (i) => [-2, 1, 3][i], duration: 0.9, ease: EASE, stagger: 0.05, overwrite: "auto" });
            };
            hoverOut["01"] = () => {
              c.removeAttribute("data-exploded");
              gsap.to(seps, { y: 0, rotationX: 0, rotationZ: 0, duration: 0.9, ease: EASE_2, stagger: { each: 0.08, from: "end" }, overwrite: "auto" });
            };
          }

          /* (02) Affordable Luxury — lookbook fan */
          {
            const c = card("02");
            const h = (p: string) => pick(c, p, "data-art-hover");
            const cur = ["back-l", "back-r", "front"].map((p) => ({
              x: gsap.quickTo(pick(c, p, "data-art-cursor"), "x", { duration: 0.7, ease: EASE }),
              y: gsap.quickTo(pick(c, p, "data-art-cursor"), "y", { duration: 0.7, ease: EASE }),
            }));
            const k = [6, 8, 13];
            cursor["02"] = (v) => cur.forEach((q, i) => (q.x(v.x * k[i] * 2), q.y(v.y * k[i] * 1.5)));
            hoverIn["02"] = () => {
              gsap.to(h("back-l"), { x: -14, y: 4, rotation: -11, duration: 0.7, ease: EASE, overwrite: "auto" });
              gsap.to(h("back-r"), { x: 20, y: -14, rotation: 12, duration: 0.7, ease: EASE, overwrite: "auto" });
              gsap.to(h("front"), { x: -12, y: -2, rotation: -2, scale: 1.05, duration: 0.7, ease: EASE, overwrite: "auto" });
            };
            hoverOut["02"] = () =>
              gsap.to([h("back-l"), h("back-r"), h("front")], { x: 0, y: 0, rotation: 0, scale: 1, duration: 0.7, ease: EASE_2, overwrite: "auto" });
          }

          /* (04) Timeless Design — slow looping card swap */
          {
            const c = card("04");
            const pf = c.querySelector<HTMLElement>('[data-piece="front"]')!;
            const pb = c.querySelector<HTMLElement>('[data-piece="back"]')!;
            const hf = pick(c, "front", "data-art-hover");
            const hb = pick(c, "back", "data-art-hover");
            // vector between the two resting positions (Figma), incl. the back photo's tilt
            const D = { x: 43.68, y: 13.12, r: 9.79 };
            let loop: gsap.core.Timeline | null = null;
            let backOnTop = false;
            const stack = (bTop: boolean) => {
              backOnTop = bTop;
              gsap.set(pb, { zIndex: bTop ? 3 : 1 });
              gsap.set(pf, { zIndex: bTop ? 1 : 2 });
            };
            const build = () =>
              gsap
                .timeline({ repeat: -1, defaults: { ease: EASE_2 } })
                // front slides out, back leans in
                .to(hf, { x: 64, y: -6, rotation: 9, duration: 0.55 }, 0)
                .to(hb, { x: -10, rotation: -3, duration: 0.55 }, 0)
                .add(() => stack(true), 0.55) // swap while they are apart → no visible jump
                .to(hb, { x: D.x, y: D.y, rotation: D.r, duration: 0.6, ease: EASE }, 0.55)
                .to(hf, { x: -D.x, y: -D.y, rotation: -D.r, duration: 0.6, ease: EASE }, 0.55)
                // hold, then hand the front back
                .to(hb, { x: D.x + 60, y: D.y - 6, rotation: D.r + 8, duration: 0.55 }, 1.75)
                .to(hf, { x: -D.x - 10, rotation: -D.r - 3, duration: 0.55 }, 1.75)
                .add(() => stack(false), 2.3)
                .to(hb, { x: 0, y: 0, rotation: 0, duration: 0.6, ease: EASE }, 2.3)
                .to(hf, { x: 0, y: 0, rotation: 0, duration: 0.6, ease: EASE }, 2.3)
                .to({}, { duration: 0.6 }, 2.9); // hold → 3.5 s cycle
            const stop = () => {
              loop?.kill();
              loop = null;
              gsap.killTweensOf([hf, hb]);
              const tl = gsap.timeline({ defaults: { ease: EASE_2 } });
              if (backOnTop) {
                tl.to(hb, { x: D.x + 50, y: D.y - 4, rotation: D.r + 6, duration: 0.35 }, 0)
                  .add(() => stack(false), 0.35)
                  .to([hb, hf], { x: 0, y: 0, rotation: 0, duration: 0.5, ease: EASE }, 0.35);
              } else {
                tl.to([hb, hf], { x: 0, y: 0, rotation: 0, duration: 0.6 }, 0);
              }
            };
            hoverIn["04"] = () => {
              gsap.killTweensOf([hf, hb]);
              loop?.kill();
              // settle any half-finished state first, then loop from rest
              const settle = gsap.timeline({ onComplete: () => void (loop = build().timeScale(0.8)) });
              if (backOnTop) settle.to(hb, { x: D.x + 50, duration: 0.25 }).add(() => stack(false)).to([hb, hf], { x: 0, y: 0, rotation: 0, duration: 0.3 });
              else settle.to([hb, hf], { x: 0, y: 0, rotation: 0, duration: 0.2 });
              loop = settle as unknown as gsap.core.Timeline;
            };
            hoverOut["04"] = stop;
            const st = ScrollTrigger.create({ trigger: c, onLeave: () => loop && stop(), onLeaveBack: () => loop && stop() });
            offs.push(() => {
              st.kill();
              loop?.kill();
              stack(false);
            });
          }

          /* (05) Versatile Styling — expressive collage expansion */
          {
            const c = card("05");
            const pieces = ["fab-blue", "fab-pink", "img1", "img2", "img3"];
            const H = pieces.map((p) => pick(c, p, "data-art-hover"));
            const ORIGIN = ["100% 50%", "0% 50%", "50% 100%", "50% 60%", "0% 100%"];
            gsap.set(H, { transformOrigin: (i) => ORIGIN[i] });
            const TO = [
              { x: -20, y: 8, rotation: -9 },
              { x: 18, y: 12, rotation: 8 },
              { x: -12, y: -14, rotation: -6 },
              { x: 0, y: -8, rotation: 0, scale: 1.08 },
              { x: 16, y: -6, rotation: 11 },
            ];
            const k = [14, 14, 7, 5, 9]; // fabrics (background) travel more than models
            const cur = pieces.map((p) => ({
              x: gsap.quickTo(pick(c, p, "data-art-cursor"), "x", { duration: 0.8, ease: EASE }),
              y: gsap.quickTo(pick(c, p, "data-art-cursor"), "y", { duration: 0.8, ease: EASE }),
            }));
            cursor["05"] = (v) => cur.forEach((q, i) => (q.x(-v.x * k[i]), q.y(-v.y * k[i])));
            const img2 = c.querySelector<HTMLElement>('[data-piece="img2"]')!;
            hoverIn["05"] = () => {
              gsap.set(img2, { zIndex: 4 });
              H.forEach((h, i) => gsap.to(h, { ...TO[i], duration: 0.8, ease: EASE, delay: i * 0.03, overwrite: "auto" }));
            };
            hoverOut["05"] = () =>
              gsap.to(H, {
                x: 0,
                y: 0,
                rotation: 0,
                scale: 1,
                duration: 0.8,
                ease: EASE_2,
                stagger: { each: 0.05, from: "end" },
                overwrite: "auto",
                onComplete: () => void gsap.set(img2, { clearProps: "zIndex" }),
              });
          }

          /* (06) Low Maintenance — lift the colour photo off the monochrome one.
             The back photo is a monochrome original, so it is not colourised. */
          {
            const c = card("06");
            const hf = pick(c, "front", "data-art-hover");
            const hb = pick(c, "back", "data-art-hover");
            const cur = ["back", "front"].map((p, i) => ({
              x: gsap.quickTo(pick(c, p, "data-art-cursor"), "x", { duration: 0.7, ease: EASE }),
              y: gsap.quickTo(pick(c, p, "data-art-cursor"), "y", { duration: 0.7, ease: EASE }),
              k: [6, 11][i],
            }));
            cursor["06"] = (v) => cur.forEach((q) => (q.x(v.x * q.k), q.y(v.y * q.k)));
            hoverIn["06"] = () => {
              gsap.to(hf, { y: -11, x: 4, rotation: 2.5, scale: 1.04, duration: 0.7, ease: EASE, overwrite: "auto" });
              gsap.to(hb, { x: -16, y: 6, rotation: -5, duration: 0.7, ease: EASE, overwrite: "auto" });
            };
            hoverOut["06"] = () => gsap.to([hf, hb], { x: 0, y: 0, rotation: 0, scale: 1, duration: 0.7, ease: EASE_2, overwrite: "auto" });
          }

          return () => offs.forEach((o) => o());
        },
      );
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section className="why" id="why" data-why aria-labelledby="why-title" tabIndex={-1} ref={root}>
      <div className="why__head">
        <p className="why__eyebrow" data-why-eyebrow>
          Why We Are Different?
        </p>
        <h2 className="why__title" id="why-title">
          <span className="line-mask">
            <span data-why-line>Experience the beauty</span>
          </span>
          <span className="line-mask">
            <span data-why-line>
              of <span className="serif-italic">effortless</span> style
            </span>
          </span>
        </h2>
      </div>

      <div className="why__grid">
        <div className="why__row why__row--1" data-bento-row>
          <Card id="01" wide className="bento--row bento--shadow-a">
            <div className="bento__col">
              <CardHead num="(01)" />
              <CardText title="Premium Material" body="Lightweight and comfortable for all-day wear." />
            </div>
            <div className="bento__art bento__art--fabric" data-bento-art>
              <div data-bento-fabric-slot className="fab-slot">
                <FabricStack variant="bento" label="Premium fabric swatches stacked" />
              </div>
            </div>
          </Card>

          <Card id="02" wide className="bento--row">
            <div className="bento__col">
              <CardHead num="(02)" />
              <CardText title="Affordable Luxury" body="Luxurious and budget-friendly, from IDR 49,000." />
            </div>
            <div className="bento__art collage" style={{ width: 279.51, height: 299.22 }} data-bento-art>
              <Piece name="back-l" x={0} y={37.04} w={245.76} h={261.966}>
                <Photo w={209.76} h={229.636} rotate={-9.79}>
                  <Pic src="/img/b2-back-left.webp" crop={{ w: 100, h: 137.02, l: 0, t: -2.31 }} sizes="240px" />
                </Photo>
              </Piece>
              <Piece name="back-r" x={34.37} y={0} w={245.138} h={261.419}>
                <Photo w={209.76} h={229.636} rotate={9.61}>
                  <Pic src="/img/b2-back-right.webp" crop={{ w: 100, h: 137.02, l: 2.62, t: -4.36 }} sizes="240px" />
                </Photo>
              </Piece>
              <Piece name="front" x={19.02} y={69.58} w={209.76} h={229.636} z={2}>
                <Photo w={209.76} h={229.636} bordered>
                  <Pic src="/img/b2-front.webp" sizes="240px" alt="Woman in a peach hijab reading a book" />
                </Photo>
              </Piece>
            </div>
          </Card>
        </div>

        <div className="why__row why__row--2" data-bento-row>
          <Card id="04" className="bento--col">
            <CardHead num="(04)" icon />
            <CardText title="Timeless Design" body="Minimalist aesthetics that complement any wardrobe and stand the test of time." />
            <div className="bento__art collage collage--swap" style={{ width: 242.253, height: 248 }} data-bento-art>
              <Piece name="back" x={0} y={0} w={232.658} h={248} z={1}>
                <Photo w={198.577} h={217.393} rotate={-9.79}>
                  <Pic src="/img/b4-back.webp" sizes="240px" position="50% 100%" />
                </Photo>
              </Piece>
              <Piece name="front" x={43.68} y={13.12} w={198.577} h={217.393} z={2}>
                <Photo w={198.577} h={217.393} flip bordered>
                  <Pic src="/img/b4-front.webp" crop={{ w: 100, h: 137.02, l: 1.96, t: -3.81 }} sizes="240px" alt="Model in a printed satin scarf in the desert" />
                </Photo>
              </Piece>
            </div>
          </Card>

          <Card id="05" className="bento--col bento--shadow-b">
            <CardHead num="(05)" icon />
            <CardText title="Versatile Styling" body="Perfect for casual, work, or formal—one hijab, endless options." />
            <div className="bento__art collage" style={{ width: 283.887, height: 248 }} data-bento-art>
              <Piece name="fab-pink" x={93.89} y={137.52} w={190.001} h={110.484}>
                <div className="st-center">
                  <div className="fab__shape" style={{ width: 108.697, height: 111.204, transform: TILT }}>
                    <Pic src="/img/b5-fabric-pink.webp" sizes="160px" />
                  </div>
                </div>
              </Piece>
              <Piece name="fab-blue" x={0} y={75} w={190.001} h={110.484}>
                <div className="st-center">
                  <div className="fab__shape" style={{ width: 108.697, height: 111.204, transform: TILT }}>
                    <Pic src="/img/fabric-1-blue.webp" sizes="160px" />
                  </div>
                </div>
              </Piece>
              <Piece name="img1" x={46.1} y={0} w={127.426} h={169.901}>
                <div className="collage__img">
                  <Pic src="/img/b5-img-1.webp" crop={{ w: 141.77, h: 106.33, l: -41.77, t: -6.33 }} sizes="200px" />
                </div>
              </Piece>
              <Piece name="img2" x={76.79} y={32.08} w={157.107} h={157.107}>
                <div className="collage__img collage__img--free">
                  <Pic src="/img/b5-img-2.webp" fit="contain" sizes="200px" alt="Model styling a pink hijab" />
                </div>
              </Piece>
              <Piece name="img3" x={163.4} y={92.35} w={107.467} h={118.726}>
                <div className="collage__img">
                  <Pic src="/img/b5-img-3.webp" crop={{ w: 119.52, h: 108.19, l: 0, t: 0 }} sizes="160px" />
                </div>
              </Piece>
            </div>
          </Card>

          <Card id="06" className="bento--col bento--start">
            <CardHead num="(06)" icon />
            <CardText title="Low Maintenance" body="Easy to care for, with durable fabrics that last through everyday use" />
            <div className="bento__art collage" style={{ width: 242.253, height: 248 }} data-bento-art>
              <Piece name="back" x={0} y={0} w={232.658} h={248}>
                <Photo w={198.577} h={217.393} rotate={-9.79}>
                  <Pic src="/img/b4-back.webp" sizes="240px" position="50% 100%" />
                </Photo>
              </Piece>
              <Piece name="front" x={43.68} y={13.12} w={198.577} h={217.393} z={2}>
                <Photo w={198.577} h={217.393} flip bordered bg="#efd9d4">
                  <Pic src="/img/b6-front.webp" crop={{ w: 100, h: 137.02, l: 1.96, t: -3.81 }} sizes="240px" alt="Model in a patterned brown hijab" />
                </Photo>
              </Piece>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
