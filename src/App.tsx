import { useState } from "react";
import { AggregateFlow } from "./components/AggregateFlow";
import { MacroIndustryIndicator } from "./components/MacroIndustryIndicator";
import { MacroOverview } from "./components/MacroOverview";
import { SignalRadar } from "./components/SignalRadar";
import { SingleEtfDeepDive } from "./components/SingleEtfDeepDive";

const TABS = [
  { id: "macro", label: "1. 市場總體觀測", node: <MacroOverview /> },
  { id: "flow", label: "2. 總體大買大賣", node: <AggregateFlow /> },
  { id: "etf", label: "3. 單檔 ETF 深度透視", node: <SingleEtfDeepDive /> },
  { id: "signal", label: "4. 關鍵異動訊號", node: <SignalRadar /> },
  { id: "industry", label: "5. 總經細產業指標", node: <MacroIndustryIndicator /> },
] as const;

export default function App() {
  const [active, setActive] = useState<(typeof TABS)[number]["id"]>("macro");
  const current = TABS.find((t) => t.id === active)!;

  return (
    <div className="min-h-full">
      <header className="border-b border-slate-800/80 bg-panel/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-[1400px] mx-auto px-6 py-4 flex items-center gap-4">
          <div>
            <h1 className="text-lg font-bold text-slate-100">
              台股主動式 ETF 籌碼追蹤儀表板
            </h1>
            <div className="text-xs text-slate-500">
              DEMO · 14 檔主動式 ETF · ETF 報價來自 XQAPI 即時資料 · 持股明細為模擬資料
            </div>
          </div>
          <div className="ml-auto text-xs text-slate-500">資料日期 2026-04-20</div>
        </div>
        <nav className="max-w-[1400px] mx-auto px-6 flex gap-1 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setActive(t.id)}
              className={`px-4 py-2 text-sm font-medium border-b-2 whitespace-nowrap transition ${
                active === t.id
                  ? "border-bull text-slate-100"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="max-w-[1400px] mx-auto px-6 py-6">
        {current.node}
      </main>

      <footer className="border-t border-slate-800/80 text-center text-xs text-slate-500 py-6">
        © 2026 Active ETF Chip Analysis · DEMO for PRD walkthrough · 持股資料為模擬，真實情境需接投信每日公告爬蟲
      </footer>
    </div>
  );
}
