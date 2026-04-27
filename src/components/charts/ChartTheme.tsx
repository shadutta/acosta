import { TooltipProps } from "recharts";
import { cn } from "../../lib/cn";
import { formatCurrency, formatNumber } from "../../lib/format";

export const CHART_COLORS = {
  red: "#E11D48",
  redSoft: "rgba(225,29,72,.4)",
  slate: "#A1A1AA",
  grid: "rgba(255,255,255,.08)"
};

export function ChartTooltip({
  active,
  payload,
  label,
  format = "currency"
}: TooltipProps<any, any> & { format?: "currency" | "number" }) {
  if (!active || !payload || payload.length === 0) return null;
  const p = payload[0];
  const v = typeof p.value === "number" ? p.value : Number(p.value);
  const valueText = format === "currency" ? formatCurrency(v) : formatNumber(v);
  return (
    <div className={cn("rounded-xl border border-white/10 bg-black/80 px-3 py-2 backdrop-blur")}>
      <div className="text-[11px] text-zinc-400">{String(label)}</div>
      <div className="mt-1 text-sm font-semibold text-zinc-100">{valueText}</div>
    </div>
  );
}

