import { useMemo, useState } from "react";
import { aggregateFlow } from "../data/compute";
import { fmtLots, flowColor, priceColor } from "../utils/format";

const SECTORS = ["全部", "半導體", "電子零組件", "電腦及週邊", "金融", "航運", "通信", "光電", "塑膠", "食品", "汽車", "鋼鐵", "水泥"];

export function AggregateFlow() {
  const [sector, setSector] = useState<string>("全部");
  const rows = useMemo(() => {
    const all = aggregateFlow();
    return sector === "全部" ? all : all.filter((r) => r.sector === sector);
  }, [sector]);

  const buys = [...rows].sort((a, b) => b.deltaLots - a.deltaLots).slice(0, 20);
  const sells = [...rows].sort((a, b) => a.deltaLots - b.deltaLots).slice(0, 20);

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-3">
        <label className="text-sm text-slate-400">產業篩選：</label>
        <select
          className="bg-panel border border-slate-700 text-slate-200 rounded px-3 py-1.5 text-sm"
          value={sector}
          onChange={(e) => setSector(e.target.value)}
        >
          {SECTORS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <div className="text-xs text-slate-500 ml-auto">
          邏輯：14 檔 ETF 同一檔股票的 (今日持股 − 昨日持股) 加總
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <TableCard title="總體買超 Top 20" rows={buys} mode="buy" />
        <TableCard title="總體賣超 Top 20" rows={sells} mode="sell" />
      </div>
    </section>
  );
}

function TableCard({ title, rows, mode }:
  { title: string; rows: ReturnType<typeof aggregateFlow>; mode: "buy" | "sell" }) {
  const accent = mode === "buy" ? "text-bull" : "text-bear";
  return (
    <div className="rounded-xl bg-panel border border-slate-700/60 overflow-hidden">
      <div className={`px-5 py-3 border-b border-slate-700/60 font-semibold ${accent}`}>{title}</div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-800/60 text-slate-300">
            <tr>
              <th className="px-3 py-2 text-right w-10">#</th>
              <th className="px-3 py-2 text-left">代號 / 名稱</th>
              <th className="px-3 py-2 text-right">張數</th>
              <th className="px-3 py-2 text-right">佔成交量</th>
              <th className="px-3 py-2 text-right">收盤</th>
              <th className="px-3 py-2 text-right">漲跌%</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.stockId} className="border-t border-slate-800 hover:bg-slate-800/40">
                <td className="px-3 py-2 text-right text-slate-500">{i + 1}</td>
                <td className="px-3 py-2">
                  <span className="font-mono text-slate-400">{r.stockId}</span>{" "}
                  <span className="text-slate-100">{r.name}</span>
                  <span className="ml-2 text-[11px] text-slate-500">{r.sector}</span>
                </td>
                <td className={`px-3 py-2 text-right font-medium tabular-nums ${flowColor(r.deltaLots)}`}>
                  {fmtLots(r.deltaLots)}
                </td>
                <td className="px-3 py-2 text-right text-slate-400">{r.pctOfVolume.toFixed(2)}%</td>
                <td className="px-3 py-2 text-right tabular-nums">{r.price.toFixed(2)}</td>
                <td className={`px-3 py-2 text-right ${priceColor(r.changePct)}`}>
                  {r.changePct >= 0 ? "+" : ""}{r.changePct.toFixed(2)}%
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={6} className="px-3 py-6 text-center text-slate-500">此產業範圍無資料</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
