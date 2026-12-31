"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Icons } from "@/components/icons";

export default function AdminLoginPage() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <div className="min-h-screen grid place-items-center bg-[#2A1C19] px-4">
      <div className="w-[min(400px,100%)] bg-[#3A2823] border border-blush/10 p-10">
        <Image src="/logo-gold.png" alt="REHSA" width={130} height={36} className="mx-auto mb-6" style={{ height: 34, width: "auto" }} />
        <div className="font-serif text-2xl text-blush text-center mb-7">Atelier Console</div>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (busy) return;
            setBusy(true);
            const fd = new FormData(e.currentTarget);
            const res = await fetch("/api/admin/auth", {
              method: "POST", headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ action: "login", username: fd.get("username"), password: fd.get("password") }),
            }).then((r) => r.json()).catch(() => null);
            setBusy(false);
            if (res?.ok) window.location.href = "/admin/dashboard";
            else setError(res?.error ?? "Sign-in failed.");
          }}
        >
          <div className="adm-field">
            <label htmlFor="ad-u">Username</label>
            <input id="ad-u" name="username" required autoComplete="username" className="adm-input" />
          </div>
          <div className="adm-field">
            <label htmlFor="ad-p">Password</label>
            <input id="ad-p" name="password" type="password" required autoComplete="current-password" className="adm-input" />
          </div>
          <button className="adm-btn w-full justify-center" disabled={busy}>{busy ? "Signing in…" : "Sign In"}</button>
          {error && (
            <div className="alert alert-warn !text-blush !bg-[#DC786E]/10 !border-[#DC786E]/40 mt-4 mb-0" role="alert">
              <span className="mt-0.5"><Icons.sparkle /></span>
              <span>{error}</span>
            </div>
          )}
        </form>
        <p className="text-[0.78rem] text-center text-blush/40 mt-6">
          First run: <b className="text-blush/60">owner / rehsa2026</b> — change it in Settings.
        </p>
        <p className="text-center mt-4">
          <Link href="/" className="text-gold-2 text-[0.78rem] tracking-[0.14em] uppercase">← Back to storefront</Link>
        </p>
      </div>
    </div>
  );
}
