import { useState } from "react";
import Dashboard from "./components/Dashboard";
import DuplicateReview from "./components/DuplicateReview";
import FilterRules from "./components/FilterRules";

type Tab = "dashboard" | "duplicates" | "filters";

const TABS: { id: Tab; label: string }[] = [
  { id: "dashboard", label: "Dashboard" },
  { id: "duplicates", label: "Duplicates" },
  { id: "filters", label: "Filters & categories" },
];

export default function App() {
  const [tab, setTab] = useState<Tab>("dashboard");

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-line">
        <div className="max-w-5xl mx-auto px-6 py-6 flex items-center justify-between">
          <div>
            <p className="font-body text-xs uppercase tracking-widest text-mist">Digital Minimalism</p>
            <h1 className="font-display text-2xl font-semibold text-ink -mt-0.5">Declutter</h1>
          </div>
          <nav className="flex gap-1 bg-panel rounded-full p-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`font-body text-sm px-4 py-2 rounded-full transition-colors ${
                  tab === t.id ? "bg-moss text-white" : "text-mist hover:text-ink"
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        {tab === "dashboard" && <Dashboard />}
        {tab === "duplicates" && <DuplicateReview />}
        {tab === "filters" && <FilterRules />}
      </main>
    </div>
  );
}
