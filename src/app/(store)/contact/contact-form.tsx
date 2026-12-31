"use client";
import { useState } from "react";
import { Icons } from "@/components/icons";

export default function ContactForm() {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          setBusy(true);
          const fd = new FormData(e.currentTarget);
          const res = await fetch("/api/contact", {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: fd.get("name"), contact: fd.get("contact"), message: fd.get("message") }),
          }).then((r) => r.json()).catch(() => null);
          setBusy(false);
          if (res?.ok) {
            (e.target as HTMLFormElement).reset();
            setMsg({ ok: true, text: "Message received — the atelier replies within one working day." });
          } else {
            setMsg({ ok: false, text: res?.error ?? "Could not send message." });
          }
        }}
      >
        <div className="grid md:grid-cols-2 gap-x-5">
          <div className="field"><label htmlFor="ct-name">Name <span className="req">*</span></label><input id="ct-name" name="name" required className="input" /></div>
          <div className="field"><label htmlFor="ct-contact">Phone / Email <span className="req">*</span></label><input id="ct-contact" name="contact" required className="input" /></div>
          <div className="field md:col-span-2"><label htmlFor="ct-msg">Message <span className="req">*</span></label><textarea id="ct-msg" name="message" required className="textarea" placeholder="How can the atelier help?" /></div>
        </div>
        <button className="btn btn-solid" disabled={busy}>{busy ? "Sending…" : "Send Message"}</button>
      </form>
      {msg && (
        <div className={`alert ${msg.ok ? "alert-ok" : "alert-warn"} mt-4 mb-0`} role="status">
          <span className="mt-0.5">{msg.ok ? <Icons.check /> : <Icons.sparkle />}</span>
          <span>{msg.text}</span>
        </div>
      )}
    </>
  );
}
