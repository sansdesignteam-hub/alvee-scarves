import Image from "next/image";
import type { CSSProperties } from "react";

type Crop = { w: number; h: number; l: number; t: number };

/**
 * Raster image placed exactly like the Figma fill: either cover/contain in its
 * box, or an explicit crop rectangle (percentages of the box, from Figma).
 */
export function Pic({
  src,
  alt = "",
  crop,
  fit = "cover",
  position,
  sizes,
  priority,
  className,
  style,
}: {
  src: string;
  alt?: string;
  crop?: Crop;
  fit?: "cover" | "contain";
  position?: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  if (crop) {
    return (
      <span
        className={className}
        aria-hidden={alt ? undefined : true}
        style={{
          position: "absolute",
          width: `${crop.w}%`,
          height: `${crop.h}%`,
          left: `${crop.l}%`,
          top: `${crop.t}%`,
          ...style,
        }}
      >
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} quality={90} style={{ objectFit: "fill" }} />
      </span>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      quality={90}
      className={className}
      style={{ objectFit: fit, objectPosition: position, ...style }}
    />
  );
}
