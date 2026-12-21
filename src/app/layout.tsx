import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Playfair_Display } from "next/font/google";
import "./globals.css";
import "./shell.css";

const satoshi = localFont({
  variable: "--font-satoshi",
  display: "swap",
  src: [
    { path: "./fonts/Satoshi-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Satoshi-Medium.woff2", weight: "500", style: "normal" },
    { path: "./fonts/Satoshi-Bold.woff2", weight: "700", style: "normal" },
  ],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  style: ["italic"],
  weight: ["400"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Alvee Scarves | Your Perfect Hijab at the Perfect Price",
  description:
    "Premium-quality hijabs that are soft, comfortable and affordable. Expertly crafted with the finest materials for an elegant, timeless look.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fefefe",
};

// Sets the design-canvas scale (--k) before first paint so the scaled hero
// composition never shifts after hydration.
const scaleScript = `(function(){var d=document.documentElement;function s(){var w=d.clientWidth;var k=w<768?w/1000:Math.min(1,w/1440);d.style.setProperty('--k',k)}s();window.addEventListener('resize',s,{passive:true});d.classList.add('js');setTimeout(function(){if(!d.classList.contains('motion-ready'))d.classList.remove('js')},3500)})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${satoshi.variable} ${playfair.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: scaleScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
