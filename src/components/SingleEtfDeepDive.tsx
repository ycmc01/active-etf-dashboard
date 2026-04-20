import { useMemo, useState } from "react";
import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { consecutiveTrend, etfFlow, holdingsWithWeights } from "../data/compute";
import { ETFS } from "../data/etfs";
import { fmtAum, fmtLots, flowColor, priceColor } from "../utils/format";

const PIE_COLORS = [
  "#ef4444", "#f97316", "#eab308", "#22c55e", "#14b8a6",
  "#0ea5e9", "#6366f1", "#a855f7", "#ec4899", "#f43f5e",
  "#475569",
];

export function SingleEtfDeepDive() {
  const [etfId, setEtfId] = useState<string>(ETFS[0].id);
  const [trendDays, setTrendDays] = useState<number>(3);

  const { rows: holdings, aum, cashPct } = useMemo(
    () => holdingsWithWeights(etfId, "today"),
    [etfId],
  );
  const yesterdayWeights = useMemo(() => {
    const { rows } = holdingsWithWeights(etfId, "yesterday");
    const m: Record<string, number> = {};
    rows.forEach((r) => (m[r.stockId] = r.weight));
    return m;
  }, [etfId]);

  const flow = useMemo(() => etfFlow(etfId), [etfId]);
  const topBuys = [...flow].sort((a, b) => b.deltaLots - a.deltaLots).slice(0, 20);
  const topSells = [...flow].sort((a, b) => a.deltaLots - b.deltaLots).slice(0, 20);

  const upTrend = useMemo(() => consecutiveTrend(etfId, "up", trendDays), [etfId, trendDays]);
  const downTrend = useMemo(() => consecutiveTrend(etfId, "down", trendDays), [etfId, trendDays]);

  const top10 = holdings.slice(0, 10);
  const pieData = [
    ...top10.map((h) => ({ name: h.name, value: h.weight })),
    {
      name: "其他",
      value: holdings.slice(10).reduce((s, h) => s + h.weight, 0) + cashPct,
    },
  ];

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <label className="text-sm text-slate-400">選擇 ETF：</label>
        <select
          className="bg-panel border border-slate-700 text-slate-200 rounded px-3 py-1.5 text-sm"
          value={etfId}
          onChange={(e) => setEtfId(e.target.value)}
        >
          {ETFS.map((e) => (
            <option key={e.id} value={e.id}>
              {e.id} {e.name} — {e.issuer}
            </option>
          ))}
        </select>
        <div className="text-xs text-slate-500 ml-auto">
          AUM {fmtAum(aum)} · 現金 {cashPct.toFixed(1)}%
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        <div className="rounded-xl bg-panel border border-slate-700/60 p-4 lg:col-span-2">
          <div className="font-semibold text-slate-100 mb-2">前十大持股比例</div>
          <div style={{ width: "100%", height: 340 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={pieData}
                  innerRadius={60}
                  outerRadius={110}
                  dataKey="value"
                  nameKey="name"
                  paddingAngle={1}
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v) => `${Number(v).toFixed(2)}%`}
                  contentStyle={{ background: "#0f172a", border: "1px solid #334155" }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl bg-panel border border-slate-700/60 overflow-hidden lg:col-span-3">
          <div className="px-5 py-3 border-b border-slate-700/60 font-semibold">
            完整持股明細
          </div>
          <div className="overflow-auto max-h-[340px]">
            <table className="w-full text-sm">
              <thead className="bg-slate-800/60 text-slate-300 sticky top-0">
                <tr>
                  <th className="px-3 py-2 text-left">代號 / 名稱</th>
                  <th className="px-3 py-2 text-right">張數</th>
                  <th className="px-3 py-2 text-right">市值</th>
                  <th className="px-3 py-2 text-right">權重</th>
                  <th className="px-3 py-2 text-right">權重 ΔT</th>
                </tr>
              </thead>
              <tbody>
                {holdings.map((h) => {
                  const dW = h.weight - (yesterdayWeights[h.stockId] || 0);
                  return (
                    <tr key={h.stockId} className="border-t border-slate-800 hover:bg-slate-800/40">
                      <td className="px-3 py-2">
                        <span className="font-mono text-slate-400">{h.stockId}</span>{" "}
                        <span className="text-slate-100">{h.name}</span>
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums">{h.lots.toLocaleString("en-US", { maximumFractionDigits: 0 })}</td>
                      <td className="px-3 py-2 text-right tabular-nums text-slate-400">{fmtAum(h.marketValue)}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{h.weight.toFixed(2)}%</td>
                      <td className={`px-3 py-2 text-right tabular-nums ${flowColor(dW)}`}>
                        {dW >= 0 ? "+" : ""}{dW.toFixed(2)}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <FlowTable title="單日買超 Top 20" rows={topBuys} mode="buy" />
        <FlowTable title="單日賣超 Top 20" rows={topSells} mode="sell" />
      </div>

      <div className="rounded-xl bg-panel border border-slate-700/60">
        <div className="px-5 py-3 border-b border-slate-700/60 flex items-center">
          <div className="font-semibold text-slate-100">經理人操作趨勢雷達</div>
          <label className="text-sm text-slate-400 ml-6 mr-2">連續天數：</label>
          <select
            value={trendDays}
            onChange={(e) => setTrendDays(Number(e.target.value))}
            className="bg-panel border border-slate-700 text-slate-200 rounded px-2 py-1 text-sm"
          >
            {[2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} 天</option>)}
          </select>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-800">
          <TrendList title={`持續加碼 ${trendDays} 天`} accent="text-bull" rows={upTrend.slice(0, 10)} />
          <TrendList title={`持續減碼 ${trendDays} 天`} accent="text-bear" rows={downTrend.slice(0, 10)} />
        </div>
      </div>
    </section>
  );
}

function FlowTable({ title, rows, mode }:
  { title: string; rows: ReturnType<typeof etfFlow>; mode: "buy" | "sell" }) {
  const accent = mode === "buy" ? "text-bull" : "text-bear";
  return (
    <div className="rounded-xl bg-panel border border-slate-700/60 overflow-hidden">
      <div className={`px-5 py-3 border-b border-slate-700/60 font-semibold ${accent}`}>{title}</div>
      <table className="w-full text-sm">
        <thead className="bg-slate-800/60 text-slate-300">
          <tr>
            <th className="px-3 py-2 text-left">代號 / 名稱</th>
            <th className="px-3 py-2 text-right">張數</th>
            <th className="px-3 py-2 text-right">收盤</th>
            <th className="px-3 py-2 text-right">漲跌%</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.stockId} className="border-t border-slate-800 hover:bg-slate-800/40">
              <td className="px-3 py-2">
                <span className="font-mono text-slate-400">{r.stockId}</span>{" "}
                <span className="text-slate-100">{r.name}</span>
              </td>
              <td className={`px-3 py-2 text-right tabular-nums ${flowColor(r.deltaLots)}`}>
                {fmtLots(r.deltaLots)}
              </td>
              <td className="px-3 py-2 text-right tabular-nums">{r.price.toFixed(2)}</td>
              <td className={`px-3 py-2 text-right ${priceColor(r.changePct)}`}>
                {r.changePct >= 0 ? "+" : ""}{r.changePct.toFixed(2)}%
              </td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr><td colSpan={4} className="px-3 py-6 text-center text-slate-500">無資料</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function TrendList({ title, accent, rows }:
  { title: string; accent: string; rows: ReturnType<typeof consecutiveTrend> }) {
  return (
    <div className="p-4">
      <div className={`font-semibold mb-2 ${accent}`}>{title}</div>
      {rows.length === 0 && <div className="text-sm text-slate-500">無符合標的</div>}
      <ul className="divide-y divide-slate-800">
        {rows.map((r) => (
          <li key={r.stockId} className="py-2 flex items-center text-sm">
            <span className="font-mono text-slate-400 w-14">{r.stockId}</span>
            <span className="flex-1 text-slate-100">{r.name}</span>
            <span className="text-slate-500 tabular-nums">{(r.sharesNow / 1000).toLocaleString("en-US", { maximumFractionDigits: 0 })} 張</span>
            <span className={`ml-4 tabular-nums ${accent}`}>
              {r.changePct >= 0 ? "+" : ""}{r.changePct.toFixed(1)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
