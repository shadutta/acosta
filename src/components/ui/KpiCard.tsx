import { motion, useMotionValueEvent, useSpring } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { cn } from "../../lib/cn";
import type React from "react";

export function KpiCard({
  label,
  value,
  valueLabel,
  delta,
  accent,
  icon
}: {
  label: string;
  value: number;
  valueLabel: (n: number) => string;
  delta?: number; // -1..1
  accent?: "red" | "neutral";
  icon?: React.ReactNode;
}) {
  const spring = useSpring(0, { stiffness: 110, damping: 20, mass: 0.8 });
  const [display, setDisplay] = useState(() => valueLabel(0));

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  const formatter = useMemo(() => valueLabel, [valueLabel]);
  useMotionValueEvent(spring, "change", (latest) => {
    setDisplay(formatter(Math.round(latest)));
  });

  const deltaText =
    typeof delta === "number"
      ? `${delta >= 0 ? "+" : ""}${Math.round(delta * 1000) / 10}%`
      : undefined;

  return (
    <motion.div
      whileHover={{ y: -2 }}
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-white/10 bg-ink-950/70 p-4 backdrop-blur",
        "transition hover:border-accent-600/35 hover:shadow-glow"
      )}
    >
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent-600/60 to-transparent opacity-0 transition group-hover:opacity-100" />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[11px] uppercase tracking-[0.16em] text-zinc-500">{label}</div>
          <div className="mt-2 text-2xl font-semibold tracking-tight">
            <span>{display}</span>
          </div>
          {deltaText && (
            <div
              className={cn(
                "mt-2 inline-flex items-center rounded-full border px-2 py-0.5 text-[11px]",
                delta >= 0
                  ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-200"
                  : "border-rose-500/20 bg-rose-500/10 text-rose-200"
              )}
            >
              {deltaText} vs previous
            </div>
          )}
        </div>
        <div
          className={cn(
            "grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/5",
            accent === "red" && "border-accent-600/30 bg-accent-700/10 text-accent-600"
          )}
        >
          {icon}
        </div>
      </div>
    </motion.div>
  );
}

