"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icons } from "@/components/icons";

type Zone = { city: string; fee: number; codAvailable: boolean; days: string };

export default function ShippingManager({ zones, freeThreshold, defaultFee }: {
  zones: Zone[]; freeThreshold: number; defaultFee: number;
}) {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [editing, setEditing] = useState<Zone | "new" | null>(null);
  const [threshold, setThreshold] = useState(freeThreshold);
  const [fee, setFee] = useState(defaultFee);

  const call = async (body: Record<string, unknown>) => {
    const res = await fetch("/api/admin/commerce", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    }).then((r) => r.json()).catch(() => null);
    if (res?.ok) { setMsg("Saved."); router.refresh(); return true; }
    setMsg(res?.error ?? "Action failed."); return false;
  };

  const saveGlobal = async () => {
    const r1 = await fetch("/api/admin/content", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "settings-save", patch: { freeShipThreshold: threshold, defaultShipFee: fee } }),
    }).then((r) => r.json()).catch(() => null);
    if (r1?.ok) { setMsg("Global shipping settings saved."); router.refresh(); }
    else setMsg("Save failed.");
  };

  return (
    <div className="grid xl:grid-cols-[1.35fr_.65fr] gap-4 items-start">
      <div className="adm-card">
        <div className="flex items-center justify-between px-5 py-4 border-b border-blush/[0.08]">
          <span className="font-serif text-lg text-blush">Delivery Zones</span>
          <button className="adm-btn adm-btn-sm" onClick={() => setEditing("new")}>+ Add zone</button>
        </div>
        <div className="overflow-x-auto">
          <table className="adm-tbl">
            <thead><tr><th>City</th><th>Fee</th><th>COD</th><th>ETA</th><th></th></tr></thead>
            <tbody>
              {zones.map((z) => (
                <tr key={z.city}>
                  <td className="text-blush font-medium">{z.city}</td>
                  <td>Rs {z.fee.toLocaleString("en-PK")}</td>
                  <td><span className={`pill ${z.codAvailable ? "pill-delivered" : "pill-cancelled"}`}>{z.codAvailable ? "available" : "advance only"}</span></td>
                  <td className="text-[0.78rem]">{z.days}</td>
                  <td className="whitespace-nowrap">
                    <button className="adm-btn adm-btn-ghost adm-btn-sm" onClick={() => setEditing(z)}><Icons.edit size={13} /></button>{" "}
                    <button className="adm-btn adm-btn-danger adm-btn-sm" onClick={() => confirm(`Remove ${z.city}? Unlisted cities fall back to the default fee.`) && call({ action: "zone-delete", city: z.city })}><Icons.trash size={13} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="adm-card p-5 xl:sticky xl:top-24">
        <span className="font-serif text-lg text-blush block mb-4">Global Rules</span>
        <div className="adm-field">
          <label htmlFor="sh-th">Free shipping threshold (Rs)</label>
          <input id="sh-th" type="number" min={0} className="adm-input" value={threshold} onChange={(e) => setThreshold(Math.max(0, Number(e.target.value) || 0))} />
        </div>
        <div className="adm-field">
          <label htmlFor="sh-fee">Default fee for unlisted cities (Rs)</label>
          <input id="sh-fee" type="number" min={0} className="adm-input" value={fee} onChange={(e) => setFee(Math.max(0, Number(e.target.value) || 0))} />
        </div>
        <button className="adm-btn w-full justify-center" onClick={saveGlobal}>Save Global Settings</button>
        {msg && <p className="text-gold-2 text-[0.82rem] mt-3">{msg}</p>}
        <div className="mt-5 pt-4 border-t border-blush/10 text-[0.78rem] text-blush/50 leading-relaxed">
          Rules enforced by the pricing engine regardless of CMS edits:
          <br />· Totals are always recomputed server-side from DB prices
          <br />· COD zones marked “advance only” force Easypaisa at checkout
          <br />· Free shipping applies only to the discounted subtotal
        </div>
      </div>

      {editing && (
        <div className="adm-modal" role="dialog" aria-label="Zone editor">
          <div className="veil" onClick={() => setEditing(null)} />
          <div className="abox !w-[min(520px,calc(100vw-2rem))]">
            <ZoneForm
              initial={editing === "new" ? null : editing}
              onCancel={() => setEditing(null)}
              onSave={async (payload) => { if (await call({ action: "zone-save", ...payload })) { setEditing(null); return true; } return false; }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function ZoneForm({ initial, onSave, onCancel }: {
  initial: Zone | null;
  onCancel: () => void;
  onSave: (payload: { city: string; fee: number; days: string; codAvailable: boolean }) => Promise<boolean>;
}) {
  const [form, setForm] = useState({
    city: initial?.city ?? "", fee: initial?.fee ?? 250, days: initial?.days ?? "2–3 days", codAvailable: initial?.codAvailable ?? true,
  });
  return (
    <>
      <div className="flex items-center justify-between px-5 py-4 border-b border-blush/10">
        <span className="font-serif text-lg text-blush">{initial ? `Edit ${initial.city}` : "New zone"}</span>
        <button className="text-blush/70 hover:text-blush" onClick={onCancel} aria-label="Close"><Icons.x size={20} /></button>
      </div>
      <div className="p-5 grid md:grid-cols-2 gap-x-5">
        <div className="adm-field"><label htmlFor="zf-city">City name *</label><input id="zf-city" className="adm-input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} readOnly={!!initial} /></div>
        <div className="adm-field"><label htmlFor="zf-fee">Delivery fee (Rs) *</label><input id="zf-fee" type="number" min={0} className="adm-input" value={form.fee} onChange={(e) => setForm({ ...form, fee: Number(e.target.value) || 0 })} /></div>
        <div className="adm-field"><label htmlFor="zf-days">Estimated days</label><input id="zf-days" className="adm-input" value={form.days} onChange={(e) => setForm({ ...form, days: e.target.value })} /></div>
        <div className="adm-field">
          <label>Cash on Delivery</label>
          <label className="adm-check"><input type="checkbox" checked={form.codAvailable} onChange={(e) => setForm({ ...form, codAvailable: e.target.checked })} /><span className="text-blush">COD available</span></label>
        </div>
        <div className="flex gap-2 md:col-span-2">
          <button className="adm-btn adm-btn-sm" disabled={form.city.length < 2} onClick={() => onSave(form)}>Save zone</button>
          <button className="adm-btn adm-btn-ghost adm-btn-sm" onClick={onCancel}>Cancel</button>
        </div>
      </div>
    </>
  );
}
