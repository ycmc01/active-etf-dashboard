import { priceColor } from "../utils/format";

interface Props {
  label: string;
  value: string;
  delta?: string;
  deltaValue?: number;
  hint?: string;
}

export function KpiCard({ label, value, delta, deltaValue, hint }: Props) {
  return (
    <div className="rounded-xl bg-panel border border-slate-700/60 p-5 shadow-lg">
      <div className="text-xs uppercase tracking-wider text-slate-400">{label}</div>
      <div className="mt-2 text-3xl font-semibold text-slate-100">{value}</div>
      {delta !== undefined && (
        <div className={`mt-1 text-sm font-medium ${deltaValue !== undefined ? priceColor(deltaValue) : ""}`}>
          {delta}
        </div>
      )}
      {hint && <div className="mt-2 text-[11px] text-slate-500">{hint}</div>}
    </div>
  );
}
