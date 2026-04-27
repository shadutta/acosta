import { DollarSign, Percent, ShoppingBag, TrendingUp } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { ChartTooltip, CHART_COLORS } from "../components/charts/ChartTheme";
import { Card } from "../components/ui/Card";
import { InsightPanel } from "../components/ui/InsightPanel";
import { KpiCard } from "../components/ui/KpiCard";
import { formatCurrency, formatNumber, formatPercent } from "../lib/format";
import { applyFilters, percentChange, sum, trendSeries, groupBy } from "../lib/metrics";
import { useData } from "../state/data";
import { useFilters } from "../state/filters";

function shortDateLabel(key: string, grain: "week" | "month") {
  const d = new Date(key);
  const m = d.toLocaleString("en-US", { month: "short" });
  if (grain === "month") return `${m} ${String(d.getFullYear()).slice(-2)}`;
  return `${m} ${d.getDate()}`;
}

export function ExecutiveDashboard() {
  const { facts } = useData();
  const { filters } = useFilters();

  const rows = applyFilters(facts, filters);
  const series = trendSeries(rows);
  const current = series.at(-1);
  const prev = series.at(-2);

  const totalSales = sum(rows, "sales");
  const totalUnits = sum(rows, "units");

  // Market share mock: treat selected slice vs "All other" baseline derived from all facts at same grain
  const allSameGrain = facts.filter((r) => r.grain === filters.grain);
  const baselineAll = sum(allSameGrain, "sales");
  const share = baselineAll === 0 ? 0 : totalSales / baselineAll;

  const weeklyGrowth = current && prev ? percentChange(current.sales, prev.sales) : 0;

  const byCategory = Array.from(groupBy(rows, (r) => r.category).entries()).map(([category, bucket]) => ({
    category,
    sales: sum(bucket, "sales"),
    units: sum(bucket, "units")
  }));
  byCategory.sort((a, b) => b.sales - a.sales);

  const byRetailer = Array.from(groupBy(rows, (r) => r.retailer).entries()).map(([retailer, bucket]) => ({
    retailer,
    sales: sum(bucket, "sales"),
    units: sum(bucket, "units")
  }));
  byRetailer.sort((a, b) => b.sales - a.sales);

  const seriesChart = series.map((p) => ({
    name: shortDateLabel(p.dateKey, filters.grain),
    Sales: p.sales
  }));

  const topCategory = byCategory[0]?.category ?? "—";
  const topRetailer = byRetailer[0]?.retailer ?? "—";

  const insights = [
    `${topCategory} leads the sales mix under current filters; prioritize promo depth + distribution in this lane.`,
    `${topRetailer} is the highest-volume retailer right now; use it as the benchmark for assortment + pricing.`,
    `Sales are ${weeklyGrowth >= 0 ? "accelerating" : "softening"} (${formatPercent(weeklyGrowth)}) versus the previous period.`
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <div className="text-2xl font-semibold tracking-tight">Executive Dashboard</div>
        <div className="text-sm text-zinc-400">
          A live workspace view of performance KPIs, trend, and retailer/category drivers.
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Total Sales"
          value={totalSales}
          valueLabel={formatCurrency}
          delta={weeklyGrowth}
          accent="red"
          icon={<DollarSign className="h-4 w-4" />}
        />
        <KpiCard
          label="Units Sold"
          value={totalUnits}
          valueLabel={formatNumber}
          accent="neutral"
          icon={<ShoppingBag className="h-4 w-4" />}
        />
        <KpiCard
          label="Market Share"
          value={share * 1000}
          valueLabel={(n) => formatPercent(n / 1000, 1)}
          accent="neutral"
          icon={<Percent className="h-4 w-4" />}
        />
        <KpiCard
          label={`${filters.grain === "week" ? "Weekly" : "Monthly"} Growth`}
          value={Math.abs(weeklyGrowth) * 1000}
          valueLabel={(n) => formatPercent((weeklyGrowth >= 0 ? n : -n) / 1000, 1)}
          accent="neutral"
          icon={<TrendingUp className="h-4 w-4" />}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card title="Sales Trend (Filtered)" className="xl:col-span-2">
          <div className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={seriesChart}>
                <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="4 8" />
                <XAxis dataKey="name" tick={{ fill: "#A1A1AA", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fill: "#A1A1AA", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => (v >= 1_000_000 ? `${Math.round(v / 1_000_000)}M` : `${Math.round(v / 1000)}k`)}
                />
                <Tooltip content={<ChartTooltip format="currency" />} />
                <Line
                  type="monotone"
                  dataKey="Sales"
                  stroke={CHART_COLORS.red}
                  strokeWidth={2.5}
                  dot={false}
                  activeDot={{ r: 5, fill: CHART_COLORS.red }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 grid gap-3 md:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-black/30 p-3">
              <div className="text-[11px] uppercase tracking-[0.16em] text-zinc-500">Business question</div>
              <div className="mt-1 text-sm text-zinc-200">Are we growing vs last period under the current mix?</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/30 p-3">
              <div className="text-[11px] uppercase tracking-[0.16em] text-zinc-500">So what?</div>
              <div className="mt-1 text-sm text-zinc-200">
                Growth helps justify incremental space and reduces promo dependency.
              </div>
            </div>
            <div className="rounded-xl border border-accent-600/20 bg-accent-700/10 p-3">
              <div className="text-[11px] uppercase tracking-[0.16em] text-accent-600">Action</div>
              <div className="mt-1 text-sm text-zinc-100">
                Double down on the leading retailer/category lanes and protect top SKUs.
              </div>
            </div>
          </div>
        </Card>

        <InsightPanel
          insights={insights}
          soWhat="Category/retailer concentration is your fastest lever: prioritize where the sales density is already proven."
          action="Build a 2-week action plan: expand distribution for top SKUs, validate price gaps, and target space wins at the leading retailer."
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card title="Category Performance (Sales)" right={<div className="text-xs text-zinc-400">Drill on hover</div>}>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byCategory}>
                <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="4 8" />
                <XAxis dataKey="category" tick={{ fill: "#A1A1AA", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fill: "#A1A1AA", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => (v >= 1_000_000 ? `${Math.round(v / 1_000_000)}M` : `${Math.round(v / 1000)}k`)}
                />
                <Tooltip content={<ChartTooltip format="currency" />} />
                <Bar dataKey="sales" fill={CHART_COLORS.red} radius={[10, 10, 10, 10]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 text-xs text-zinc-400">
            Business question: which category is driving revenue under the current filter context?
          </div>
        </Card>

        <Card title="Retailer Comparison (Sales vs Units)">
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byRetailer}>
                <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="4 8" />
                <XAxis dataKey="retailer" tick={{ fill: "#A1A1AA", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis
                  yAxisId="left"
                  tick={{ fill: "#A1A1AA", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => (v >= 1_000_000 ? `${Math.round(v / 1_000_000)}M` : `${Math.round(v / 1000)}k`)}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fill: "#A1A1AA", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => (v >= 1_000_000 ? `${Math.round(v / 1_000_000)}M` : `${Math.round(v / 1000)}k`)}
                />
                <Tooltip content={<ChartTooltip format="currency" />} />
                <Legend wrapperStyle={{ color: "#A1A1AA", fontSize: 12 }} />
                <Bar yAxisId="left" dataKey="sales" name="Sales" fill={CHART_COLORS.red} radius={[10, 10, 10, 10]} />
                <Bar
                  yAxisId="right"
                  dataKey="units"
                  name="Units"
                  fill="rgba(255,255,255,.18)"
                  radius={[10, 10, 10, 10]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 text-xs text-zinc-400">
            Business question: is revenue driven by price/mix (sales) or pure volume (units) by retailer?
          </div>
        </Card>
      </div>
    </div>
  );
}

