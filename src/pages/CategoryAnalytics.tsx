import {
  CartesianGrid,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { Card } from "../components/ui/Card";
import { InsightPanel } from "../components/ui/InsightPanel";
import { formatCurrency, formatNumber, formatPercent } from "../lib/format";
import { applyFilters, groupBy, sum } from "../lib/metrics";
import { CHART_COLORS, ChartTooltip } from "../components/charts/ChartTheme";
import { useData } from "../state/data";
import { useFilters } from "../state/filters";
import { cn } from "../lib/cn";

export function CategoryAnalytics() {
  const { facts } = useData();
  const { filters } = useFilters();
  const rows = applyFilters(facts, filters);

  const bySku = Array.from(groupBy(rows, (r) => r.sku).entries()).map(([sku, bucket]) => {
    const sales = sum(bucket, "sales");
    const units = sum(bucket, "units");
    const facings = bucket.reduce((a, r) => a + r.shelfFacings, 0) / Math.max(1, bucket.length);
    const efficiency = facings === 0 ? 0 : sales / facings;
    return { sku, sales, units, facings: Math.round(facings), efficiency };
  });
  bySku.sort((a, b) => b.sales - a.sales);

  const topSkus = bySku.slice(0, 4);
  const underSkus = [...bySku].sort((a, b) => a.sales - b.sales).slice(0, 4);

  const scatter = bySku.map((s) => ({
    name: s.sku,
    facings: s.facings,
    sales: s.sales
  }));

  // Heatmap: retailer x region share of sales
  const totalSales = sum(rows, "sales");
  const heatCells = rows.reduce<Record<string, number>>((acc, r) => {
    const k = `${r.retailer}__${r.region}`;
    acc[k] = (acc[k] ?? 0) + r.sales;
    return acc;
  }, {});
  const retailers = Array.from(groupBy(rows, (r) => r.retailer).keys());
  const regions = Array.from(groupBy(rows, (r) => r.region).keys());

  const best = Math.max(...Object.values(heatCells), 1);
  const worst = Math.min(...Object.values(heatCells), best);

  const chosenCategory =
    filters.category === "All" ? "All Categories" : `${filters.category} Category`;

  const insightText =
    filters.category === "All"
      ? "Switch Category filter to simulate true category management diagnostics."
      : `${filters.category} shows a strong relationship between shelf presence and sales — space reallocation can move volume quickly.`;

  const growthProxy = bySku.length === 0 ? 0 : (topSkus[0]?.efficiency ?? 0) / Math.max(1, underSkus[0]?.efficiency ?? 1) - 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <div className="text-2xl font-semibold tracking-tight">Category Management Analytics</div>
        <div className="text-sm text-zinc-400">
          Shelf-space simulation, SKU diagnostics, and efficiency signals for {chosenCategory}.
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card title="Shelf Performance (Simulation)" className="xl:col-span-2">
          <div className="grid gap-3 md:grid-cols-2">
            {topSkus.map((s) => (
              <div
                key={s.sku}
                className={cn(
                  "rounded-2xl border border-white/10 bg-black/30 p-3 transition",
                  "hover:border-accent-600/25 hover:bg-accent-700/10"
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold">{s.sku}</div>
                    <div className="mt-1 text-xs text-zinc-400">
                      Sales density: <span className="text-zinc-200">{formatCurrency(s.efficiency)}</span> / facing
                    </div>
                  </div>
                  <div className="rounded-xl border border-accent-600/20 bg-accent-700/10 px-2 py-1 text-xs text-accent-600">
                    {s.facings} facings
                  </div>
                </div>
                <div className="mt-3">
                  <div className="h-2 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-accent-800 via-accent-600 to-rose-300"
                      style={{ width: `${Math.min(100, 22 + (s.efficiency / (topSkus[0]?.efficiency || 1)) * 78)}%` }}
                    />
                  </div>
                  <div className="mt-2 text-xs text-zinc-500">
                    Business question: which SKUs deserve incremental space today?
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-black/30 p-3">
              <div className="text-[11px] uppercase tracking-[0.16em] text-zinc-500">Top vs underperformers</div>
              <div className="mt-1 text-sm text-zinc-200">
                Top SKUs outperform by <span className="text-accent-600">{formatPercent(growthProxy, 0)}</span> in sales density.
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/30 p-3">
              <div className="text-[11px] uppercase tracking-[0.16em] text-zinc-500">So what?</div>
              <div className="mt-1 text-sm text-zinc-200">Rebalancing facings toward density winners raises total category sales.</div>
            </div>
            <div className="rounded-xl border border-accent-600/20 bg-accent-700/10 p-3">
              <div className="text-[11px] uppercase tracking-[0.16em] text-accent-600">Action</div>
              <div className="mt-1 text-sm text-zinc-100">
                Shift 1–2 facings from the bottom SKU set into the top 2 SKUs; validate with a 4-week test.
              </div>
            </div>
          </div>
        </Card>

        <InsightPanel
          insights={[
            insightText,
            `Top SKU: ${topSkus[0]?.sku ?? "—"} (sales ${formatCurrency(topSkus[0]?.sales ?? 0)}).`,
            `Underperformer: ${underSkus[0]?.sku ?? "—"} — likely over-spaced vs demand.`
          ]}
          soWhat="Space is capital. The goal is to maximize sales per facing while maintaining shopper choice."
          action="Propose an assortment + space reset: keep winners, prune redundant tails, and defend distribution on the top retailer."
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card title="Space vs Sales Efficiency (SKU-level)">
          <div className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart>
                <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="4 8" />
                <XAxis
                  dataKey="facings"
                  type="number"
                  tick={{ fill: "#A1A1AA", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  name="Facings"
                />
                <YAxis
                  dataKey="sales"
                  type="number"
                  tick={{ fill: "#A1A1AA", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => (v >= 1_000_000 ? `${Math.round(v / 1_000_000)}M` : `${Math.round(v / 1000)}k`)}
                  name="Sales"
                />
                <Tooltip content={<ChartTooltip format="currency" />} />
                <Scatter data={scatter} fill={CHART_COLORS.red} />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 text-xs text-zinc-400">
            Business question: are we giving shelf space to the SKUs that actually convert it into revenue?
          </div>
        </Card>

        <Card title="Heatmap: Contribution by Retailer x Region">
          <div className="overflow-auto">
            <div className="min-w-[520px]">
              <div className="grid grid-cols-[160px_repeat(4,1fr)] gap-2 text-xs">
                <div className="text-zinc-500" />
                {regions.map((r) => (
                  <div key={r} className="text-zinc-500">
                    {r}
                  </div>
                ))}
              </div>

              <div className="mt-2 space-y-2">
                {retailers.map((ret) => (
                  <div key={ret} className="grid grid-cols-[160px_repeat(4,1fr)] gap-2">
                    <div className="flex items-center text-sm font-semibold">{ret}</div>
                    {regions.map((reg) => {
                      const v = heatCells[`${ret}__${reg}`] ?? 0;
                      const intensity = (v - worst) / Math.max(1, best - worst);
                      const share = totalSales === 0 ? 0 : v / totalSales;
                      return (
                        <div
                          key={`${ret}__${reg}`}
                          className="group relative rounded-xl border border-white/10 bg-black/30 p-3 transition hover:border-accent-600/25"
                          style={{
                            background: `linear-gradient(180deg, rgba(225,29,72,${0.08 + intensity * 0.22}), rgba(0,0,0,.25))`
                          }}
                        >
                          <div className="text-xs font-semibold text-zinc-100">{formatPercent(share, 1)}</div>
                          <div className="mt-1 text-[11px] text-zinc-400">{formatCurrency(v)}</div>
                          <div className="pointer-events-none absolute inset-0 rounded-xl opacity-0 transition group-hover:opacity-100">
                            <div className="absolute inset-x-3 bottom-3 text-[11px] text-zinc-300">
                              Drill: {ret} • {reg}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-3 text-xs text-zinc-400">
            Business question: where is category demand concentrated (by retailer and geography)?
          </div>
        </Card>
      </div>

      <Card title="SKU Diagnostics (Top vs Underperforming)">
        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <div className="mb-2 text-[11px] uppercase tracking-[0.16em] text-zinc-500">Top SKUs</div>
            <div className="space-y-2">
              {topSkus.map((s) => (
                <div key={s.sku} className="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 px-3 py-2">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{s.sku}</div>
                    <div className="text-xs text-zinc-500">{formatNumber(s.units)} units • {s.facings} facings</div>
                  </div>
                  <div className="text-sm font-semibold text-zinc-100">{formatCurrency(s.sales)}</div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-2 text-[11px] uppercase tracking-[0.16em] text-zinc-500">Underperforming SKUs</div>
            <div className="space-y-2">
              {underSkus.map((s) => (
                <div key={s.sku} className="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 px-3 py-2">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{s.sku}</div>
                    <div className="text-xs text-zinc-500">{formatNumber(s.units)} units • {s.facings} facings</div>
                  </div>
                  <div className="text-sm font-semibold text-rose-200">{formatCurrency(s.sales)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

