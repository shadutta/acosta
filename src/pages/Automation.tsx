import { motion } from "framer-motion";
import { CalendarClock, RefreshCw, ToggleLeft, ToggleRight } from "lucide-react";
import { Card } from "../components/ui/Card";
import { cn } from "../lib/cn";
import { useFilters } from "../state/filters";

function timeAgo(minutes: number) {
  if (minutes < 1) return "just now";
  return `${minutes} min ago`;
}

export function Automation() {
  const { filters, setFilters } = useFilters();

  const lastUpdatedMinutes = filters.grain === "week" ? 37 : 11;
  const nextRefreshMinutes = filters.grain === "week" ? 23 : 49;
  const schedule = filters.grain === "week" ? "Every Monday 6:00 AM" : "1st business day 6:00 AM";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <div className="text-2xl font-semibold tracking-tight">Weekly Dashboard Automation</div>
        <div className="text-sm text-zinc-400">
          Simulated “auto-refresh dashboards” view: scheduling, last updated, and reporting cadence control.
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card title="Reporting Cadence">
          <button
            onClick={() => setFilters((f) => ({ ...f, grain: f.grain === "week" ? "month" : "week" }))}
            className={cn(
              "group flex w-full items-center justify-between rounded-2xl border border-white/10 bg-black/30 p-4 text-left transition",
              "hover:border-accent-600/25 hover:bg-accent-700/10"
            )}
          >
            <div className="min-w-0">
              <div className="text-sm font-semibold text-zinc-100">Toggle weekly vs monthly</div>
              <div className="mt-1 text-xs text-zinc-400">
                Current: <span className="text-zinc-200">{filters.grain === "week" ? "Weekly" : "Monthly"}</span>
              </div>
            </div>
            <div className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-zinc-200 transition group-hover:border-accent-600/30">
              {filters.grain === "week" ? <ToggleRight className="h-5 w-5 text-accent-600" /> : <ToggleLeft className="h-5 w-5" />}
            </div>
          </button>

          <div className="mt-3 rounded-xl border border-white/10 bg-black/30 p-3 text-xs text-zinc-300">
            Business question: how do we standardize weekly trade readouts without manual work?
          </div>
        </Card>

        <Card title="Refresh Status">
          <div className="flex items-start gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5">
              <RefreshCw className="h-4 w-4 text-accent-600" />
            </div>
            <div className="min-w-0">
              <div className="text-sm text-zinc-200">
                Last updated: <span className="font-semibold text-zinc-100">{timeAgo(lastUpdatedMinutes)}</span>
              </div>
              <div className="mt-1 text-xs text-zinc-400">
                Next refresh in <span className="text-zinc-200">{nextRefreshMinutes} min</span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  initial={false}
                  animate={{ width: `${Math.min(100, (lastUpdatedMinutes / (lastUpdatedMinutes + nextRefreshMinutes)) * 100)}%` }}
                  transition={{ duration: 0.4 }}
                  className="h-full rounded-full bg-gradient-to-r from-accent-800 via-accent-600 to-rose-300"
                />
              </div>
              <div className="mt-2 text-xs text-zinc-500">Simulated refresh progress</div>
            </div>
          </div>
        </Card>

        <Card title="Schedule">
          <div className="flex items-start gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5">
              <CalendarClock className="h-4 w-4 text-accent-600" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-zinc-100">{schedule}</div>
              <div className="mt-1 text-xs text-zinc-400">
                Output: Exec KPI dashboard + category summary + anomaly report (mock)
              </div>
              <div className="mt-3 rounded-xl border border-accent-600/20 bg-accent-700/10 p-3 text-xs text-zinc-100">
                Action: automate the refresh + email snapshot to stakeholders before the weekly trade call.
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Card title="Automation Narrative">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-black/30 p-4">
            <div className="text-[11px] uppercase tracking-[0.16em] text-zinc-500">Business question</div>
            <div className="mt-1 text-sm text-zinc-200">How do we reduce manual reporting time?</div>
          </div>
          <div className="rounded-xl border border-white/10 bg-black/30 p-4">
            <div className="text-[11px] uppercase tracking-[0.16em] text-zinc-500">So what?</div>
            <div className="mt-1 text-sm text-zinc-200">Consistent refresh = consistent decisions and fewer debates about the data.</div>
          </div>
          <div className="rounded-xl border border-accent-600/20 bg-accent-700/10 p-4">
            <div className="text-[11px] uppercase tracking-[0.16em] text-accent-600">Action</div>
            <div className="mt-1 text-sm text-zinc-100">
              Add freshness + anomaly checks as gatekeepers before publishing dashboards.
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

