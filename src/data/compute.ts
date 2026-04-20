import type { AggregateRow, EtfScaleRow, HoldingsPerDay } from "../types";
import { ETFS } from "./etfs";
import { HOLDINGS_MAP, latestHoldings, prevHoldings } from "./holdings";
import { STOCK_MAP } from "./stocks";

// Δlots = (today_shares - yesterday_shares) / 1000, positive = 買超.
export function deltaLots(today: HoldingsPerDay, yesterday: HoldingsPerDay) {
  const ids = new Set([...Object.keys(today), ...Object.keys(yesterday)]);
  const out: Record<string, number> = {};
  ids.forEach((id) => {
    out[id] = ((today[id] || 0) - (yesterday[id] || 0)) / 1000;
  });
  return out;
}

export function etfAum(etfId: string, day: "today" | "yesterday"): number {
  const history = HOLDINGS_MAP[etfId].days;
  const snap = day === "today" ? history.at(-1)! : history.at(-2)!;
  let stockValue = 0;
  Object.entries(snap.holdings).forEach(([sid, shares]) => {
    const s = STOCK_MAP[sid];
    if (!s) return;
    const price = day === "today" ? s.price : s.prevClose;
    stockValue += (shares as number) * price;
  });
  // Add cash (cashPct is on top of the stock value → gross up).
  return stockValue / (1 - snap.cashPct / 100);
}

export function etfScaleTable(): EtfScaleRow[] {
  return ETFS.map((etf) => {
    const aumToday = etfAum(etf.id, "today");
    const aumYesterday = etfAum(etf.id, "yesterday");
    const deltaAum = aumToday - aumYesterday;
    return {
      etf,
      aumToday,
      aumYesterday,
      deltaAum,
      growthPct: (deltaAum / aumYesterday) * 100,
    };
  });
}

export function totalAum(day: "today" | "yesterday"): number {
  return ETFS.reduce((sum, e) => sum + etfAum(e.id, day), 0);
}

// Aggregate Δlots across all 14 ETFs for module 2.
export function aggregateFlow(): AggregateRow[] {
  const totals: Record<string, number> = {};
  ETFS.forEach((etf) => {
    const d = deltaLots(latestHoldings(etf.id), prevHoldings(etf.id));
    Object.entries(d).forEach(([sid, lots]) => {
      totals[sid] = (totals[sid] || 0) + lots;
    });
  });
  return Object.entries(totals)
    .map(([sid, lots]) => {
      const s = STOCK_MAP[sid];
      if (!s) return null;
      return {
        stockId: sid,
        name: s.name,
        sector: s.sector,
        deltaLots: lots,
        pctOfVolume: s.dailyVolumeLots ? (Math.abs(lots) / s.dailyVolumeLots) * 100 : 0,
        price: s.price,
        changePct: s.changePct,
      } as AggregateRow;
    })
    .filter((x): x is AggregateRow => x !== null && Math.abs(x.deltaLots) > 0.001);
}

export function etfFlow(etfId: string): AggregateRow[] {
  const d = deltaLots(latestHoldings(etfId), prevHoldings(etfId));
  return Object.entries(d)
    .map(([sid, lots]) => {
      const s = STOCK_MAP[sid];
      if (!s) return null;
      return {
        stockId: sid,
        name: s.name,
        sector: s.sector,
        deltaLots: lots,
        pctOfVolume: s.dailyVolumeLots ? (Math.abs(lots) / s.dailyVolumeLots) * 100 : 0,
        price: s.price,
        changePct: s.changePct,
      } as AggregateRow;
    })
    .filter((x): x is AggregateRow => x !== null && Math.abs(x.deltaLots) > 0.001);
}

export interface Signal {
  etfId: string;
  etfName: string;
  stockId: string;
  stockName: string;
  sector: string;
  sharesToday: number;
  sharesYesterday: number;
  lots: number;
  marketValue: number;
}

