import { DIMENSIONS } from "../../data/mockCpg";
import { cn } from "../../lib/cn";
import { useFilters } from "../../state/filters";

export function GlobalFilters({ compact }: { compact?: boolean }) {
  const { filters, setFilters } = useFilters();

  return (
    <div className={cn("grid gap-2", compact ? "grid-cols-1" : "grid-cols-3")}>
      <label className="space-y-1">
        {!compact && <div className="text-[11px] text-zinc-400">Time</div>}
        <select
          value={filters.grain}
          onChange={(e) => setFilters((f) => ({ ...f, grain: e.target.value as any }))}
          className={cn(
            "w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-zinc-200",
            "outline-none transition focus:border-accent-600/40 focus:shadow-glow"
          )}
        >
          <option value="week">Week</option>
          <option value="month">Month</option>
        </select>
      </label>

      <label className="space-y-1">
        {!compact && <div className="text-[11px] text-zinc-400">Category</div>}
        <select
          value={filters.category}
          onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value as any }))}
          className={cn(
            "w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-zinc-200",
            "outline-none transition focus:border-accent-600/40 focus:shadow-glow"
          )}
        >
          <option value="All">All</option>
          {DIMENSIONS.categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>

      <label className="space-y-1">
        {!compact && <div className="text-[11px] text-zinc-400">Retailer</div>}
        <select
          value={filters.retailer}
          onChange={(e) => setFilters((f) => ({ ...f, retailer: e.target.value as any }))}
          className={cn(
            "w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-zinc-200",
            "outline-none transition focus:border-accent-600/40 focus:shadow-glow"
          )}
        >
          <option value="All">All</option>
          {DIMENSIONS.retailers.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

