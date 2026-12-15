# Alvee Scarves — landing page

Next.js (App Router) + Tailwind v4 + GSAP (ScrollTrigger, ScrollToPlugin).
Built from the Figma file `Rukq0pEivq01e49ecGapSU`, node `87:2148` (Hero + "Why We Are Different").

## Run

```bash
npm install
npm run dev
```

## Motion architecture

All motion lives in `src/components/landing/Landing.tsx`, inside one `useGSAP` scope with
`gsap.matchMedia()` (desktop ≥1024, tablet 768–1023, mobile <768, `prefers-reduced-motion`).
Every animated element has separate nested wrappers so tweens never share a transform:

| wrapper | driven by |
| --- | --- |
| `[data-enter]`, `[data-fab-enter]` | entrance timeline |
| `[data-scroll]`, `[data-fab-flight]` | ScrollTrigger scrub (1.2) |
| `[data-float]`, `[data-fab-float]` | ambient loops (paused off-screen) |
| `[data-parallax]`, `[data-tilt]` | cursor (fine pointers only) |
| CSS `translate` / `scale` / `rotate` | hover micro-interactions |

Signature: the hero fabric stack flies into the Premium Material bento card
(desktop only), measured from the real source/destination rects and recalculated on resize.

Fonts: Satoshi (Fontshare, free licence) in `src/app/fonts/`, Playfair Display via `next/font/google`.
