import { Bell, CheckCircle2, Flag, TrendingDown, TrendingUp } from "lucide-react";
import { Card } from "../components/ui/Card";
import { cn } from "../lib/cn";
import { formatCurrency, formatPercent } from "../lib/format";
import { applyFilters, percentChange, sum, trendSeries } from "../lib/metrics";
import { useData } from "../state/data";
import { useFilters } from "../state/filters";

type Client = {
  name: string;
  salesTarget: number;
  growthTarget: number; // 0..1
};

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

export function ClientTracker() {
  const { facts } = useData();
  const { filters } = useFilters();
  const rows = applyFilters(facts, filters);

  const totalSales = sum(rows, "sales");
  const series = trendSeries(rows);
  const current = series.at(-1);
  const prev = series.at(-2);
  const growth = current && prev ? percentChange(current.sales, prev.sales) : 0;

  const clients: Client[] = [
    { name: "Apex Foods", salesTarget: totalSales * 1.06, growthTarget: 0.04 },
    { name: "NorthStar Beverages", salesTarget: totalSales * 1.03, growthTarget: 0.03 },
    { name: "BrightHome", salesTarget: totalSales * 1.08, growthTarget: 0.05 }
  ];

  // Split actuals across clients deterministically
  const actuals = [
    { sales: totalSales * 0.44, growth },
    { sales: totalSales * 0.31, growth: growth * 0.7 },
    { sales: totalSales * 0.25, growth: growth * 1.2 }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <div className="text-2xl font-semibold tracking-tight">Client / KPI Tracker</div>
        <div className="text-sm text-zinc-400">
          Targets vs actuals, growth alerts, and stakeholder-ready KPI monitoring.
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        {clients.map((c, i) => {
          const a = actuals[i];
          const pctToTarget = c.salesTarget === 0 ? 0 : a.sales / c.salesTarget;
          const growthToTarget = c.growthTarget === 0 ? 0 : a.growth / c.growthTarget;
          const hitSales = pctToTarget >= 1;
          const hitGrowth = a.growth >= c.growthTarget;
          const risk = !hitSales || !hitGrowth;

          return (
            <Card
              key={c.name}
              title={c.name}
              right={
                <div
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border px-2 py-1 text-[11px]",
                    risk ? "border-amber-500/25 bg-amber-500/10 text-amber-200" : "border-emerald-500/25 bg-emerald-500/10 text-emerald-200"
                  )}
                >
                  {risk ? <Bell className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                  {risk ? "Attention" : "On track"}
                </div>
              }
            >
              <div className="space-y-4">
                <div className="rounded-xl border border-white/10 bg-black/30 p-3">
                  <div className="text-[11px] uppercase tracking-[0.16em] text-zinc-500">Sales</div>
                  <div className="mt-1 flex items-end justify-between gap-3">
                    <div className="text-lg font-semibold">{formatCurrency(a.sales)}</div>
                    <div className="text-xs text-zinc-400">
                      Target: <span className="text-zinc-200">{formatCurrency(c.salesTarget)}</span>
                    </div>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                    <div
                      className={cn(
                        "h-full rounded-full",
                        hitSales
                          ? "bg-gradient-to-r from-emerald-700 via-emerald-400 to-emerald-200"
                          : "bg-gradient-to-r from-accent-800 via-accent-600 to-rose-300"
                      )}
                      style={{ width: `${clamp(pctToTarget * 100, 6, 100)}%` }}
                    />
                  </div>
                  <div className="mt-2 text-xs text-zinc-500">{Math.round(pctToTarget * 100)}% to target</div>
                </div>

                <div className="rounded-xl border border-white/10 bg-black/30 p-3">
                  <div className="text-[11px] uppercase tracking-[0.16em] text-zinc-500">Growth</div>
                  <div className="mt-1 flex items-center justify-between gap-3">
                    <div className="inline-flex items-center gap-2 text-sm font-semibold">
                      {a.growth >= 0 ? (
                        <TrendingUp className="h-4 w-4 text-emerald-300" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-rose-300" />
                      )}
                      {formatPercent(a.growth, 1)}
                    </div>
                    <div className="text-xs text-zinc-400">
                      Target: <span className="text-zinc-200">{formatPercent(c.growthTarget, 1)}</span>
                    </div>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                    <div
                      className={cn(
                        "h-full rounded-full",
                        hitGrowth ? "bg-emerald-400/70" : "bg-amber-400/70"
                      )}
                      style={{ width: `${clamp(growthToTarget * 100, 6, 100)}%` }}
                    />
                  </div>
                  {!hitGrowth && (
                    <div className="mt-2 flex items-center gap-2 text-xs text-amber-200">
                      <Flag className="h-3.5 w-3.5" />
                      Growth behind target — review distribution + price gaps.
                    </div>
                  )}
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  <div className="rounded-xl border border-white/10 bg-black/30 p-3">
                    <div className="text-[11px] uppercase tracking-[0.16em] text-zinc-500">So what?</div>
                    <div className="mt-1 text-sm text-zinc-200">Targets guide where to spend trade time and shelf capital.</div>
                  </div>
                  <div className="rounded-xl border border-accent-600/20 bg-accent-700/10 p-3">
                    <div className="text-[11px] uppercase tracking-[0.16em] text-accent-600">Action</div>
                    <div className="mt-1 text-sm text-zinc-100">Trigger an alert when sales or growth drops below plan.</div>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

