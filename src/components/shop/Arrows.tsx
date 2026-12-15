"use client";

/** Grey pill with prev/next round buttons (Figma "arrows" component). */
export function Arrows({
  onPrev,
  onNext,
  label,
  className = "",
  controls,
  children,
}: {
  onPrev: () => void;
  onNext: () => void;
  label: string;
  className?: string;
  controls?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={`arrows ${className}`} role="group" aria-label={label}>
      <button type="button" className="arrows__btn" aria-label="Previous" aria-controls={controls} onClick={onPrev}>
        <img src="/img/icon-chev-sm.svg" alt="" width={20} height={20} style={{ rotate: "90deg" }} />
      </button>
      {children}
      <button type="button" className="arrows__btn" aria-label="Next" aria-controls={controls} onClick={onNext}>
        <img src="/img/icon-chev-sm.svg" alt="" width={20} height={20} style={{ rotate: "-90deg" }} />
      </button>
    </div>
  );
}

export function Stars({ rating }: { rating: string }) {
  return (
    <span className="rating">
      <img src="/img/icon-star.svg" alt="" width={20} height={20} />
      <span>
        <span className="sr-only">Rated </span>({rating})
      </span>
    </span>
  );
}
