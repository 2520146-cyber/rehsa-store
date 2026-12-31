"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icons } from "@/components/icons";

type Coupon = {
  code: string; type: string; value: number; minOrder: number;
  expires: string | null; usageLimit: number | null; used: number; active: boolean; desc: string;
};

export default function DiscountsManager({ coupons, advancePct }: { coupons: Coupon[]; advancePct: number }) {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [editing, setEditing] = useState<Coupon | "new" | null>(null);
  const [pct, setPct] = useState(advancePct);

  const call = async (body: Record<string, unknown>) => {
    const res = await fetch("/api/admin/commerce", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    }).then((r) => r.json()).catch(() => null);
    if (res?.ok) { setMsg(""); router.refresh(); return true; }
    setMsg(res?.error ?? "Action failed."); return false;
  };

  return (
    <>
      <div className="adm-card mb-4">
        <div className="flex items-center justify-between px-5 py-4 border-b border-blush/[0.08]">
          <span className="font-serif text-lg text-blush">Coupon Codes</span>
          <button className="adm-btn adm-btn-sm" onClick={() => setEditing("new")}>+ New coupon</button>
        </div>
        <div className="overflow-x-auto">
          <table className="adm-tbl">
            <thead><tr><th>Code</th><th>Discount</th><th>Min order</th><th>Valid until</th><th>Used / limit</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {coupons.map((c) => (
                <tr key={c.code}>
                  <td><b className="font-mono text-blush">{c.code}</b><br /><span className="text-[0.72rem] text-blush/45">{c.desc}</span></td>
                  <td>{c.type === "percent" ? `${c.value}%` : `Rs ${c.value.toLocaleString("en-PK")}`}</td>
                  <td>Rs {c.minOrder.toLocaleString("en-PK")}</td>
                  <td className="text-[0.78rem]">{c.expires ?? "—"}</td>
                  <td>{c.used} / {c.usageLimit ?? "∞"}</td>
                  <td>
                    <button onClick={() => call({ action: "coupon-toggle", code: c.code })} className={`pill cursor-pointer ${c.active ? "pill-delivered" : "pill-neutral"}`}>
                      {c.active ? "active" : "off"}
                    </button>
                  </td>
                  <td className="whitespace-nowrap">
                    <button className="adm-btn adm-btn-ghost adm-btn-sm" onClick={() => setEditing(c)}><Icons.edit size={13} /></button>{" "}
                    <button className="adm-btn adm-btn-danger adm-btn-sm" onClick={() => confirm(`Delete coupon ${c.code}?`) && call({ action: "coupon-delete", code: c.code })}><Icons.trash size={13} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="adm-card mb-4">
        <div className="px-5 py-4 border-b border-blush/[0.08]"><span className="font-serif text-lg text-blush">Easypaisa Advance Discount</span></div>
        <div className="p-5 flex flex-wrap items-end gap-4">
          <div className="adm-field !mb-0 w-36">
            <label htmlFor="dc-pct">Percentage</label>
            <input id="dc-pct" type="number" min={0} max={50} className="adm-input" value={pct} onChange={(e) => setPct(Math.max(0, Math.min(50, Number(e.target.value) || 0)))} />
          </div>
          <button className="adm-btn" onClick={() => call({ action: "checkout-cms-save", data: {} }).then(() =>
            fetch("/api/admin/content", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "settings-save", patch: { advanceDiscountPct: pct } }) }).then((r) => r.json()).then((r) => { if (r?.ok) { setMsg("Advance discount saved."); router.refresh(); } })
          )}>Save</button>
          <span className="text-[0.8rem] text-blush/50 pb-3">Applied automatically at checkout when Easypaisa is selected. 0 keeps the method but removes the discount.</span>
        </div>
      </div>

      {msg && <p className="text-gold-2 text-[0.82rem]">{msg}</p>}

      {editing && (
        <CouponForm
          initial={editing === "new" ? null : editing}
          onCancel={() => setEditing(null)}
          onSave={async (payload) => { if (await call({ action: "coupon-save", ...payload })) { setEditing(null); return true; } return false; }}
        />
      )}
    </>
  );
}

function CouponForm({ initial, onSave, onCancel }: {
  initial: Coupon | null;
  onCancel: () => void;
  onSave: (payload: { code: string; type: string; value: number; minOrder: number; expires: string | null; usageLimit: number | null; desc: string; active: boolean }) => Promise<boolean>;
}) {
  const [form, setForm] = useState<{ code: string; type: string; value: number; minOrder: number; expires: string | null; usageLimit: number | null; desc: string; active: boolean }>({
    code: initial?.code ?? "", type: initial?.type ?? "percent", value: initial?.value ?? 10,
    minOrder: initial?.minOrder ?? 0, expires: initial?.expires ?? "2027-12-31",
    usageLimit: initial?.usageLimit ?? 500, desc: initial?.desc ?? "", active: initial?.active ?? true,
  });
  return (
    <div className="adm-modal" role="dialog" aria-label="Coupon editor">
      <div className="veil" onClick={onCancel} />
      <div className="abox !w-[min(560px,calc(100vw-2rem))]">
        <div className="flex items-center justify-between px-5 py-4 border-b border-blush/10">
          <span className="font-serif text-lg text-blush">{initial ? `Edit ${initial.code}` : "New coupon"}</span>
          <button className="text-blush/70 hover:text-blush" onClick={onCancel} aria-label="Close"><Icons.x size={20} /></button>
        </div>
        <div className="p-5 grid md:grid-cols-2 gap-x-5">
          <div className="adm-field"><label htmlFor="cf-code">Code *</label><input id="cf-code" className="adm-input uppercase" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "") })} readOnly={!!initial} /></div>
          <div className="adm-field"><label htmlFor="cf-type">Type</label>
            <select id="cf-type" className="adm-select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="percent">Percentage %</option>
              <option value="fixed">Fixed amount</option>
            </select>
          </div>
          <div className="adm-field"><label htmlFor="cf-value">Value *</label><input id="cf-value" type="number" min={1} className="adm-input" value={form.value} onChange={(e) => setForm({ ...form, value: Number(e.target.value) || 1 })} /></div>
          <div className="adm-field"><label htmlFor="cf-min">Minimum order (Rs)</label><input id="cf-min" type="number" min={0} className="adm-input" value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: Number(e.target.value) || 0 })} /></div>
          <div className="adm-field"><label htmlFor="cf-exp">Expiry date</label><input id="cf-exp" type="date" className="adm-input" value={form.expires ?? ""} onChange={(e) => setForm({ ...form, expires: e.target.value })} /></div>
          <div className="adm-field"><label htmlFor="cf-limit">Usage limit</label><input id="cf-limit" type="number" min={1} className="adm-input" value={form.usageLimit ?? ""} onChange={(e) => setForm({ ...form, usageLimit: e.target.value ? Number(e.target.value) : null })} /></div>
          <div className="adm-field md:col-span-2"><label htmlFor="cf-desc">Description (admin only)</label><input id="cf-desc" className="adm-input" value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} /></div>
          <label className="adm-check mb-4"><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /><span className="text-blush">Active</span></label>
          <div className="flex gap-2 md:col-span-2">
            <button className="adm-btn adm-btn-sm" disabled={form.code.length < 3} onClick={() => onSave(form)}>Save coupon</button>
            <button className="adm-btn adm-btn-ghost adm-btn-sm" onClick={onCancel}>Cancel</button>
          </div>
        </div>
      </div>
    </div>
  );
}
