"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { CtaLink } from "../ui/Cta";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const STUDIO_LINKS = [
  { label: "Dribbble", href: "https://dribbble.com/sansbrothers" },
  { label: "Behance", href: "https://www.behance.net/sansbrothers" },
  { label: "Instagram", href: "https://www.instagram.com/hellosansbrothers/" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/hello-sans-brothers/" },
  { label: "Contra", href: "https://contra.com/sansbrothers" },
];

const Arrow = () => (
  <svg className="studio__arrow" viewBox="0 0 16 16" aria-hidden>
    <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" />
  </svg>
);

type Item = { label: string; href: string; external?: boolean; category?: string };
const COLS: { head: string; title: string; items: Item[] }[] = [
  {
    head: "Navigation",
    title: "Product Page",
    items: [
      { label: "Pashmina", href: "#all-products", category: "Pashmina" },
      { label: "Square", href: "#all-products", category: "Square" },
      { label: "Khimar", href: "#all-products", category: "Khimar" },
    ],
  },
  {
    head: "About Us",
    title: "Our Company",
    items: [
      { label: "Our Mission", href: "#why" },
      { label: "Career", href: "#why" },
      { label: "Blog", href: "#seasonal" },
    ],
  },
  {
    head: "Let’s Connect",
    title: "Social Media",
    items: [
      { label: "Instagram @alvee_", href: "https://www.instagram.com/alvee_/", external: true },
      { label: "X @alvee", href: "https://x.com/alvee", external: true },
      { label: "Tiktok @alvee", href: "https://www.tiktok.com/@alvee", external: true },
    ],
  },
  {
    head: "Office",
    title: "Alvee official",
    items: [
      { label: "+12 345 678 9", href: "tel:+123456789" },
      { label: "Ponorogo, Indonesia", href: "https://maps.google.com/?q=Ponorogo%2C%20Indonesia", external: true },
      { label: "09.00 AM - 05.00 PM", href: "" },
    ],
  },
];

