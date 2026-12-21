"use client";

import type { CSSProperties, ReactNode } from "react";
import { FabricStack } from "./FabricStack";
import { Pic } from "./Pic";
import { CtaLink } from "../ui/Cta";

type Model = { src: string; crop: { w: number; h: number; l: number; t: number }; alt: string };

export const MODELS: Record<string, Model> = {
  l1: { src: "/img/card-left-1.webp", crop: { w: 149.8, h: 178.11, l: -20.05, t: -3.95 }, alt: "Model in a black hijab and blush blazer" },
  l2: { src: "/img/card-left-2.webp", crop: { w: 100, h: 118.9, l: 0, t: 8.46 }, alt: "Model in a soft pink pashmina" },
  r1: { src: "/img/card-right-1.webp", crop: { w: 119.57, h: 142.17, l: -12.12, t: -1.38 }, alt: "Model in a cream hijab" },
  r2: { src: "/img/card-right-2.webp", crop: { w: 100, h: 118.9, l: 0, t: 11.49 }, alt: "Model in a dusty rose hijab" },
  v: { src: "/img/card-value.webp", crop: { w: 107.37, h: 134.7, l: -5.46, t: -2.62 }, alt: "Model in a black hijab" },
};

/** One absolutely positioned item of the hero composition, with separate
 * wrappers for entrance, scroll, ambient float and cursor parallax. */
