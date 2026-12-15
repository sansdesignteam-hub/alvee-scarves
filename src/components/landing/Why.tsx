import type { CSSProperties, ReactNode } from "react";
import { FabricStack } from "./FabricStack";
import { Pic } from "./Pic";

const TILT = "rotate(-28.32deg) scaleY(0.87) skewX(29.69deg)";

/** Absolutely placed art piece inside a bento collage. The outer box is the
 * Figma resting position; data-art is animated on scroll, data-art-hover on hover. */
function Piece({
  x,
  y,
  w,
  h,
  z,
  name,
  children,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  z?: number;
  name: string;
  children: ReactNode;
}) {
  return (
    <div className="piece" style={{ left: x, top: y, width: w, height: h, zIndex: z }} data-piece={name}>
      <div data-art className="st-fill">
        <div data-art-hover className="st-fill piece__hover">
          {children}
        </div>
      </div>
    </div>
  );
}

function Photo({
  w,
  h,
  rotate,
  flip,
  bordered,
  bg,
  children,
}: {
  w: number;
  h: number;
  rotate?: number;
  flip?: boolean;
  bordered?: boolean;
  bg?: string;
  children: ReactNode;
}) {
  const t = [rotate ? `rotate(${rotate}deg)` : "", flip ? "scaleX(-1)" : ""].join(" ").trim();
  const style: CSSProperties = { width: w, height: h, transform: t || undefined, background: bg };
  return (
    <div className="st-center">
      <div className={"photo" + (bordered ? " photo--bordered" : "")} style={style}>
        {children}
      </div>
    </div>
  );
}

function CardHead({ num, icon }: { num: string; icon?: boolean }) {
  if (!icon) return <p className="bento__num">{num}</p>;
  return (
    <div className="bento__head">
      <span className="bento__icon" aria-hidden>
        <img src="/img/icon-bento.svg" alt="" width={64} height={64} />
      </span>
      <p className="bento__num">{num}</p>
    </div>
  );
}

function CardText({ title, body }: { title: string; body: string }) {
  return (
    <div className="bento__text">
      <h3 className="bento__title">{title}</h3>
      <p className="bento__body">{body}</p>
    </div>
  );
}

function Card({ id, wide, children, className }: { id: string; wide?: boolean; children: ReactNode; className?: string }) {
  return (
    <article className={"bento-wrap" + (wide ? " bento-wrap--wide" : "")} data-bento={id}>
      <div className={"bento " + (className ?? "")} data-bento-surface>
        {children}
      </div>
    </article>
  );
}