export function newInitiations(): Signal[] {
  const out: Signal[] = [];
  ETFS.forEach((etf) => {
    const today = latestHoldings(etf.id);
    const yesterday = prevHoldings(etf.id);
    Object.keys(today).forEach((sid) => {
      if (!yesterday[sid] && today[sid] > 0) {
        const s = STOCK_MAP[sid];
        if (!s) return;
        out.push({
          etfId: etf.id, etfName: etf.name,
          stockId: sid, stockName: s.name, sector: s.sector,
          sharesToday: today[sid], sharesYesterday: 0,
          lots: today[sid] / 1000,
          marketValue: today[sid] * s.price,
        });
      }
    });
  });
  return out.sort((a, b) => b.marketValue - a.marketValue);
}

export function completeExits(): Signal[] {
  const out: Signal[] = [];
  ETFS.forEach((etf) => {
    const today = latestHoldings(etf.id);
    const yesterday = prevHoldings(etf.id);
    Object.keys(yesterday).forEach((sid) => {
      if (yesterday[sid] > 0 && !today[sid]) {
        const s = STOCK_MAP[sid];
        if (!s) return;
        out.push({
          etfId: etf.id, etfName: etf.name,
          stockId: sid, stockName: s.name, sector: s.sector,
          sharesToday: 0, sharesYesterday: yesterday[sid],
          lots: -yesterday[sid] / 1000,
          marketValue: yesterday[sid] * s.prevClose,
        });
      }
    });
  });
  return out.sort((a, b) => b.marketValue - a.marketValue);
}

// For module 3.4 — find stocks whose share count has risen (or fallen) for
// N consecutive days in a given ETF's history.
export function consecutiveTrend(etfId: string, direction: "up" | "down", days: number) {
  const history = HOLDINGS_MAP[etfId].days;
  if (history.length < days + 1) return [];
  const relevant = history.slice(-(days + 1));
  const allIds = new Set<string>();
  relevant.forEach((d) => Object.keys(d.holdings).forEach((id) => allIds.add(id)));
  const hits: { stockId: string; name: string; sharesNow: number; changePct: number }[] = [];
  allIds.forEach((sid) => {
    let consistent = true;
    for (let i = 1; i < relevant.length; i++) {
      const prev = relevant[i - 1].holdings[sid] || 0;
      const curr = relevant[i].holdings[sid] || 0;
      if (direction === "up" && !(curr > prev)) { consistent = false; break; }
      if (direction === "down" && !(curr < prev)) { consistent = false; break; }
    }
    if (consistent) {
      const first = relevant[0].holdings[sid] || 0;
      const last = relevant.at(-1)!.holdings[sid] || 0;
      if (first === 0 && last === 0) return;
      const s = STOCK_MAP[sid];
      if (!s) return;
      hits.push({
        stockId: sid, name: s.name,
        sharesNow: last,
        changePct: first > 0 ? ((last - first) / first) * 100 : 100,
      });
    }
  });
  return hits.sort((a, b) => Math.abs(b.changePct) - Math.abs(a.changePct));
}

export function holdingsWithWeights(etfId: string, day: "today" | "yesterday" = "today") {
  const snap = day === "today"
    ? HOLDINGS_MAP[etfId].days.at(-1)!
    : HOLDINGS_MAP[etfId].days.at(-2)!;
  const aumStock = Object.entries(snap.holdings).reduce((sum, [sid, shares]) => {
    const s = STOCK_MAP[sid];
    if (!s) return sum;
    const price = day === "today" ? s.price : s.prevClose;
    return sum + (shares as number) * price;
  }, 0);
  const aumFull = aumStock / (1 - snap.cashPct / 100);
  return {
    cashPct: snap.cashPct,
    aum: aumFull,
    rows: Object.entries(snap.holdings)
      .map(([sid, shares]) => {
        const s = STOCK_MAP[sid];
        if (!s) return null;
        const price = day === "today" ? s.price : s.prevClose;
        const mv = (shares as number) * price;
        return {
          stockId: sid,
          name: s.name,
          sector: s.sector,
          shares: shares as number,
          lots: (shares as number) / 1000,
          marketValue: mv,
          weight: (mv / aumFull) * 100,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .sort((a, b) => b.weight - a.weight),
  };
}
