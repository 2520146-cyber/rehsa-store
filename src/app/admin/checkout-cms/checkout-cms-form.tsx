"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icons } from "@/components/icons";
import type { StoreSettings } from "@/lib/settings";

const TEXTS: [string, string][] = [
  ["heading", "Checkout heading"], ["sub", "Checkout sub-heading"],
  ["custHeading", "Customer details heading"], ["custNote", "Customer details note"],
  ["promoBox", "Promo banner text"], ["notesPlaceholder", "Delivery instructions placeholder"],
  ["thanksTitle", "Thank-you title"], ["thanksSub", "Thank-you sub"],
  ["codLabel", "COD label"], ["codDesc", "COD description"],
  ["epLabel", "Easypaisa label"], ["epDesc", "Easypaisa description"],
  ["epHeading", "Easypaisa payment details heading"],
  ["epStep1", "Step 1 — how to pay"], ["epStep2", "Step 2 — proof upload instructions"], ["epStep3", "Step 3 — verification note"],
  ["epConfirmNote", "Confirmation checkbox text"],
  ["epAssist", "WhatsApp assist text"], ["epWhats", "WhatsApp link label"],
  ["epDiscountLabel", "Discount label at checkout"],
  ["epName", "Easypaisa account holder name"], ["epNumber", "Easypaisa mobile / account number"],
  ["epInstructions", "General payment instructions"],
];

export default function CheckoutCmsForm({ cms, settings, pending }: {
  cms: Record<string, unknown>;
  settings: StoreSettings;
  pending: number;
}) {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [values, setValues] = useState<Record<string, string>>(() => {
    const out: Record<string, string> = {};
    for (const [k] of TEXTS) out[k] = String(cms[k] ?? "");
    return out;
  });
  const [codEnabled, setCodEnabled] = useState(settings.codEnabled);
  const [epEnabled, setEpEnabled] = useState(settings.easypaisaEnabled);
  const [advancePct, setAdvancePct] = useState(settings.advanceDiscountPct);
  const [requireProof, setRequireProof] = useState(cms.epRequireProof !== false);
  const [requireTid, setRequireTid] = useState(cms.epRequireTid !== false);

  const save = async () => {
    if (busy) return;
    setBusy(true); setMsg("");
    const data: Record<string, unknown> = { ...values, epRequireProof: requireProof, epRequireTid: requireTid };
    const r1 = await fetch("/api/admin/commerce", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "checkout-cms-save", data }),
    }).then((r) => r.json()).catch(() => null);
    const r2 = await fetch("/api/admin/content", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "settings-save", patch: { codEnabled, easypaisaEnabled: epEnabled, advanceDiscountPct: advancePct } }),
    }).then((r) => r.json()).catch(() => null);
    setBusy(false);
    if (r1?.ok && r2?.ok) { setMsg("Saved — the storefront checkout now uses these settings."); router.refresh(); }
    else setMsg(r1?.error ?? r2?.error ?? "Save failed.");
  };

  return (
    <div className="grid xl:grid-cols-[1.35fr_.65fr] gap-4 items-start">
      <div>
        <div className="adm-card mb-4">
          <div className="px-5 py-4 border-b border-blush/[0.08]"><span className="font-serif text-lg text-blush">Checkout Page Content</span></div>
          <div className="p-5 grid md:grid-cols-2 gap-x-5">
            {TEXTS.map(([k, label]) => {
              const isArea = ["epStep1", "epStep2", "epStep3", "epInstructions"].includes(k);
              return (
                <div className={`adm-field ${isArea ? "md:col-span-2" : ""}`} key={k}>
                  <label htmlFor={`ck-${k}`}>{label}</label>
                  {isArea ? (
                    <textarea id={`ck-${k}`} className="adm-textarea" value={values[k]} onChange={(e) => setValues({ ...values, [k]: e.target.value })} />
                  ) : (
                    <input id={`ck-${k}`} className="adm-input" value={values[k]} onChange={(e) => setValues({ ...values, [k]: e.target.value })} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="adm-card">
          <div className="px-5 py-4 border-b border-blush/[0.08]"><span className="font-serif text-lg text-blush">Payment Methods &amp; Rules</span></div>
          <div className="p-5">
            <div className="flex items-center gap-4 bg-[#2A1C19] border border-blush/10 px-4 py-3.5 mb-4">
              <span className="flex-1 text-[0.9rem] text-blush"><b>Cash on Delivery</b><span className="block text-[0.72rem] text-blush/45">Default method</span></span>
              <label className="adm-switch"><input type="checkbox" checked={codEnabled} onChange={(e) => setCodEnabled(e.target.checked)} /><span className="track" /></label>
            </div>
            <div className="flex items-center gap-4 bg-[#2A1C19] border border-blush/10 px-4 py-3.5 mb-4">
              <span className="flex-1 text-[0.9rem] text-blush"><b>Easypaisa Advance Payment</b><span className="block text-[0.72rem] text-blush/45">Manual verification workflow</span></span>
              <label className="adm-switch"><input type="checkbox" checked={epEnabled} onChange={(e) => setEpEnabled(e.target.checked)} /><span className="track" /></label>
            </div>
            <div className="grid md:grid-cols-2 gap-x-5">
              <div className="adm-field">
                <label htmlFor="ck-adv">Advance discount % (0–50)</label>
                <input id="ck-adv" type="number" min={0} max={50} className="adm-input" value={advancePct} onChange={(e) => setAdvancePct(Math.max(0, Math.min(50, Number(e.target.value) || 0)))} />
              </div>
            </div>
            <label className="adm-check mb-3"><input type="checkbox" checked={requireProof} onChange={(e) => setRequireProof(e.target.checked)} /><span className="text-blush"><b>Require receipt upload</b> (recommended)</span></label>
            <label className="adm-check"><input type="checkbox" checked={requireTid} onChange={(e) => setRequireTid(e.target.checked)} /><span className="text-blush"><b>Require transaction ID</b></span></label>
          </div>
        </div>
      </div>

      <div>
        <div className="adm-card p-5 xl:sticky xl:top-24">
          <button className="adm-btn w-full justify-center" onClick={save} disabled={busy}>{busy ? "Saving…" : "Save Checkout Settings"}</button>
          {msg && <p className={`text-[0.82rem] mt-3 ${msg.startsWith("Saved") ? "text-gold-2" : "text-[#DE9C93]"}`}>{msg}</p>}
          <p className="text-[0.78rem] text-blush/45 mt-4">
            Validation, price calculation and payment verification logic are never overridable by CMS content — only labels and instructions change.
          </p>
          <div className="adm-kv mt-4"><span className="k">Current advance discount</span><span className="v text-gold-2">{advancePct}%</span></div>
          <div className="adm-kv"><span className="k">Payment proofs pending</span><span className="v text-blush">{pending}</span></div>
          <Link href="/admin/orders?status=pay-verify" className="adm-btn adm-btn-ghost adm-btn-sm w-full justify-center mt-4">Review pending proofs</Link>
        </div>
      </div>
    </div>
  );
}
