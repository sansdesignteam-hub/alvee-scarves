import { Pic } from "./Pic";

const GEOMETRY = {
  hero: {
    w: 300.93,
    h: 267,
    box: { w: 299.148, h: 173.952 },
    shape: { w: 171.139, h: 175.086 },
    layers: [
      { key: "green", src: "/img/fabric-3-green.webp", x: 0, y: 93.05 },
      { key: "pink", src: "/img/fabric-2-pink.webp", x: 1.78, y: 52 },
      { key: "blue", src: "/img/fabric-1-blue.webp", x: 1.52, y: 0, shadow: true },
    ],
  },
  bento: {
    w: 279.514,
    h: 248,
    box: { w: 277.861, h: 161.573 },
    shape: { w: 158.961, h: 162.627 },
    layers: [
      { key: "green", src: "/img/fabric-3-green.webp", x: 0, y: 86.43 },
      { key: "pink", src: "/img/fabric-2-pink.webp", x: 1.65, y: 59.9 },
      { key: "blue", src: "/img/fabric-1-blue.webp", x: 1.41, y: 0, shadow: true },
    ],
  },
} as const;

/**
 * The three folded fabric swatches. Every layer has its own nested wrappers so
 * entrance (data-fab-enter), ambient float (data-fab-float) and
 * separation/explode (data-fab-sep) never fight over one transform.
 */
export function FabricStack({ variant, label }: { variant: "hero" | "bento"; label: string }) {
  const g = GEOMETRY[variant];
  return (
    <div className="fab" data-fab={variant} role="img" aria-label={label} style={{ width: g.w, height: g.h }}>
      {g.layers.map((l, i) => (
        <div
          key={l.key}
          className="fab__layer"
          data-fab-layer={i}
          style={{ left: l.x, top: l.y, width: g.box.w, height: g.box.h, zIndex: i + 1 }}
        >
          <div data-fab-enter className="fab__fill">
            <div data-fab-float className="fab__fill">
              <div data-fab-sep className="fab__fill fab__sep">
                <div
                  className={"fab__shape" + ("shadow" in l && l.shadow ? " fab__shape--shadow" : "")}
                  style={{ width: g.shape.w, height: g.shape.h }}
                >
                  <Pic src={l.src} sizes={variant === "hero" ? "360px" : "330px"} className="fab__img" />
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
