"use client";

import { useEffect, useRef, useState } from "react";
import { useCart, type CartProduct } from "./cart";
import { flyToBag } from "./flyToBag";

type State = "idle" | "loading" | "done" | "error";

/** Orange "+" add-to-cart button. Shows success only after the cart resolves. */
export function AddButton({ product, className = "" }: { product: CartProduct; className?: string }) {
  const { add } = useCart();
  const [state, setState] = useState<State>("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const btn = e.currentTarget;
    if (state === "loading") return;
    window.clearTimeout(timer.current);
    setState("loading");
    try {
      await add(product);
      flyToBag(btn);
      setState("done");
      timer.current = window.setTimeout(() => setState("idle"), 1800);
    } catch {
      setState("error");
      timer.current = window.setTimeout(() => setState("idle"), 2600);
    }
  };

  const label =
    state === "loading"
      ? `Adding ${product.name} to bag`
      : state === "done"
        ? `${product.name} added to bag`
        : state === "error"
          ? `Could not add ${product.name}. Try again`
          : `Add ${product.name} to bag`;

  return (
    <span className={`add ${className}`} data-state={state}>
      <button type="button" className="add__btn" aria-label={label} aria-busy={state === "loading"} onClick={onClick}>
        <svg className="add__plus" viewBox="0 0 16 16" aria-hidden>
          <path d="M8 2.5v11M2.5 8h11" />
        </svg>
        <svg className="add__check" viewBox="0 0 16 16" aria-hidden>
          <path d="M3 8.4l3.1 3.1L13 4.6" pathLength={1} />
        </svg>
        <span className="add__spin" aria-hidden />
      </button>
      <span className="add__msg" role="status" aria-live="polite">
        {state === "done" ? "Added to bag" : state === "error" ? "Couldn’t add, try again" : ""}
      </span>
    </span>
  );
}
