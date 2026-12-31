"use client";
import { useState } from "react";

type Log = { id: string; t: string; actor: string; action: string; detail: string };

export default function AuditTable({ logs }: { logs: Log[] }) {
  const [q, setQ] = useState("");
  const filtered = logs.filter((l) => (l.action + " " + l.detail + " " + l.actor).toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="adm-card">
      <div className="p-5 border-b border-blush/[0.08]">
        <input className="adm-input !w-72" placeholder="Filter actions…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Filter audit log" />
      </div>
      <div className="overflow-x-auto">
        <table className="adm-tbl">
          <thead><tr><th>Time</th><th>Actor</th><th>Action</th><th>Detail</th></tr></thead>
          <tbody>
            {filtered.map((l) => (
              <tr key={l.id}>
                <td className="text-[0.78rem] whitespace-nowrap">{new Date(l.t).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</td>
                <td className="font-mono text-[0.76rem]">{l.actor}</td>
                <td><span className="pill pill-neutral">{l.action}</span></td>
                <td className="text-[0.8rem]">{l.detail}</td>
              </tr>
            ))}
            {!filtered.length && <tr><td colSpan={4} className="text-blush/45 text-center py-10">No entries.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
