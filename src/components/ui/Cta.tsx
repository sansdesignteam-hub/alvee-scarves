import type { ReactNode } from "react";

/**
 * Primary CTA: liquid fill from the bottom, orange → near-black, vertical text
 * roll and a tiny magnetic pull (wired globally via [data-magnetic]).
 * The rolled duplicate label is hidden from assistive technology.
 */
export function CtaLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <span className="magnet" data-magnetic>
      <a href={href} className="cta">
        <span className="cta__fill" aria-hidden />
        <span className="cta__roll">
          <span className="cta__label">{children}</span>
          <span className="cta__label cta__label--dup" aria-hidden>
            {children}
          </span>
        </span>
      </a>
    </span>
  );
}
