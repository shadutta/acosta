import { Navigate, Route, Routes } from "react-router-dom";
import { DataProvider } from "./state/data";
import { FiltersProvider } from "./state/filters";
import { AppShell } from "./components/shell/AppShell";
import { ExecutiveDashboard } from "./pages/ExecutiveDashboard";
import { CategoryAnalytics } from "./pages/CategoryAnalytics";
import { DataQuality } from "./pages/DataQuality";
import { SalesStorytelling } from "./pages/SalesStorytelling";
import { Automation } from "./pages/Automation";
import { ClientTracker } from "./pages/ClientTracker";

export default function App() {
  return (
    <DataProvider>
      <FiltersProvider>
        <AppShell>
          <Routes>
            <Route path="/" element={<ExecutiveDashboard />} />
            <Route path="/category" element={<CategoryAnalytics />} />
            <Route path="/quality" element={<DataQuality />} />
            <Route path="/story" element={<SalesStorytelling />} />
            <Route path="/automation" element={<Automation />} />
            <Route path="/clients" element={<ClientTracker />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppShell>
      </FiltersProvider>
    </DataProvider>
  );
}

