// Which hero graphic the home page shows. "classic" is the SVG hexagon; "orbit" and
// "field" are the three.js scenes. Override at runtime with ?hero=orbit (or field, classic),
// or at build time with VITE_HERO.
export type HeroVariant = "classic" | "orbit" | "field";

export function heroVariant(): HeroVariant {
  const fromUrl = new URLSearchParams(window.location.search).get("hero");
  const v = fromUrl ?? import.meta.env.VITE_HERO;
  return v === "orbit" || v === "field" || v === "classic" ? v : "classic";
}
