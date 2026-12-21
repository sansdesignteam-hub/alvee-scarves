"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";

export type Filters = { category: string | null; color: string | null; material: string | null };

type FilterApi = {
  filters: Filters;
  query: string;
  setFilter: (key: keyof Filters, v: string | null) => void;
  setQuery: (q: string) => void;
  clear: () => void;
  /** Called synchronously before every change (Featured snapshots its Flip state here). */
  onBeforeChange: (fn: (() => void) | null) => void;
};

const Ctx = createContext<FilterApi | null>(null);
const EMPTY: Filters = { category: null, color: null, material: null };

/** One filter state for the Featured products, shared by the nav filter row and the section's own row. */
export function ShopFilterProvider({ children }: { children: React.ReactNode }) {
  const [filters, setFilters] = useState<Filters>(EMPTY);
  const [query, setQ] = useState("");
  const before = useRef<(() => void) | null>(null);

  const setFilter = useCallback((key: keyof Filters, v: string | null) => {
    before.current?.();
    setFilters((f) => ({ ...f, [key]: v }));
  }, []);
  const setQuery = useCallback((q: string) => {
    before.current?.();
    setQ(q);
  }, []);
  const clear = useCallback(() => {
    before.current?.();
    setFilters(EMPTY);
    setQ("");
  }, []);
  const onBeforeChange = useCallback((fn: (() => void) | null) => {
    before.current = fn;
  }, []);

  const api = useMemo(() => ({ filters, query, setFilter, setQuery, clear, onBeforeChange }), [filters, query, setFilter, setQuery, clear, onBeforeChange]);
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useShopFilters() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useShopFilters outside ShopFilterProvider");
  return c;
}
