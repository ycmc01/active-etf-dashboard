import type { Etf } from "../types";

// Real quote + NAV snapshot captured from XQAPI on 2026-04-20 09:20 (盤中).
// prevClose = 昨收, price = 成交, nav = 估計淨值 (AN symbol 成交),
// change/changePct = 漲跌 / 漲跌%. *AgoClose fields drive spark lines.
// sharesOutstanding is demo-only — real value should come from the issuer's
// daily "發行張數" disclosure. Picked to give each ETF a realistic AUM
// (roughly 淨值 × 發行張數 × 1000).
export const ETFS: Etf[] = [
  {
    id: "00980A", name: "主動野村臺灣優選", issuer: "野村投信",
    prevClose: 20.13, price: 20.37, nav: 20.45,
    change: 0.24, changePct: 1.19,
    yearOpenClose: 14.976, weekAgoClose: 18.85, monthAgoClose: 17.78, quarterAgoClose: 15.319,
    sharesOutstanding: 85_000_000,
  },
  {
    id: "00981A", name: "主動統一台股增長", issuer: "統一投信",
    prevClose: 25.1, price: 25.65, nav: 25.54,
    change: 0.55, changePct: 2.19,
    yearOpenClose: 16.568, weekAgoClose: 23.03, monthAgoClose: 21.02, quarterAgoClose: 16.725,
    sharesOutstanding: 1_140_000_000,
  },
  {
    id: "00982A", name: "主動群益台灣強棒", issuer: "群益投信",
    prevClose: 19.67, price: 20.06, nav: 20.03,
    change: 0.39, changePct: 1.98,
    yearOpenClose: 14.281, weekAgoClose: 18.17, monthAgoClose: 16.88, quarterAgoClose: 14.858,
    sharesOutstanding: 128_000_000,
  },
  {
    id: "00984A", name: "主動安聯台灣高息", issuer: "安聯投信",
    prevClose: 13.87, price: 13.97, nav: 13.93,
    change: 0.1, changePct: 0.72,
    yearOpenClose: 10.718, weekAgoClose: 13.185, monthAgoClose: 12.538, quarterAgoClose: 11.812,
    sharesOutstanding: 210_000_000,
  },
  {
    id: "00985A", name: "主動野村台灣50", issuer: "野村投信",
    prevClose: 18.24, price: 18.54, nav: 18.57,
    change: 0.3, changePct: 1.64,
    yearOpenClose: 13.41, weekAgoClose: 17.13, monthAgoClose: 16.57, quarterAgoClose: 14.66,
    sharesOutstanding: 92_000_000,
  },
  {
    id: "00987A", name: "主動台新優勢成長", issuer: "台新投信",
    prevClose: 15.11, price: 15.28, nav: 15.28,
    change: 0.17, changePct: 1.13,
    yearOpenClose: 10.11, weekAgoClose: 14.02, monthAgoClose: 12.62, quarterAgoClose: 9.9,
    sharesOutstanding: 120_000_000,
  },
  {
    id: "00991A", name: "主動復華未來50", issuer: "復華投信",
    prevClose: 14.65, price: 14.79, nav: 14.84,
    change: 0.14, changePct: 0.96,
    yearOpenClose: 10.47, weekAgoClose: 13.82, monthAgoClose: 13.12, quarterAgoClose: 11.17,
    sharesOutstanding: 420_000_000,
  },
  {
    id: "00992A", name: "主動群益科技創新", issuer: "群益投信",
    prevClose: 16.07, price: 16.43, nav: 16.31,
    change: 0.36, changePct: 2.24,
    yearOpenClose: 10.43, weekAgoClose: 14.94, monthAgoClose: 13.67, quarterAgoClose: 11.06,
    sharesOutstanding: 1_260_000_000,
  },
  {
    id: "00993A", name: "主動安聯台灣", issuer: "安聯投信",
    prevClose: 12.12, price: 12.24, nav: 12.28,
    change: 0.12, changePct: 0.99,
    yearOpenClose: null, weekAgoClose: 11.54, monthAgoClose: 10.84, quarterAgoClose: null,
    sharesOutstanding: 155_000_000,
  },
  {
    id: "00994A", name: "主動第一金台股優", issuer: "第一金投信",
    prevClose: 15.27, price: 15.49, nav: 15.42,
    change: 0.22, changePct: 1.44,
    yearOpenClose: null, weekAgoClose: 14.03, monthAgoClose: 12.67, quarterAgoClose: 10.29,
    sharesOutstanding: 198_000_000,
  },
  {
    id: "00995A", name: "主動中信台灣卓越", issuer: "中國信託投信",
    prevClose: 14.43, price: 14.66, nav: 14.66,
    change: 0.23, changePct: 1.59,
    yearOpenClose: null, weekAgoClose: 13.26, monthAgoClose: 12.3, quarterAgoClose: null,
    sharesOutstanding: 92_000_000,
  },
  {
    id: "00996A", name: "主動兆豐台灣豐收", issuer: "兆豐投信",
    prevClose: 11.73, price: 12.01, nav: 11.96,
    change: 0.28, changePct: 2.39,
    yearOpenClose: null, weekAgoClose: 10.79, monthAgoClose: null, quarterAgoClose: null,
    sharesOutstanding: 105_000_000,
  },
  {
    id: "00400A", name: "主動國泰動能高息", issuer: "國泰投信",
    prevClose: 11.92, price: 12.1, nav: 12.04,
    change: 0.18, changePct: 1.51,
    yearOpenClose: null, weekAgoClose: 11.12, monthAgoClose: null, quarterAgoClose: null,
    sharesOutstanding: 780_000_000,
  },
  {
    id: "00401A", name: "主動摩根台灣鑫收", issuer: "摩根投信",
    prevClose: 11.37, price: 11.47, nav: 11.45,
    change: 0.1, changePct: 0.88,
    yearOpenClose: null, weekAgoClose: 10.68, monthAgoClose: null, quarterAgoClose: null,
    sharesOutstanding: 165_000_000,
  },
];

export const ETF_MAP: Record<string, Etf> = Object.fromEntries(
  ETFS.map((e) => [e.id, e]),
);
