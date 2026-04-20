export function fmtMoney(n: number): string {
  if (Math.abs(n) >= 1e8) return `${(n / 1e8).toFixed(2)} 億`;
  if (Math.abs(n) >= 1e4) return `${(n / 1e4).toFixed(2)} 萬`;
  return n.toFixed(0);
}

export function fmtAum(n: number): string {
  return `${(n / 1e8).toFixed(2)} 億`;
}

export function fmtPct(n: number, digits = 2): string {
  const sign = n > 0 ? "+" : "";
  return `${sign}${n.toFixed(digits)}%`;
}

export function fmtLots(n: number): string {
  const sign = n > 0 ? "+" : "";
  return `${sign}${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

export function priceColor(n: number): string {
  if (n > 0) return "text-bull";
  if (n < 0) return "text-bear";
  return "text-slate-300";
}

export function flowColor(n: number): string {
  if (n > 0) return "text-bull";
  if (n < 0) return "text-bear";
  return "text-slate-300";
}
