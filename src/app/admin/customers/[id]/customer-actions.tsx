"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CustomerActions({ customerId, status, notes }: { customerId: string; status: string; notes: string }) {
  const router = useRouter();
  const [sel, setSel] = useState(status);
  const [msg, setMsg] = useState("");

  const call = async (body: Record<string, unknown>) => {
    const res = await fetch("/api/admin/customers", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ customerId, ...body }),
    }).then((r) => r.json()).catch(() => null);
    if (res?.ok) { setMsg("Saved."); router.refresh(); }
    else setMsg(res?.error ?? "Failed.");
  };

  return (
    <div className="mt-5 pt-4 border-t border-blush/10">
      <div className="adm-field">
        <label htmlFor="cu-notes">Internal notes</label>
        <textarea id="cu-notes" className="adm-textarea !min-h-20" defaultValue={notes} onBlur={(e) => e.target.value !== notes && call({ action: "notes", notes: e.target.value })} />
      </div>
      <div className="adm-field">
        <label htmlFor="cu-status">Status</label>
        <select id="cu-status" className="adm-select" value={sel} onChange={(e) => setSel(e.target.value)}>
          <option value="active">Active</option>
          <option value="blocked">Blocked</option>
        </select>
      </div>
      <button className="adm-btn adm-btn-sm" onClick={() => call({ action: "status", status: sel })}>Update status</button>
      {msg && <p className="text-gold-2 text-[0.8rem] mt-2">{msg}</p>}
    </div>
  );
}
