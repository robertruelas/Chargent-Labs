import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { LabInstrument } from "@/components/LabInstrument";
import { packagePath, packages } from "@/data/packages";
import { createFieldScene } from "./fieldScene";
import { createOrbitScene } from "./orbitScene";

type Create = (container: HTMLElement, tags: HTMLElement[], reduce: boolean) => (() => void) | null;

const scenes: Record<"orbit" | "field", Create> = { orbit: createOrbitScene, field: createFieldScene };

// Mounts a three.js hero scene with a clickable HTML tag for every package laid over it.
// Falls back to the classic SVG hexagon when WebGL isn't available.
export function Hero3D({ variant, className = "" }: { variant: "orbit" | "field"; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const tagRefs = useRef<HTMLAnchorElement[]>([]);
  const reduce = useReducedMotion() ?? false;
  const [failed, setFailed] = useState(false);
  const shown = packages.slice(0, 6);

  useEffect(() => {
    if (!box.current) return;
    const dispose = scenes[variant](box.current, tagRefs.current.slice(0, shown.length), reduce);
    if (!dispose) setFailed(true);
    return dispose ?? undefined;
  }, [variant, reduce, shown.length]);

  if (failed) return <LabInstrument />;

  return (
    <div ref={box} className={`relative ${className}`}>
      <p className="sr-only">
        The Chargent Labs packages, {shown.map((p) => p.name).join(", ")}, connected to the Chargent core.
      </p>
      {shown.map((pkg, i) => (
        <a
          key={pkg.slug}
          ref={(el) => {
            if (el) tagRefs.current[i] = el;
          }}
          href={packagePath(pkg)}
          className="absolute left-0 top-0 whitespace-nowrap border-2 border-turquoise bg-teal-deeper px-2 py-[5px] text-[10px] sm:px-3 sm:py-[6px] sm:text-[12px] font-bold uppercase tracking-[0.1em] text-white opacity-0 transition-colors duration-200 will-change-transform hover:bg-turquoise hover:text-teal-dark"
        >
          {pkg.shortName}
        </a>
      ))}
    </div>
  );
}