export function Why() {
  return (
    <section className="why" id="why" data-why aria-labelledby="why-title" tabIndex={-1}>
      <div className="why__head">
        <p className="why__eyebrow" data-why-eyebrow>
          Why We Are Different?
        </p>
        <h2 className="why__title" id="why-title">
          <span className="line-mask">
            <span data-why-line>Experience the beauty</span>
          </span>
          <span className="line-mask">
            <span data-why-line>
              of <span className="serif-italic">effortless</span> style
            </span>
          </span>
        </h2>
      </div>

      <div className="why__grid">
        <div className="why__row why__row--1" data-bento-row>
          <Card id="01" wide className="bento--row bento--shadow-a">
            <div className="bento__col">
              <CardHead num="(01)" />
              <CardText title="Premium Material" body="Lightweight and comfortable for all-day wear." />
            </div>
            <div className="bento__art bento__art--fabric" data-bento-art>
              <div data-bento-fabric-slot className="fab-hover">
                <FabricStack variant="bento" label="Premium fabric swatches stacked" />
              </div>
            </div>
          </Card>

          <Card id="02" wide className="bento--row">
            <div className="bento__col">
              <CardHead num="(02)" />
              <CardText title="Affordable Luxury" body="Luxurious and budget-friendly, from IDR 49,000." />
            </div>
            <div className="bento__art collage" style={{ width: 279.51, height: 299.22 }} data-bento-art>
              <Piece name="back-l" x={0} y={37.04} w={245.76} h={261.966}>
                <Photo w={209.76} h={229.636} rotate={-9.79}>
                  <Pic src="/img/b2-back-left.webp" crop={{ w: 100, h: 137.02, l: 0, t: -2.31 }} sizes="240px" />
                </Photo>
              </Piece>
              <Piece name="back-r" x={34.37} y={0} w={245.138} h={261.419}>
                <Photo w={209.76} h={229.636} rotate={9.61}>
                  <Pic src="/img/b2-back-right.webp" crop={{ w: 100, h: 137.02, l: 2.62, t: -4.36 }} sizes="240px" />
                </Photo>
              </Piece>
              <Piece name="front" x={19.02} y={69.58} w={209.76} h={229.636} z={2}>
                <Photo w={209.76} h={229.636} bordered>
                  <Pic src="/img/b2-front.webp" sizes="240px" alt="Woman in a peach hijab reading a book" />
                </Photo>
              </Piece>
            </div>
          </Card>
        </div>

        <div className="why__row why__row--2" data-bento-row>
          <Card id="04" className="bento--col">
            <CardHead num="(04)" icon />
            <CardText title="Timeless Design" body="Minimalist aesthetics that complement any wardrobe and stand the test of time." />
            <div className="bento__art collage collage--swap" style={{ width: 242.253, height: 248 }} data-bento-art>
              <Piece name="back" x={0} y={0} w={232.658} h={248}>
                <Photo w={198.577} h={217.393} rotate={-9.79}>
                  <Pic src="/img/b4-back.webp" sizes="240px" position="50% 100%" />
                </Photo>
              </Piece>
              <Piece name="front" x={43.68} y={13.12} w={198.577} h={217.393} z={2}>
                <Photo w={198.577} h={217.393} flip bordered>
                  <Pic src="/img/b4-front.webp" crop={{ w: 100, h: 137.02, l: 1.96, t: -3.81 }} sizes="240px" alt="Model in a printed satin scarf in the desert" />
                </Photo>
              </Piece>
            </div>
          </Card>

          <Card id="05" className="bento--col bento--shadow-b">
            <CardHead num="(05)" icon />
            <CardText title="Versatile Styling" body="Perfect for casual, work, or formal—one hijab, endless options." />
            <div className="bento__art collage" style={{ width: 283.887, height: 248 }} data-bento-art>
              <Piece name="fab-pink" x={93.89} y={137.52} w={190.001} h={110.484}>
                <div className="st-center">
                  <div className="fab__shape" style={{ width: 108.697, height: 111.204, transform: TILT }}>
                    <Pic src="/img/b5-fabric-pink.webp" sizes="160px" />
                  </div>
                </div>
              </Piece>
              <Piece name="fab-blue" x={0} y={75} w={190.001} h={110.484}>
                <div className="st-center">
                  <div className="fab__shape" style={{ width: 108.697, height: 111.204, transform: TILT }}>
                    <Pic src="/img/fabric-1-blue.webp" sizes="160px" />
                  </div>
                </div>
              </Piece>
              <Piece name="img1" x={46.1} y={0} w={127.426} h={169.901}>
                <div className="collage__img">
                  <Pic src="/img/b5-img-1.webp" crop={{ w: 141.77, h: 106.33, l: -41.77, t: -6.33 }} sizes="200px" />
                </div>
              </Piece>
              <Piece name="img2" x={76.79} y={32.08} w={157.107} h={157.107}>
                <div className="collage__img collage__img--free">
                  <Pic src="/img/b5-img-2.webp" fit="contain" sizes="200px" alt="Model styling a pink hijab" />
                </div>
              </Piece>
              <Piece name="img3" x={163.4} y={92.35} w={107.467} h={118.726}>
                <div className="collage__img">
                  <Pic src="/img/b5-img-3.webp" crop={{ w: 119.52, h: 108.19, l: 0, t: 0 }} sizes="160px" />
                </div>
              </Piece>
            </div>
          </Card>

          <Card id="06" className="bento--col bento--start">
            <CardHead num="(06)" icon />
            <CardText title="Low Maintenance" body="Easy to care for, with durable fabrics that last through everyday use" />
            <div className="bento__art collage" style={{ width: 242.253, height: 248 }} data-bento-art>
              <Piece name="back" x={0} y={0} w={232.658} h={248}>
                <Photo w={198.577} h={217.393} rotate={-9.79}>
                  <Pic src="/img/b4-back.webp" sizes="240px" position="50% 100%" />
                </Photo>
              </Piece>
              <Piece name="front" x={43.68} y={13.12} w={198.577} h={217.393} z={2}>
                <Photo w={198.577} h={217.393} flip bordered bg="#efd9d4">
                  <Pic src="/img/b6-front.webp" crop={{ w: 100, h: 137.02, l: 1.96, t: -3.81 }} sizes="240px" alt="Model in a patterned brown hijab" />
                </Photo>
              </Piece>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