export function Footer() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        { desktop: "(min-width: 1024px)", mobile: "(max-width: 767px)", reduce: "(prefers-reduced-motion: reduce)" },
        (ctx) => {
          const { desktop, mobile, reduce } = ctx.conditions as Record<string, boolean>;
          if (reduce) return;
          const f = desktop ? 1 : mobile ? 0.5 : 0.7;

          // 07 — final CTA
          gsap
            .timeline({ defaults: { ease: "power3.out" }, scrollTrigger: { trigger: "[data-cta-block]", start: "top 78%" } })
            .from("[data-cta-glow]", { autoAlpha: 0, scale: 0.7, duration: 1.4, ease: "power2.out" }, 0)
            .from("[data-cta-line]", { yPercent: 110, duration: 0.9, stagger: 0.12 }, 0)
            .from("[data-cta-sub]", { y: 14 * f, autoAlpha: 0, duration: 0.7 }, 0.3)
            .fromTo("[data-cta-btn]", { scale: 0.95, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.6 }, 0.45);

          // 08 — footer curtain: the block unveils upward, then its parts in order
          const foot = root.current!.querySelector("[data-foot]");
          gsap
            .timeline({ defaults: { ease: "power3.out" }, scrollTrigger: { trigger: foot, start: "top 88%" } })
            .fromTo(foot, { clipPath: "inset(18% 0% 0% 0%)", y: 40 * f }, { clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 1.1, ease: "power2.inOut", clearProps: "clipPath" })
            .from("[data-foot-logo]", { y: 20 * f, autoAlpha: 0, duration: 0.7 }, 0.35)
            .from("[data-foot-rule]", { scaleX: 0, transformOrigin: "0% 50%", duration: 0.9, stagger: 0.1, ease: "power2.inOut" }, 0.45)
            .from("[data-foot-col]", { y: 24 * f, autoAlpha: 0, duration: 0.8, stagger: 0.1 }, 0.5)
            .from("[data-foot-col='3'] li, [data-foot-col='4'] li", { x: -10 * f, autoAlpha: 0, duration: 0.5, stagger: 0.05 }, 0.85)
            .from("[data-foot-studio] .studio__block", { y: 18 * f, autoAlpha: 0, duration: 0.7, stagger: 0.1 }, 0.95)
            .from("[data-foot-studio] .studio__links li", { y: 8 * f, autoAlpha: 0, duration: 0.45, stagger: 0.04 }, 1.05)
            .from("[data-foot-bottom] > *", { y: 12 * f, autoAlpha: 0, duration: 0.6, stagger: 0.08 }, 1.05);

        },
      );
      return () => mm.revert();
    },
    { scope: root },
  );

  const pick = (category?: string) => {
    if (category) window.dispatchEvent(new CustomEvent("alvee:category", { detail: category }));
  };

  return (
    <footer className="foot-wrap" ref={root}>
      <div className="final" data-cta-block>
        <span className="final__glow" data-cta-glow aria-hidden />
        <h2 className="h2 final__title">
          <span className="line-mask">
            <span data-cta-line>Explore the next chapter of</span>
          </span>
          <span className="line-mask">
            <span data-cta-line>your hijab shopping!</span>
          </span>
        </h2>
        <p className="lead" data-cta-sub>
          Explore our new seasonal premium collection.
        </p>
        <div data-cta-btn className="final__btn-zone">
          <CtaLink href="#featured">Shop Now</CtaLink>
        </div>
      </div>

      <div className="foot" data-foot>
        <div className="foot__logo" data-foot-logo>
          <a href="#top" aria-label="Back to top, Alvee Scarves">
            <img src="/img/logo.svg" alt="Alvee Scarves" width={74} height={40} />
          </a>
        </div>
        <div className="foot__cols">
          {COLS.map((c, i) => (
            <div key={c.head} className="foot__col" data-foot-col={i + 1}>
              <div className="foot__head">
                <a
                  href={c.items[0].href || "#top"}
                  className="foot__icon"
                  aria-label={`${c.head}: ${c.items[0].label}`}
                  {...(c.items[0].external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  onClick={() => pick(c.items[0].category)}
                >
                  <img src="/img/ft-icon.svg" alt="" width={64} height={64} />
                </a>
                <span className="foot__label">{c.head}</span>
                <span className="foot__rule" data-foot-rule aria-hidden />
              </div>
              <div className="foot__body">
                <p className="foot__title">{c.title}</p>
                <ul>
                  {c.items.map((it) => (
                    <li key={it.label}>
                      {it.href ? (
                        <a
                          href={it.href}
                          className="ulink"
                          onClick={() => pick(it.category)}
                          {...(it.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        >
                          {it.label}
                        </a>
                      ) : (
                        <span>{it.label}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
        <div className="studio" data-foot-studio>
          <span className="foot__rule studio__rule" data-foot-rule aria-hidden />
          <div className="studio__block">
            <h3 className="studio__title">Follow Sans Brothers</h3>
            <ul className="studio__links">
              {STUDIO_LINKS.map((l) => (
                <li key={l.label}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer" className="studio__link" aria-label={`${l.label} (opens in a new tab)`}>
                    <span className="ulink">{l.label}</span>
                    <Arrow />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="studio__block">
            <h3 className="studio__title">Business enquiry</h3>
            <a href="mailto:hello@sansbrothers.com" className="studio__mail">
              <span className="ulink">hello@sansbrothers.com</span>
            </a>
            <p className="studio__note">
              A concept project by{" "}
              <a href="https://www.sansbrothers.com/" target="_blank" rel="noopener noreferrer" className="ulink studio__brand">
                Sans Brothers
              </a>
              . Alvee Scarves is not for sale and all shop data is simulated.
            </p>
          </div>
        </div>
        <div className="foot__bottom" data-foot-bottom>
          <p className="foot__copy">©Alvee Scarves x Sans Brothers</p>
          <a href="#top" className="ulink ulink--on foot__privacy">
            Privacy &amp; Policy
          </a>
        </div>
      </div>
    </footer>
  );
}
