"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

export type CartProduct = { id: string; name: string; price: number };
type Line = CartProduct & { qty: number };

type CartApi = {
  count: number;
  /** Resolves only after the cart operation has actually succeeded. */
  add: (p: CartProduct) => Promise<void>;
  /** Increments every time an item lands in the cart (drives the bag pulse). */
  tick: number;
};

const CartCtx = createContext<CartApi | null>(null);
const KEY = "alvee-cart-v1";

/**
 * Client-side cart. There is no commerce backend yet, so `add` simulates a
 * network request and persists to localStorage. It rejects when the browser is
 * offline, when storage fails, or when the page is opened with `?cart=fail`
 * (handy for checking the error state). UI must wait for this promise.
 */
async function commit(lines: Line[]) {
  await new Promise((r) => setTimeout(r, 520 + Math.random() * 280));
  if (typeof navigator !== "undefined" && navigator.onLine === false) throw new Error("offline");
  if (new URLSearchParams(window.location.search).get("cart") === "fail") throw new Error("forced");
  window.localStorage.setItem(KEY, JSON.stringify(lines));
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [tick, setTick] = useState(0);
  const linesRef = useRef<Line[]>([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(KEY) ?? "[]") as Line[];
      if (Array.isArray(saved)) {
        linesRef.current = saved;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setLines(saved);
      }
    } catch {
      /* ignore corrupt storage */
    }
  }, []);

  const add = useCallback(async (p: CartProduct) => {
    const prev = linesRef.current;
    const hit = prev.find((l) => l.id === p.id);
    const next = hit ? prev.map((l) => (l.id === p.id ? { ...l, qty: l.qty + 1 } : l)) : [...prev, { ...p, qty: 1 }];
    await commit(next); // throws → caller shows the error state, nothing changes
    linesRef.current = next;
    setLines(next);
    setTick((t) => t + 1);
  }, []);

  const count = useMemo(() => lines.reduce((n, l) => n + l.qty, 0), [lines]);
  const api = useMemo(() => ({ count, add, tick }), [count, add, tick]);
  return <CartCtx.Provider value={api}>{children}</CartCtx.Provider>;
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
}
