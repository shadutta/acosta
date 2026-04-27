import { Sparkles } from "lucide-react";
import { cn } from "../../lib/cn";

export function InsightPanel({
  title = "Insight AI",
  insights,
  soWhat,
  action
}: {
  title?: string;
  insights: string[];
  soWhat: string;
  action: string;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-white/10 bg-white/5 p-4",
        "transition hover:border-accent-600/25"
      )}
    >
      <div className="flex items-center gap-2">
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-accent-700/10 text-accent-600 shadow-glow">
          <Sparkles className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <div className="text-sm font-semibold">{title}</div>
          <div className="text-xs text-zinc-400">Rule-based summary (mock)</div>
        </div>
      </div>

      <div className="mt-4 space-y-3 text-sm">
        <div>
          <div className="text-[11px] uppercase tracking-[0.16em] text-zinc-500">Signals</div>
          <ul className="mt-2 space-y-2 text-zinc-200">
            {insights.map((t, idx) => (
              <li key={idx} className="rounded-xl border border-white/10 bg-black/30 px-3 py-2">
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-black/30 p-3">
            <div className="text-[11px] uppercase tracking-[0.16em] text-zinc-500">So what?</div>
            <div className="mt-1 text-zinc-200">{soWhat}</div>
          </div>
          <div className="rounded-xl border border-accent-600/20 bg-accent-700/10 p-3">
            <div className="text-[11px] uppercase tracking-[0.16em] text-accent-600">Action</div>
            <div className="mt-1 text-zinc-100">{action}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

