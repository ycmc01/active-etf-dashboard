import { useState } from "react";

interface Indicator {
  name: string;
  ticker: string;
  frequency: string;
  logic: string;
}

interface Industry {
  id: string;
  label: string;
  description: string;
  color: string;
  indicators: Indicator[];
}

const INDUSTRIES: Industry[] = [
  {
    id: "defense",
    label: "軍火工業與航太",
    description: "追蹤國防預算撥款週期、訂單能見度與庫存消耗速率，識別軍事採購的景氣拐點",
    color: "#ef4444",
    indicators: [
      {
        name: "國防 & 航太製造業撥款",
        ticker: "MTSODC133FMS",
        frequency: "月頻",
        logic:
          "計算 MOM 變動率：delta = (本期 − 前期) / 前期。當 delta > 0.05（月增 5%）且連續兩期為正，觸發 BUY 訊號（ITA/XAR 等防務 ETF）；delta < −0.03 且趨勢轉空，觸發 SELL。可搭配 12 個月移動平均線形成動能濾網：撥款 > MA12 視為長線上升週期。",
      },
      {
        name: "航太 & 國防製造業新訂單",
        ticker: "A36SNO",
        frequency: "月頻",
        logic:
          "新訂單代表未來 6−12 個月的營收能見度。計算訂單對存貨比（A36SNO / A36SVI）：比值持續上升代表需求旺盛、存貨被消化，屬強勢訊號。比值 > 1.5 時，XScript 標記超買警示；比值 < 0.8 時標記補庫存機會。亦可計算 3 期滾動 Z-score 判斷異常訂單爆量。",
      },
      {
        name: "航太 & 國防製造業存貨",
        ticker: "A36SVI",
        frequency: "月頻",
        logic:
          "存貨為景氣領先反向指標。存貨快速下降（MOM < −2%）代表出貨暢旺，後續補單需求強；存貨上升超過 2 個標準差（依 36 期 rolling window）則為過熱警訊，XScript 降低倉位至 50%。結合 MTSODC133FMS 撥款數據構成「撥款—訂單—存貨」三角驗證框架。",
      },
    ],
  },
  {
    id: "semiconductor",
    label: "半導體與科技硬體",
    description: "追蹤電子設備訂單動能、本土晶片產能利用率與台灣進口需求，捕捉半導體週期轉折",
    color: "#3b82f6",
    indicators: [
      {
        name: "電腦、電子及光學產品新訂單",
        ticker: "A33SNO",
        frequency: "月頻",
        logic:
          "作為半導體終端需求的上游代理指標。XScript 計算 3M / 12M 均線交叉：3M 上穿 12M 為金叉，觸發 SOXX/SMH 買入；計算訂單年增率（YOY），YOY > 8% 且連續 3 期正向加速為強力做多訊號。可設置 percentile rank（過去 60 期）：rank > 80 代表本次訂單強度在歷史前 20%。",
      },
      {
        name: "半導體及電子元件工業生產指數",
        ticker: "IPG334S",
        frequency: "月頻",
        logic:
          "衡量美國本土晶片產能利用率。當 IPG334S 月增率 > 1% 且 A33SNO 訂單同步正成長，XScript 給予雙確認多頭評分（score +2）。若產能指數下滑但訂單仍強，可能代表海外產能替代（需監控台灣進口 IMPTW）。以 capacity utilization 隱含值輔助判斷定價能力。",
      },
      {
        name: "美國自台灣進口額",
        ticker: "IMPTW",
        frequency: "月頻",
        logic:
          "台灣對美出口以半導體為主（佔比 > 70%），IMPTW 為先行指標，反映台積電等晶圓代工廠出貨情況。XScript 計算 IMPTW YOY 並與 TSM 股價年增率做相關係數（rolling 12M）：相關性 > 0.7 時，IMPTW 加速成長直接觸發 TSM/SOXX 買入訊號；IMPTW 連續 2 期下滑則發出預警降倉。",
      },
    ],
  },
  {
    id: "shipping",
    label: "航運與全球物流",
    description: "追蹤全球供應鏈壓力、海運定價能力與綜合貨運景氣，定位航運股的景氣週期位置",
    color: "#06b6d4",
    indicators: [
      {
        name: "全球供應鏈壓力指數",
        ticker: "GSCPI",
        frequency: "月頻",
        logic:
          "GSCPI 由紐約聯儲建構，以標準差表示壓力偏離程度，0 為歷史常態。XScript 設定閾值：GSCPI > 1.5σ 代表供應鏈嚴重緊張，航運股（ZIM/MATX）往往超額報酬；GSCPI 從高位快速回落（MOM 下降 > 0.5σ）則為航運股獲利了結訊號，配合 PCU483111483111 交叉驗證定價趨勢。",
      },
      {
        name: "深水及沿海水路運輸 PPI",
        ticker: "PCU483111483111",
        frequency: "月頻",
        logic:
          "海運 PPI 直接反映運費定價能力，為航運公司毛利的領先指標。計算 3M 環比加速度（acceleration = 本期 MOM − 前期 MOM）：acceleration > 0 且 PPI > 前 12 期均值，觸發多頭評分。建立 PPI 動能指標（PMI）：以 Z-score 標準化後與 GSCPI 做加權合成，合成分數 > 1.5 時 XScript 建議做多航運股。",
      },
      {
        name: "聯邦儲備局貨運指數",
        ticker: "TSIFRGHT",
        frequency: "月頻",
        logic:
          "TSIFRGHT 涵蓋航空、鐵路、公路、水運，是總體物流景氣的綜合體溫計。當 TSIFRGHT 月增率 > 1% 且連續 3 期正向，視為物流需求上升週期，有利於 XPO/CHRW 等物流平台。XScript 以 TSIFRGHT 構建趨勢濾波器：僅在指數高於 6 個月指數移動平均（EMA6）時允許做多航運相關標的，否則轉為觀望。",
      },
    ],
  },
  {
    id: "auto",
    label: "汽車與零組件",
    description: "追蹤實際銷量、信貸成本與消費者信心三要素，構建汽車景氣的多維評分模型",
    color: "#f59e0b",
    indicators: [
      {
        name: "美國輕型車銷量（年化）",
        ticker: "ALTSALES",
        frequency: "月頻",
        logic:
          "ALTSALES 為年化銷量（百萬輛），是汽車需求最直接的衡量。XScript 建立景氣評分：銷量 > 15M 輛為景氣擴張（score +1）；YOY > 5% 再加分（+1）；MOM > 1% 再加分（+1）。總分 ≥ 2 觸發 GM/F/TSLA 多頭訊號；總分 ≤ 0 轉為防禦。可計算月銷量 vs. 12M 歷史百分位以識別超賣機會。",
      },
      {
        name: "30 年固定房貸利率（信貸成本代理）",
        ticker: "MORTGAGE30US",
        frequency: "週頻",
        logic:
          "房貸利率代表整體長期借貸成本，與車貸利率高度相關（相關係數通常 > 0.85）。XScript 以 MORTGAGE30US 作為信貸環境過濾器：利率 < 6.5% 且下行趨勢（12 週 EMA 下穿 26 週 EMA），允許汽車股做多；利率 > 7.5% 且上行，自動降低汽車股配置至 50% 並設置 VIX 動態停損。",
      },
      {
        name: "密西根大學消費者信心指數",
        ticker: "MICH",
        frequency: "月頻",
        logic:
          "消費者信心是大額耐久財購買（汽車、家電）的前置指標，領先銷量約 2−3 個月。XScript 計算信心指數的動量：MICH MOM 連續 2 期正向，給予汽車板塊景氣加速訊號。設定絕對閾值：MICH > 75 為樂觀消費環境（增持）；MICH < 60 為悲觀環境（減持）。結合 ALTSALES 與 MORTGAGE30US 構成三因子評分矩陣。",
      },
    ],
  },
  {
    id: "construction",
    label: "營建建材",
    description: "追蹤住宅建造的前置許可、實際開工與建材成本，精確定位營建景氣的擴張與收縮週期",
    color: "#10b981",
    indicators: [
      {
        name: "美國新建住宅建造許可數",
        ticker: "PERMIT",
        frequency: "月頻",
        logic:
          "建造許可是住宅建設活動最早期的領先指標，領先開工約 1−3 個月、領先完工 6−18 個月。XScript 以 PERMIT 月增率 > 3% 且高於 12M 均值觸發 ITB/XHB 做多；計算 PERMIT / HOUST 比值（批准率），比值持續高於 1 代表施工能量充沛、後續竣工量上升，有利於建材股。設置 36 期滾動 Z-score 識別許可數異常爆量。",
      },
      {
        name: "美國新建住宅開工數",
        ticker: "HOUST",
        frequency: "月頻",
        logic:
          "HOUST 確認 PERMIT 的信號是否實際落地。當 PERMIT 上升但 HOUST 未跟進（差距擴大），可能反映施工成本或勞工瓶頸，XScript 發出「許可—開工背離」警示並暫緩建材股做多。HOUST YOY > 10% 且利率處於下行週期，為強力多頭訊號；HOUST 連續 3 期下滑則觸發停損出場邏輯。",
      },
      {
        name: "木材及木製品 PPI",
        ticker: "WPU081",
        frequency: "月頻",
        logic:
          "木材 PPI 代表住宅建造的核心原料成本，與建商毛利率呈負相關（成本上升壓縮利潤）。XScript 計算木材 PPI 的 3M 變動率：上漲 > 10% 時自動對沖（減持 ITB，增持材料 ETF VAW）；下跌 > 8% 視為成本端利多，對建商股增加 20% 配置。亦可計算 WPU081 對 HOUST 的領先回歸係數，用以預測未來 2 期開工成本壓力。",
      },
    ],
  },
];

