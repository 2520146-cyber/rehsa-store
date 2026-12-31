"use client";
import { useState } from "react";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");
  return (
    <form
      className="flex max-w-[520px] mx-auto mt-8 border-b border-blush/40"
      onSubmit={async (e) => {
        e.preventDefault();
        setErr("");
        const res = await fetch("/api/newsletter", {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }),
        }).then((r) => r.json()).catch(() => null);
        if (res?.ok) { setDone(true); setEmail(""); } else setErr(res?.error ?? "Something went wrong.");
      }}
    >
      {done ? (
        <p className="w-full py-3 text-gold-2">Welcome to the inner circle. ✓</p>
      ) : (
        <>
          <input
            type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            placeholder="Your email address" aria-label="Email address"
            className="flex-1 bg-transparent border-0 outline-none text-blush font-serif text-lg py-3 placeholder:text-blush/45"
          />
          <button className="text-gold-2 text-[0.7rem] tracking-[0.28em] uppercase px-3">Subscribe</button>
        </>
      )}
      {err && <span className="sr-only">{err}</span>}
    </form>
  );
}
