import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import type { Illustration } from "@/data/packages";

// Small looping demos, one per package. Each runs through `steps` while on screen;
// with reduced motion it rests on the finished state.
function useLoop(steps: number, interval = 1000) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const reduce = useReducedMotion();
  const [step, setStep] = useState(steps - 1);

  useEffect(() => {
    if (reduce || !inView) return;
    setStep(0);
    const t = window.setInterval(() => setStep((s) => (s + 1) % steps), interval);
    return () => window.clearInterval(t);
  }, [inView, reduce, steps, interval]);

  return { ref, step: reduce ? steps - 1 : step };
}

const rows = [
  { label: "Payment · Acme Corp", amount: "$1,250.00" },
  { label: "Payment · Northwind", amount: "$480.00" },
  { label: "Payment · Globex", amount: "$3,075.50" },
];

function Ledger() {
  const { ref, step } = useLoop(5, 900);
  return (
    <div ref={ref} className="grid h-full grid-cols-[1fr_auto_1fr] items-center gap-3 p-5 text-[11px]">
      <div className="flex min-w-0 flex-col gap-2">
        <p className="eyebrow !text-[10px] text-teal-dark">Chargent</p>
        {rows.map((r) => (
          <div key={r.label} className="flex justify-between gap-2 bg-white px-2 py-2 tabular-nums text-charcoal">
            <span className="truncate">{r.label}</span>
            <span className="font-semibold">{r.amount}</span>
          </div>
        ))}
      </div>
      <div className="relative h-full w-8">
        <div className="absolute left-1/2 top-[28%] h-[60%] w-[2px] -translate-x-1/2 bg-teal-dark/20" />
        <motion.span
          className="absolute left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-yellow"
          animate={{ top: `${32 + Math.min(step, 2) * 20}%` }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
        />
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <p className="eyebrow !text-[10px] text-teal-dark">Accounting Seed</p>
        {rows.map((r, i) => (
          <motion.div
            key={r.label}
            className="flex items-center justify-between gap-2 px-2 py-2 tabular-nums"
            animate={{
              backgroundColor: step > i ? "#005452" : "#FFFFFF",
              color: step > i ? "#FFFFFF" : "#838689",
            }}
            transition={{ duration: 0.35 }}
          >
            <span className="truncate">Cash receipt</span>
            <span className="flex items-center gap-1 font-semibold">
              {step > i ? <Check className="h-3 w-3 text-turquoise" strokeWidth={3} /> : null}
              {step > i ? r.amount : "—"}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

const lines = [
  { w: "70%", label: "Implementation services" },
  { w: "55%", label: "Annual license × 25" },
  { w: "62%", label: "Onboarding" },
];

function Invoice() {
  const { ref, step } = useLoop(6, 800);
  return (
    <div ref={ref} className="flex h-full items-center justify-center gap-4 p-5 text-[11px]">
      <div className="hidden w-[38%] flex-col gap-2 sm:flex">
        <p className="eyebrow !text-[10px] text-teal-dark">Opportunity</p>
        <div className="bg-white p-3 text-charcoal">
          <p className="font-semibold">Acme Corp · Renewal</p>
          <p className="mt-1 text-dark-gray">3 products</p>
          <p className="mt-2 text-[15px] font-bold tabular-nums text-teal-dark">$18,400.00</p>
        </div>
      </div>
      <div className="relative h-[150px] w-[150px] shrink-0 bg-white p-3 text-charcoal sm:w-[46%]">
        <div className="flex items-center justify-between">
          <span className="text-[12px] font-extrabold tracking-[0.12em] text-teal-dark">INVOICE</span>
          <span className="h-3 w-3 rounded-full bg-turquoise" />
        </div>
        <div className="mt-1 h-[2px] w-full bg-teal-dark" />
        <div className="mt-3 flex flex-col gap-2">
          {lines.map((l, i) => (
            <motion.div
              key={l.label}
              className="h-[6px] bg-light-gray"
              initial={false}
              animate={{ width: step > i ? l.w : "0%" }}
              transition={{ duration: 0.45, ease: "easeOut" }}
            />
          ))}
        </div>
        <motion.div
          className="absolute bottom-3 left-3 right-3 flex justify-between border-t border-light-gray pt-2 font-bold tabular-nums"
          animate={{ opacity: step > 3 ? 1 : 0.15 }}
        >
          <span>Total</span>
          <span>$18,400.00</span>
        </motion.div>
        <AnimatePresence>
          {step > 4 && (
            <motion.span
              className="absolute -right-3 -top-3 bg-yellow px-2 py-1 text-[11px] font-black text-teal-dark"
              initial={{ scale: 1.8, opacity: 0, rotate: -12 }}
              animate={{ scale: 1, opacity: 1, rotate: -6 }}
              exit={{ opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 16 }}
            >
              PDF
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function SalesAction() {
  const { ref, step } = useLoop(5, 900);
  const paid = step > 2;
  return (
    <div ref={ref} className="flex h-full items-center justify-center p-5 text-[11px]">
      <div className="w-full max-w-[300px] bg-white p-4 text-charcoal">
        <div className="flex items-center justify-between">
          <p className="eyebrow !text-[10px] text-teal-dark">Chargent Order</p>
          <span className="tabular-nums text-dark-gray">ORD-10482</span>
        </div>
        <div className="mt-2 h-[2px] w-full bg-teal-dark" />
        <div className="mt-3 flex items-end justify-between">
          <div>
            <p className="font-semibold">Acme Corp</p>
            <p className="mt-1 text-[16px] font-bold tabular-nums text-teal-dark">$2,400.00</p>
          </div>
          <motion.span
            className="flex items-center gap-1 px-3 py-2 text-[12px] font-bold"
            animate={{
              backgroundColor: paid ? "#005452" : step > 0 ? "#FFCC33" : "#49DFA9",
              color: paid ? "#FFFFFF" : "#005452",
            }}
            transition={{ duration: 0.3 }}
          >
            {paid ? <Check className="h-3 w-3 text-turquoise" strokeWidth={3} /> : null}
            {paid ? "Paid" : step > 0 ? "Charging…" : "Take payment"}
          </motion.span>
        </div>
      </div>
    </div>
  );
}

const migrateRows = ["Orders", "Transactions", "Payment methods"];

function Migration() {
  const { ref, step } = useLoop(5, 900);
  return (
    <div ref={ref} className="grid h-full grid-cols-[1fr_auto_1fr] items-center gap-3 p-5 text-[11px]">
      <div className="flex min-w-0 flex-col gap-2">
        <p className="eyebrow !text-[10px] text-teal-dark">Previous app</p>
        {migrateRows.map((r, i) => (
          <motion.div
            key={r}
            className="bg-white px-2 py-2 text-charcoal"
            animate={{ opacity: step > i ? 0.35 : 1 }}
            transition={{ duration: 0.35 }}
          >
            {r}
          </motion.div>
        ))}
      </div>
      <div className="relative h-full w-8">
        <div className="absolute left-0 right-0 top-1/2 h-[2px] -translate-y-1/2 bg-teal-dark/20" />
        <motion.span
          className="absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-yellow"
          animate={{ left: step % 2 ? "70%" : "0%" }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
        />
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <p className="eyebrow !text-[10px] text-teal-dark">Chargent</p>
        {migrateRows.map((r, i) => (
          <motion.div
            key={r}
            className="flex items-center justify-between gap-2 px-2 py-2"
            animate={{
              backgroundColor: step > i ? "#005452" : "#FFFFFF",
              color: step > i ? "#FFFFFF" : "#838689",
            }}
            transition={{ duration: 0.35 }}
          >
            <span className="truncate">{r}</span>
            {step > i ? <Check className="h-3 w-3 shrink-0 text-turquoise" strokeWidth={3} /> : <span>—</span>}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

const flowNodes = ["Screen: payment details", "Action: charge order", "Update records"];

function Flow() {
  const { ref, step } = useLoop(4, 900);
  return (
    <div ref={ref} className="flex h-full flex-col items-center justify-center gap-0 p-5 text-[11px]">
      {flowNodes.map((n, i) => (
        <div key={n} className="flex flex-col items-center">
          {i > 0 && <span className={`h-4 w-[2px] ${step >= i ? "bg-teal-dark" : "bg-teal-dark/20"}`} />}
          <motion.div
            className="flex w-[210px] items-center gap-2 px-3 py-2 font-semibold"
            animate={{
              backgroundColor: step === i ? "#49DFA9" : step > i ? "#005452" : "#FFFFFF",
              color: step > i ? "#FFFFFF" : "#005452",
            }}
            transition={{ duration: 0.3 }}
          >
            <span className="h-2 w-2 shrink-0 rounded-full bg-yellow" />
            {n}
          </motion.div>
        </div>
      ))}
    </div>
  );
}

const templateCards = ["Payment request", "Invoice", "Receipt"];

function Templates() {
  const { ref, step } = useLoop(3, 1200);
  return (
    <div ref={ref} className="flex h-full items-center justify-center p-5 text-[11px]">
      <div className="relative h-[170px] w-[220px]">
        {templateCards.map((t, i) => {
          const pos = (i - step + 3) % 3; // 0 is the front card
          return (
            <motion.div
              key={t}
              className="absolute inset-0 bg-white p-3 text-charcoal ring-1 ring-inset ring-teal-dark/15"
              animate={{ x: pos * 14, y: pos * -14, zIndex: 3 - pos }}
              transition={{ type: "spring", stiffness: 220, damping: 24 }}
            >
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-extrabold uppercase tracking-[0.1em] text-teal-dark">{t}</span>
                <span className="h-3 w-3 rounded-full bg-turquoise" />
              </div>
              <div className="mt-1 h-[2px] w-full bg-teal-dark" />
              <div className="mt-3 flex flex-col gap-2">
                <span className="h-[6px] w-[70%] bg-light-gray" />
                <span className="h-[6px] w-[55%] bg-light-gray" />
                <span className="h-[6px] w-[62%] bg-light-gray" />
              </div>
              <div className="absolute bottom-3 left-3 right-3 flex justify-between border-t border-light-gray pt-2 font-bold tabular-nums">
                <span>Amount</span>
                <span>$640.00</span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

export function PackageIllustration({ kind }: { kind: Illustration }) {
  switch (kind) {
    case "ledger":
      return <Ledger />;
    case "invoice":
      return <Invoice />;
    case "action":
      return <SalesAction />;
    case "migration":
      return <Migration />;
    case "flow":
      return <Flow />;
    case "templates":
      return <Templates />;
  }
}
