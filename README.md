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

## Phase 02 — sections 03–08

| Section | Component | Motion / interaction |
| --- | --- | --- |
| 03 Featured products | `Featured.tsx` | masked heading lines, banner + filter bar horizontal clip-path, cards enter from the right; looping carousel (4.5 s autoplay, arrows, pointer drag/swipe with snap, pauses on hover/focus/drag/offscreen/hidden tab/reduced motion, keyboard-reachable pause button); Flip filtering via dropdowns, search and pills |
| 03→04 | `Featured.tsx` / `Collection.tsx` | outgoing content drifts up (scrub), neutral background unveils |
| 04 Brand statement | `Collection.tsx` | masked lines, inline images revealed with horizontal clip-path (fixed size, no reflow), hover zoom, gentle breathing fallback, upward exit parallax |
| 05 All products | `Collection.tsx` | row-by-row reveals with image masks, category pills filter with Flip, Luxurious Elegance colour stack carousel, row-2 rotate carousel |
| 06 Seasonal | `Seasonal.tsx` | curtain-wipe main carousel (5.6 s), vertical-mask model carousel on a different phase, fabric stack assembly + float + exploded hover, display image cursor parallax + zoom, layered parallax |
| 07–08 CTA + footer | `Footer.tsx` | line reveal, button 0.95→1, soft radial glow, magnetic CTA, footer curtain reveal then logo → columns → contact → copyright |

Cart: `src/components/shop/cart.tsx` is a client-side cart (localStorage) with an async `add()`;
buttons show the check and the bag badge updates only after it resolves. Open the page with
`?cart=fail` to see the error state. Swap `commit()` for the real commerce API later.

GSAP never animates an element that also uses the CSS `translate`/`scale`/`rotate` properties
(GSAP folds those into `transform` and would cancel the hover); such elements get a wrapper.
