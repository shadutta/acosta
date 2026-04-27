import React, { createContext, useContext, useMemo } from "react";
import { createMockFacts, type FactRow } from "../data/mockCpg";

type DataContextValue = {
  facts: FactRow[];
};

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const facts = useMemo(() => createMockFacts(42), []);
  const value = useMemo(() => ({ facts }), [facts]);
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used within DataProvider");
  return ctx;
}

