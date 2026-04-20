import { completeExits, newInitiations } from "../data/compute";
import { fmtAum, fmtLots } from "../utils/format";

export function SignalRadar() {
  const inits = newInitiations();
  const exits = completeExits();

  return (
    <section className="space-y-5">
      <div className="text-sm text-slate-400">
        這裡抓出 14 檔 ETF 中，今日相對昨日「從 0 變有」（新建倉）與「從有變 0」（完全清倉）的標的，
        常常是經理人投資決策改變的領先指標。
      </div>

      <div className="rounded-xl bg-panel border border-slate-700/60 overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-700/60 font-semibold text-bull">
          全新建倉名單（New Initiations）· {inits.length} 筆
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-800/60 text-slate-300">
              <tr>
                <th className="px-3 py-2 text-left">買進 ETF</th>
                <th className="px-3 py-2 text-left">股票</th>
                <th className="px-3 py-2 text-left">產業</th>
                <th className="px-3 py-2 text-right">建倉張數</th>
                <th className="px-3 py-2 text-right">建倉市值估算</th>
              </tr>
            </thead>
            <tbody>
              {inits.map((s, i) => (
                <tr key={`${s.etfId}-${s.stockId}-${i}`} className="border-t border-slate-800 hover:bg-slate-800/40">
                  <td className="px-3 py-2">
                    <span className="font-mono text-slate-400">{s.etfId}</span>{" "}
                    <span className="text-slate-200">{s.etfName}</span>
                  </td>
                  <td className="px-3 py-2">
                    <span className="font-mono text-slate-400">{s.stockId}</span>{" "}
                    <span className="text-slate-100">{s.stockName}</span>
                  </td>
                  <td className="px-3 py-2 text-slate-400 text-xs">{s.sector}</td>
                  <td className="px-3 py-2 text-right tabular-nums text-bull">+{fmtLots(s.lots)}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{fmtAum(s.marketValue)}</td>
                </tr>
              ))}
              {inits.length === 0 && (
                <tr><td colSpan={5} className="px-3 py-6 text-center text-slate-500">今日無新建倉</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-xl bg-panel border border-slate-700/60 overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-700/60 font-semibold text-bear">
          完全清倉名單（Complete Exits）· {exits.length} 筆
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-800/60 text-slate-300">
              <tr>
                <th className="px-3 py-2 text-left">賣出 ETF</th>
                <th className="px-3 py-2 text-left">股票</th>
                <th className="px-3 py-2 text-left">產業</th>
                <th className="px-3 py-2 text-right">清倉前持股</th>
                <th className="px-3 py-2 text-right">清倉市值估算</th>
              </tr>
            </thead>
            <tbody>
              {exits.map((s, i) => (
                <tr key={`${s.etfId}-${s.stockId}-${i}`} className="border-t border-slate-800 hover:bg-slate-800/40">
                  <td className="px-3 py-2">
                    <span className="font-mono text-slate-400">{s.etfId}</span>{" "}
                    <span className="text-slate-200">{s.etfName}</span>
                  </td>
                  <td className="px-3 py-2">
                    <span className="font-mono text-slate-400">{s.stockId}</span>{" "}
                    <span className="text-slate-100">{s.stockName}</span>
                  </td>
                  <td className="px-3 py-2 text-slate-400 text-xs">{s.sector}</td>
                  <td className="px-3 py-2 text-right tabular-nums text-bear">{fmtLots(s.lots)}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{fmtAum(s.marketValue)}</td>
                </tr>
              ))}
              {exits.length === 0 && (
                <tr><td colSpan={5} className="px-3 py-6 text-center text-slate-500">今日無完全清倉</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
