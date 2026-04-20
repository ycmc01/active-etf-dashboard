import type { EtfHoldingHistory, HoldingsPerDay } from "../types";
import { ETFS } from "./etfs";
import { STOCK_MAP, STOCKS } from "./stocks";

// Deterministic pseudo-random generator so the demo is stable across renders
// and between page reloads. mulberry32 is plenty for generating mock data.
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Theme weights: each ETF has a "flavor" that tilts which stocks it over-weights.
// Used only to make the mock holdings look less uniform.
const ETF_THEME: Record<string, Partial<Record<string, number>>> = {
  "00980A": { "半導體": 1.4, "電子零組件": 1.1 },
  "00981A": { "半導體": 1.6, "電腦及週邊": 1.2 },
  "00982A": { "半導體": 1.3, "電子零組件": 1.2, "航運": 1.1 },
  "00984A": { "金融": 1.8, "通信": 1.3, "食品": 1.2 },
  "00985A": { "半導體": 1.5, "金融": 1.1 },
  "00987A": { "電腦及週邊": 1.6, "半導體": 1.3 },
  "00991A": { "半導體": 1.9, "電腦及週邊": 1.2 },
  "00992A": { "半導體": 2.0, "電腦及週邊": 1.4, "電子零組件": 1.2 },
  "00993A": { "半導體": 1.3, "電子零組件": 1.1 },
  "00994A": { "金融": 1.5, "半導體": 1.1 },
  "00995A": { "半導體": 1.3, "金融": 1.2 },
  "00996A": { "金融": 1.6, "食品": 1.3, "通信": 1.2 },
  "00400A": { "航運": 1.6, "金融": 1.3, "鋼鐵": 1.2 },
  "00401A": { "金融": 1.4, "通信": 1.3, "食品": 1.2 },
};

// Build yesterday's snapshot for one ETF, then derive today by perturbing it.
// Also chooses ~2 new initiations and ~1 complete exit so the Signal Radar
// has something to surface.
function buildEtfHoldings(etfId: string): EtfHoldingHistory {
  const rng = mulberry32(hash(etfId));
  const themes = ETF_THEME[etfId] || {};

  // Pick 28–38 positions for this ETF.
  const targetCount = 28 + Math.floor(rng() * 11);
  const candidates = [...STOCKS]
    .map((s) => ({
      s,
      score: (themes[s.sector] || 1) * (0.3 + rng()),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, targetCount)
    .map((c) => c.s);

  // Allocate yesterday's share counts so market values sum roughly to
  // previous-day AUM (nav * sharesOutstanding).
  const etf = ETFS.find((e) => e.id === etfId)!;
  const targetAum = etf.prevClose * etf.sharesOutstanding * 0.96;
  const rawWeights = candidates.map((s) => (themes[s.sector] || 1) * (0.5 + rng()));
  const totalWeight = rawWeights.reduce((a, b) => a + b, 0);

  const yesterday: HoldingsPerDay = {};
  candidates.forEach((stock, i) => {
    const dollar = (rawWeights[i] / totalWeight) * targetAum;
    const shares = Math.max(1000, Math.round(dollar / stock.prevClose / 1000) * 1000);
    yesterday[stock.id] = shares;
  });

  // Keep cashPct stable across the history so day-over-day AUM deltas reflect
  // share-level moves rather than a wobbling cash bucket.
  const cashPct = 2 + rng() * 3;

  // Build 5 days ending yesterday so module 3 can show a trend.
  const history: { date: string; holdings: HoldingsPerDay; cashPct: number }[] = [];
  let cursor = yesterday;
  for (let daysAgo = 5; daysAgo >= 1; daysAgo--) {
    const prev: HoldingsPerDay = {};
    Object.entries(cursor).forEach(([sid, shares]) => {
      const drift = (rng() - 0.5) * 0.04;
      prev[sid] = Math.max(0, Math.round(shares * (1 - drift) / 1000) * 1000);
    });
    history.unshift({ date: `D-${daysAgo}`, holdings: prev, cashPct });
    cursor = prev;
  }
  history.push({ date: "D-0 (昨)", holdings: yesterday, cashPct });

  // Today: perturb yesterday by ±6% per name, add a couple of small
  // initiations sized as a fraction of AUM (not fixed shares, so we don't
  // accidentally buy 10億 of TSMC in a 25億 ETF).
  const today: HoldingsPerDay = { ...yesterday };
  const ids = Object.keys(today);

  ids.forEach((sid) => {
    const changePct = (rng() - 0.48) * 0.12;
    const newShares = Math.max(0, Math.round(today[sid] * (1 + changePct) / 1000) * 1000);
    if (newShares === 0) delete today[sid];
    else today[sid] = newShares;
  });

  // Force ~1 complete exit: drop the smallest holding (if rng agrees).
  const small = ids.filter((id) => today[id]).sort((a, b) => today[a] - today[b])[0];
  if (small && rng() > 0.3) delete today[small];

  // Force ~2 new initiations sized 0.3–1.0% of target AUM (in dollars).
  const notHeld = STOCKS.filter((s) => !today[s.id]);
  for (let k = 0; k < 2 && notHeld.length > 0; k++) {
    const pick = notHeld[Math.floor(rng() * notHeld.length)];
    if (!pick) break;
    const dollarSize = targetAum * (0.003 + rng() * 0.007);
    const price = STOCK_MAP[pick.id]?.price || pick.price;
    const lots = Math.max(1, Math.round(dollarSize / price / 1000));
    today[pick.id] = lots * 1000;
    const idx = notHeld.indexOf(pick);
    if (idx >= 0) notHeld.splice(idx, 1);
  }

  history.push({ date: "D+0 (今)", holdings: today, cashPct });

  return { etfId, days: history };
}

export const HOLDINGS: EtfHoldingHistory[] = ETFS.map((e) => buildEtfHoldings(e.id));

export const HOLDINGS_MAP: Record<string, EtfHoldingHistory> = Object.fromEntries(
  HOLDINGS.map((h) => [h.etfId, h]),
);

export function latestHoldings(etfId: string): HoldingsPerDay {
  return HOLDINGS_MAP[etfId].days.at(-1)!.holdings;
}
export function prevHoldings(etfId: string): HoldingsPerDay {
  return HOLDINGS_MAP[etfId].days.at(-2)!.holdings;
}
