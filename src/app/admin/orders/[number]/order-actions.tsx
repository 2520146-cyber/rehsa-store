"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icons } from "@/components/icons";

const ORDER_STATUSES = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "returned"];

export default function OrderActions({
  orderNumber, status, payStatus, statusOnly, noteOnly,
}: {
  orderNumber: string;
  status?: string;
  payStatus?: string;
  statusOnly?: boolean;
  noteOnly?: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [selStatus, setSelStatus] = useState(status ?? "");

  const call = async (body: Record<string, unknown>) => {
    setBusy(true);
    setMsg("");
    const res = await fetch("/api/admin/orders", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderNumber, ...body }),
    }).then((r) => r.json()).catch(() => null);
    setBusy(false);
    if (res?.ok) { router.refresh(); setMsg(""); }
    else setMsg(res?.error ?? "Action failed.");
    return res;
  };

  return (
    <div>
      {statusOnly && (
        <div className="adm-card">
          <div className="px-5 py-4 border-b border-blush/[0.08]">
            <span className="font-serif text-lg text-blush">Order Status</span>
          </div>
          <div className="p-5">
            <div className="adm-field">
              <label htmlFor="st-sel">Update status</label>
              <select id="st-sel" className="adm-select" value={selStatus} onChange={(e) => setSelStatus(e.target.value)}>
                {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
              </select>
            </div>
            <button className="adm-btn" disabled={busy || !selStatus} onClick={() => call({ action: "status", status: selStatus })}>
              {busy ? "Saving…" : "Save Status"}
            </button>
            <p className="text-[0.72rem] text-blush/45 mt-4">Status changes are audited and shown in the customer's tracking timeline.</p>
          </div>
        </div>
      )}

      {payStatus && (
        <div className="flex flex-wrap gap-2 mt-4">
          <button className="adm-btn" disabled={busy} onClick={() => call({ action: "verify-payment" })}>
            <Icons.check size={15} /> Verify Payment
          </button>
          <button className="adm-btn adm-btn-danger" disabled={busy} onClick={() => {
            const reason = prompt("Reason for rejection (shared with the customer on request):") ?? "";
            if (reason !== null) call({ action: "reject-payment", reason });
          }}>
            <Icons.x size={15} /> Reject Proof
          </button>
        </div>
      )}

      {noteOnly && (
        <form
          className="mt-2"
          onSubmit={async (e) => {
            e.preventDefault();
            const note = String(new FormData(e.currentTarget).get("note") ?? "").trim();
            if (!note) return;
            const res = await call({ action: "note", note });
            if (res?.ok) (e.target as HTMLFormElement).reset();
          }}
        >
          <div className="adm-field">
            <label htmlFor={`note-${orderNumber}`}>Add internal note</label>
            <textarea id={`note-${orderNumber}`} name="note" required className="adm-textarea !min-h-20" placeholder="e.g. Called customer, delivery Friday…" />
          </div>
          <button className="adm-btn adm-btn-ghost adm-btn-sm" disabled={busy}><Icons.tag size={14} /> Add note</button>
        </form>
      )}

      {msg && <p className="text-[#DE9C93] text-[0.8rem] mt-3">{msg}</p>}
    </div>
  );
}
