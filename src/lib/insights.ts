import type { FactRow } from "../data/mockCpg";
import { formatCurrency, formatPercent } from "./format";
import { groupBy, percentChange, sum, trendSeries } from "./metrics";

export function executiveInsight(rows: FactRow[]) {
  const series = trendSeries(rows);
  const current = series.at(-1);
  const prev = series.at(-2);
  const growth = current && prev ? percentChange(current.sales, prev.sales) : 0;

  const byCat = Array.from(groupBy(rows, (r) => r.category).entries()).map(([category, bucket]) => ({
    category,
    sales: sum(bucket, "sales")
  }));
  byCat.sort((a, b) => b.sales - a.sales);

  const top = byCat[0];
  const bottom = byCat.at(-1);

  return {
    growth,
    signals: [
      top ? `${top.category} is the revenue anchor (${formatCurrency(top.sales)}).` : "Category mix is stable.",
      bottom ? `${bottom.category} is the softest lane; validate distribution and shelf space.` : "No lagging lane detected.",
      `Sales trend is ${growth >= 0 ? "up" : "down"} ${formatPercent(growth)} vs prior period.`
    ],
    soWhat:
      "Small changes in distribution and shelf presence in the top lane typically outperform broad, shallow promo across the portfolio.",
    action:
      "Protect top SKUs with availability checks, then pursue a targeted space gain in the top retailer/category intersection."
  };
}

