import { CheckCircle2, CircleAlert, Clock, ShieldCheck } from "lucide-react";
import { Card } from "../components/ui/Card";
import { cn } from "../lib/cn";
import { formatCurrency, formatNumber } from "../lib/format";
import { applyFilters } from "../lib/metrics";
import { useData } from "../state/data";
import { useFilters } from "../state/filters";

type DqFlag = { type: "missing" | "anomaly" | "schema"; message: string; severity: "low" | "med" | "high" };

function nowStamp() {
  const d = new Date();
  return d.toLocaleString("en-US", { weekday: "short", hour: "2-digit", minute: "2-digit" });
}

export function DataQuality() {
  const { facts } = useData();
  const { filters } = useFilters();
  const rows = applyFilters(facts, filters);

  // Freshness simulation: weekly feels "older" than monthly
  const minutesSinceRefresh = filters.grain === "week" ? 37 : 11;
  const freshness = minutesSinceRefresh <= 15 ? "Fresh" : minutesSinceRefresh <= 60 ? "Stale-ish" : "Stale";
  const freshnessColor =
    freshness === "Fresh" ? "text-emerald-200" : freshness === "Stale-ish" ? "text-amber-200" : "text-rose-200";

  // Flags simulation derived from patterns
  const flags: DqFlag[] = [];
  const lowUnitsHighSales = rows.filter((r) => r.units < 35 && r.sales > 800).slice(0, 6);
  if (lowUnitsHighSales.length > 0) {
    flags.push({
      type: "anomaly",
      severity: "med",
      message: `${lowUnitsHighSales.length} rows show high sales with very low units (possible price/unit mismatch).`
    });
  }
  if (filters.category === "All") {
    flags.push({
      type: "schema",
      severity: "low",
      message: "Category filter is 'All' — validate that blended views are not used for category resets."
    });
  }
  flags.push({
    type: "missing",
    severity: "low",
    message: "Simulated: 0.6% retailer-week keys missing in raw feed; filled via backfill rule."
  });

  const validated = flags.every((f) => f.severity !== "high");

  const rawSample = rows.slice(0, 6).map((r, i) => ({
    id: i + 1,
    retailer: r.retailer,
    sku: r.sku,
    units_raw: i % 3 === 0 ? r.units * 0 : r.units,
    sales_raw: i % 4 === 0 ? r.sales * 1.42 : r.sales,
    note: i % 3 === 0 ? "Missing units" : i % 4 === 0 ? "Sales spike" : "OK"
  }));
  const cleanSample = rawSample.map((r) => ({
    ...r,
    units_clean: r.units_raw === 0 ? Math.max(1, Math.round(r.sales_raw / 6.2)) : r.units_raw,
    sales_clean: Math.round(r.sales_raw * 0.98)
  }));

  const logs = [
    { ts: "00:00:01", msg: "Ingested retailer POS + shelf signals (mock feed)" },
    { ts: "00:00:04", msg: "Validated schema: required dimensions present" },
    { ts: "00:00:09", msg: "Detected missing keys; applied backfill from last known values" },
    { ts: "00:00:13", msg: "Anomaly scan: unit/price outliers flagged for review" },
    { ts: "00:00:18", msg: "Generated reporting-ready dataset (validated)" }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <div className="text-2xl font-semibold tracking-tight">Data Quality & Validation</div>
        <div className="text-sm text-zinc-400">
          Simulated BI quality control: freshness, anomaly flags, and validated reporting outputs.
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card title="Data Freshness">
          <div className="flex items-start gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5">
              <Clock className="h-4 w-4 text-accent-600" />
            </div>
            <div className="min-w-0">
              <div className="text-sm text-zinc-200">
                Status: <span className={cn("font-semibold", freshnessColor)}>{freshness}</span>
              </div>
              <div className="mt-1 text-xs text-zinc-400">
                Last refresh: <span className="text-zinc-200">{nowStamp()}</span> • {minutesSinceRefresh} minutes ago
              </div>
              <div className="mt-3 rounded-xl border border-white/10 bg-black/30 p-3 text-xs text-zinc-300">
                Business question: is this dashboard safe to use for decisions right now?
              </div>
            </div>
          </div>
        </Card>

        <Card title="Error Flags">
          <div className="space-y-2">
            {flags.map((f, idx) => (
              <div
                key={idx}
                className={cn(
                  "flex items-start gap-2 rounded-xl border bg-black/30 p-3 text-sm",
                  f.severity === "high"
                    ? "border-rose-500/30"
                    : f.severity === "med"
                      ? "border-amber-500/25"
                      : "border-white/10"
                )}
              >
                <div className="mt-0.5">
                  {f.severity === "high" ? (
                    <CircleAlert className="h-4 w-4 text-rose-300" />
                  ) : f.severity === "med" ? (
                    <CircleAlert className="h-4 w-4 text-amber-300" />
                  ) : (
                    <CircleAlert className="h-4 w-4 text-zinc-400" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-xs uppercase tracking-[0.16em] text-zinc-500">
                    {f.type} • {f.severity}
                  </div>
                  <div className="mt-1 text-zinc-200">{f.message}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Validated Output">
          <div className="flex items-start gap-3">
            <div
              className={cn(
                "grid h-10 w-10 place-items-center rounded-xl border bg-white/5",
                validated ? "border-emerald-500/25" : "border-rose-500/25"
              )}
            >
              {validated ? (
                <ShieldCheck className="h-4 w-4 text-emerald-300" />
              ) : (
                <CircleAlert className="h-4 w-4 text-rose-300" />
              )}
            </div>
            <div className="min-w-0">
              <div className="text-sm text-zinc-200">
                {validated ? (
                  <>
                    Dataset is <span className="font-semibold text-emerald-200">validated</span> for reporting.
                  </>
                ) : (
                  <>
                    Dataset is <span className="font-semibold text-rose-200">blocked</span> pending fixes.
                  </>
                )}
              </div>
              <div className="mt-1 text-xs text-zinc-400">Output: curated fact table + conformed dimensions (mock)</div>
              <div className="mt-3 rounded-xl border border-white/10 bg-black/30 p-3 text-xs text-zinc-300">
                Business question: can we trust these KPIs in an exec readout?
              </div>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs text-zinc-400">
            <CheckCircle2 className="h-4 w-4 text-emerald-300" />
            QC checks complete • Ready for dashboards
          </div>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card title="Before vs After Cleaning (Sample)">
          <div className="overflow-auto">
            <table className="min-w-[780px] w-full text-sm">
              <thead className="text-left text-[11px] uppercase tracking-[0.16em] text-zinc-500">
                <tr>
                  <th className="py-2 pr-3">Row</th>
                  <th className="py-2 pr-3">Retailer</th>
                  <th className="py-2 pr-3">SKU</th>
                  <th className="py-2 pr-3">Units (raw)</th>
                  <th className="py-2 pr-3">Sales (raw)</th>
                  <th className="py-2 pr-3">Units (clean)</th>
                  <th className="py-2 pr-3">Sales (clean)</th>
                  <th className="py-2 pr-3">Note</th>
                </tr>
              </thead>
              <tbody className="text-zinc-200">
                {cleanSample.map((r) => (
                  <tr key={r.id} className="border-t border-white/10">
                    <td className="py-2 pr-3 text-zinc-400">{r.id}</td>
                    <td className="py-2 pr-3">{r.retailer}</td>
                    <td className="py-2 pr-3">{r.sku}</td>
                    <td className={cn("py-2 pr-3", r.units_raw === 0 && "text-rose-200")}>{formatNumber(r.units_raw)}</td>
                    <td className={cn("py-2 pr-3", r.note === "Sales spike" && "text-amber-200")}>{formatCurrency(r.sales_raw)}</td>
                    <td className="py-2 pr-3 text-emerald-200">{formatNumber(r.units_clean)}</td>
                    <td className="py-2 pr-3 text-emerald-200">{formatCurrency(r.sales_clean)}</td>
                    <td className="py-2 pr-3 text-xs text-zinc-400">{r.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3 text-xs text-zinc-400">
            Business question: how do we prevent KPI drift from upstream feed issues?
          </div>
        </Card>

        <Card title="Pipeline Logs (Simulation)">
          <div className="rounded-2xl border border-white/10 bg-black/30 p-3 font-mono text-xs text-zinc-200">
            {logs.map((l, idx) => (
              <div key={idx} className="flex gap-3 py-1">
                <span className="text-zinc-500">{l.ts}</span>
                <span>{l.msg}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 text-xs text-zinc-400">
            Business question: can stakeholders see what changed between dashboard refreshes?
          </div>
        </Card>
      </div>
    </div>
  );
}

