"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { flightDelay } from "../shop/flyToBag";
import { useCart } from "../shop/cart";
import { usePillIndicator } from "../ui/usePillIndicator";
import { useShopFilters, type Filters } from "../shop/filters";
import { FEATURED_FILTERS } from "../shop/products";
import { BagSheet, MenuSheet } from "./Panels";

const PILLS = ["Pashmina", "Square", "Instant"] as const;

export function Dropdown({
  idPrefix = "dd",
  label,
  options,
  value,
  onChange,
  open,
  onOpenChange,
}: {
  idPrefix?: string;
  label: string;
  options: readonly string[];
  value: string | null;
  onChange: (v: string | null) => void;
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const id = `${idPrefix}-${label.toLowerCase()}`;
  return (
    <div className="nav-dd" data-open={open || undefined}>
      <button
        type="button"
        className="nav-field"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => onOpenChange(!open)}
      >
        <span className={value ? "nav-field__value" : "nav-field__ph"}>{value ?? label}</span>
        <span className="nav-field__icon nav-field__icon--chevron" aria-hidden>
          <img src="/img/icon-chevron.svg" alt="" width={20} height={20} />
        </span>
      </button>
      <ul className="nav-menu" id={id} role="listbox" aria-label={label}>
        {options.map((o) => (
          <li key={o}>
            <button
              type="button"
              role="option"
              aria-selected={value === o}
              tabIndex={open ? 0 : -1}
              onClick={() => {
                onChange(value === o ? null : o);
                onOpenChange(false);
              }}
            >
              {o}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Header() {
  const [openId, setOpenId] = useState<string | null>(null);
  const { filters, query, setFilter, setQuery } = useShopFilters();
  const pill = filters.category && (PILLS as readonly string[]).includes(filters.category) ? filters.category : null;
  const [draft, setDraft] = useState<string | null>(null); // search text typed here, applied on submit
  const [menuOpen, setMenuOpen] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const { count, tick, setBagOpen } = useCart();
  const pillsRef = usePillIndicator<HTMLDivElement>(pill);
  const bagRef = useRef<HTMLButtonElement>(null);

  // Bag pulse + badge pop, only after an item has really landed in the cart.
  useEffect(() => {
    if (!tick || !bagRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const icon = bagRef.current.querySelector("img");
    const badge = bagRef.current.querySelector(".bag-badge");
    // wait for a flying product photo (if any) to land before the bag reacts
    const tl = gsap.timeline({ delay: flightDelay() / 1000 });
    tl.fromTo(icon, { scale: 1 }, { scale: 1.2, duration: 0.18, yoyo: true, repeat: 1, ease: "power2.out" });
    if (badge) tl.fromTo(badge, { scale: 0.4 }, { scale: 1, duration: 0.45, ease: "back.out(3)" }, 0.08);
    return () => {
      tl.kill();
    };
  }, [tick]);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  // nav filters drive the Featured products; bring that section into view so the result is visible
  // and hand keyboard focus to the matching control there (the nav row hides once the page scrolls)
  const showResults = (focusSel: string) => {
    const el = document.getElementById("featured");
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => {
      const target = el.querySelector<HTMLElement>(".feat__shop") ?? el; // filter row + cards, not the section intro
      window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 88, behavior: reduce ? "auto" : "smooth" });
      el.querySelector<HTMLElement>(focusSel)?.focus({ preventScroll: true });
    }, 120);
  };
  const pickFilter = (key: keyof Filters, v: string | null, focusSel: string) => {
    setFilter(key, v);
    showResults(focusSel);
  };

  useEffect(() => {
    if (!openId) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.querySelector(".nav-dd[data-open]")?.contains(e.target as Node)) setOpenId(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenId(null);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [openId]);

  return (
    <>
      <div className="nav-spacer" aria-hidden />
      <header className="nav" data-nav ref={rootRef}>
        <div className="nav__bg" aria-hidden />
        <div className="nav__inner">
          <div className="nav__top">
            <button
              type="button"
              className="icon-btn"
              aria-label="Open menu"
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
              ref={menuBtn}
              data-nav-item
            >
              <img src="/img/icon-menu.svg" alt="" width={28} height={28} />
            </button>
            <a href="#top" className="nav__logo" aria-label="Alvee Scarves home" data-nav-item>
              <img src="/img/logo.svg" alt="Alvee Scarves" width={74} height={40} />
            </a>
            <nav className="nav__links" aria-label="Primary">
              <a href="#why" className="nav-link" data-nav-item>
                About
              </a>
              <a href="#why" className="nav-link" data-nav-item>
                FAQs
              </a>
              <button
                type="button"
                className="icon-btn icon-btn--bag"
                aria-label={count ? `Shopping bag, ${count} item${count > 1 ? "s" : ""}` : "Shopping bag, empty"}
                aria-haspopup="dialog"
                onClick={() => setBagOpen(true)}
                data-nav-item
                data-bag
                ref={bagRef}
              >
                <img src="/img/icon-bag.svg" alt="" width={28} height={28} />
                {count > 0 && (
                  <span className="bag-badge" aria-hidden>
                    {count > 99 ? "99+" : count}
                  </span>
                )}
              </button>
            </nav>
          </div>
          <div className="nav__filters" data-nav-filters>
            <div className="nav__filters-inner">
              <div className="nav__selects">
                {FEATURED_FILTERS.map((f) => (
                  <div key={f.id} className="nav__select" data-nav-item>
                    <Dropdown
                      label={f.label}
                      options={f.options}
                      value={filters[f.id as keyof Filters]}
                      onChange={(v) => pickFilter(f.id as keyof Filters, v, `button[aria-controls="feat-${f.label.toLowerCase()}"]`)}
                      open={openId === f.id}
                      onOpenChange={(o) => setOpenId(o ? f.id : null)}
                    />
                  </div>
                ))}
              </div>
              <form className="nav-field nav-field--search" role="search"
                aria-label="Search the shop"
                data-nav-item
                onSubmit={(e) => {
                  e.preventDefault();
                  if (draft !== null) setQuery(draft);
                  setDraft(null);
                  showResults("#feat-search");
                }}>
                <label htmlFor="site-search" className="sr-only">
                  Search
                </label>
                <input
                  id="site-search"
                  type="search"
                  placeholder="Search"
                  value={draft ?? query}
                  onChange={(e) => setDraft(e.target.value)}
                  enterKeyHint="search"
                  autoComplete="off"
                />
                <button type="submit" className="nav-field__icon" aria-label="Submit search">
                  <img src="/img/icon-search.svg" alt="" width={20} height={20} />
                </button>
              </form>
              <div className="nav__pills pill-group pill-group--ink" role="group" aria-label="Quick categories" ref={pillsRef}>
                <span className="pill-ind" aria-hidden />
                {PILLS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    className="pill"
                    aria-pressed={pill === p}
                    onClick={(e) => pickFilter("category", pill === p ? null : p, `.feat__filters .pill:nth-of-type(${[...e.currentTarget.parentElement!.querySelectorAll(".pill")].indexOf(e.currentTarget) + 1})`)}
                    data-nav-item
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </header>
      <MenuSheet open={menuOpen} onClose={closeMenu} opener={menuBtn} />
      <BagSheet opener={bagRef} />
    </>
  );
}
