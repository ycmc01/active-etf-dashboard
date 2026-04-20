export interface Etf {
  id: string;
  name: string;
  issuer: string;
  prevClose: number;
  price: number;
  nav: number;
  change: number;
  changePct: number;
  yearOpenClose: number | null;
  weekAgoClose: number | null;
  monthAgoClose: number | null;
  quarterAgoClose: number | null;
  sharesOutstanding: number;
}

export interface Stock {
  id: string;
  name: string;
  sector: string;
  price: number;
  prevClose: number;
  changePct: number;
  dailyVolumeLots: number;
}

export type HoldingsPerDay = Record<string, number>;

export interface EtfHoldingHistory {
  etfId: string;
  days: { date: string; holdings: HoldingsPerDay; cashPct: number }[];
}

export interface AggregateRow {
  stockId: string;
  name: string;
  sector: string;
  deltaLots: number;
  pctOfVolume: number;
  price: number;
  changePct: number;
}

export interface EtfScaleRow {
  etf: Etf;
  aumToday: number;
  aumYesterday: number;
  deltaAum: number;
  growthPct: number;
}
