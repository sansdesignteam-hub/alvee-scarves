"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useCart } from "../shop/cart";
import { rupiah } from "../shop/products";

/** Shared behaviour for the side sheets: Esc closes, scroll is locked, focus moves in and back, Tab stays inside. */
function useSheet(open: boolean, onClose: () => void, opener: React.RefObject<HTMLElement | null>) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const sheet = ref.current!;
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    const sbw = window.innerWidth - html.clientWidth;
    html.style.overflow = "hidden";
    if (sbw) html.style.paddingRight = `${sbw}px`;
    const t = window.setTimeout(() => sheet.querySelector<HTMLElement>("[data-autofocus]")?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
      if (e.key !== "Tab") return;
      const f = [...sheet.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input")].filter((el) => el.offsetParent !== null);
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const openerEl = opener.current;
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      html.style.overflow = prevOverflow;
      html.style.paddingRight = "";
      openerEl?.focus({ preventScroll: true });
    };
  }, [open, onClose, opener]);
  return ref;
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden>
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

const LINKS = [
  { href: "#top", label: "Home", n: "01" },
  { href: "#why", label: "Why Alvee", n: "02" },
  { href: "#featured", label: "Featured", n: "03" },
  { href: "#all-products", label: "All products", n: "04" },
  { href: "#seasonal", label: "Seasonal", n: "05" },
  { href: "#contact", label: "Contact", n: "06" },
];

export function MenuSheet({ open, onClose, opener }: { open: boolean; onClose: () => void; opener: React.RefObject<HTMLElement | null> }) {
  const ref = useSheet(open, onClose, opener);
  const go = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    onClose();
    // wait one frame so the scroll lock is released before jumping
    requestAnimationFrame(() => {
      const el = document.querySelector<HTMLElement>(href);
      if (!el) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const y = href === "#top" ? 0 : el.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
      history.replaceState(null, "", href);
    });
  };
  return (
    <div className="sheet sheet--menu" data-open={open || undefined} inert={!open} aria-hidden={!open}>
      <div className="sheet__scrim" onClick={onClose} />
      <div className="sheet__panel" ref={ref} role="dialog" aria-modal="true" aria-label="Menu">
        <div className="sheet__head">
          <img src="/img/logo.svg" alt="Alvee Scarves" width={74} height={40} />
          <button type="button" className="icon-btn" aria-label="Close menu" onClick={onClose} data-autofocus>
            <CloseIcon />
          </button>
        </div>
        <nav aria-label="Sections">
          <ol className="menu-list">
            {LINKS.map((l, i) => (
              <li key={l.href} style={{ "--i": i } as React.CSSProperties}>
                <a href={l.href} onClick={(e) => go(e, l.href)}>
                  <span className="menu-list__n">{l.n}</span>
                  <span className="menu-list__label">{l.label}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="sheet__foot">
          <p className="sheet__eyebrow">Business enquiry</p>
          <a className="ulink" href="mailto:hello@sansbrothers.com">
            hello@sansbrothers.com
          </a>
        </div>
      </div>
    </div>
  );
}

export function BagSheet({ opener }: { opener: React.RefObject<HTMLElement | null> }) {
  const { lines, subtotal, count, setQty, remove, clear, bagOpen, setBagOpen } = useCart();
  const [placed, setPlaced] = useState<null | "loading" | "done">(null);
  const close = useCallback(() => setBagOpen(false), [setBagOpen]);
  const ref = useSheet(bagOpen, close, opener);

  useEffect(() => {
    if (!bagOpen) {
      const t = window.setTimeout(() => setPlaced((p) => (p === "done" ? null : p)), 400);
      return () => window.clearTimeout(t);
    }
  }, [bagOpen]);

  const checkout = () => {
    setPlaced("loading");
    window.setTimeout(() => {
      clear();
      setPlaced("done");
    }, 900);
  };

  return (
    <div className="sheet sheet--bag" data-open={bagOpen || undefined} inert={!bagOpen} aria-hidden={!bagOpen}>
      <div className="sheet__scrim" onClick={close} />
      <div className="sheet__panel" ref={ref} role="dialog" aria-modal="true" aria-labelledby="bag-title">
        <div className="sheet__head">
          <h2 id="bag-title" className="bag__title">
            Your bag {count > 0 && <span className="bag__count">({count})</span>}
          </h2>
          <button type="button" className="icon-btn" aria-label="Close bag" onClick={close} data-autofocus>
            <CloseIcon />
          </button>
        </div>

        {placed === "done" ? (
          <div className="bag__empty" role="status">
            <p className="bag__empty-title">Order placed</p>
            <p>This is a concept store, so no payment was taken and nothing will ship.</p>
            <button type="button" className="cta-plain" onClick={close}>
              Continue browsing
            </button>
          </div>
        ) : lines.length === 0 ? (
          <div className="bag__empty">
            <p className="bag__empty-title">Your bag is empty</p>
            <p>Tap the + on any product to add it here.</p>
            <button
              type="button"
              className="cta-plain"
              onClick={() => {
                close();
                requestAnimationFrame(() => {
                  const el = document.getElementById("all-products");
                  if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 96, behavior: "smooth" });
                });
              }}
            >
              Shop all products
            </button>
          </div>
        ) : (
          <>
            <ul className="bag__lines">
              {lines.map((l) => (
                <li key={l.id} className="bag__line">
                  <span className="bag__thumb">{l.img && <img src={l.img} alt="" width={64} height={80} loading="lazy" />}</span>
                  <div className="bag__info">
                    <p className="bag__name">{l.name}</p>
                    <p className="bag__price">IDR {rupiah(l.price)}</p>
                    <div className="bag__qty" role="group" aria-label={`Quantity of ${l.name}`}>
                      <button type="button" aria-label={`Decrease ${l.name}`} onClick={() => setQty(l.id, l.qty - 1)}>
                        −
                      </button>
                      <span aria-live="polite">{l.qty}</span>
                      <button type="button" aria-label={`Increase ${l.name}`} onClick={() => setQty(l.id, l.qty + 1)} disabled={l.qty >= 99}>
                        +
                      </button>
                    </div>
                  </div>
                  <button type="button" className="bag__remove ulink" onClick={() => remove(l.id)} aria-label={`Remove ${l.name}`}>
                    Remove
                  </button>
                </li>
              ))}
            </ul>
            <div className="bag__foot">
              <div className="bag__total">
                <span>Subtotal</span>
                <span>IDR {rupiah(subtotal)}</span>
              </div>
              <p className="bag__note">Concept store: checkout is simulated and no payment is taken.</p>
              <button type="button" className="bag__checkout" onClick={checkout} disabled={placed === "loading"} aria-busy={placed === "loading"}>
                {placed === "loading" ? "Placing order…" : "Checkout"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
