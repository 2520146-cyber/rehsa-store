"use client";
/* Revenue bar chart (pure CSS) + payment split */
export default function DashboardCharts({
  days, codCount, epCount, avgOrder, advanceGiven, couponGiven,
}: {
  days: { label: string; rev: number }[];
  codCount: number; epCount: number; avgOrder: number; advanceGiven: number; couponGiven: number;
}) {
  const max = Math.max(...days.map((d) => d.rev), 1);
  const total = codCount + epCount || 1;
  return (
    <div className="grid xl:grid-cols-[1.6fr_1fr] gap-4">
      <div className="adm-card">
        <div className="flex items-center justify-between px-5 py-4 border-b border-blush/[0.08]">
          <span className="font-serif text-lg text-blush">Revenue — last 14 days</span>
          <span className="text-[0.78rem] text-blush/50">max Rs {max.toLocaleString("en-PK")}</span>
        </div>
        <div className="p-5">
          <div className="flex items-end gap-1 h-[200px]">
            {days.map((d, i) => (
              <div key={i} className="flex-1 group relative">
                <div
                  className="bg-gradient-to-t from-mocha to-gold-3 rounded-t-sm min-h-[2px] transition-all group-hover:brightness-125"
                  style={{ height: `${Math.max(0.8, (d.rev / max) * 100)}%` }}
                />
                <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-blush text-mocha text-[0.64rem] px-2 py-1 whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-10">
                  {d.label} · Rs {d.rev.toLocaleString("en-PK")}
                </span>
              </div>
            ))}
          </div>
          <div className="flex gap-1 mt-2">
            {days.map((d, i) => <span key={i} className="flex-1 text-center text-[0.58rem] text-blush/45">{d.label.split(" ")[0]}</span>)}
          </div>
        </div>
      </div>

      <div className="adm-card">
        <div className="px-5 py-4 border-b border-blush/[0.08]">
          <span className="font-serif text-lg text-blush">Payment Methods</span>
        </div>
        <div className="p-5">
          {[["Cash on Delivery", codCount], ["Easypaisa Advance", epCount]].map(([label, n]) => (
            <div key={label as string} className="mb-5">
              <div className="flex justify-between text-sm">
                <span className="text-blush/80">{label}</span>
                <span className="text-blush">{n} ({Math.round(((n as number) / total) * 100)}%)</span>
              </div>
              <div className="h-1.5 bg-blush/10 mt-1.5">
                <div className="h-full bg-gradient-to-r from-mocha to-gold-3" style={{ width: `${((n as number) / total) * 100}%` }} />
              </div>
            </div>
          ))}
          <div className="adm-kv"><span className="k">Avg order value</span><span className="v text-blush">Rs {avgOrder.toLocaleString("en-PK")}</span></div>
          <div className="adm-kv"><span className="k">Advance discounts given</span><span className="v text-gold-2">Rs {advanceGiven.toLocaleString("en-PK")}</span></div>
          <div className="adm-kv"><span className="k">Coupon discounts given</span><span className="v text-gold-2">Rs {couponGiven.toLocaleString("en-PK")}</span></div>
        </div>
      </div>
    </div>
  );
}
