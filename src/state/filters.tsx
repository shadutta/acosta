import React, { createContext, useContext, useMemo, useState } from "react";
import type { Category, Retailer, TimeGrain } from "../data/mockCpg";

export type Filters = {
  grain: TimeGrain;
  category: Category | "All";
  retailer: Retailer | "All";
};

type FiltersContextValue = {
  filters: Filters;
  setFilters: React.Dispatch<React.SetStateAction<Filters>>;
};

const FiltersContext = createContext<FiltersContextValue | null>(null);

export function FiltersProvider({ children }: { children: React.ReactNode }) {
  const [filters, setFilters] = useState<Filters>({
    grain: "week",
    category: "All",
    retailer: "All"
  });

  const value = useMemo(() => ({ filters, setFilters }), [filters]);
  return <FiltersContext.Provider value={value}>{children}</FiltersContext.Provider>;
}

export function useFilters() {
  const ctx = useContext(FiltersContext);
  if (!ctx) throw new Error("useFilters must be used within FiltersProvider");
  return ctx;
}

