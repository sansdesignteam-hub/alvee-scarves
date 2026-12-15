export type Crop = { w: number; h: number; l: number; t: number };

export type Featured = {
  id: string;
  name: string;
  price: number;
  rating: string;
  img: string;
  /** object-position matching the Figma crop, so the photo can grow on hover without distortion */
  pos?: string;
  tall?: boolean;
  category: string;
  color: string;
  material: string;
};

/** Section 03 — the four Figma products plus filter metadata. */
export const FEATURED: Featured[] = [
  { id: "mahogany-khimar", name: "Mahogany Khimar", price: 229000, rating: "4.7/5", img: "/img/fp-mahogany.webp", pos: "50% 9.75%", category: "Khimar", color: "Brown", material: "Ceruty" },
  { id: "yellowfacy-set", name: "Yellowfacy Set", price: 229000, rating: "4.7/5", img: "/img/fp-yellowfacy.webp", tall: true, category: "Instant", color: "Yellow", material: "Voal" },
  { id: "instant-vanilla", name: "Alvee Instant Vanilla", price: 129000, rating: "4.9/5", img: "/img/fp-vanilla.webp", pos: "50% 17%", category: "Instant", color: "Cream", material: "Cotton" },
  { id: "instant-grey", name: "Alvee Instant Grey", price: 129000, rating: "4.9/5", img: "/img/fp-grey.webp", pos: "50% 3.5%", category: "Instant", color: "Grey", material: "Cotton" },
];

export const FEATURED_FILTERS = [
  { id: "category", label: "Categories", options: ["Pashmina", "Square", "Instant", "Khimar"] },
  { id: "color", label: "Color", options: ["Brown", "Yellow", "Cream", "Grey"] },
  { id: "material", label: "Material", options: ["Voal", "Ceruty", "Cotton"] },
] as const;

export type Variant = { img: string; color: string; tone: string; bg: string; crop: Crop };

export type ListProduct = {
  id: string;
  name: string;
  category: string;
  price: number;
  rating: string;
  /** description before / accent word / after */
  desc: [string, string, string];
  accent?: string;
  img: string;
  crop: Crop;
  bg: string;
  wide?: boolean;
  variants?: Variant[];
};

const PORTRAIT: Crop = { w: 100, h: 196.87, l: 0, t: -27.93 };

/** Section 05 — rows exactly as laid out in Figma. */
export const ROWS: ListProduct[][] = [
  [
    { id: "ethereal-wrap", name: "Ethereal Wrap", category: "Pashmina", price: 129000, rating: "4.7/5", desc: ["This pashmina scarf adds comfort and style to any outfit. Available on ", "Green", ""], accent: "#1b672f", img: "/img/ap-ethereal.webp", crop: PORTRAIT, bg: "#efd9d466" },
    { id: "alvee-khimar", name: "Alvee Khimar", category: "Khimar", price: 129000, rating: "4.7/5", desc: ["Exclusive and comfortable khimar from premium fabric, available on ", "Peach.", ""], accent: "#c34e2c", img: "/img/ap-khimar.webp", crop: { w: 100, h: 196.87, l: 0, t: -17.5 }, bg: "#efd9d466" },
    {
      id: "luxurious-elegance",
      name: "Luxurious Elegance",
      category: "Pashmina",
      price: 129000,
      rating: "4.7/5",
      desc: ["Stunning pashmina available on ", "Dusty Pink.", " Elevate your looks now."],
      accent: "#a97766",
      img: "/img/ap-lux-front.webp",
      crop: { w: 100, h: 185.94, l: 0, t: -24.86 },
      bg: "#efd9d4e0",
      wide: true,
      variants: [
        { img: "/img/ap-lux-front.webp", color: "Dusty Pink.", tone: "#a97766", bg: "#efd9d4e0", crop: { w: 100, h: 185.94, l: 0, t: -24.86 } },
        { img: "/img/ap-lux-back-3.webp", color: "Olive.", tone: "#5e6b3c", bg: "#e6e4d6", crop: { w: 100, h: 185.94, l: 0, t: -24.86 } },
        { img: "/img/ap-lux-back-2.webp", color: "Navy.", tone: "#24406e", bg: "#dfe3ea", crop: { w: 100, h: 185.94, l: 0, t: -24.86 } },
        { img: "/img/ap-lux-back-1.webp", color: "Cream.", tone: "#9a8257", bg: "#efe9dc", crop: { w: 100, h: 185.94, l: 0, t: -24.86 } },
      ],
    },
  ],
  [
    { id: "silk-pattern", name: "Alvee Silk Pattern", category: "Square", price: 129000, rating: "4.7/5", desc: ["Elevate your look with our square silk hijab featuring a stunning pattern.", "", ""], img: "/img/ap-silk.webp", crop: { w: 100, h: 196.87, l: -3.4, t: -10.75 }, bg: "#efd9d466" },
    { id: "voal-pattern", name: "Alvee Voal Pattern", category: "Square", price: 129000, rating: "4.7/5", desc: ["Elevate your look with our square voal hijab featuring a stunning pattern.", "", ""], img: "/img/ap-voal-1.webp", crop: { w: 67.71, h: 133.3, l: 11.9, t: 7.33 }, bg: "#f9f0ee" },
    { id: "voal-pattern-2", name: "Alvee Voal Pattern", category: "Square", price: 129000, rating: "4.7/5", desc: ["Elevate your look with our square voal hijab featuring a stunning pattern.", "", ""], img: "/img/ap-voal-2.webp", crop: { w: 100, h: 196.87, l: 0, t: -12.62 }, bg: "#efd9d466" },
  ],
];

export const CATEGORIES = ["Pashmina", "Square", "Inner Hijab", "Khimar", "Instant", "Turban", "All products"] as const;

export const rupiah = (n: number) => n.toLocaleString("id-ID").replace(/,/g, ".");
