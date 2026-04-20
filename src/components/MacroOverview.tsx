import { useMemo, useState } from "react";
import { etfScaleTable, totalAum } from "../data/compute";
import { fmtAum, fmtPct, flowColor, priceColor } from "../utils/format";
import { KpiCard } from "./KpiCard";

type SortKey = "aum" | "delta" | "growth";

export function MacroOverview() {
  const [sortKey, setSortKey] = useState<SortKey>("delta");
  const [asc, setAsc] = useState(false);

  const totalToday = totalAum("today");
  const totalYesterday = totalAum("yesterday");
  const totalDelta = totalToday - totalYesterday;
  const totalPct = (totalDelta / totalYesterday) * 100;

  const rows = useMemo(() => {
    const arr = etfScaleTable();
    arr.sort((a, b) => {
      const va = sortKey === "aum" ? a.aumToday : sortKey === "delta" ? a.deltaAum : a.growthPct;
      const vb = sortKey === "aum" ? b.aumToday : sortKey === "delta" ? b.deltaAum : b.growthPct;
      return asc ? va - vb : vb - va;
    });
    return arr;
  }, [sortKey, asc]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setAsc(!asc);
    else { setSortKey(key); setAsc(false); }
  }
  function arrow(key: SortKey) {
    if (sortKey !== key) return "";
    return asc ? " ▲" : " ▼";
  }

  const grew = rows.filter((r) => r.deltaAum > 0).length;
  const shrunk = rows.filter((r) => r.deltaAum < 0).length;

  return (
    <section className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="今日總規模 (AUM)"
          value={fmtAum(totalToday)}
          hint="14 檔主動式 ETF 加總"
        />
        <KpiCard
          label="單日增減"
          value={`${totalDelta >= 0 ? "+" : ""}${fmtAum(totalDelta)}`}
          delta={fmtPct(totalPct)}
          deltaValue={totalDelta}
        />
        <KpiCard
          label="規模成長 / 衰退"
          value={`${grew} / ${shrunk}`}
          hint="上升檔數 / 下降檔數"
        />
        <KpiCard
          label="昨日總規模"
          value={fmtAum(totalYesterday)}
          hint="T-1 AUM"
        />
      </div>

      <div className="rounded-xl bg-panel border border-slate-700/60 overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-700/60 flex items-center">
          <h3 className="font-semibold text-slate-100">個別 ETF 規模異動排行</h3>
          <div className="ml-auto text-xs text-slate-500">點欄位切換排序</div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-800/60 text-slate-300">
              <tr>
                <th className="px-3 py-2 text-left">代號</th>
                <th className="px-3 py-2 text-left">簡稱</th>
                <th className="px-3 py-2 text-left">發行</th>
                <th className="px-3 py-2 text-right cursor-pointer" onClick={() => toggleSort("aum")}>
                  今日規模{arrow("aum")}
                </th>
                <th className="px-3 py-2 text-right">昨日規模</th>
                <th className="px-3 py-2 text-right cursor-pointer" onClick={() => toggleSort("delta")}>
                  增減金額{arrow("delta")}
                </th>
                <th className="px-3 py-2 text-right cursor-pointer" onClick={() => toggleSort("growth")}>
                  日成長率{arrow("growth")}
                </th>
                <th className="px-3 py-2 text-right">淨值</th>
                <th className="px-3 py-2 text-right">漲跌幅</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.etf.id} className="border-t border-slate-800 hover:bg-slate-800/40">
                  <td className="px-3 py-2 font-mono text-slate-300">{r.etf.id}</td>
                  <td className="px-3 py-2">{r.etf.name}</td>
                  <td className="px-3 py-2 text-slate-400 text-xs">{r.etf.issuer}</td>
                  <td className="px-3 py-2 text-right">{fmtAum(r.aumToday)}</td>
                  <td className="px-3 py-2 text-right text-slate-400">{fmtAum(r.aumYesterday)}</td>
                  <td className={`px-3 py-2 text-right font-medium ${flowColor(r.deltaAum)}`}>
                    {r.deltaAum >= 0 ? "+" : ""}{fmtAum(r.deltaAum)}
                  </td>
                  <td className={`px-3 py-2 text-right ${flowColor(r.deltaAum)}`}>
                    {fmtPct(r.growthPct)}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">{r.etf.nav.toFixed(2)}</td>
                  <td className={`px-3 py-2 text-right ${priceColor(r.etf.change)}`}>
                    {fmtPct(r.etf.changePct)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
