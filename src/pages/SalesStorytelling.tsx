import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Lightbulb, Target, TriangleAlert } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Card } from "../components/ui/Card";
import { cn } from "../lib/cn";

type Slide = {
  title: string;
  problem: string;
  insight: string;
  recommendation: string;
  metricCallout: string;
};

export function SalesStorytelling() {
  const slides = useMemo<Slide[]>(
    () => [
      {
        title: "Slide 1 — Executive Summary",
        problem: "Category growth is uneven across retailers; the portfolio is over-reliant on a single lane.",
        insight: "Sales concentration suggests we can unlock incremental revenue by shifting shelf investment to density winners.",
        recommendation: "Run a 4-week space test: +1 facing to top 2 SKUs in the top retailer; monitor units + margin.",
        metricCallout: "Goal: +3–5% category sales with neutral promo spend"
      },
      {
        title: "Slide 2 — Problem",
        problem: "Declining snack sales in Region X (simulated scenario).",
        insight: "Volume decline aligns with reduced shelf presence; underperformers are over-spaced.",
        recommendation: "Reallocate 2 facings from bottom quartile SKUs to top quartile SKUs; fix OOS on winners.",
        metricCallout: "Signal: -22% units where facings dropped"
      },
      {
        title: "Slide 3 — Insight",
        problem: "Retailer mix is driving perceived performance; blended views hide lane-level issues.",
        insight: "In the top retailer, sales per facing is materially higher than others — a clear leverage point.",
        recommendation: "Anchor the reset in the top retailer, then translate the plan to the other two with localized ranges.",
        metricCallout: "Signal: +15–25% sales density gap vs peers"
      },
      {
        title: "Slide 4 — Recommendation",
        problem: "Assortment tail creates noise and fragments shelf space.",
        insight: "Bottom SKUs are below a practical sales-per-facing threshold (simulated), crowding out winners.",
        recommendation: "Simplify: prune redundancy, protect hero SKUs, and ensure distribution + planogram compliance.",
        metricCallout: "Target: top 80% sales from ~35–45% of SKUs"
      }
    ],
    []
  );

  const [idx, setIdx] = useState(0);
  const slide = slides[idx];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setIdx((i) => Math.min(slides.length - 1, i + 1));
      if (e.key === "ArrowLeft") setIdx((i) => Math.max(0, i - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [slides.length]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <div className="text-2xl font-semibold tracking-tight">Sales Storytelling (Presentation Mode)</div>
        <div className="text-sm text-zinc-400">
          A slide-style narrative you can deliver to stakeholders: problem → insight → recommendation.
        </div>
      </div>

      <Card
        title="Deck"
        right={
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIdx((i) => Math.max(0, i - 1))}
              disabled={idx === 0}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-zinc-200 transition",
                "hover:border-accent-600/25 hover:bg-accent-700/10 disabled:opacity-40"
              )}
            >
              <ChevronLeft className="h-4 w-4" />
              Prev
            </button>
            <button
              onClick={() => setIdx((i) => Math.min(slides.length - 1, i + 1))}
              disabled={idx === slides.length - 1}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl border border-accent-600/25 bg-accent-700/10 px-3 py-2 text-xs text-zinc-100 transition",
                "hover:border-accent-600/40 hover:shadow-glow disabled:opacity-40"
              )}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        }
      >
        <div className="grid gap-4 lg:grid-cols-[1.4fr_.6fr]">
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-black/40 p-6">
            <div className="absolute inset-0 bg-gradient-to-br from-accent-700/10 via-transparent to-transparent" />
            <AnimatePresence mode="wait">
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                transition={{ duration: 0.22 }}
                className="relative"
              >
                <div className="text-[11px] uppercase tracking-[0.22em] text-zinc-500">
                  Slide {idx + 1} / {slides.length}
                </div>
                <div className="mt-2 text-xl font-semibold tracking-tight">{slide.title}</div>

                <div className="mt-6 grid gap-4 md:grid-cols-3">
                  <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-4">
                    <div className="flex items-center gap-2 text-sm font-semibold text-rose-200">
                      <TriangleAlert className="h-4 w-4" />
                      Problem
                    </div>
                    <div className="mt-2 text-sm text-zinc-200">{slide.problem}</div>
                  </div>
                  <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4">
                    <div className="flex items-center gap-2 text-sm font-semibold text-amber-200">
                      <Lightbulb className="h-4 w-4" />
                      Insight
                    </div>
                    <div className="mt-2 text-sm text-zinc-200">{slide.insight}</div>
                  </div>
                  <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4">
                    <div className="flex items-center gap-2 text-sm font-semibold text-emerald-200">
                      <Target className="h-4 w-4" />
                      Recommendation
                    </div>
                    <div className="mt-2 text-sm text-zinc-200">{slide.recommendation}</div>
                  </div>
                </div>

                <div className="mt-6 rounded-2xl border border-accent-600/20 bg-accent-700/10 p-4">
                  <div className="text-[11px] uppercase tracking-[0.16em] text-accent-600">Metric callout</div>
                  <div className="mt-1 text-sm text-zinc-100">{slide.metricCallout}</div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="space-y-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="text-sm font-semibold">Presenter notes</div>
              <div className="mt-2 text-sm text-zinc-300">
                Use this deck to walk stakeholders through a clear narrative and close with a measurable, testable action.
              </div>
              <div className="mt-3 rounded-xl border border-white/10 bg-black/30 p-3 text-xs text-zinc-300">
                Tip: Arrow keys work (← / →).
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
              <div className="text-[11px] uppercase tracking-[0.16em] text-zinc-500">Business question</div>
              <div className="mt-1 text-sm text-zinc-200">What is the single best action to drive growth next period?</div>
            </div>
            <div className="rounded-2xl border border-accent-600/20 bg-accent-700/10 p-4">
              <div className="text-[11px] uppercase tracking-[0.16em] text-accent-600">Action</div>
              <div className="mt-1 text-sm text-zinc-100">
                Convert the recommendation into a retailer-ready one-pager (objectives, planogram change, measurement).
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

