import { cn } from "../../lib/cn";
import type React from "react";

export function Card({
  title,
  right,
  children,
  className
}: {
  title?: string;
  right?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-white/10 bg-ink-950/70 p-4 backdrop-blur",
        "transition hover:border-accent-600/25",
        className
      )}
    >
      {(title || right) && (
        <header className="mb-3 flex items-start justify-between gap-4">
          {title ? (
            <div className="min-w-0">
              <div className="text-sm font-semibold tracking-wide text-zinc-100">{title}</div>
            </div>
          ) : (
            <div />
          )}
          {right}
        </header>
      )}
      {children}
    </section>
  );
}