export function MacroIndustryIndicator() {
  const [selectedId, setSelectedId] = useState<string>(INDUSTRIES[0].id);
  const selected = INDUSTRIES.find((i) => i.id === selectedId)!;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-xl border border-slate-700/60 p-6">
        <div className="flex items-start gap-4">
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-slate-100 tracking-tight mb-1">
              總經細產業指標探測器
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed max-w-2xl">
              選擇產業板塊，查看對應的 FRED 總經指標代碼、更新頻率，以及在 XScript
              量化腳本中的運算邏輯與交易觸發條件。
            </p>
          </div>
          <div className="shrink-0 text-right">
            <div className="text-xs text-slate-500">資料來源</div>
            <div className="text-sm font-semibold text-slate-300">FRED · St. Louis Fed</div>
          </div>
        </div>

        {/* Industry Selector */}
        <div className="mt-5">
          <label className="block text-xs text-slate-500 mb-2 font-medium uppercase tracking-wider">
            選擇產業板塊
          </label>
          <div className="flex flex-wrap gap-2">
            {INDUSTRIES.map((ind) => (
              <button
                key={ind.id}
                onClick={() => setSelectedId(ind.id)}
                style={
                  selectedId === ind.id
                    ? { borderColor: ind.color, color: ind.color, backgroundColor: ind.color + "18" }
                    : {}
                }
                className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all duration-150 ${
                  selectedId === ind.id
                    ? "shadow-sm"
                    : "border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-200"
                }`}
              >
                {ind.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Selected Industry Info */}
      <div
        className="rounded-xl border p-4 flex items-center gap-4"
        style={{ borderColor: selected.color + "40", backgroundColor: selected.color + "0a" }}
      >
        <div
          className="w-1 self-stretch rounded-full"
          style={{ backgroundColor: selected.color }}
        />
        <div>
          <div className="text-base font-bold" style={{ color: selected.color }}>
            {selected.label}
          </div>
          <div className="text-sm text-slate-400 mt-0.5">{selected.description}</div>
        </div>
        <div className="ml-auto shrink-0 text-xs text-slate-500 text-right">
          <div>{selected.indicators.length} 項核心指標</div>
          <div className="mt-0.5">FRED 公開資料</div>
        </div>
      </div>

      {/* Indicator Table */}
      <div className="rounded-xl border border-slate-700/60 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700/60 bg-slate-800/60">
                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider w-[18%]">
                  指標名稱
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider w-[12%]">
                  FRED Ticker
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider w-[8%]">
                  更新頻率
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  XScript 量化邏輯
                </th>
              </tr>
            </thead>
            <tbody>
              {selected.indicators.map((ind, idx) => (
                <tr
                  key={ind.ticker}
                  className={`border-b border-slate-800/60 transition-colors hover:bg-slate-800/30 ${
                    idx % 2 === 0 ? "bg-slate-900/30" : "bg-slate-900/10"
                  }`}
                >
                  <td className="px-5 py-4 align-top">
                    <div className="font-medium text-slate-200 leading-snug">{ind.name}</div>
                  </td>
                  <td className="px-5 py-4 align-top">
                    <span
                      className="inline-block px-2.5 py-1 rounded-md text-xs font-mono font-bold tracking-wide"
                      style={{
                        color: selected.color,
                        backgroundColor: selected.color + "18",
                        border: `1px solid ${selected.color}30`,
                      }}
                    >
                      {ind.ticker}
                    </span>
                  </td>
                  <td className="px-5 py-4 align-top">
                    <span className="inline-block px-2 py-0.5 rounded text-xs bg-slate-700/60 text-slate-300">
                      {ind.frequency}
                    </span>
                  </td>
                  <td className="px-5 py-4 align-top">
                    <p className="text-slate-300 leading-relaxed text-sm">{ind.logic}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Footer Note */}
      <div className="flex items-start gap-3 rounded-lg border border-slate-700/40 bg-slate-800/30 px-5 py-3.5">
        <div className="text-slate-500 mt-0.5 shrink-0">※</div>
        <p className="text-xs text-slate-500 leading-relaxed">
          所有 FRED 代碼均可直接透過 St. Louis Fed FRED API 取得，端點為
          <code className="mx-1 px-1.5 py-0.5 rounded bg-slate-700/60 text-slate-400 font-mono text-[11px]">
            https://api.stlouisfed.org/fred/series/observations
          </code>
          。XScript 量化邏輯僅供示例參考，實際參數應依回測結果動態調整。MOM = 月環比；YOY = 年增率；EMA = 指數移動平均。
        </p>
      </div>
    </div>
  );
}
