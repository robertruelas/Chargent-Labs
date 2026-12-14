import { motion, useReducedMotion } from "framer-motion";
import { packagePath, packages } from "@/data/packages";

// The hero illustration: the Labs hexagon around a Chargent "C" core, with a trace
// running in from each package (up to six). Pulses travel along the traces into the core.

const HEX = "M320 90 L484.5 185 L484.5 375 L320 470 L155.5 375 L155.5 185 Z";
const INNER_HEX = "M320 112 L465.5 196 L465.5 364 L320 448 L174.5 364 L174.5 196 Z";

// One slot per package, in package order: left top, right top, right middle,
// left middle, left bottom, right bottom. Each trace runs from its tag to the hexagon.
const TAG_H = 30;
const slots = [
  { side: "left", y: 40, d: (w: number) => `M${8 + w / 2} 70 V215 H155.5` },
  { side: "right", y: 40, d: (w: number) => `M${672 - w / 2} 70 V215 H484.5` },
  { side: "right", y: 265, d: (w: number) => `M${672 - w} 280 H484.5` },
  { side: "left", y: 265, d: (w: number) => `M${8 + w - 40} 280 H155.5`, offset: -40 },
  { side: "left", y: 490, d: (w: number) => `M${8 + w / 2} 490 V345 H155.5` },
  { side: "right", y: 490, d: (w: number) => `M${672 - w / 2} 490 V345 H484.5` },
] as const;

// Tag width from the label length (12px bold Inter with 0.1em tracking is about 9px a character).
const tagWidth = (label: string) => Math.round(label.length * 9.2 + 30);

const traces = packages.slice(0, slots.length).map((pkg, i) => {
  const slot = slots[i];
  const label = pkg.shortName.toUpperCase();
  const w = tagWidth(label);
  const offset = "offset" in slot ? slot.offset : 0;
  const x = slot.side === "left" ? 8 + offset : 672 - w;
  return { id: pkg.slug, href: packagePath(pkg), label, d: slot.d(w), tag: { x, y: slot.y, w } };
});

// Short bracket segments between the two hexagons, echoing the Labs logo.
const brackets = [
  "M250 136 L226 150", "M390 136 L414 150", "M190 214 V254", "M450 214 V254",
  "M190 306 V346", "M450 306 V346", "M250 424 L226 410", "M390 424 L414 410",
];

const ease = [0.22, 1, 0.36, 1] as const;

export function LabInstrument() {
  const reduce = useReducedMotion();

  return (
    <svg
      viewBox="-40 0 720 560"
      className="h-auto w-full max-w-[680px]"
      role="img"
      aria-label={`The Chargent Labs hexagon with traces connecting ${packages.map((p) => p.name).join(", ")} to the Chargent core`}
    >
      {/* Traces and their tags */}
      {traces.map((t, i) => (
        <g key={t.id}>
          <motion.path
            d={t.d}
            fill="none"
            stroke="#49DFA9"
            strokeWidth={3}
            strokeLinecap="square"
            initial={{ pathLength: reduce ? 1 : 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.9, delay: 0.9 + i * 0.12, ease }}
          />
          <motion.a
            href={t.href}
            aria-label={t.label}
            className="cursor-pointer [&:hover_rect]:fill-teal-dark"
            initial={{ opacity: reduce ? 1 : 0, y: reduce ? 0 : 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 1.4 + i * 0.12, ease }}
          >
            <rect x={t.tag.x} y={t.tag.y} width={t.tag.w} height={TAG_H} fill="#003F3D" stroke="#49DFA9" strokeWidth={2} />
            <text
              x={t.tag.x + t.tag.w / 2}
              y={t.tag.y + 19.5}
              textAnchor="middle"
              fill="#FFFFFF"
              fontFamily="Inter, system-ui, sans-serif"
              fontSize={12}
              fontWeight={700}
              letterSpacing="0.1em"
            >
              {t.label}
            </text>
          </motion.a>
          {!reduce && (
            // Hidden until its first run, so it doesn't sit at the SVG origin while waiting.
            <circle r={5} fill="#FFCC33" visibility="hidden">
              <set attributeName="visibility" to="visible" begin={`${2 + i * 0.5}s`} />
              <animateMotion dur="2.8s" begin={`${2 + i * 0.5}s`} repeatCount="indefinite" path={t.d} />
            </circle>
          )}
        </g>
      ))}

      {/* Hexagon frame */}
      <motion.path
        d={HEX}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={8}
        strokeLinejoin="round"
        initial={{ pathLength: reduce ? 1 : 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.4, ease }}
      />
      <motion.path
        d={INNER_HEX}
        fill="none"
        stroke="#49DFA9"
        strokeOpacity={0.45}
        strokeWidth={2}
        strokeDasharray="10 8"
        initial={{ pathLength: reduce ? 1 : 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.4, delay: 0.3, ease }}
      />
      {brackets.map((d, i) => (
        <motion.path
          key={d}
          d={d}
          stroke="#FFFFFF"
          strokeWidth={5}
          strokeLinecap="square"
          initial={{ opacity: reduce ? 1 : 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 1 + i * 0.05 }}
        />
      ))}

      {/* Core: turquoise disc, rotating white C, dark teal coin */}
      <motion.g
        style={{ transformOrigin: "320px 280px", transformBox: "view-box" }}
        initial={{ scale: reduce ? 1 : 0.4, opacity: reduce ? 1 : 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.9, delay: 0.35, ease }}
      >
        <circle cx={320} cy={280} r={118} fill="#49DFA9" />
        <circle cx={320} cy={280} r={118} fill="none" stroke="#005452" strokeWidth={6} />
        {/* Orbit: a dashed ring that turns slowly around the core */}
        <motion.circle
          cx={320}
          cy={280}
          r={100}
          fill="none"
          stroke="#005452"
          strokeOpacity={0.5}
          strokeWidth={3}
          strokeDasharray="4 12"
          style={{ transformOrigin: "320px 280px", transformBox: "view-box" }}
          animate={reduce ? undefined : { rotate: 360 }}
          transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
        />
        {/* C: a thick ring with its mouth open to the right */}
        <path d="M370.4 251 A58 58 0 1 0 370.4 309" fill="none" stroke="#FFFFFF" strokeWidth={30} />
        <motion.circle
          cx={320}
          cy={280}
          r={34}
          fill="#005452"
          animate={reduce ? undefined : { r: [34, 37, 34] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.g>
    </svg>
  );
}