function StageItem({
  name,
  x,
  y,
  w,
  h,
  z,
  children,
  className,
}: {
  name: string;
  x: number;
  y: number;
  w?: number;
  h?: number;
  z?: number;
  children: ReactNode;
  className?: string;
}) {
  const style: CSSProperties = { left: x, top: y, width: w, height: h, zIndex: z };
  return (
    <div className={"st-item " + (className ?? "")} style={style} data-item={name}>
      <div data-enter className="st-fill">
        <div data-scroll className="st-fill">
          <div data-float className="st-fill">
            <div data-parallax className="st-fill">
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ModelCard({
  id,
  selected,
  onSelect,
  mirrored,
  bordered,
  sizes,
}: {
  id: keyof typeof MODELS;
  selected: boolean;
  onSelect: (id: string) => void;
  mirrored?: boolean;
  bordered?: boolean;
  sizes: string;
}) {
  const m = MODELS[id];
  return (
    <button
      type="button"
      className={"model-card" + (bordered ? " model-card--bordered" : "")}
      aria-pressed={selected}
      aria-label={`Preview: ${m.alt}`}
      onClick={() => onSelect(id)}
      data-model-card={id}
    >
      <span className="model-card__media" style={mirrored ? { transform: "scaleX(-1)" } : undefined}>
        <Pic src={m.src} crop={m.crop} sizes={sizes} priority />
      </span>
    </button>
  );
}

function Phone({ selected, onReset }: { selected: string | null; onReset: () => void }) {
  return (
    <div className="phone-box">
      <div className="phone" data-phone>
        <div className="phone__screen">
          <Pic src="/img/phone-screen.webp" alt="Alvee Scarves app: Modest, Modern, Make it Affordable" sizes="(max-width: 767px) 200px, 480px" priority />
          {Object.entries(MODELS).map(([id, m]) => (
            <span key={id} className="phone__swap" data-swap={id} data-active={selected === id || undefined} aria-hidden>
              <Pic src={m.src} sizes="(max-width: 767px) 200px, 480px" fit="cover" position="50% 18%" />
            </span>
          ))}
          <button
            type="button"
            className="phone__reset"
            data-visible={selected ? true : undefined}
            tabIndex={selected ? 0 : -1}
            aria-hidden={!selected}
            onClick={onReset}
            aria-label="Back to the original look"
          >
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
              <path d="M3.5 6.5A5 5 0 1 1 3 9.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              <path d="M3 3v3.5h3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Original
          </button>
        </div>
        <div className="phone__pill">
          <span className="phone__lens" aria-hidden>
            <img src="/img/phone-lens1.svg" alt="" />
          </span>
        </div>
        <span className="phone__rim phone__rim--blur" aria-hidden />
        <span className="phone__rim" aria-hidden />
        <img className="phone__btn" src="/img/phone-btn3.svg" alt="" style={{ left: -9, top: 166, height: 32 }} />
        <img className="phone__btn" src="/img/phone-btn4.svg" alt="" style={{ left: -9, top: 230, height: 65 }} />
        <img className="phone__btn" src="/img/phone-btn4.svg" alt="" style={{ left: -9, top: 314, height: 65 }} />
        <img className="phone__btn" src="/img/phone-btn6.svg" alt="" style={{ left: 381, top: 275, height: 104 }} />
      </div>
    </div>
  );
}

export function Hero({
  selected,
  onSelect,
  onAddToBag,
}: {
  selected: string | null;
  onSelect: (id: string) => void;
  onAddToBag: () => void;
}) {
  return (
    <section className="hero" id="top" data-hero aria-labelledby="hero-title">
      <div className="hero__canvas">
        <div className="hero__head">
          <div className="hero__offer" data-hero-badge>
            <span className="badge">
              <img src="/img/icon-tag.svg" alt="" width={24} height={24} style={{ transform: "scaleX(-1)" }} />
              25% off
            </span>
            <span className="hero__offer-text">special offer from May until August, 2025</span>
          </div>
          <div className="hero__row">
            <h1 className="hero__title" id="hero-title">
              <span className="line-mask">
                <span data-hero-line>Your Perfect Hijab</span>
              </span>
              <span className="line-mask">
                <span data-hero-line>
                  at the <span className="serif-italic">Perfect</span> Price
                </span>
              </span>
            </h1>
            <div className="hero__aside">
              <p className="hero__desc" data-hero-desc>
                Expertly crafted with the finest materials to ensure an elegant, timeless look that you can enjoy every single day.
              </p>
              <div data-hero-cta className="hero__cta-wrap">
                <CtaLink href="#why">Shop Now</CtaLink>
              </div>
            </div>
          </div>
        </div>

        <div className="hero__stage-wrap">
          <div className="hero__stage" data-stage>
            <div className="st-glow-layer" aria-hidden data-glow-scroll>
              <div className="st-glow-enter" data-glow-enter>
                <img className="st-glow st-glow--a" src="/img/ellipse-216.svg" alt="" data-glow-a />
                <img className="st-glow st-glow--b" src="/img/ellipse-217.svg" alt="" data-glow-b />
              </div>
            </div>

            <StageItem name="phone" x={446} y={0} w={498.611} h={792.214} z={2}>
              <div data-tilt className="st-fill tilt">
                <Phone selected={selected} onReset={() => selected && onSelect(selected)} />
              </div>
            </StageItem>

            <StageItem name="l1" x={47.5} y={300} w={230.667} h={291} z={3} className="st-left">
              <ModelCard id="l1" mirrored selected={selected === "l1"} onSelect={onSelect} sizes="(max-width: 767px) 120px, 240px" />
            </StageItem>
            <StageItem name="l2" x={294.167} y={300} w={230.667} h={291} z={3} className="st-left">
              <ModelCard id="l2" bordered selected={selected === "l2"} onSelect={onSelect} sizes="(max-width: 767px) 120px, 240px" />
            </StageItem>
            <StageItem name="glass" x={540.833} y={300} w={230.667} h={291} z={3} className="st-left">
              <div className="glass-card">
                <button type="button" className="glass-card__add" aria-label="Add to bag" onClick={onAddToBag}>
                  <img src="/img/icon-plus.svg" alt="" width={32} height={32} />
                </button>
              </div>
            </StageItem>

            <StageItem name="r1" x={885} y={673} w={230.667} h={291} z={3} className="st-right">
              <ModelCard id="r1" mirrored selected={selected === "r1"} onSelect={onSelect} sizes="(max-width: 767px) 120px, 240px" />
            </StageItem>
            <StageItem name="r2" x={1131.667} y={673} w={230.667} h={291} z={3} className="st-right">
              <ModelCard id="r2" bordered selected={selected === "r2"} onSelect={onSelect} sizes="(max-width: 767px) 120px, 240px" />
            </StageItem>

            <StageItem name="seller" x={1061} y={110} w={300.93} h={413} z={4} className="st-info">
              <div className="info info--seller">
                <div className="info__block" data-info-scroll>
                <div className="info__meta" data-info-text>
                  <div className="info__meta-row">
                    <span>2025</span>
                    <span className="info__tag">
                      <img src="/img/dot.svg" alt="" width={6} height={6} />
                      Top Seller
                    </span>
                  </div>
                  <p className="info__strong">High quality products</p>
                </div>
                </div>
                <div className="info__fabric-slot" data-hero-fabric-slot>
                  <div data-fab-flight className="fab-flight">
                    <div data-fab-scroll>
                      <div data-fab-hover className="fab-hover">
                        <FabricStack variant="hero" label="Stack of premium fabric swatches in blue, pink and green" />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="info__count" data-info-scroll>
                  <p data-info-text>
                    <strong>(100)+</strong> Products
                  </p>
                </div>
              </div>
            </StageItem>

            <StageItem name="value" x={47.5} y={776} w={407} h={220} z={4} className="st-info">
              <div className="info info--value">
                <button
                  type="button"
                  className="model-card model-card--small"
                  aria-pressed={selected === "v"}
                  aria-label="Preview: Model in a black hijab"
                  onClick={() => onSelect("v")}
                  data-model-card="v"
                >
                  <span className="model-card__media" style={{ transform: "scaleX(-1)" }}>
                    <Pic src="/img/card-value.webp" crop={{ w: 107.37, h: 134.7, l: -5.46, t: -2.62 }} sizes="(max-width: 767px) 100px, 200px" />
                  </span>
                </button>
                <div className="info__value-text" data-info-scroll>
                  <div>
                    <div className="info__meta-row info__meta-row--start">
                      <span>Value</span>
                      <span className="info__tag">
                        <img src="/img/dot.svg" alt="" width={6} height={6} />
                        Quality
                      </span>
                    </div>
                    <p className="info__strong info__strong--left">Premium Quality at Affordable Prices</p>
                  </div>
                  <p className="info__small">Premium-quality hijabs that are soft, and comfortable</p>
                </div>
              </div>
            </StageItem>
          </div>
        </div>

        <div className="hero__mobile-info" data-mobile-info>
          <div className="m-info">
            <div className="info__meta-row">
              <span>2025</span>
              <span className="info__tag">
                <img src="/img/dot.svg" alt="" width={6} height={6} />
                Top Seller
              </span>
            </div>
            <p className="info__strong info__strong--left">High quality products</p>
            <p className="info__count info__count--left">
              <strong>(100)+</strong> Products
            </p>
          </div>
          <div className="m-info">
            <div className="info__meta-row info__meta-row--start">
              <span>Value</span>
              <span className="info__tag">
                <img src="/img/dot.svg" alt="" width={6} height={6} />
                Quality
              </span>
            </div>
            <p className="info__strong info__strong--left">Premium Quality at Affordable Prices</p>
            <p className="info__small">Premium-quality hijabs that are soft, and comfortable</p>
          </div>
        </div>
      </div>
    </section>
  );
}
